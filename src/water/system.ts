// @ts-nocheck
import { BufferAttribute, BufferGeometry, Mesh } from 'three/webgpu';
import { earcutOf } from '../core/earcut.ts';
import '../green/kit.ts';
import '../places/lookup.ts';
import { wavesOf, wavesValue } from './waves.ts';
import { readyWater } from './ready.ts';
import { solidNamesOf } from '../core/solid-names.ts';
const systemList = [420, 260];
const systemList2 = [90, 45];
const systemText = 'green/lakes.json';
let mesh = null;
let systemFlag = false;
let systemArray = new Float32Array();
const patch = {
  x: Infinity,
  z: Infinity,
  away: 1000000,
};
export const system = {
  name: 'water',
  needs: [systemText],
  async start(ctx) {
    ctx.materials.make('water.far', (ctx) => wavesOf(ctx, false));
    {
      const lakes = await ctx.files.json(systemText).catch(() => []);
      if (lakes.length) {
        addLakes(ctx, lakes);
      }
      return;
    }
  },
  ready: readyWater,
  frame(e, ctx) {
    const { x, y, z } = ctx.camera.position;
    const fn = ([e, t], n) => Math.min(1, Math.max(0, (n - e) / (t - e)));
    const o = fn(systemList2, y);
    const value = o && o * fn(systemList, systemOf2(x, z));
    wavesValue.value = value;
    if (systemFlag !== value > 0) {
      systemFlag = value > 0;
      if (mesh) {
        mesh.material = ctx.materials.get(systemFlag && solidNamesOf('water.idle') ? 'water' : 'water.far');
      }
    }
  },
};
function addLakes(ctx, lakes) {
  const mesh = new Mesh(systemOf4(lakes), ctx.materials.get('water.far'));
  mesh.name = 'lakes';
  mesh.matrixAutoUpdate = false;
  mesh.renderOrder = 5.9;
  ctx.scene.add(mesh);
}
function systemOf2(x, z) {
  if ((x - patch.x) ** 2 + (z - patch.z) ** 2 < 16) {
    return patch.away;
  }
  let n = Infinity;
  for (let i = 0; i < systemArray.length; i += 4) {
    const i2 = systemArray[i];
    const a = systemArray[i + 1];
    const o = systemArray[i + 2] - i2;
    const s = systemArray[i + 3] - a;
    const x2 = x - i2;
    const z2 = z - a;
    const u = Math.max(0, Math.min(1, (x2 * o + z2 * s) / (o * o + s * s || 1)));
    const x3 = x2 - o * u;
    const z3 = z2 - s * u;
    const p = x3 * x3 + z3 * z3;
    if (p < n) {
      n = p;
    }
  }
  patch.x = x;
  patch.z = z;
  return (patch.away = Math.sqrt(n));
}
function systemOf4(json) {
  const list = [];
  const list2 = [];
  for (const { y, rings, slope } of json) {
    const list3 = [];
    const holes = [];
    const count = list.length / 3;
    rings.forEach((ring, index) => {
      if (index) {
        holes.push(list3.length / 2);
      }
      for (const n of ring) {
        list3.push(n / 10);
      }
    });
    const list4 = earcutOf(list3, holes);
    for (let i = 0; i < list3.length; i += 2) {
      list.push(list3[i], slope ? slope[i / 2] / 100 : y / 100 - 0.4, list3[i + 1]);
    }
    for (let i = 0; i < list4.length; i += 3) {
      const [r, i2, a] = [list4[i], list4[i + 1], list4[i + 2]];
      const c =
        (list3[2 * i2] - list3[2 * r]) * (list3[2 * a + 1] - list3[2 * r + 1]) -
        (list3[2 * i2 + 1] - list3[2 * r + 1]) * (list3[2 * a] - list3[2 * r]);
      list2.push(count + r, count + (c < 0 ? i2 : a), count + (c < 0 ? a : i2));
    }
  }
  const count = list.length / 3;
  const geometry = new BufferGeometry();
  const list3 = new Int8Array(count * 4);
  const table = new Uint32Array(count * 3);
  for (let i = 0; i < count; i++) {
    list3[i * 4 + 1] = 127;
    table.set([4278190080, 4294967295, 7423], i * 3);
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(list), 3));
  geometry.setAttribute('normal', new BufferAttribute(list3, 4, true));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(count * 2), 2));
  geometry.setAttribute('look', new BufferAttribute(table, 3));
  geometry.setIndex(new BufferAttribute(new Uint32Array(list2), 1));
  geometry.computeBoundingSphere();
  return geometry;
}
