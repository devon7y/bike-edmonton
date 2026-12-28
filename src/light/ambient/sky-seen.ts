// @ts-nocheck
import { halfOf } from './half.ts';
import { letGo } from '../../core/let-go.ts';

const skySeenNumber = 12;
export function makeSkySeen(plan) {
  const { n, cell, top, block, ground } = plan;
  const roofs = new Float32Array(n * n);
  const open = new Float32Array(n * n);
  const c = Math.max(1, Math.round(26 / cell));
  const list = new Float64Array((n + 1) * (n + 1));
  const list2 = new Float64Array((n + 1) * (n + 1));
  for (let i = 0; i < n; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const a = i * n + i2;
      const o = (i + 1) * (n + 1) + i2 + 1;
      const s = +!!block[a];
      list[o] = list[o - 1] + list[o - n - 1] - list[o - n - 2] + (s ? top[a] : 0);
      list2[o] = list2[o - 1] + list2[o - n - 1] - list2[o - n - 2] + s;
    }
  }
  for (let i = 0; i < n; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const r = Math.max(0, i2 - c);
      const i3 = Math.min(n, i2 + c + 1);
      const s = Math.max(0, i - c);
      const d = Math.min(n, i + c + 1);
      const f = i * n + i2;
      const fn = (list) =>
        list[d * (n + 1) + i3] - list[s * (n + 1) + i3] - list[d * (n + 1) + r] + list[s * (n + 1) + r];
      const m = fn(list2);
      roofs[f] = m > 0 ? Math.max(ground[f] + 3, fn(list) / m) : ground[f] + 3;
    }
  }
  letGo(list, list2);
  const list3 = [];
  for (let i = 1; i * cell < 320; i = Math.max(i + 1, Math.round(i * 1.45))) {
    list3.push(i);
  }
  for (let i = 0; i < n; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const c = i * n + i2;
      const l = ground[c] + 1;
      if (block[c]) {
        open[c] = -1;
        continue;
      }
      let u = 0;
      for (let i3 = 0; i3 < skySeenNumber; i3++) {
        const s = ((i3 + 0.5) / skySeenNumber) * 2 * Math.PI;
        const cos = Math.cos(s);
        const sin = Math.sin(s);
        let p = 0;
        for (const a of list3) {
          const s = Math.round(i2 + cos * a);
          const u = Math.round(i + sin * a);
          if (s < 0 || u < 0 || s >= n || u >= n) {
            break;
          }
          const d = u * n + s;
          if (block[d]) {
            p = Math.max(p, (top[d] - l) / (a * cell));
          }
        }
        u += 1 / (1 + p * p);
      }
      open[c] = u / skySeenNumber;
    }
  }
  const table = new Float32Array(n * n);
  for (let i = 0; i < 40; i++) {
    table.set(open);
    let e = false;
    for (let i = 0; i < n; i++) {
      for (let i2 = 0; i2 < n; i2++) {
        const i3 = i * n + i2;
        if (table[i3] >= 0) {
          continue;
        }
        e = true;
        let a = 0;
        let o = 0;
        if (i2 > 0 && table[i3 - 1] >= 0) {
          a += table[i3 - 1];
          o++;
        }
        if (i2 < n - 1 && table[i3 + 1] >= 0) {
          a += table[i3 + 1];
          o++;
        }
        if (i > 0 && table[i3 - n] >= 0) {
          a += table[i3 - n];
          o++;
        }
        if (i < n - 1 && table[i3 + n] >= 0) {
          a += table[i3 + n];
          o++;
        }
        if (o) {
          open[i3] = a / o;
        }
      }
    }
    if (!e) {
      break;
    }
  }
  letGo(table);
  return {
    roofs,
    open,
  };
}
export function skySeenOf(plan, roofs, open) {
  const list = new Uint16Array(plan.n * plan.n * 4);
  for (let i = 0; i < plan.n * plan.n; i++) {
    list[4 * i] = halfOf(plan.ground[i]);
    list[4 * i + 1] = halfOf(roofs[i]);
    list[4 * i + 2] = halfOf(Math.max(-500, plan.shade[i]));
    list[4 * i + 3] = halfOf(open[i] < 0 ? 0.3 : open[i]);
  }
  return list;
}
