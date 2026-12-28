// @ts-nocheck
import { TILES_ACROSS, TILE_CELLS, cellsNumber, cellsOf, cellsOf2 } from './cells.ts';
import { halfOf } from './half.ts';
import { letGo } from '../../core/let-go.ts';

export const CELL_ROW = (TILES_ACROSS + 4) * TILE_CELLS;
const fieldNumber = 16;
const fieldNumber2 = 24;
const fieldNumber3 = (1 << fieldNumber2) - 1;
const fieldNumber4 = 5;
const fieldNumber5 = 34;
const fieldList = [1, 0.8, 0.56];
const fieldNumber6 = 0.45;
const fieldNumber7 = 4;
const from = Float32Array.from(
  {
    length: 14,
  },
  (e, t) => cellsOf(t),
);
const from2 = from[13];
const from3 = Uint8Array.from(
  {
    length: Math.ceil(from2 * 2) + 2,
  },
  (e, t) => {
    let n = 0;
    for (let i = 1; i < 14; i++) {
      if (Math.abs(from[i] - t / 2) < Math.abs(from[n] - t / 2)) {
        n = i;
      }
    }
    return n;
  },
);
const fieldOf = (top) => (top <= 0 ? 0 : top >= from2 ? 13 : from3[(top * 2 + 0.5) | 0]);
const fieldList2 = [];
for (let i = 1; i < 76; i = i < 15 ? i + 1 : Math.round(i * 1.14)) {
  fieldList2.push(i);
}
const fieldArray = new Float32Array(fieldNumber);
const fieldArray2 = new Float32Array(fieldNumber);
const fieldArray3 = new Float32Array(fieldNumber);
const fieldArray4 = new Int32Array(fieldNumber * fieldList2.length);
const fieldArray5 = new Int32Array(fieldNumber * fieldList2.length);
const fieldArray6 = new Float32Array(fieldList2.length);
const fieldArray7 = new Float32Array(384);
const fieldArray8 = new Float32Array(384);
const fieldArray9 = new Float32Array(384);
const fieldArray10 = new Float32Array(384);
fieldList2.forEach((e, index) => {
  fieldArray6[index] = e * 2;
});
for (let i = 0; i < fieldNumber; i++) {
  const t = ((i + 0.5) / fieldNumber) * 2 * Math.PI;
  fieldArray[i] = Math.cos(t);
  fieldArray2[i] = Math.sin(t);
  fieldArray3[i] = 0.1 + 0.8 * ((i * 0.618034) % 1);
  fieldList2.forEach((t, index) => {
    fieldArray4[i * fieldList2.length + index] = Math.round(fieldArray[i] * t);
    fieldArray5[i * fieldList2.length + index] = Math.round(fieldArray2[i] * t);
  });
  for (let i2 = 0; i2 < fieldNumber2; i2++) {
    const n = -1 + (2 * (i2 + fieldArray3[i])) / fieldNumber2;
    const r = Math.sqrt(1 - n * n);
    const i3 = i * fieldNumber2 + i2;
    fieldArray7[i3] = n;
    fieldArray8[i3] = r * fieldArray[i];
    fieldArray9[i3] = r * fieldArray2[i];
    fieldArray10[i3] = n / r;
  }
}
const fieldArray11 = new Float32Array(1200);
for (let i = 0; i < fieldNumber; i++) {
  for (let i2 = 0; i2 < fieldNumber2; i2++) {
    const n = (i * 25 + i2) * 3;
    fieldArray11[n + 3] = fieldArray11[n] + fieldArray8[i * fieldNumber2 + i2];
    fieldArray11[n + 4] = fieldArray11[n + 1] + fieldArray7[i * fieldNumber2 + i2];
    fieldArray11[n + 5] = fieldArray11[n + 2] + fieldArray9[i * fieldNumber2 + i2];
  }
}
const fieldOf2 = (e, t) => {
  const n = Math.ceil((e + 1) * (fieldNumber2 / 2) - fieldArray3[t]);
  return n <= 0 ? 0 : n >= fieldNumber2 ? fieldNumber3 : (1 << n) - 1;
};
const fieldArray12 = new Int32Array(fieldNumber * 14 * fieldList2.length);
for (let i = 0; i < fieldNumber; i++) {
  for (let i2 = 0; i2 < 14; i2++) {
    for (let i3 = 0; i3 < fieldList2.length; i3++) {
      fieldArray12[(i * 14 + i2) * fieldList2.length + i3] = fieldOf2(
        -from[i2] / Math.hypot(from[i2], fieldArray6[i3]),
        i,
      );
    }
  }
}
const fieldNumber8 = 16;
export class Field {
  plan;
  mean = new Float32Array(cellsNumber * cellsNumber * 14 * 4);
  lean = new Int8Array(cellsNumber * cellsNumber * 14 * 12);
  holds = Array(TILES_ACROSS * TILES_ACROSS).fill(null);
  wallSlot = new Int32Array(CELL_ROW * CELL_ROW);
  wallLight = new Float32Array();
  facing = new Int8Array();
  floorLight = new Float32Array(CELL_ROW * CELL_ROW * 3);
  skyOf = new Float32Array(1152);
  skySum = new Float32Array(400 * fieldNumber8);
  sum = new Float32Array(14 * fieldNumber8);
  eventAt = new Int32Array(fieldList2.length);
  eventIs = new Int32Array(fieldList2.length);
  day = null;
  source = new Int32Array(TILE_CELLS * TILE_CELLS * 14);
  reach = new Float32Array(TILE_CELLS * TILE_CELLS * 14);
  constructor(plan) {
    this.plan = plan;
  }
  setDay(day) {
    this.day = day;
    const { skyOf, skySum } = this;
    const { sky } = day;
    for (let i = 0; i < fieldNumber; i++) {
      for (let i2 = 23; i2 >= 0; i2--) {
        const a = i * fieldNumber2 + i2;
        const o = fieldArray8[a];
        const s = fieldArray7[a];
        const c = fieldArray9[a];
        const l = (i * 25 + i2) * fieldNumber8;
        const u = l + fieldNumber8;
        for (let i = 0; i < 3; i++) {
          skyOf[3 * a + i] =
            (o * o * sky[(o > 0 ? 0 : 3) + i] + s * s * sky[(s > 0 ? 6 : 9) + i] + c * c * sky[(c > 0 ? 12 : 15) + i]) /
            Math.PI;
        }
        const fn = (e, t) => {
          skySum[l + e] = skySum[u + e] + t;
          skySum[l + 4 + e] = skySum[u + 4 + e] + t * o;
          skySum[l + 8 + e] = skySum[u + 8 + e] + t * s;
          skySum[l + 12 + e] = skySum[u + 12 + e] + t * c;
        };
        for (let i = 0; i < 3; i++) {
          fn(i, skyOf[3 * a + i]);
        }
        fn(3, 1);
      }
    }
  }
  cellOf(e, t) {
    const n = cellsOf2(Math.round(this.plan.x0 / 2) + (e % CELL_ROW), cellsNumber);
    const r = cellsOf2(Math.round(this.plan.z0 / 2) + Math.floor(e / CELL_ROW), cellsNumber);
    return (t * cellsNumber + r) * cellsNumber + n;
  }
  known(e) {
    const { x0, z0 } = this.plan;
    const tz = Math.floor((x0 + (e % CELL_ROW) * 2) / (TILE_CELLS * 2));
    const tz2 = Math.floor((z0 + Math.floor(e / CELL_ROW) * 2) / (TILE_CELLS * 2));
    return this.holds[cellsOf2(tz2, TILES_ACROSS) * TILES_ACROSS + cellsOf2(tz, TILES_ACROSS)] === tz + ',' + tz2;
  }
  onto(e, t, n, r, i, list) {
    const sky = this.day.sky;
    if (this.known(e)) {
      const cellOf = this.cellOf(e, t);
      const mean = this.mean;
      const lean = this.lean;
      if (mean[4 * cellOf + 3] >= 0) {
        for (let i2 = 0; i2 < 3; i2++) {
          list[i2] =
            Math.PI *
            mean[4 * cellOf + i2] *
            Math.max(
              0.05,
              1 +
                (2 / 127) *
                  (lean[12 * cellOf + i2] * n + lean[12 * cellOf + 4 + i2] * r + lean[12 * cellOf + 8 + i2] * i),
            );
        }
        return;
      }
    }
    const s = 0.28 + 0.6 * Math.min(1, from[t] / 60);
    const sun = this.day.sun;
    const dir = this.day.dir;
    for (let i2 = 0; i2 < 3; i2++) {
      const t =
        n * n * sky[(n > 0 ? 0 : 3) + i2] + r * r * sky[(r > 0 ? 6 : 9) + i2] + i * i * sky[(i > 0 ? 12 : 15) + i2];
      list[i2] = t * s + (sky[6 + i2] * 0.3 + sun[i2] * Math.max(0, dir[1]) * 0.25) * 0.12;
    }
  }
  rest() {
    letGo(this.floorLight, this.wallSlot, this.wallLight, this.facing, this.source, this.reach);
    this.floorLight = this.wallLight = this.reach = new Float32Array();
    this.wallSlot = this.source = new Int32Array();
    this.facing = new Int8Array();
  }
  reckon(e, x, n = []) {
    if (!this.floorLight.length) {
      this.floorLight = new Float32Array(CELL_ROW * CELL_ROW * 3);
      this.wallSlot = new Int32Array(CELL_ROW * CELL_ROW);
      this.source = new Int32Array(TILE_CELLS * TILE_CELLS * 14);
      this.reach = new Float32Array(TILE_CELLS * TILE_CELLS * 14);
    }
    const { plan, wallSlot, floorLight } = this;
    const { top, block, ground, shade, cover, wall, under } = plan;
    const { dir, sun, night } = this.day;
    const g = CELL_ROW;
    const list = [0, 0, 0];
    const list2 = [];
    wallSlot.fill(-1);
    for (let i = 1; i < g - 1; i++) {
      for (let i2 = 1; i2 < g - 1; i2++) {
        const n = i * g + i2;
        if (!block[n]) {
          continue;
        }
        const r = top[n] - 1.5;
        if (top[n - 1] < r || top[n + 1] < r || top[n - g] < r || top[n + g] < r) {
          wallSlot[n] = list2.length;
          list2.push(n);
        }
      }
    }
    if (this.wallLight.length < list2.length * 14 * 3) {
      this.wallLight = new Float32Array(Math.ceil(list2.length * 1.2) * 14 * 3);
    }
    if (this.facing.length < list2.length * 2) {
      this.facing = new Int8Array(Math.ceil(list2.length * 1.2) * 2);
    }
    const wallLight = this.wallLight;
    wallLight.fill(0);
    list2.forEach((e, index) => {
      const n = top[e] - 1.5;
      let r = +(top[e + 1] < n) - (top[e - 1] < n);
      let i = +(top[e + g] < n) - (top[e - g] < n);
      if (!r && !i) {
        if (top[e + 1] < n) {
          r = 1;
        } else {
          i = 1;
        }
      }
      this.facing[2 * index] = r;
      this.facing[2 * index + 1] = i;
      const a = e + r + i * g;
      const distance = Math.hypot(r, i);
      r /= distance;
      i /= distance;
      const f = Math.max(0, r * dir[0] + i * dir[2]);
      const h = (block[e] - 1) * 3;
      for (let i2 = 0; i2 < 14; i2++) {
        const from2 = from[i2];
        const u = ground[e] + from2;
        if (from2 > 6 && u > top[e] + 20) {
          break;
        }
        const p = f * Math.min(1, Math.max(0, (u - shade[a]) / 1.5 + 0.5));
        this.onto(a, i2, r, 0, i, list);
        for (let i = 0; i < 3; i++) {
          wallLight[(index * 14 + i2) * 3 + i] = (wall[h + i] / Math.PI) * (list[i] + sun[i] * p);
        }
      }
    });
    if (night > 0.01) {
      this.light(x, night);
    }
    for (let i = 0; i < 4; i++) {
      for (let i = 1; i < g - 1; i++) {
        for (let i2 = 1; i2 < g - 1; i2++) {
          const n = i * g + i2;
          if (!(!block[n] || wallSlot[n] >= 0)) {
            for (const e of [n - 1, n + 1, n - g, n + g]) {
              if (wallSlot[e] >= 0 && block[e] === block[n]) {
                wallSlot[n] = wallSlot[e];
                break;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < g * g; i++) {
      const top2 = top[i];
      const top3 = top2 - ground[i];
      const i2 =
        Math.max(0, dir[1]) *
        Math.min(1, Math.max(0, (top2 + 0.4 - shade[i]) / 1.2 + 0.3)) *
        (under[i] < 100000000 ? (plan.leafy[i] ? fieldNumber6 : 0) : 1);
      let s = fieldOf(top3);
      if (from[s] < top3 && s < 13) {
        s++;
      }
      this.onto(i, s, 0, 1, 0, list);
      for (let i3 = 0; i3 < 3; i3++) {
        floorLight[3 * i + i3] = (cover[3 * i + i3] / Math.PI) * (list[i3] + sun[i3] * i2);
      }
    }
    if (night > 0.01) {
      this.lamps(n, e, night);
    }
  }
  light(list, t) {
    const { plan, wallSlot, wallLight } = this;
    const a = CELL_ROW;
    for (let i = 0; i < list.length; i += 10) {
      const s = list[i + 3];
      const c = list[i + 4];
      const l = list[i + 5];
      const u = list[i + 6];
      const d = Math.max(1, Math.round(l / 2));
      const f = Math.min(1, l / 2);
      for (let i2 = 0; i2 < d; i2++) {
        const m = ((i2 + 0.5) / d - 0.5) * l;
        const h = list[i] - c * m;
        const g = list[i + 2] + s * m;
        let wallSlot2 = -1;
        let v = 0;
        for (let i = 0.5; i < 5 && wallSlot2 < 0; i++) {
          const t = Math.floor((h - s * i * 2 - plan.x0) / 2);
          const i2 = Math.floor((g - c * i * 2 - plan.z0) / 2);
          if (t < 0 || i2 < 0 || t >= a || i2 >= a) {
            break;
          }
          v = i2 * a + t;
          wallSlot2 = wallSlot[v];
        }
        if (wallSlot2 < 0) {
          continue;
        }
        const y = list[i + 1] - u / 2 - plan.ground[v];
        const b = y + u;
        for (let i2 = 0; i2 < 14; i2++) {
          const r = i2 ? (from[i2 - 1] + from[i2]) / 2 : 0;
          const a = i2 < 13 ? (from[i2] + from[i2 + 1]) / 2 : from[i2] + 10;
          const s = (Math.max(0, Math.min(b, a) - Math.max(y, r)) / (a - r)) * t * f;
          for (let i3 = 0; i3 < 3; i3++) {
            wallLight[(wallSlot2 * 14 + i2) * 3 + i3] += s * list[i + 7 + i3];
          }
        }
      }
    }
  }
  lamps(e, list, n) {
    const { plan, wallSlot, wallLight, floorLight } = this;
    const { top, block, ground, cover, wall, x0, z0 } = plan;
    const m = CELL_ROW;
    const h = Math.ceil(fieldNumber5 / 2);
    for (const list of e) {
      for (let i = 0; i < list.length; i += 5) {
        const r = (list[i] - x0) / 2 - 0.5;
        const g = (list[i + 2] - z0) / 2 - 0.5;
        const _ = list[i + 1];
        if (r < -h || g < -h || r > m + h || g > m + h) {
          continue;
        }
        const fn = (e, t, n) => {
          const distance = Math.ceil(Math.hypot(r - e, g - t));
          for (let i = 1; i < distance; i++) {
            const o = i / distance;
            const l = Math.round(t + (g - t) * o) * m + Math.round(e + (r - e) * o);
            if (block[l] && top[l] > n + (_ - n) * o) {
              return false;
            }
          }
          return true;
        };
        for (let s = Math.max(1, Math.ceil(g - h)); s <= Math.min(m - 2, g + h); s++) {
          for (let f = Math.max(1, Math.ceil(r - h)); f <= Math.min(m - 2, r + h); f++) {
            const p = s * m + f;
            const h = (r - f) * 2;
            const y = (g - s) * 2;
            const b = h * h + y * y;
            if (b > 1156) {
              continue;
            }
            const x = (1 - b / 1156) ** 2 * n * list[i + 3];
            if (!block[p]) {
              const n = _ - ground[p];
              const r = b + n * n;
              if (n < 0.5 || !fn(f, s, ground[p] + 0.5)) {
                continue;
              }
              const i2 = ((x / r) * n * (list[i + 4] ? 1 : n / Math.sqrt(r))) / Math.sqrt(r);
              for (let i = 0; i < 3; i++) {
                floorLight[3 * p + i] += (cover[3 * p + i] / Math.PI) * i2 * fieldList[i];
              }
              continue;
            }
            const wallSlot2 = wallSlot[p];
            if (wallSlot2 < 0) {
              continue;
            }
            const C = f + this.facing[2 * wallSlot2];
            const w = s + this.facing[2 * wallSlot2 + 1];
            const distance = Math.hypot(C - f, w - s) || 1;
            const E = (h * (C - f) + y * (w - s)) / distance;
            if (!(E <= 0 || !fn(Math.round(C), Math.round(w), ground[p] + 2))) {
              for (let i2 = 0; i2 < 6; i2++) {
                const r = _ - ground[p] - from[i2];
                const i3 = b + r * r;
                if (r < 0 && !list[i + 4]) {
                  break;
                }
                const o = ((x / i3) * E * (list[i + 4] ? 1 : r / Math.sqrt(i3))) / Math.sqrt(i3);
                for (let i = 0; i < 3; i++) {
                  wallLight[(wallSlot2 * 14 + i2) * 3 + i] +=
                    (wall[(block[p] - 1) * 3 + i] / Math.PI) * o * fieldList[i];
                }
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < list.length; i += 6) {
      for (let i2 = 0; i2 < 3; i2++) {
        for (let i3 = 0.5; i3 < list[i + 4] / 2; i3++) {
          const a = i3 * 2 - list[i + 4] / 2;
          const s = Math.floor((list[i] + list[i + 2] * (i2 + 0.6) * 2 - list[i + 3] * a - x0) / 2);
          const l = Math.floor((list[i + 1] + list[i + 3] * (i2 + 0.6) * 2 + list[i + 2] * a - z0) / 2);
          if (!(s < 0 || l < 0 || s >= m || l >= m || block[l * m + s])) {
            for (let i = 0; i < 3; i++) {
              floorLight[3 * (l * m + s) + i] +=
                (cover[3 * (l * m + s) + i] / Math.PI) * fieldList[i] * n * [0.3, 0.16, 0.07][i2];
            }
          }
        }
      }
    }
  }
  tile(tz, tz2, n) {
    const { plan, wallSlot, wallLight, floorLight, skySum, sum, eventAt, eventIs, mean, lean } = this;
    const { top, block, ground, under, over, leafy } = plan;
    const y = CELL_ROW;
    const b = Math.round((tz * TILE_CELLS * 2 - plan.x0) / 2);
    const w = Math.round((tz2 * TILE_CELLS * 2 - plan.z0) / 2);
    const count = fieldList2.length;
    const D = n / 384;
    for (let r = w; r < w + TILE_CELLS; r++) {
      for (let O = b; O < b + TILE_CELLS; O++) {
        const k = r * y + O;
        const ground2 = ground[k];
        const top2 = block[k] ? top[k] : -1000000000;
        const te = under[k] < 100000000;
        const ne = cellsOf2(tz, TILES_ACROSS) * TILE_CELLS + O - b;
        const re = cellsOf2(tz2, TILES_ACROSS) * TILE_CELLS + r - w;
        const j = k === this.speaker(O & -2, r & -2) ? 14 : n > 1 ? 0 : fieldNumber4;
        if (!j) {
          continue;
        }
        let M = 0;
        while (M < j && ground2 + from[M] <= top2) {
          M++;
        }
        sum.fill(0);
        if (M < j) {
          for (let e = n >> 1; e < fieldNumber; e += n) {
            let t = 0;
            for (let i = 0; i < count; i++) {
              const r = k + fieldArray4[e * count + i] + fieldArray5[e * count + i] * y;
              const i2 = under[r] < 100000000;
              if (block[r] || i2) {
                eventAt[t] = i;
                eventIs[t++] = r;
              }
            }
            for (let n = M; n < j; n++) {
              const ground3 = ground2 + from[n];
              const d = n * fieldNumber8;
              let f = fieldNumber3;
              let b = -1000000000;
              let x = 0;
              if (te) {
                const t = under[k] - ground3;
                const n = over[k] - ground3;
                const i =
                  t > 0
                    ? fieldNumber3 & ~fieldOf2(t / Math.sqrt(t * t + 1), e)
                    : n > 0
                      ? fieldNumber3
                      : fieldOf2(n / Math.sqrt(n * n + 1), e);
                if (leafy[k]) {
                  x = i;
                } else {
                  f &= ~i;
                }
                if (!leafy[k]) {
                  for (let t = i; t;) {
                    const n = fieldOf3(t);
                    const r = n + fieldOf4(t, n);
                    t &= ~fieldOf5(n, r);
                    doField(sum, d, e, n, r, floorLight, k * 3, 0.3);
                  }
                }
              }
              for (let i = 0; i < t && f; i++) {
                const eventIs2 = eventIs[i];
                const eventAt2 = eventAt[i];
                const S = fieldArray6[eventAt2];
                const C = top[eventIs2] - ground3;
                const w = under[eventIs2] < 100000000;
                const T = C / S;
                const D = block[eventIs2] > 0 && T > b;
                if (!D && !w) {
                  continue;
                }
                const O = fieldArray12[(e * 14 + n) * count + eventAt2];
                if (D) {
                  b = T;
                  let n = fieldOf2(C / Math.sqrt(C * C + S * S), e) & f & ~O;
                  if (n) {
                    f &= ~n;
                    const wallSlot2 = wallSlot[eventIs2];
                    const g =
                      i > 0
                        ? block[eventIs[i - 1]] > 0 && top[eventIs[i - 1]] > top[eventIs2] - 1
                        : top2 > top[eventIs2] - 1;
                    while (n) {
                      const i = fieldOf3(n);
                      const s = i + Math.min(fieldNumber7, fieldOf4(n, i));
                      n &= ~fieldOf5(i, s);
                      if (wallSlot2 < 0 || (g && C < 0)) {
                        doField(sum, d, e, i, s, floorLight, eventIs2 * 3, 1);
                      } else {
                        doField(
                          sum,
                          d,
                          e,
                          i,
                          s,
                          wallLight,
                          (wallSlot2 * 14 +
                            fieldOf(ground3 + S * fieldArray10[e * fieldNumber2 + ((i + s) >> 1)] - ground[eventIs2])) *
                            3,
                          1,
                        );
                      }
                    }
                  }
                }
                if (w) {
                  const n = under[eventIs2] - ground3;
                  const i = over[eventIs2] - ground3;
                  const a = Math.max(0.5, S - 1);
                  const s = S + 1;
                  const l = n > 0 ? s : a;
                  const u = i > 0 ? a : s;
                  const p = n / Math.sqrt(n * n + l * l);
                  const m = i / Math.sqrt(i * i + u * u);
                  let h = fieldOf2(m, e) & ~fieldOf2(p, e) & f & ~O;
                  if (leafy[eventIs2]) {
                    x |= h;
                    h = 0;
                  }
                  f &= ~h;
                  while (h) {
                    const n = fieldOf3(h);
                    const r = n + fieldOf4(h, n);
                    h &= ~fieldOf5(n, r);
                    doField(sum, d, e, n, r, floorLight, eventIs2 * 3, i < 0 ? 1 : 0.3);
                  }
                }
              }
              let S = f & fieldOf2(0, e);
              const C = f & ~S;
              while (S) {
                const t = fieldOf3(S);
                const r = t + Math.min(fieldNumber7, fieldOf4(S, t));
                S &= ~fieldOf5(t, r);
                const i = Math.min(70, from[n] / -fieldArray10[e * fieldNumber2 + ((t + r - 1) >> 1)] / 2);
                doField(
                  sum,
                  d,
                  e,
                  t,
                  r,
                  floorLight,
                  (k + Math.round(fieldArray[e] * i) + Math.round(fieldArray2[e] * i) * y) * 3,
                  1,
                );
              }
              if (!C) {
                continue;
              }
              const w = fieldOf3(C);
              if (!(x & C) && C === (fieldNumber3 & ~((1 << w) - 1))) {
                const t = (e * 25 + w) * fieldNumber8;
                for (let i = 0; i < fieldNumber8; i++) {
                  sum[d + i] += skySum[t + i];
                }
              } else {
                for (let t = w; t < fieldNumber2; t++) {
                  if (C & (1 << t)) {
                    const n = (e * 25 + t) * fieldNumber8;
                    const r = x & (1 << t) ? fieldNumber6 : 1;
                    for (let i = 0; i < fieldNumber8; i++) {
                      sum[d + i] += (skySum[n + i] - skySum[n + fieldNumber8 + i]) * r;
                    }
                    if (r < 1) {
                      doField(sum, d, e, t, t + 1, floorLight, k * 3, 0.4);
                    }
                  }
                }
              }
            }
          }
        }
        for (let i = 0; i < j; i++) {
          const t = (i * cellsNumber + re) * cellsNumber + ne;
          const n = i * fieldNumber8;
          if (i < M) {
            mean[4 * t + 3] = -1;
          } else {
            for (let i = 0; i < 4; i++) {
              const r = sum[n + i] * D;
              mean[4 * t + i] = r;
              for (let i2 = 0; i2 < 3; i2++) {
                lean[12 * t + 4 * i2 + i] =
                  r > 1e-7 ? Math.round(127 * Math.min(1, Math.max(-1, (sum[n + 4 + 4 * i2 + i] * D) / r))) : 0;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < TILE_CELLS; i++) {
      for (let i2 = 0; i2 < TILE_CELLS; i2++) {
        const r = (w + i) * y + b + i2;
        const speaker = this.speaker((b + i2) & -2, (w + i) & -2);
        if (speaker !== r) {
          for (let e = n > 1 ? 0 : fieldNumber4; e < 14; e++) {
            const cellOf = this.cellOf(r, e);
            const cellOf2 = this.cellOf(speaker, e);
            mean.copyWithin(4 * cellOf, 4 * cellOf2, 4 * cellOf2 + 4);
            lean.copyWithin(12 * cellOf, 12 * cellOf2, 12 * cellOf2 + 12);
          }
        }
      }
    }
    this.holds[cellsOf2(tz2, TILES_ACROSS) * TILES_ACROSS + cellsOf2(tz, TILES_ACROSS)] = tz + ',' + tz2;
  }
  speaker(e, t) {
    const n = t * CELL_ROW + e;
    const block = this.plan.block;
    return block[n]
      ? block[n + 1]
        ? block[n + CELL_ROW]
          ? block[n + CELL_ROW + 1]
            ? n
            : n + CELL_ROW + 1
          : n + CELL_ROW
        : n + 1
      : n;
  }
  pack(tz, tz2) {
    const n = TILE_CELLS;
    const r = n * n * 14;
    const mean = new Uint16Array(r * 4);
    const lean = new Uint8Array(r * 12);
    const o = cellsOf2(tz, TILES_ACROSS) * n;
    const s = cellsOf2(tz2, TILES_ACROSS) * n;
    const mean2 = this.mean;
    const lean2 = this.lean;
    const list = new Float32Array(16);
    const list2 = [];
    const fn = (e, t) =>
      this.holds[cellsOf2(Math.floor(t / n), TILES_ACROSS) * TILES_ACROSS + cellsOf2(Math.floor(e / n), TILES_ACROSS)];
    const list3 = [];
    for (let r = -1; r <= 1; r++) {
      for (let i = -1; i <= 1; i++) {
        list3.push(fn(o + i * n, s + r * n) === tz + i + ',' + (tz2 + r));
      }
    }
    for (let i = 0; i < n; i++) {
      for (let i2 = 0; i2 < n; i2++) {
        for (let i3 = 13; i3 >= 0; i3--) {
          const m = (i3 * cellsNumber + s + i) * cellsNumber + o + i2;
          const h = (i3 * n + i) * n + i2;
          if (mean2[4 * m + 3] >= 0) {
            for (let i = 0; i < 4; i++) {
              mean[4 * h + i] = halfOf(mean2[4 * m + i]);
            }
            for (let i = 0; i < 3; i++) {
              for (let i2 = 0; i2 < 4; i2++) {
                lean[4 * (i * r + h) + i2] = lean2[12 * m + 4 * i + i2] + 128;
              }
            }
            continue;
          }
          let g = 0;
          list.fill(0);
          for (let i4 = 1; i4 <= 3 && !g; i4++) {
            for (let i5 = -i4; i5 <= i4; i5++) {
              for (let a = -i4; a <= i4; a++) {
                if (Math.max(Math.abs(a), Math.abs(i5)) !== i4) {
                  continue;
                }
                const d = i2 + a;
                const m = i + i5;
                if (!list3[(m < 0 ? 0 : m >= n ? 2 : 1) * 3 + (d < 0 ? 0 : d >= n ? 2 : 1)]) {
                  continue;
                }
                const h =
                  (i3 * cellsNumber + cellsOf2(s + m, cellsNumber)) * cellsNumber + cellsOf2(o + d, cellsNumber);
                if (mean2[4 * h + 3] < 0) {
                  continue;
                }
                const _ = 1 / (a * a + i5 * i5);
                g += _;
                for (let i = 0; i < 4; i++) {
                  list[i] += _ * mean2[4 * h + i];
                  for (let i2 = 0; i2 < 3; i2++) {
                    list[4 + 4 * i2 + i] += _ * lean2[12 * h + 4 * i2 + i];
                  }
                }
              }
            }
          }
          if (g) {
            for (let i = 0; i < 4; i++) {
              mean[4 * h + i] = halfOf(list[i] / g);
            }
            for (let i = 0; i < 3; i++) {
              for (let i2 = 0; i2 < 4; i2++) {
                lean[4 * (i * r + h) + i2] = list[4 + 4 * i + i2] / g + 128;
              }
            }
          } else {
            list2.push(h);
          }
        }
      }
    }
    const source = this.source;
    const reach = this.reach;
    if (list2.length) {
      for (let i = 0; i < r; i++) {
        source[i] = i;
        reach[i] = 0;
      }
      for (const e of list2) {
        source[e] = -1;
        reach[e] = 1000000;
      }
      const fn = (e, t, n) => {
        if (reach[t] + n < reach[e]) {
          reach[e] = reach[t] + n;
          source[e] = source[t];
        }
      };
      for (let i = 13; i >= 0; i--) {
        const r = i * n * n;
        for (let i2 = 0; i2 < n; i2++) {
          for (let i3 = 0; i3 < n; i3++) {
            const o = r + i2 * n + i3;
            if (i3) {
              fn(o, o - 1, 1);
            }
            if (i2) {
              fn(o, o - n, 1);
            }
            if (i < 13) {
              fn(o, o + n * n, 6);
            }
          }
        }
        for (let t = n - 1; t >= 0; t--) {
          for (let i = n - 1; i >= 0; i--) {
            const a = r + t * n + i;
            if (i < n - 1) {
              fn(a, a + 1, 1);
            }
            if (t < n - 1) {
              fn(a, a + n, 1);
            }
          }
        }
      }
      const sky = this.day.sky;
      for (const e of list2) {
        const source2 = source[e];
        if (source2 >= 0) {
          mean.copyWithin(4 * e, 4 * source2, 4 * source2 + 4);
          for (let i = 0; i < 3; i++) {
            lean.copyWithin(4 * (i * r + e), 4 * (i * r + source2), 4 * (i * r + source2) + 4);
          }
        } else {
          for (let i = 0; i < 3; i++) {
            mean[4 * e + i] = halfOf(sky[6 + i] * 0.2);
          }
          mean[4 * e + 3] = halfOf(0.5);
          for (let i = 0; i < 3; i++) {
            for (let i2 = 0; i2 < 4; i2++) {
              lean[4 * (i * r + e) + i2] = 128;
            }
          }
        }
      }
    }
    return {
      mean,
      lean,
    };
  }
}
const fieldOf3 = (e) => 31 - Math.clz32(e & -e);
const fieldOf4 = (e, t) => fieldOf3(~(e >>> t));
const fieldOf5 = (e, t) => ((1 << t) - 1) & ~((1 << e) - 1);
function doField(sum, t, n, r, i, floorLight, eventIs, s) {
  const c = (n * 25 + r) * 3;
  const l = c + (i - r) * 3;
  const u = floorLight[eventIs] * s;
  const d = floorLight[eventIs + 1] * s;
  const f = floorLight[eventIs + 2] * s;
  const p = i - r;
  const m = fieldArray11[l] - fieldArray11[c];
  const h = fieldArray11[l + 1] - fieldArray11[c + 1];
  const g = fieldArray11[l + 2] - fieldArray11[c + 2];
  sum[t] += u * p;
  sum[t + 1] += d * p;
  sum[t + 2] += f * p;
  sum[t + 4] += u * m;
  sum[t + 5] += d * m;
  sum[t + 6] += f * m;
  sum[t + 8] += u * h;
  sum[t + 9] += d * h;
  sum[t + 10] += f * h;
  sum[t + 12] += u * g;
  sum[t + 13] += d * g;
  sum[t + 14] += f * g;
}
