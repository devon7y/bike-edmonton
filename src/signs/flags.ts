// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { lampCodesNumber } from './lamp-codes.ts';
import { artPiecesOf, keys as keys2 } from './art-pieces.ts';

const flagsTable = {
  stars: 'us',
  stripes: 'us',
  usa: 'us',
  america: 'us',
  nyc: 'city',
  'new-york': 'city',
  nys: 'state',
  un: 'nations',
  rainbow: 'pride',
  ny: 'state',
  store: 'cloth.cream',
  pennant: 'checkers',
  plain: 'cloth.red',
  hotel: 'cloth.navy',
  shop: 'cloth.cream',
  school: 'violet',
  college: 'skyblue',
  'puerto-rico': 'puertorico',
  england: 'uk',
  britain: 'uk',
};
const keys = keys2.filter((key) => key.startsWith('flag.cloth.'));
keys2.filter((key) => key.startsWith('flag.')).map((key) => key.slice(5));
export function drawFlags(out, t, n, r, i, a, text) {
  if (out.lod === 2) {
    return;
  }
  const s = text.replace(/^flag\./, '');
  const known = flagsTable[s] ?? s;
  const choose = 'flag.' + (edmonton.flags[known === 'us' ? 'usa' : known] ?? known);
  const random = out.random();
  const rect = artPiecesOf(choose) ?? artPiecesOf(keys[Math.floor(random * keys.length)] ?? '');
  if (!rect) {
    return;
  }
  const d = out.lod === 0 ? 12 : 4;
  const out2 = out
    .pen('sign', {
      shadow: 'none',
    })
    .surface('cloth', 0.15, -0.4)
    .tint(255, 255, 255);
  const p = Math.min(1, i / 2.4);
  const fn = (e) => {
    const n = random * 6.28 + e * 6.4;
    const o = 0.055 * i * Math.sqrt(e);
    const s = 0.055 * 6.4 * Math.cos(n) * Math.sqrt(e);
    const distance = Math.hypot(s, 1);
    return {
      x: t + e * i * 0.95,
      z: r + Math.sin(n) * o,
      drop: a * 0.13 * e * e,
      nx: -s / distance,
      nz: 1 / distance,
      dark: 0.86 + 0.14 * Math.cos(n + 0.8),
    };
  };
  for (const e of [1, -1]) {
    let point;
    for (let i = 0; i <= d; i++) {
      const i2 = i / d;
      const awning = fn(i2);
      const u = rect.u0 + (rect.u1 - rect.u0) * i2;
      out2.shade(awning.dark).data((64 + rect.page) / 255, lampCodesNumber, i2 * p, random * 0.49 + (e > 0 ? 0 : 0.5));
      const vertex = out2.vertex(
        awning.x,
        n - awning.drop - a,
        awning.z + e * 0.003,
        awning.nx * e,
        0,
        awning.nz * e,
        u,
        rect.v1,
      );
      const vertex2 = out2.vertex(
        awning.x,
        n - awning.drop,
        awning.z + e * 0.003,
        awning.nx * e,
        0,
        awning.nz * e,
        u,
        rect.v0,
      );
      if (point) {
        if (e > 0) {
          out2.quad(point[0], vertex, vertex2, point[1]);
        } else {
          out2.quad(vertex, point[0], point[1], vertex2);
        }
      }
      point = [vertex, vertex2];
    }
  }
}
