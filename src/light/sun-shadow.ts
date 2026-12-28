// @ts-nocheck
import {
  DepthTexture,
  FloatType,
  Layers,
  Matrix4,
  Mesh,
  NearestFilter,
  NodeMaterial,
  PlaneGeometry,
  RedFormat,
  RenderTarget,
  RendererUtils,
  RepeatWrapping,
  ShadowBaseNode,
  UnsignedByteType,
  UnsignedShortType,
  Vector3,
  Vector4,
} from 'three/webgpu';
import {
  Fn,
  If,
  float,
  mix,
  normalView,
  normalViewGeometry,
  positionGeometry,
  positionView,
  renderGroup,
  screenCoordinate,
  uniform,
  uniformArray,
  vec4,
  wgslFn as wgslFn3,
} from 'three/tsl';
import { loading, loadingTable } from '../core/loading.ts';
import { Camera, Frame, ShadowFrame } from './shadow-frame.ts';
import { doShadowPasses } from './shadow-passes.ts';
import { makeSunTap } from './sun-tap.ts';
import { SunLows } from './sun-lows.ts';

const sunShadowOf = (...e) => {
  const layers = new Layers();
  layers.disableAll();
  for (const n of e) {
    layers.enable(n);
  }
  return layers;
};
const sunShadowValue = sunShadowOf(3);
const sunShadowValue2 = sunShadowOf(4);
const sunShadowValue3 = sunShadowOf(3, 4);
const sunShadowValue4 = sunShadowOf(1);
const sunShadowValue5 = sunShadowOf(2);
const sunShadowNumber = 4;
const sunShadowNumber2 = 0.3;
export class SunShadow extends ShadowBaseNode {
  frame = new Frame();
  squares;
  target;
  places;
  plans;
  shifts;
  corners;
  on = uniform(1).setGroup(renderGroup);
  far = uniform(1).setGroup(renderGroup);
  turn = uniform(new Matrix4()).setGroup(renderGroup);
  ahead = new Vector3();
  seen = 0;
  made = 0;
  primed = 0;
  count = 0;
  drawnFor = -1;
  busy = false;
  covered = true;
  world = null;
  clock = null;
  hurry = false;
  wipe;
  plan;
  eye;
  beyond = null;
  maps;
  lows;
  camera = new Camera();
  fine;
  parts = Array.from(
    {
      length: 12,
    },
    () => ({
      square: 0,
      rect: {
        u0: 0,
        v0: 0,
        u1: 0,
        v1: 0,
      },
    }),
  );
  constructor(directionalLight, plan, eye, renderer) {
    super(directionalLight);
    this.plan = plan;
    this.eye = eye;
    this.frame.window = plan.window === true;
    const reversed = renderer.reversedDepthBuffer === true;
    const count = plan.cascades.length;
    const fn = (e) => uniformArray(e, 'vec4').setGroup(renderGroup);
    this.squares = plan.cascades.map((cascade) => new ShadowFrame(cascade, plan.size));
    this.target = this.map('sun', plan.size, count + plan.moving);
    doShadowPasses(renderer, this.target);
    this.places = this.squares.map(() => new Vector4());
    this.plans = this.squares.map((square) => new Vector4(square.texel, square.sure, 0, 1));
    this.shifts = this.squares.map(() => new Vector4());
    this.corners = this.squares.map(() => ({
      u: 0,
      v: 0,
      seen: false,
    }));
    const { device } = renderer.backend;
    this.lows =
      count > 3 && (device?.limits.maxSampledTexturesPerShaderStage ?? 0) > 16
        ? new SunLows(this.target.depthTexture, count - 1, plan.size, reversed)
        : null;
    this.maps = {
      depth: this.target.depthTexture,
      moving: plan.moving,
      size: plan.size,
      count,
      reversed,
      steps: plan.window ? 65535 : 0,
      quads: renderer.backend.isWebGPUBackend === true,
      seek: plan.seek,
      read: plan.read,
      place: fn(this.places),
      plan: fn(this.plans),
      shift: fn(this.shifts),
      ...(this.lows
        ? {
            lows: this.lows.at,
          }
        : {}),
    };
    const material = new NodeMaterial();
    material.name = 'sun wipe';
    material.depthFunc = +!reversed;
    material.side = 2;
    material.fog = false;
    material.allowOverride = false;
    material.vertexNode = vec4(positionGeometry.xy, +!reversed, 1);
    material.fragmentNode = vec4(0, 0, 0, 1);
    this.wipe = new Mesh(new PlaneGeometry(2, 2), material);
    this.wipe.name = 'sun wipe';
    this.wipe.frustumCulled = false;
    this.wipe.castShadow = true;
    this.wipe.renderOrder = -1000000;
    this.wipe.visible = false;
    this.wipe.layers.set(3);
    this.wipe.layers.enable(4);
    this.fine = plan.cascades.map((cascade, index) => (index === 0 ? 'close' : index < plan.near ? 'near' : 'wide'));
    this.turn.onRenderUpdate((ctx, t) =>
      t.value
        .multiplyMatrices(
          this.frame.into,
          matrix4.makeTranslation(
            -this.eye.matrixWorld.elements[12],
            -this.eye.matrixWorld.elements[13],
            -this.eye.matrixWorld.elements[14],
          ),
        )
        .multiply(ctx.camera.matrixWorld),
    );
  }
  map(name, t, depth) {
    const depthTexture = new DepthTexture(
      t,
      t,
      this.plan.window ? UnsignedShortType : FloatType,
      undefined,
      RepeatWrapping,
      RepeatWrapping,
      NearestFilter,
      NearestFilter,
      undefined,
      undefined,
      depth,
    );
    depthTexture.name = name;
    depthTexture.compareFunction = null;
    const renderTarget = new RenderTarget(t, t, {
      depth,
      format: RedFormat,
      type: UnsignedByteType,
      depthTexture,
      magFilter: NearestFilter,
      minFilter: NearestFilter,
      generateMipmaps: false,
    });
    renderTarget.texture.name = name + ' (unused)';
    return renderTarget;
  }
  setBeyond(beyond) {
    this.beyond = beyond;
  }
  renew() {
    for (const square of this.squares) {
      square.stale = true;
    }
  }
  get settled() {
    return !this.on.value || this.squares.every((square) => square.idle || (!square.stale && !square.waiting));
  }
  changes() {
    const { boxes } = loading;
    const version = loading.version - this.seen;
    if (version) {
      this.seen = loading.version;
      if (version !== boxes.length / 6) {
        this.renew();
      } else {
        for (let i = 0; i < boxes.length; i += 6) {
          this.changed(boxes, i);
        }
      }
      boxes.length = 0;
    }
  }
  changed(list, t) {
    const { side, rise } = this.frame;
    const fn = (n) =>
      Math.min(n.x * list[t], n.x * list[t + 3]) +
      Math.min(n.y * list[t + 1], n.y * list[t + 4]) +
      Math.min(n.z * list[t + 2], n.z * list[t + 5]);
    const fn2 = (n) =>
      Math.max(n.x * list[t], n.x * list[t + 3]) +
      Math.max(n.y * list[t + 1], n.y * list[t + 4]) +
      Math.max(n.z * list[t + 2], n.z * list[t + 5]);
    const o = fn(side);
    const s = fn2(side);
    const c = fn(rise);
    const l = fn2(rise);
    for (const square of this.squares) {
      if (!square.stale) {
        square.touch({
          u0: o / square.texel,
          u1: s / square.texel,
          v0: -l / square.texel,
          v1: -c / square.texel,
        });
      }
    }
  }
  place(e) {
    const { frame, squares, ahead, plan } = this;
    const worldPosition = this.eye.getWorldPosition(vector3);
    const elements = this.eye.matrixWorld.elements;
    const s = Math.max(0, worldPosition.y - e - 12);
    const element = Math.max(0.25, elements[9] / Math.max(0.001, Math.hypot(elements[8], elements[10])));
    const l = Math.min(s / element, 3 * s);
    const set = vector3_2.set(worldPosition.x, worldPosition.y - s, worldPosition.z);
    ahead.set(-elements[8], 0, -elements[10]);
    if (ahead.lengthSq() > 0.000001) {
      ahead.normalize();
    }
    this.on.value = +(this.light.color.r > 0.001);
    this.changes();
    if (loading.making === 0 && loading.made !== this.made) {
      this.made = loading.made;
      this.renew();
    }
    this.count++;
    if (!this.on.value) {
      this.renew();
      return;
    }
    const d = worldPosition.dot(frame.side);
    const f = worldPosition.dot(frame.rise);
    const p = worldPosition.dot(frame.sun);
    let change = false;
    for (let i = 0; i < squares.length; i++) {
      const square = squares[i];
      square.idle = s > square.plan.reach + (i >= plan.near ? 900 : 0);
      if (square.idle) {
        square.stale = true;
      }
      if (this.covered && this.count % squares.length === i) {
        square.stale = true;
      }
      if (!square.idle || this.covered) {
        square.follow(frame, set, ahead, l);
        if (this.hurry) {
          while (square.change(true)) {}
        } else if (i < plan.near || (!change && (i - plan.near) % 2 == this.count % 2) || square.waits) {
          change = square.change(false) && i >= plan.near;
        }
        if (square.crowded || (square.due.length && (loading.making > 0 || this.primed < sunShadowNumber))) {
          square.stale = true;
          square.follow(frame, set, ahead, l);
        }
      }
      this.places[i].set(
        square.cu * square.texel - d,
        -square.cv * square.texel - f,
        square.top - p,
        0.5 / square.plan.half,
      );
      this.plans[i].z = square.idle ? 0 : square.plan.reach + (i >= plan.near ? 2.5 * s : 0);
      this.plans[i].w = frame.range;
      this.shifts[i].x = square.column(d / square.texel) / square.size;
      this.shifts[i].y = square.row(-f / square.texel) / square.size;
    }
    if (this.primed < sunShadowNumber) {
      squares[squares.length - 1].corner();
    } else if (loading.warming) {
      for (const e of [0, Math.min(2, squares.length - 1)]) {
        if (!squares[e].due.length) {
          squares[e].corner();
        }
      }
    }
    for (let i = 0; i < plan.moving; i++) {
      const square = squares[i];
      const corner = this.corners[i];
      corner.seen =
        (!square.idle || this.covered || loading.warming) &&
        (i < (plan.brisk ?? plan.near) || this.count % 2 == 0 || square.moved || this.covered || this.hurry);
      if (corner.seen) {
        corner.u = Math.round(square.cu - square.size / 2);
        corner.v = Math.round(square.cv - square.size / 2);
      }
      this.shifts[i].z = (d / square.texel - corner.u) / square.size;
      this.shifts[i].w = (-f / square.texel - corner.v) / square.size;
    }
    this.publish();
  }
  publish() {
    const { squares, corners, parts, fine, plan } = this;
    const { pieces } = loadingTable;
    const count = squares.length - 1;
    if (!(loadingTable.side.equals(this.frame.side) && loadingTable.rise.equals(this.frame.rise))) {
      loadingTable.side.copy(this.frame.side);
      loadingTable.rise.copy(this.frame.rise);
      loadingTable.turns++;
    }
    for (const piece of pieces) {
      piece.on = false;
    }
    const fn = (t, square, rect, c) => {
      const piece = pieces[t];
      const { rect: rect2 } = parts[t];
      const texel = squares[square].texel;
      parts[t].square = square;
      rect2.u0 = rect.u0;
      rect2.v0 = rect.v0;
      rect2.u1 = rect.u1;
      rect2.v1 = rect.v1;
      piece.fine = fine[square];
      piece.on = !c || count < 3 || square < count;
      piece.left = rect.u0 * texel;
      piece.right = rect.u1 * texel;
      piece.low = -rect.v1 * texel;
      piece.high = -rect.v0 * texel;
    };
    for (let i = 0; i < plan.moving; i++) {
      const { u, v, seen } = corners[i];
      const { size } = squares[i];
      if (!seen) {
        continue;
      }
      const size2 = squares[i].idle && !this.covered ? 16 : size;
      rect.u0 = u;
      rect.v0 = v;
      rect.u1 = u + size2;
      rect.v1 = v + size2;
      fn(i, i, rect, false);
    }
    this.next = 3;
    for (let i = 0; i <= count; i++) {
      for (const n of squares[i].due) {
        if (this.next === 12) {
          return;
        }
        fn(this.next++, i, n, true);
      }
    }
  }
  next = 3;
  updateBefore(ctx) {
    const renderer = ctx.renderer;
    const world = this.world ?? ctx.scene;
    if (
      this.busy ||
      this.drawnFor === this.count ||
      renderer._isPreCompiling ||
      ((this.drawnFor = this.count), !this.on.value)
    ) {
      return;
    }
    this.busy = true;
    const resetRendererAndSceneState2 = resetRendererAndSceneState(renderer, world);
    const name = world.name;
    const matrixWorldAutoUpdate = world.matrixWorldAutoUpdate;
    world.matrixWorldAutoUpdate = false;
    const { children } = world;
    world.children = this.throwers(children);
    world.overrideMaterial = this.getShadowMaterial();
    world.name = 'sun shadow';
    renderer.setRenderObjectFunction(sunShadowOf4(renderer, this.camera));
    const { clock } = this;
    const clock2 = clock?.value ?? 0;
    if (clock) {
      clock.value = 0;
    }
    for (let i = 3; i < this.next; i++) {
      const { square, rect } = this.parts[i];
      const square2 = this.squares[square];
      this.draw(
        i,
        square,
        square2,
        rect,
        square < this.plan.near ? sunShadowValue : square2.texel < sunShadowNumber2 ? sunShadowValue3 : sunShadowValue2,
        square2.isWhole(rect) && !this.covered,
        renderer,
        world,
      );
      square2.due.shift();
    }
    if (clock) {
      clock.value = clock2;
    }
    if (this.lows) {
      renderer.setRenderObjectFunction(null);
      for (let i = 3; i < this.next; i++) {
        const { square, rect } = this.parts[i];
        const square2 = this.squares[square];
        if (square === this.squares.length - 1) {
          this.lows.draw(renderer, square2.column(rect.u0), square2.row(rect.v0), rect.u1 - rect.u0, rect.v1 - rect.v0);
        }
      }
      renderer.setRenderObjectFunction(sunShadowOf4(renderer, this.camera));
    }
    this.next = 3;
    if (this.primed < sunShadowNumber && loading.making === 0) {
      this.primed++;
    }
    for (let i = 0; i < this.plan.moving; i++) {
      if (this.corners[i].seen) {
        this.draw(
          i,
          this.squares.length + i,
          this.squares[i],
          this.parts[i].rect,
          i < this.plan.near ? sunShadowValue4 : sunShadowValue5,
          true,
          renderer,
          world,
        );
      }
    }
    world.name = name;
    world.children = children;
    world.matrixWorldAutoUpdate = matrixWorldAutoUpdate;
    restoreRendererAndSceneState(renderer, world, resetRendererAndSceneState2);
    this.busy = false;
  }
  casting = [];
  known = 0;
  listed = -1 / 0;
  told = -1;
  gone = 0;
  throwers(list) {
    if (
      list.length === this.known &&
      loading.version === this.told &&
      loading.left === this.gone &&
      this.count - this.listed < 30
    ) {
      return this.casting;
    }
    this.known = list.length;
    this.listed = this.count;
    this.told = loading.version;
    this.gone = loading.left;
    this.casting.length = 0;
    for (const t of list) {
      let e = false;
      t.traverse((mesh) => {
        e ||= mesh.castShadow;
      });
      if (e) {
        this.casting.push(t);
      }
    }
    return this.casting;
  }
  draw(piece, t, square, rect, i, autoClear, renderer, s) {
    const camera = this.camera;
    const { target } = this;
    const { viewport } = target;
    camera.aim(this.frame, square.top, rect, square.texel);
    camera.layers.mask = i.mask;
    camera.userData.piece = piece;
    camera.userData.all = this.covered || loading.warming;
    if (autoClear) {
      viewport.set(0, 0, square.size, square.size);
    } else {
      viewport.set(square.column(rect.u0), square.row(rect.v0), rect.u1 - rect.u0, rect.v1 - rect.v0);
    }
    this.wipe.visible = !autoClear;
    renderer.autoClear = autoClear;
    renderer.setRenderTarget(target, t);
    renderer.render(s, camera);
    this.wipe.visible = false;
  }
  setup(e) {
    const turn = this.turn;
    let n = byKey.get(e);
    if (!n) {
      byKey.set(e, (n = makeSunTap(this.maps)));
    }
    const fn = n;
    return Fn(() => {
      this.setupShadowPosition(e);
      const xyz = turn.mul(sunShadowOf2(positionView, 1)).xyz.toVar();
      const xyz2 = turn.mul(sunShadowOf2(normalViewGeometry, 0)).xyz.toVar();
      const float2 = float(0).toVar();
      const float3 = float(0).toVar();
      const beyond = this.beyond ? this.beyond().toVar() : null;
      If(turn.mul(sunShadowOf2(normalView, 0)).xyz.z.greaterThan(0), () => {
        const e = fn(xyz, xyz2, xyz.length()).toVar();
        float2.assign(e.x);
        float3.assign(e.y.sub(1));
        if (beyond) {
          If(e.y.lessThan(0.5), () => {
            float2.assign(mix(float(1), beyond, this.far));
          });
        }
      });
      return this.maps.quads ? sunShadowOf3(float2, float3, xyz, xyz2) : float2;
    })();
  }
  dispose() {
    this.target.dispose();
    this.lows?.dispose();
  }
}
const { resetRendererAndSceneState, restoreRendererAndSceneState } = RendererUtils;
const sunShadowOf2 = (positionView, t) => vec4(positionView, t);
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const matrix4 = new Matrix4();
const rect = {
  u0: 0,
  v0: 0,
  u1: 0,
  v1: 0,
};
const wgslFn = wgslFn3('fn sunAcross(v: vec4f) -> vec4f { return dpdxFine(v); }');
const wgslFn2 = wgslFn3('fn sunAlong(v: vec4f) -> vec4f { return dpdyFine(v); }');
const byKey = new WeakMap();
let sunShadowFlag = false;
const seen = new WeakSet();
const byKey2 = new WeakMap();
function sunShadowOf3(float2, float3, xyz, xyz2) {
  const mod = screenCoordinate.xy.floor().mod(2).mul(-2).add(1).toVar();
  const fn = (fn, i, a) => {
    const o = fn({
      v: vec4(xyz, i),
    }).toVar();
    const s = fn({
      v: vec4(xyz2, float3),
    }).toVar();
    const c = o.xyz.length().toVar();
    const lessThanEqual = o.xyz.dot(xyz2).abs().lessThan(c.mul(0.15)).and(s.xyz.length().lessThan(0.3));
    const u = float3.max(float3.add(s.w.mul(a))).smoothstep(c.mul(0.8), c.mul(2.5));
    return i.add(
      o.w
        .mul(a)
        .mul(0.5)
        .mul(lessThanEqual.select(u, float(0))),
    );
  };
  const o = fn(wgslFn, float2, mod.x).toVar();
  return fn(wgslFn2, o, mod.y);
}
function doSunShadow(overrideMaterial) {
  if (seen.has(overrideMaterial)) {
    return;
  }
  seen.add(overrideMaterial);
  let side = overrideMaterial.side;
  Object.defineProperty(overrideMaterial, 'side', {
    configurable: true,
    enumerable: true,
    get: () => (sunShadowFlag ? 2 : side),
    set: (e) => {
      side = e;
    },
  });
}
function sunShadowOf4(renderer, camera) {
  let n = byKey2.get(camera);
  if (!n) {
    n = (mesh, world, i, a, meshStandardMaterial, s, ...c) => {
      if (!mesh.castShadow) {
        return;
      }
      const { into } = mesh.userData;
      const { piece, all } = camera.userData;
      if (into !== undefined && !all && !(into & (1 << piece))) {
        return;
      }
      const overrideMaterial = world.overrideMaterial;
      doSunShadow(overrideMaterial);
      sunShadowFlag = piece >= 3 && meshStandardMaterial.shadowSide === null;
      mesh.onBeforeShadow(renderer, mesh, i, camera, a, overrideMaterial, s);
      renderer.renderObject(mesh, world, i, a, meshStandardMaterial, s, ...c);
      sunShadowFlag = false;
      mesh.onAfterShadow(renderer, mesh, i, camera, a, world.overrideMaterial, s);
    };
    byKey2.set(camera, n);
  }
  return n;
}
