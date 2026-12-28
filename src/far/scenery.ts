// @ts-nocheck
import { randomOf3 } from '../core/random.ts';
import { Run3 } from '../core/cull/run.ts';
import { makeOut } from '../core/make/make.ts';
import { allPlacesOf } from '../places/all-places.ts';
import { wallsValue } from '../surfaces/walls.ts';
import { namesValue } from '../surfaces/names.ts';
import { bays } from './wall-lists.ts';
import { numbersOf } from './numbers.ts';
import { crownsOf3 } from './crowns.ts';

const sceneryNumber = 0.0022;
const sceneryNumber2 = 0.06;
const sceneryList = [1.5, 3.9, 0.94, 0.9];
const sceneryList2 = [2.3, 3.7, 0.48, 0.55];
const pattern = /^(brick|stone|terracotta|stucco|concrete|panel)/;
const sceneryNumber3 = 14;
function sceneryOf(value, fn, n, seed) {
  let a = 0;
  const { position, normal, look, index } = value;
  const d = value.channel === 'glass';
  const byKey = new Map();
  for (let i = 0; i < value.corners; i += 3) {
    const [h, g, v] = [index[i], index[i + 1], index[i + 2]];
    const x = (position[h * 3] + position[g * 3] + position[v * 3]) / 3;
    const x2 = (position[h * 3 + 2] + position[g * 3 + 2] + position[v * 3 + 2]) / 3;
    if (!Number.isFinite(x + x2)) {
      a++;
      continue;
    }
    const position2 = Math.min(position[h * 3 + 1], position[g * 3 + 1], position[v * 3 + 1]);
    const position3 = Math.max(position[h * 3 + 1], position[g * 3 + 1], position[v * 3 + 1]);
    const C = fn(x, x2);
    const stand = n ?? numbersOf(crownsOf3(x), crownsOf3(x2));
    C.stand = stand;
    C.seed = seed;
    const fn2 = (t) => {
      const look2 = look[t * 3];
      const look3 = look[t * 3 + 1];
      const a = wallsValue[look2 & 255];
      const u = namesValue[look2 & 255];
      const p = 0.4 + 0.6 * ((look2 >>> 24) / 255);
      const m = d && (look3 & 255) + ((look3 >>> 8) & 255) + ((look3 >>> 16) & 255) > 600;
      const h = Math.abs(normal[t * 4 + 1]) < 40;
      const g =
        value.channel === 'glow'
          ? Math.min(sceneryNumber2, ((look[t * 3 + 2] >>> 8) & 255) / 255)
          : look[t * 3 + 2] >>> 0 == 4294967295
            ? sceneryNumber
            : 0;
      const v = d
        ? sceneryList
        : g
          ? [bays[0], bays[1], 0, g / sceneryNumber2]
          : h && position3 - position2 > sceneryNumber3 && pattern.test(u)
            ? sceneryList2
            : bays;
      const y = C.i + ',' + C.j + ',' + stand + ',' + t + ',' + v[2] + ',' + v[3];
      let vertex = byKey.get(y);
      if (vertex === undefined) {
        const fn = (t) =>
          value.channel === 'glow'
            ? ((look3 >>> (8 * t)) & 255) * 0.72
            : d
              ? ((look3 >>> (8 * t)) & 255) * (m ? [0.59, 0.65, 0.69][t] : 1)
              : ((a.rgb[t] * ((look3 >>> (8 * t)) & 255)) / 255) * p;
        vertex = C.vertex(
          position[t * 3],
          position[t * 3 + 1],
          position[t * 3 + 2],
          normal[t * 4] / 127,
          normal[t * 4 + 1] / 127,
          normal[t * 4 + 2] / 127,
          0,
          [fn(0), fn(1), fn(2)],
          v,
        );
        byKey.set(y, vertex);
      }
      return vertex;
    };
    C.triangle(fn2(h), fn2(g), fn2(v));
  }
  return a;
}
export function scenery(ground, t, n, r) {
  const list = [];
  let a = 0;
  for (const o of allPlacesOf()) {
    for (const landmark of o.landmarks ?? []) {
      if (a++ % r !== n) {
        continue;
      }
      const run = new Run3(2, 1, 0, 0, ground);
      const sheet = run.of('far');
      const random = randomOf3(landmark.id, 1);
      try {
        landmark.build(
          makeOut(sheet, random, {
            x: landmark.x,
            y: ground(landmark.x, landmark.z),
            z: landmark.z,
            yaw: landmark.yaw ?? 0,
          }),
          2,
          sheet,
        );
      } catch (error) {
        list.push(landmark.id + ' at level 2: ' + (error.stack ?? error));
      }
      for (const run2 of run.heaps.values()) {
        if (run2.channel !== 'decal' && run2.channel !== 'water') {
          const n = sceneryOf(run2, t, numbersOf(crownsOf3(landmark.x), crownsOf3(landmark.z)), random());
          if (n) {
            list.push(landmark.id + ' at level 2: ' + n + ' triangles of ' + run2.channel + ' stand nowhere');
          }
        }
      }
    }
  }
  return list;
}
