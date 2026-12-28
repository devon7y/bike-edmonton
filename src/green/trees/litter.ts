// @ts-nocheck
import {
  BufferAttribute,
  BufferGeometry,
  Euler,
  Matrix4,
  MeshStandardNodeMaterial,
  Quaternion,
  Vector3,
} from 'three/webgpu';
import { texture, uv, vec4 } from 'three/tsl';
import { leafCardsOf, leafCardsTable } from './leaf-cards.ts';
import { keys } from './keys.ts';

const count = 72;
const litterNumber = 26;
const litterTable = {
  ginkgo: 0.07,
  plane: 0.17,
  maple: 0.12,
  oak: 0.13,
  pear: 0.075,
  oval: 0.08,
};
export class Litter {
  sets;
  near = [];
  random;
  due = 0;
  leaves = new Float32Array(648).fill(-1);
  row = new Int16Array(count).fill(-1);
  m = new Matrix4();
  q = new Quaternion();
  e = new Euler();
  p = new Vector3();
  s = new Vector3();
  constructor(ctx, sprays) {
    this.random = ctx.random('falling leaves');
    ctx.materials.make('trees.falling', () => {
      const meshStandardMaterial = new MeshStandardNodeMaterial();
      const texture2 = texture(sprays, uv());
      meshStandardMaterial.name = 'trees.falling';
      meshStandardMaterial.side = 2;
      meshStandardMaterial.roughness = 0.75;
      meshStandardMaterial.colorNode = vec4(texture2.rgb, 1);
      meshStandardMaterial.maskNode = texture2.a.greaterThan(0.5);
      return meshStandardMaterial;
    });
    this.sets = keys.map((key) =>
      ctx.props.moving(
        'falling.' + key,
        [
          {
            to: 34,
            parts: [
              {
                geometry: geometryOf(key),
                material: ctx.materials.get('trees.falling'),
                shadow: 'none',
              },
            ],
          },
        ],
        count,
      ),
    );
  }
  tile(tile, t) {
    const index = this.near.findIndex((t) => t.tile === tile);
    if (index >= 0) {
      this.near.splice(index, 1);
    }
    if (t !== 'out' && tile.lod === 0) {
      for (const tree of tile.kept.trees ?? []) {
        if (tree.crowns) {
          this.near.push({
            tile,
            crowns: tree.crowns,
          });
        }
      }
    }
  }
  begin(e, t, n) {
    if (!this.near.length) {
      return false;
    }
    const { crowns } = this.near[Math.floor(this.random() * this.near.length)];
    const i = Math.floor(this.random() * (crowns.length / 5)) * 5;
    const leaves = this.leaves;
    const o = e * 9;
    if (Math.hypot(crowns[i] - t, crowns[i + 2] - n) > litterNumber) {
      return false;
    }
    const random = this.random() * 6.283;
    const c = 2.6 * Math.sqrt(this.random());
    const crown = crowns[i + 3];
    leaves[o] = crowns[i] + Math.cos(random) * c;
    leaves[o + 1] = crowns[i + 1] + crown * (0.4 + 0.45 * this.random());
    leaves[o + 2] = crowns[i + 2] + Math.sin(random) * c;
    leaves[o + 3] = crowns[i + 1];
    leaves[o + 4] = crowns[i + 4];
    leaves[o + 5] = 1.5 + this.random() * 3;
    leaves[o + 6] = this.random() * 6.283;
    leaves[o + 7] = 0.75 + this.random() * 0.6;
    leaves[o + 8] = 0.8 + this.random() * 0.4;
    return true;
  }
  frame(e, t) {
    const leaves = this.leaves;
    const { camera, clock, sky } = t;
    const element = camera.matrixWorld.elements[12];
    const element2 = camera.matrixWorld.elements[14];
    const c = clock.paused ? 0 : Math.min(e, 0.1) * clock.rate;
    const now = clock.now;
    for (const set of this.sets) {
      set.count = 0;
    }
    this.due = Math.min(1.5, this.due + c * 5);
    for (; this.due >= 1; this.due--) {
      const e = Math.floor(this.random() * count);
      if (leaves[e * 9 + 4] < 0) {
        for (let i = 0; i < 8 && !this.begin(e, element, element2); i++) {}
      }
    }
    for (let i = 0; i < count; i++) {
      const t = i * 9;
      const leaf = leaves[t + 4];
      if (leaf < 0) {
        this.row[i] = -1;
        continue;
      }
      const leaf2 = leaves[t + 6];
      const u = now * leaves[t + 5] * 0.9 + leaf2;
      leaves[t] += (sky.wind.x * 0.35 + Math.cos(u) * 0.55) * c;
      leaves[t + 2] += (sky.wind.z * 0.35 + Math.sin(u * 0.83) * 0.55) * c;
      leaves[t + 1] -= leaves[t + 7] * (0.7 + 0.4 * Math.sin(u * 2)) * c;
      if (leaves[t + 1] < leaves[t + 3] + 0.1 || Math.hypot(leaves[t] - element, leaves[t + 2] - element2) > 34) {
        leaves[t + 4] = -1;
        this.row[i] = -1;
        continue;
      }
      const set = this.sets[leaf];
      const f = set.count++;
      const p = litterTable[keys[leaf]] * leaves[t + 8];
      this.e.set(Math.sin(u) * 1.1 + leaf2, leaf2 * 3 + now * 0.6, Math.cos(u * 0.9) * 0.9 + now * leaves[t + 5] * 0.4);
      this.m.compose(
        this.p.set(leaves[t], leaves[t + 1], leaves[t + 2]),
        this.q.setFromEuler(this.e),
        this.s.setScalar(p),
      );
      set.set(f, this.m);
      if (this.row[i] !== f) {
        set.jump(f);
        this.row[i] = f;
      }
    }
    for (const set of this.sets) {
      set.commit();
    }
  }
}
function geometryOf(e) {
  const geometry = new BufferGeometry();
  const n = leafCardsOf('litter');
  const r = leafCardsTable[e][0];
  const i = ((n % 4) + ((r % 4) + 0.02) / 4) / 4;
  const a = 1 - (Math.floor(n / 4) + (Math.floor(r / 4) + 0.98) / 4) / 8;
  const list = [];
  const list2 = [];
  const list3 = [];
  for (let i2 = 0; i2 < 2; i2++) {
    for (let i3 = 0; i3 < 3; i3++) {
      list.push(i3 / 2 - 0.5, i3 === 1 ? 0 : 0.13, i2 - 0.5);
      list2.push((1 - i3) * 60, 110, 0, 0);
      list3.push(i + (i3 / 2) * 0.06, a + i2 * 0.03);
    }
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(list), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(list2), 4, true));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(list3), 2));
  geometry.setIndex(new BufferAttribute(new Uint16Array([0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2]), 1));
  return geometry;
}
