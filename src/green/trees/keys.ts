// @ts-nocheck
import { randomOf } from '../../core/random.ts';
import { leafCardsOf, leafCardsTable } from './leaf-cards.ts';

export const keys = Object.keys(leafCardsTable);
const keysTable = {
  ginkgo: [0.07, 22],
  plane: [0.16, 7],
  maple: [0.11, 11],
  oak: [0.13, 9],
  pear: [0.075, 14],
  oval: [0.08, 15],
};
export function makeKeys(key, t) {
  const fn = randomOf('litter ' + key, 1);
  const [r, i] = keysTable[key];
  const a = leafCardsOf('litter');
  const list = leafCardsTable[key];
  const list2 = [];
  const list3 = [];
  const list4 = [];
  const list5 = [];
  const list6 = [];
  const list7 = [];
  for (let i2 = 0; i2 < i; i2++) {
    const e = fn() * 6.283;
    const i = Math.min(1.35, 0.52 * Math.sqrt(-2 * Math.log(1 - fn() * 0.985)));
    const cos = Math.cos(e) * i;
    const sin = Math.sin(e) * i;
    const h = fn() * 6.283;
    const g = (r * (0.75 + fn() * 0.5)) / 0.88;
    const _ = list[Math.floor(fn() * list.length)];
    const v = fn() * 0.3;
    const y = (0.05 + fn() * 0.28) * g;
    const b = fn() < 0.5 ? 1 : 0.2;
    const x = fn() < 0.4 ? -1 : 1;
    const S = Math.floor(fn() * 255);
    const C = t ? 1 : 2;
    const count = list2.length / 3;
    const cos2 = Math.cos(h);
    const sin2 = Math.sin(h);
    for (let i = 0; i < 2; i++) {
      for (let i2 = 0; i2 <= C; i2++) {
        const r = i2 / C;
        const i3 = (r - 0.5) * g * x;
        const o = (i - 0.5) * g;
        const f = Math.abs(r - 0.5) * 2;
        list2.push(
          cos + i3 * cos2 - o * sin2,
          0.006 + (t ? 0.008 : f * y + i * b * y * 0.8) + v * (i3 + g / 2) * 0.35,
          sin + i3 * sin2 + o * cos2,
        );
        list3.push(Math.round((i3 / g) * -70 * cos2), 118, Math.round((i3 / g) * -70 * sin2), 0);
        list4.push(((_ % 4) + 0.02 + r * 0.96) / 4, 1 - (Math.floor(_ / 4) + 1 - 0.02 - i * 0.96) / 4);
        list5.push(0, 235, 0, 0);
        list6.push(a, a, 255, S);
      }
    }
    for (let i = 0; i < C; i++) {
      const count2 = count + i;
      const n = count + C + 1 + i;
      list7.push(count2, n, n + 1, count2, n + 1, count2 + 1);
    }
  }
  return {
    position: new Float32Array(list2),
    normal: new Int8Array(list3),
    uv: new Float32Array(list4),
    look: new Uint8Array(list5),
    more: new Uint8Array(list6),
    index: new Uint32Array(list7),
  };
}
