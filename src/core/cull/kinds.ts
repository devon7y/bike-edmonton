// @ts-nocheck
import { BufferAttribute, BufferGeometry, IndirectStorageBufferAttribute, Mesh, Sphere, Vector3 } from 'three/webgpu';
import { loading, loadingTable2 } from '../loading.ts';
import { propNodesValue, propNodesValue2 } from '../props/prop-nodes.ts';
import { layout, layout2 } from './view.ts';
import { ctx } from './sight.ts';
import { solidNamesOf, solidNamesText } from '../solid-names.ts';
import { bar } from './run.ts';
import { Chooser } from './chooser.ts';
import { formatsList, promise as promise2 } from './formats.ts';
import { groupsOf3, makeGroups, makeGroups2, size, storageBufferAttribute, vector3 } from './groups.ts';
import { Looks, pulledOf, vector2 } from './looks.ts';
import { viewShaderNumber3, viewShaderNumber5, viewShaderNumber6 } from './view-shader.ts';
import { shapesOf2 } from './shapes.ts';
import { BUFFER_USE, Space, Store, makeRefused } from './space.ts';
import { isPhone } from '../quality.ts';
import { getRoom } from '../tile-shapes.ts';

const kindsNumber = 5;
const space = new Space(size);
export const kindsOf = () => space.take(kindsNumber);
export const doKinds = (group) => {
  if (group >= 0) {
    space.give(group, kindsNumber);
  }
};
const kindsNumber2 = 128;
const kindsNumber3 = 200;
const promise = new Set(['solid', 'leaf', 'glass']);
const count = formatsList.length;
const kindsNumber4 = 2 * count;
export class Kinds {
  id;
  x0;
  z0;
  shown = false;
  casts = true;
  share = 1;
  distance = 0;
  row = 0;
  scale = 1;
  runs = [];
  box;
  constructor(id, x0, z0, box) {
    this.id = id;
    this.x0 = x0;
    this.z0 = z0;
    this.box = Float64Array.of(box[0] + x0, box[1], box[2] + z0, box[3] + x0, box[4], box[5] + z0);
  }
}
const kindsNumber5 = 0.03;
class Seen {
  data = Array.from(
    {
      length: 160,
    },
    () => new Uint32Array(64),
  );
  n = new Uint32Array(160);
  add(e, t, n, r, i, a) {
    const count = t.count;
    const s = Math.max(1, Math.floor(64 / count));
    let c = this.n[e];
    let list = this.data[e];
    for (let i2 = 0; i2 < i; i2 += s) {
      const d = Math.min(s, i - i2) * count;
      for (let i = 0; i < d; i += 64) {
        if (c + 4 > list.length) {
          const table = new Uint32Array(list.length * 2);
          table.set(list);
          this.data[e] = list = table;
        }
        list[c] = t.first + i;
        list[c + 1] = Math.min(64, d - i) | n;
        list[c + 2] = r + i2;
        list[c + 3] = Math.min(count, 64) | (a << 8);
        c += 4;
      }
    }
    this.n[e] = c;
  }
}
const kindsNumber6 = 7;
export class Kinds2 {
  renderer;
  scene;
  camera;
  material;
  options;
  static here = null;
  chooser;
  store;
  device;
  spots = new Float32Array(size * 8);
  dirtyFrom = Infinity;
  dirtyTo = 0;
  groups = [];
  origin = new Vector3(NaN, 0, NaN);
  drawnAt = new Vector3();
  meshes = Array(160).fill(undefined);
  backend;
  attributes = [];
  seenStore = -1;
  index = new BufferAttribute(new Uint32Array(), 1);
  givers = [];
  seen = new Seen();
  kept = new Seen();
  keptFor = -1;
  keptAt = new Float64Array(16);
  keptLens = 0;
  copiesChanged = 0;
  slack = 0;
  shaded = new Seen();
  bins = this.seen;
  room = getRoom();
  view = {
    base: 0,
    most: this.room.view,
    draws: 0,
    slots: 0,
    room: this.room.shown,
  };
  shade = {
    base: this.room.view * 3,
    most: this.room.shadow,
    draws: 160,
    slots: this.room.shown,
    room: this.room.shaded,
  };
  lastView = new Float64Array(34);
  lastShade = new Float64Array(34);
  change = 0;
  wallRoom = new Space(1 << 18);
  wallEnd = 0;
  covered = true;
  indirect = new IndirectStorageBufferAttribute(new Uint32Array(1600), 5);
  reading = false;
  back;
  asked = 0;
  written = 0;
  channelFlags = [];
  copies = [];
  home = null;
  sources;
  looks;
  narrow;
  table = new Float32Array(viewShaderNumber3 * 2);
  rows;
  rowsFrom = Infinity;
  rowsTo = 0;
  motion;
  constructor(renderer, scene, camera, material, options) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.material = material;
    this.options = options;
    Kinds2.here = this;
    const backend = (this.backend = renderer.backend);
    this.device = backend.device;
    this.store = new Store(
      this.device,
      options.corners
        ? {
            ...this.room,
            vertices: options.corners,
          }
        : this.room,
    );
    const chooser = (this.chooser = new Chooser(
      this.device,
      this.store,
      size,
      this.room.blocks,
      (this.room.view + this.room.shadow) * 3,
      320,
      this.room.shown + this.room.shaded,
      {
        faces: options.faces,
        count: options.read,
      },
    ));
    this.back = this.device.createBuffer({
      label: 'cull.back',
      size: 6416,
      usage: 9,
    });
    this.index.count = (this.room.view + this.room.shadow) * 3;
    backend.get(this.index).buffer = chooser.indices;
    backend.get(this.indirect).buffer = chooser.draws;
    backend.get(storageBufferAttribute).buffer = chooser.groups;
    const fn = (e, size) =>
      this.device.createBuffer({
        label: 'city.' + e,
        size,
        usage: BUFFER_USE.storage | BUFFER_USE.to | BUFFER_USE.from,
      });
    const { shapes, words, standing } = this.store;
    this.rows = fn('table', viewShaderNumber3 * 8);
    this.motion = fn('moving', 229376);
    chooser.tables(standing.buffers[0], this.motion, this.rows);
    this.looks = new Looks(backend, 'uvec4', this.store.looks.buffers[0]);
    this.narrow = viewShaderNumber5
      ? {
          corners: new Looks(backend, 'uint', this.store.vertices.buffers[0]),
          clusters: new Looks(backend, 'uvec4', this.store.clusters.buffers[0]),
        }
      : null;
    this.sources = {
      shapes: new Looks(backend, isPhone() ? 'uint' : 'float', shapes.buffers[0]),
      words: new Looks(backend, 'uint', words.buffers[0]),
      shown: new Looks(backend, 'uvec4', chooser.shown),
      standing: new Looks(backend, 'float', standing.buffers[0]),
      moving: new Looks(backend, 'float', this.motion),
      table: new Looks(backend, 'vec2', this.rows),
    };
  }
  static works(renderer) {
    const { device } = renderer.backend;
    return device !== undefined && device.limits.maxStorageBuffersPerShaderStage >= 8;
  }
  mesh(e, t, geometry, r) {
    const indirectOffset = e * 20;
    const mesh = new Mesh(geometry, t);
    geometry.setIndex(this.index);
    geometry.setIndirect(this.indirect, indirectOffset);
    geometry.setDrawRange(0, 3);
    geometry.boundingSphere = new Sphere(new Vector3(), 10000);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = true;
    mesh.layers.set(0);
    let o = false;
    const geometry2 = geometry;
    mesh.onBeforeShadow = (e, t, n, r) => {
      o = true;
      this.forShade(r);
      geometry2.indirectOffset = indirectOffset + 3200;
    };
    mesh.onAfterShadow = () => {
      o = false;
      geometry2.indirectOffset = indirectOffset;
    };
    mesh.onBeforeRender = (e, t, n) => {
      if (!o) {
        this.forView(n);
      }
    };
    this.meshes[e] = mesh;
    r.add(mesh);
    return mesh;
  }
  flagsOf(e) {
    return (this.channelFlags[e] ??=
      (this.material(formatsList[e]).side === 0 ? 256 : 0) |
      (this.material(formatsList[e]).userData.animated ? 0 : 512));
  }
  laters = [];
  later(mesh, t, n) {
    if (!this.options.aloft || isPhone()) {
      return;
    }
    const geometry = new BufferGeometry();
    const sample = new Mesh(geometry, t);
    for (const [key, attribute] of Object.entries(mesh.geometry.attributes)) {
      geometry.setAttribute(key, attribute);
    }
    geometry.setIndex(this.index);
    geometry.setIndirect(this.indirect, 3180);
    geometry.setDrawRange(0, 3);
    geometry.boundingSphere = mesh.geometry.boundingSphere;
    sample.name = solidNamesText + n;
    sample.frustumCulled = false;
    sample.matrixAutoUpdate = false;
    sample.receiveShadow = true;
    sample.visible = false;
    sample.renderOrder = mesh.renderOrder;
    sample.layers.set(0);
    Object.assign(sample.userData, {
      pulled: mesh.userData.pulled,
      owner: mesh.userData.owner,
    });
    sample.onBeforeRender = (e, t, n) => {
      this.forView(n);
    };
    mesh.parent.add(sample);
    this.laters.push({
      mesh,
      sample,
    });
  }
  redress() {
    const index = this.laters.findIndex((later) => solidNamesOf(later.sample.name));
    if (index < 0) {
      return;
    }
    const [{ mesh, sample }] = this.laters.splice(index, 1);
    mesh.material = sample.material;
    sample.removeFromParent();
  }
  get one() {
    return isPhone() || this.options.aloft === true;
  }
  dress() {
    const { sources, narrow } = this;
    const bufferAttribute = new BufferAttribute(new Uint32Array(), 2);
    const bufferAttribute2 = new BufferAttribute(new Float32Array(), 2);
    const bufferAttribute3 = new BufferAttribute(new Uint32Array(), 1);
    const bufferAttribute4 = new BufferAttribute(new Float32Array(3), 3);
    if (!narrow) {
      [bufferAttribute, bufferAttribute2, bufferAttribute3].forEach((at, column) => {
        at.count = this.room.vertices;
        this.attributes.push({
          at,
          column,
        });
      });
    }
    const pulled = narrow
      ? makeGroups2(this.looks, narrow.corners, narrow.clusters, sources.shown)
      : makeGroups(this.looks);
    this.plant();
    for (const e of [false, true]) {
      formatsList.forEach((name, index) => {
        const bufferGeometry = new BufferGeometry();
        if (narrow) {
          bufferGeometry.setAttribute('uv', bufferAttribute4);
        } else {
          bufferGeometry.setAttribute('place', bufferAttribute);
          bufferGeometry.setAttribute('uv', bufferAttribute2);
          bufferGeometry.setAttribute('key', bufferAttribute3);
        }
        bufferGeometry.setAttribute('position', bufferAttribute4);
        bufferGeometry.setAttribute('normal', bufferAttribute4);
        const mesh = this.mesh(
          index + (e ? count : 0),
          groupsOf3(this.material(name), e || (this.one && !(isPhone() && name === 'solid'))),
          bufferGeometry,
          this.scene,
        );
        mesh.name = name;
        mesh.userData.owner = 'tiles.' + name + (e ? '.fade' : '');
        mesh.userData.pulled = pulled;
        mesh.renderOrder = loadingTable2[name] ?? 0;
        mesh.static = true;
        mesh.updateMatrixWorld = () => {};
        mesh.castShadow = promise.has(name) && !e;
        if (!e) {
          this.later(mesh, groupsOf3(this.material(name), false), index);
        }
        if (mesh.castShadow) {
          mesh.layers.enable(3);
          mesh.layers.enable(4);
        }
      });
    }
  }
  listOf(home, material, pack, r, i) {
    this.home = home;
    const name = material.name;
    const layout3 = formatsList.includes(name) && this.material(name) === material ? null : r;
    let copy = this.copies.find(
      (copy) => copy.material === material && copy.layout === layout3 && copy.format === pack.key,
    );
    if (!copy) {
      const r = shapesOf2(material);
      copy = {
        list: kindsNumber4 + 2 * this.copies.length,
        material,
        layout: layout3,
        format: pack.key,
        flags:
          (material.side === 0 ? 256 : 0) |
          (r === null || r > 0.02 ? 0 : 512) |
          (material.userData.tips ? viewShaderNumber6 : 0),
      };
      if (copy.list + 2 > 160) {
        throw Error('more materials of props than there are lists: ' + material.name);
      }
      this.copies.push(copy);
      for (const r of [false, true]) {
        const bufferGeometry = new BufferGeometry();
        for (const [e, list] of [
          ['position', new Float32Array(3)],
          ['normal', new Float32Array(3)],
          ['uv', new Float32Array(2)],
          ['pulled ' + pack.key, new Float32Array(1)],
        ]) {
          bufferGeometry.setAttribute(e, new BufferAttribute(list, list.length));
        }
        if (layout3 === layout) {
          bufferGeometry.setAttribute('iAt', new BufferAttribute(new Float32Array(4), 4));
        }
        const mesh = this.mesh(
          copy.list + +!!r,
          (layout3 ?? layout2).wrap(material, r || this.one),
          bufferGeometry,
          home,
        );
        mesh.userData.pulled = pulledOf(this.sources, pack, layout3);
        mesh.name = 'props.' + material.name;
        mesh.userData.owner = mesh.name + (r ? '.fade' : '');
        mesh.renderOrder = (loadingTable2[material.name] ?? 0) + 0.5;
        mesh.userData.into = 0;
        if (!r) {
          this.later(mesh, (layout3 ?? layout2).wrap(material, false), copy.list);
        }
      }
    }
    if (i) {
      const mesh = this.meshes[copy.list];
      mesh.castShadow = true;
      for (const t of r === layout ? [3, 4] : [1, 2]) {
        mesh.layers.enable(t);
      }
    }
    return copy.list;
  }
  plant() {
    const { vertices, shapes, words, standing } = this.store;
    if (vertices.changed !== this.seenStore) {
      this.seenStore = vertices.changed;
      for (const { at, column } of this.attributes) {
        this.backend.get(at).buffer = vertices.buffers[column];
      }
    }
    const { sources, narrow } = this;
    if (narrow) {
      narrow.corners.buffer = vertices.buffers[0];
      narrow.clusters.buffer = this.store.clusters.buffers[0];
    }
    sources.shapes.buffer = shapes.buffers[0];
    sources.words.buffer = words.buffers[0];
    sources.standing.buffer = standing.buffers[0];
    sources.moving.buffer = this.motion;
    this.chooser.tables(standing.buffers[0], this.motion, this.rows);
  }
  short = false;
  refused = null;
  get roomier() {
    return !this.refused || this.store.fits(this.refused);
  }
  get full() {
    const { vertices, triangles } = this.store;
    return Math.max(vertices.space.used / vertices.space.size, triangles.space.used / (triangles.space.size * 0.95));
  }
  enter(pack, list) {
    const parcel = this.store.parcel(pack);
    this.short = !parcel;
    if (!parcel) {
      this.refused = makeRefused(pack);
      return null;
    }
    for (const r of list) {
      r.row = parcel.row;
      r.scale = pack.scale;
    }
    for (const run of pack.runs) {
      list[run.cell].runs.push({
        ...run,
        first: run.first + parcel.cluster,
      });
    }
    return parcel;
  }
  leave(e, t) {
    for (const e of t) {
      this.show(e, false);
    }
    this.store.free(e);
  }
  changed() {
    this.change++;
    this.copiesChanged++;
  }
  show(e, shown) {
    if (e.shown !== shown) {
      e.shown = shown;
      if (shown) {
        this.groups.push(e);
        this.lay(e);
      } else {
        this.groups.splice(this.groups.indexOf(e), 1);
      }
      this.altered(e);
    }
  }
  fade(e, share) {
    if (e.share !== share) {
      e.share = share;
      if (e.shown) {
        this.lay(e);
        this.change++;
      }
    }
  }
  cast(e, casts) {
    if (e.casts !== casts) {
      e.casts = casts;
      if (e.shown) {
        this.altered(e);
      }
    }
  }
  altered(e) {
    this.change++;
    const box = e.box;
    if (e.casts && e.runs.some((run) => run.casts !== bar.none)) {
      loading.changed(box[0], box[1], box[2], box[3], box[4], box[5]);
    }
  }
  lay(e) {
    const id = e.id * 8;
    const spots = this.spots;
    spots[id] = e.x0 - this.origin.x;
    spots[id + 1] = 0;
    spots[id + 2] = e.z0 - this.origin.z;
    spots[id + 3] = e.share;
    spots[id + 4] = e.row;
    spots[id + 5] = e.scale;
    this.dirtyFrom = Math.min(this.dirtyFrom, id);
    this.dirtyTo = Math.max(this.dirtyTo, id + 8);
  }
  wall(list) {
    const count = list.length / 5;
    const at = this.wallRoom.take(count);
    if (at < 0) {
      return {
        at: 0,
        n: 0,
      };
    }
    this.wallEnd = Math.max(this.wallEnd, at + count);
    this.chooser.wall(list, at, this.wallEnd);
    this.changed();
    return {
      at,
      n: count,
    };
  }
  unwall({ at, n }) {
    if (n) {
      this.wallRoom.give(at, n);
      this.changed();
      this.chooser.wall(new Float32Array(n * 5).fill(-1000000000), at, this.wallEnd);
    }
  }
  tell(e, t, n) {
    this.table[e * 2] = t;
    this.table[e * 2 + 1] = n;
    this.rowsFrom = Math.min(this.rowsFrom, e);
    this.rowsTo = Math.max(this.rowsTo, e + 1);
  }
  moves(e, t) {
    if (t * 4 > this.motion.size) {
      this.motion = this.device.createBuffer({
        label: 'city.moving',
        size: e.byteLength,
        usage: BUFFER_USE.storage | BUFFER_USE.to | BUFFER_USE.from,
      });
    }
    if (t) {
      this.device.queue.writeBuffer(this.motion, 0, e, 0, t);
      this.change++;
    }
    for (const copy of this.copies) {
      if (copy.layout !== layout) {
        const { userData } = this.meshes[copy.list];
        userData.into &= ~kindsNumber6;
      }
    }
  }
  dear(e) {
    return this.copies[(e - kindsNumber4) >> 1].material.name === 'water';
  }
  casts(e, t) {
    this.meshes[e].userData.into |= t;
  }
  ready() {
    const {
      camera,
      meshes,
      seen: { n },
    } = this;
    this.plant();
    if (this.home) {
      const elements = this.home.matrixWorld.elements;
      vector2.value.set(elements[12], elements[14]);
    }
    this.rowsTo &&=
      (this.device.queue.writeBuffer(
        this.rows,
        this.rowsFrom * 8,
        this.table,
        this.rowsFrom * 2,
        (this.rowsTo - this.rowsFrom) * 2,
      ),
      (this.rowsFrom = Infinity),
      0);
    if (meshes[0]) {
      camera.updateMatrixWorld();
      this.look(camera);
      for (let i = 0; i < 160; i++) {
        const mesh = meshes[i];
        if (mesh) {
          mesh.visible = n[i] > 0 || this.kept.n[i] > 0 || mesh.castShadow;
        }
      }
    }
  }
  drawn() {
    let e = 0;
    this.seen.n.forEach((t, index) => {
      if (t + this.kept.n[index]) {
        e++;
      }
    });
    return e;
  }
  update() {
    if (!this.meshes[0]) {
      this.dress();
    }
    if (this.laters.length) {
      this.redress();
    }
    const { x, z } = this.camera.position;
    const origin = this.origin;
    if (!(Math.abs(x - origin.x) < kindsNumber3 && Math.abs(z - origin.z) < kindsNumber3)) {
      const isNaN = Number.isNaN(origin.x);
      origin.set(Math.round(x / kindsNumber2) * kindsNumber2, 0, Math.round(z / kindsNumber2) * kindsNumber2);
      if (isNaN) {
        this.drawnAt.copy(origin);
      }
      for (let i = 0; i < kindsNumber4; i++) {
        const mesh = this.meshes[i];
        mesh.matrix.makeTranslation(origin.x, 0, origin.z);
        mesh.matrixWorld.copy(mesh.matrix);
      }
      for (const group of this.groups) {
        this.lay(group);
      }
      this.change++;
    }
    this.plant();
    this.dirtyTo &&=
      (this.device.queue.writeBuffer(
        this.chooser.groups,
        this.dirtyFrom * 4,
        this.spots,
        this.dirtyFrom,
        this.dirtyTo - this.dirtyFrom,
      ),
      (this.dirtyFrom = Infinity),
      0);
    vector3.value.subVectors(origin, this.drawnAt);
    const { groups } = this;
    for (const group of groups) {
      const box = group.box;
      const i = Math.max(box[0] - x, x - box[3], 0);
      const a = Math.max(box[2] - z, z - box[5], 0);
      group.distance = i * i + a * a;
    }
    for (let i = 1; i < groups.length; i++) {
      const group = groups[i];
      let n = i - 1;
      while (
        n >= 0 &&
        (groups[n].distance > group.distance || (groups[n].distance === group.distance && groups[n].id > group.id))
      ) {
        groups[n + 1] = groups[n];
        n--;
      }
      groups[n + 1] = group;
    }
  }
  same(camera, list, n = 0) {
    const elements = camera.matrixWorld.elements;
    const elements2 = camera.projectionMatrix.elements;
    let a = list[32] === this.change && list[33] === n;
    for (let i = 0; i < 16; i++) {
      if (list[i] !== elements[i] || list[16 + i] !== elements2[i]) {
        a = false;
      }
      list[i] = elements[i];
      list[16 + i] = elements2[i];
    }
    list[32] = this.change;
    list[33] = n;
    return a;
  }
  add(e, t, n, r, i, a) {
    this.bins.add(e, t, n, r, i, a);
  }
  flags(e) {
    const flagsOf = e < kindsNumber4 ? this.flagsOf(e % count) : this.copies[(e - kindsNumber4) >> 1].flags;
    return this.bins === this.shaded ? flagsOf & (512 | viewShaderNumber6) : flagsOf;
  }
  sees(e, t, n, r, i, a) {
    const { slack } = this;
    return isKinds(e - slack, t - slack, n - slack, r + slack, i + slack, a + slack);
  }
  looked = new Float64Array(16);
  look(camera) {
    const { groups } = this;
    const n = camera === this.camera;
    this.looked.set(camera.matrixWorld.elements);
    doKinds2(camera);
    this.bins = this.seen;
    this.bins.n.fill(0);
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      const box = group.box;
      if (
        group.share === 0 ||
        group.share <= -1 ||
        !isKinds(box[0], box[1], box[2], box[3], box[4], box[5]) ||
        (n && ctx.hidesBox(box[0], box[3], box[4], box[2], box[5]))
      ) {
        continue;
      }
      const count2 = group.share < 1 ? count : 0;
      for (const run of group.runs) {
        if (!promise2.has(formatsList[run.channel])) {
          this.add(count2 + run.channel, run, this.flagsOf(run.channel), 0, 1, 0);
        }
      }
      this.near.push(group);
    }
    for (let group = this.near.pop(); group; group = this.near.pop()) {
      for (const run of group.runs) {
        if (promise2.has(formatsList[run.channel])) {
          this.add((group.share < 1 ? count : 0) + run.channel, run, this.flagsOf(run.channel), 0, 1, 0);
        }
      }
    }
    for (const giver of this.givers) {
      if (!giver.keeps) {
        giver.view(this);
      }
    }
    this.keep(camera);
  }
  keep(camera) {
    const { keptAt } = this;
    const elements = camera.matrixWorld.elements;
    const keptLens = camera.projectionMatrix.elements[0] + camera.projectionMatrix.elements[5];
    const i = Math.max(
      Math.abs(elements[12] - keptAt[12]),
      Math.abs(elements[13] - keptAt[13]),
      Math.abs(elements[14] - keptAt[14]),
    );
    const a = elements[8] * keptAt[8] + elements[9] * keptAt[9] + elements[10] * keptAt[10];
    const o = elements[4] * keptAt[4] + elements[5] * keptAt[5] + elements[6] * keptAt[6];
    if (!(
      this.keptFor === this.copiesChanged &&
      i < 1 / 2 &&
      Math.min(a, o) > Math.cos(kindsNumber5) &&
      Math.abs(keptLens / this.keptLens - 1) < 0.01
    )) {
      keptAt.set(elements);
      this.keptFor = this.copiesChanged;
      this.keptLens = keptLens;
      doKinds2(camera, 1.12);
      this.bins = this.kept;
      this.bins.n.fill(0);
      this.slack = 1;
      for (const giver of this.givers) {
        if (giver.keeps) {
          giver.view(this);
        }
      }
      this.bins = this.seen;
      this.slack = 0;
    }
  }
  near = [];
  string(e, t) {
    const { list, first } = this.chooser;
    let i = 0;
    for (let i2 = 0; i2 < 160; i2++) {
      first[i2] = i / 4;
      for (let r = e; r; r = r === e ? t : null) {
        const e = r.n[i2];
        const list2 = r.data[i2];
        if (!(i + e > list.length)) {
          for (let i2 = 0; i2 < e; i2++) {
            list[i + i2] = list2[i2];
          }
          i += e;
        }
      }
    }
    first[160] = i / 4;
  }
  forView(camera) {
    if (this.same(camera, this.lastView, 0)) {
      return;
    }
    this.drawnAt.copy(this.origin);
    const elements = camera.matrixWorld.elements;
    let n = camera === this.camera;
    for (let i = 0; i < 16; i++) {
      if (elements[i] !== this.looked[i]) {
        n = false;
      }
    }
    if (!n) {
      this.look(camera);
    }
    this.string(this.seen, this.kept);
    this.run(camera, this.view, this.options.houses && ctx.on && camera === this.camera);
    if (this.asked > 0 || this.options.read) {
      this.readBack();
    }
  }
  run(e, t, n) {
    const renderTarget = this.renderer.getRenderTarget();
    const { width, height } = this.renderer.domElement;
    const {
      origin: { x, z },
    } = this;
    const elements = this.home?.matrixWorld.elements;
    this.chooser.run(
      e,
      t,
      {
        x,
        z,
        homeX: elements ? elements[12] : 0,
        homeZ: elements ? elements[14] : 0,
        width: renderTarget ? renderTarget.viewport.z : width,
        height: renderTarget ? renderTarget.viewport.w : height,
        reach: propNodesValue.value,
        now: propNodesValue2.value,
      },
      n,
      this.covered ? 3 : 0,
    );
  }
  forShade(camera) {
    const { layers } = camera;
    const piece = camera.userData.piece ?? 0;
    const isEnabled = layers.isEnabled(3) || layers.isEnabled(4);
    const i = !layers.isEnabled(3) && !layers.isEnabled(1);
    if (this.same(camera, this.lastShade, piece * 4 + (isEnabled ? 2 : 0) + +!!i)) {
      return;
    }
    doKinds2(camera);
    const bins = (this.bins = this.shaded);
    bins.n.fill(0);
    if (isEnabled) {
      for (const group of this.groups) {
        const box = group.box;
        if (group.casts && isKinds(box[0], box[1], box[2], box[3], box[4], box[5])) {
          for (const run of group.runs) {
            if (this.meshes[run.channel].castShadow && (run.casts === bar.all || (!i && run.casts === bar.near))) {
              this.add(run.channel, run, this.flagsOf(run.channel) & 512, 0, 1, 0);
            }
          }
        }
      }
    }
    for (const giver of this.givers) {
      giver.shade(this, piece, i);
    }
    if (isEnabled) {
      for (const copy of this.copies) {
        if (copy.layout !== layout2) {
          const { userData } = this.meshes[copy.list];
          userData.into = (userData.into & kindsNumber6) | (bins.n[copy.list] ? ~kindsNumber6 : 0);
        }
      }
    }
    this.string(bins, null);
    this.run(camera, this.shade, false);
  }
  readBack() {
    if (this.reading) {
      return;
    }
    this.reading = true;
    this.asked--;
    const commandEncoder = this.device.createCommandEncoder();
    commandEncoder.copyBufferToBuffer(this.chooser.draws, 0, this.back, 0, 6400);
    if (this.options.read) {
      commandEncoder.copyBufferToBuffer(this.chooser.tally, 0, this.back, 6400, 16);
    }
    this.device.queue.submit([commandEncoder.finish()]);
    this.back.mapAsync(1).then(
      () => {
        const e = new Uint32Array(this.back.getMappedRange());
        const array = this.indirect.array;
        array.set(e.subarray(0, 1600));
        this.written = e[1600];
        this.back.unmap();
        this.meshes.forEach((mesh, index) => {
          if (mesh) {
            mesh.geometry.drawRange.count = array[index * 5];
          }
        });
        this.reading = false;
      },
      () => {},
    );
  }
  stats() {
    this.asked = 2;
    const array = this.indirect.array;
    const fn = (t, n) => {
      let r = 0;
      for (let i = t; i < n; i++) {
        r += array[i * 5];
      }
      return Math.round(r / 3);
    };
    const { vertices, shapes, words, standing, triangles, clusters } = this.store;
    return {
      cityView: fn(0, kindsNumber4),
      copiesView: fn(kindsNumber4, 160),
      cityWritten: this.written,
      cityShade: fn(160, 320),
      cityTriangles: triangles.space.used,
      cityVertices: vertices.space.used,
      shapeVertices: shapes.space.used,
      shapeWords: words.space.used,
      copiesStood: standing.space.used,
      copyLists: this.copies.length,
      cityClusters: clusters.space.used,
      cityGroups: this.groups.length,
      cityGrown:
        vertices.changed + shapes.changed + words.changed + standing.changed + triangles.changed + clusters.changed,
    };
  }
}
const kindsArray = new Float64Array(16);
const kindsNumber7 = 1.01;
function doKinds2(camera, t = kindsNumber7) {
  const elements = camera.projectionMatrix.elements;
  const elements2 = camera.matrixWorld.elements;
  for (let i = 0; i < 4; i++) {
    const i2 = i >> 1;
    const a = i & 1 ? -1 : 1;
    const o = elements[3] * t + a * elements[i2];
    const s = elements[7] * t + a * elements[4 + i2];
    const c = elements[11] * t + a * elements[8 + i2];
    const l = elements[15] * t + a * elements[12 + i2];
    const u = i * 4;
    const d = elements2[0] * o + elements2[4] * s + elements2[8] * c;
    const f = elements2[1] * o + elements2[5] * s + elements2[9] * c;
    const p = elements2[2] * o + elements2[6] * s + elements2[10] * c;
    kindsArray[u] = d;
    kindsArray[u + 1] = f;
    kindsArray[u + 2] = p;
    kindsArray[u + 3] = l - (d * elements2[12] + f * elements2[13] + p * elements2[14]);
  }
}
function isKinds(box, box2, box3, box4, box5, box6) {
  for (let i = 0; i < 16; i += 4) {
    const s = kindsArray[i];
    const c = kindsArray[i + 1];
    const l = kindsArray[i + 2];
    if (s * (s > 0 ? box4 : box) + c * (c > 0 ? box5 : box2) + l * (l > 0 ? box6 : box3) + kindsArray[i + 3] < -0.001) {
      return false;
    }
  }
  return true;
}
