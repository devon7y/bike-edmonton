// @ts-nocheck
import '../../core/fast-hypot.ts';
import { BuildingFlag, Material, Style, schema } from '../../world/schema.ts';
import { letGo, letGoAll } from '../../core/let-go.ts';
import { makePacks, packsOf } from '../../world/packs.ts';
import { makeFile } from '../../world/world-file.ts';
import { makeCity } from './city.ts';

const cityWorkerNumber = 1024;
const cache = new Map();
self.onmessage = async ({ data }) => {
  try {
    for (const { key, bytes } of data.packs) {
      if (bytes) {
        cache.set(key, makeCityWorker(key, bytes));
      }
    }
    const all = await Promise.all(data.packs.map((pack) => cache.get(pack.key)));
    const byKey = new Map(all.map((walker) => [walker.px + ',' + walker.pz, walker]));
    const promise = new Set(data.packs.map((pack) => pack.key));
    for (const key of cache.keys()) {
      if (!promise.has(key)) {
        cache.delete(key);
      }
    }
    let walker;
    const a = (x, z) => {
      const r = Math.floor(x / cityWorkerNumber);
      const a = Math.floor(z / cityWorkerNumber);
      if (!(walker && walker.px === r && walker.pz === a)) {
        walker = byKey.get(r + ',' + a);
      }
      return walker ? packsOf(walker.ground, r * cityWorkerNumber, a * cityWorkerNumber, x, z) : 0;
    };
    const o = makeCityWorker2(all);
    const plate = makeCity(o, a, data.x0, data.z0, data.cell, data.sun);
    letGo(...Object.values(o));
    self.postMessage(plate, [plate.form.buffer, plate.look.buffer]);
  } catch (error) {
    cache.clear();
    self.postMessage({
      error: String(error),
    });
  }
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
async function makeCityWorker(text, bytes) {
  const n = await makePacks(bytes);
  const { t } = makeFile(n, schema);
  const buildings = t.buildings;
  const [px, pz] = text.split(',').map(Number);
  const list = [];
  for (let i = 0; i < buildings.rows; i++) {
    if (!(buildings.flags[i] & BuildingFlag.HasParts)) {
      list.push(i);
    }
  }
  let g = 0;
  let _ = 0;
  for (const e of list) {
    for (let ring = buildings.ring[e]; ring < buildings.ring[e + 1]; ring++) {
      g++;
      _ += t.rings.point[ring + 1] - t.rings.point[ring];
    }
  }
  const xz = new Float32Array(_ * 2);
  const ring = new Uint32Array(g + 1);
  const house = new Uint32Array(list.length + 1);
  const top = new Float32Array(list.length);
  const look = new Uint8Array(list.length * 4);
  g = _ = 0;
  list.forEach((e, index) => {
    for (let ring2 = buildings.ring[e]; ring2 < buildings.ring[e + 1]; ring2++) {
      for (let point = t.rings.point[ring2]; point < t.rings.point[ring2 + 1]; point++, _++) {
        xz[_ * 2] = t.ringPoints.xz[point * 2] / 100;
        xz[_ * 2 + 1] = t.ringPoints.xz[point * 2 + 1] / 100;
      }
      ring[++g] = _;
    }
    house[index + 1] = g;
    top[index] = (buildings.baseY[e] + buildings.top[e] + buildings.roofH[e] / 2) / 100;
    const n = buildings.wall[e] === Material.Glass || buildings.style[e] === Style.GlassTower;
    const a = Math.imul(buildings.id[e], 2654435761) >>> 25;
    look.set(
      [buildings.wallRGB[e * 3], buildings.wallRGB[e * 3 + 1], buildings.wallRGB[e * 3 + 2], n ? 128 + a : a],
      index * 4,
    );
  });
  letGo(n);
  letGoAll(t, t.terrain.y);
  return {
    px,
    pz,
    ground: t.terrain.y,
    houses: {
      xz,
      ring,
      house,
      top,
      look,
    },
  };
}
function makeCityWorker2(all) {
  const fn = (fn) => all.reduce((sum, pipes) => sum + fn(pipes.houses), 0);
  const xz = new Float32Array(fn((e) => e.xz.length));
  const ring = new Uint32Array(fn((e) => e.ring.length - 1) + 1);
  const house = new Uint32Array(fn((houses) => houses.house.length - 1) + 1);
  const top = new Float32Array(fn((e) => e.top.length));
  const look = new Uint8Array(fn((e) => e.look.length));
  let s = 0;
  let c = 0;
  let l = 0;
  for (const { houses } of all) {
    xz.set(houses.xz, s * 2);
    top.set(houses.top, l);
    look.set(houses.look, l * 4);
    for (let i = 1; i < houses.ring.length; i++) {
      ring[c + i] = houses.ring[i] + s;
    }
    for (let i = 1; i < houses.house.length; i++) {
      house[l + i] = houses.house[i] + c;
    }
    s += houses.xz.length / 2;
    c += houses.ring.length - 1;
    l += houses.house.length - 1;
  }
  return {
    xz,
    ring,
    house,
    top,
    look,
  };
}
