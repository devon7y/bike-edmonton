// @ts-nocheck
import { Line } from '../../world/schema.ts';

const kerbsNumber = 8;
export class Kerbs {
  lines = [];
  cells = [];
  runs = [];
  n;
  x0;
  z0;
  constructor(tile) {
    this.n = Math.ceil(tile.size / kerbsNumber);
    this.x0 = tile.x0;
    this.z0 = tile.z0;
    const { lines, linePoints } = tile.data.t;
    for (let i = 0; i < lines.rows; i++) {
      if (lines.kind[i] !== Line.Kerb) {
        continue;
      }
      const xz = [];
      const at = [];
      for (let point = lines.point[i]; point < lines.point[i + 1]; point++) {
        const e = linePoints.xz[2 * point] / 100;
        const t = linePoints.xz[2 * point + 1] / 100;
        const count = xz.length;
        const distance = count ? Math.hypot(e - xz[count - 2], t - xz[count - 1]) : 0;
        if (!(count && distance < 0.02)) {
          xz.push(e, t);
          at.push(count ? at[at.length - 1] + distance : 0);
          if (count) {
            this.add(xz[count - 2], xz[count - 1], e, t, distance);
          }
        }
      }
      if (at.length > 1) {
        this.lines.push({
          xz,
          at,
        });
      }
    }
  }
  add(e, t, n, r, i) {
    const count = this.runs.length;
    const fn = (e) => Math.min(this.n - 1, Math.max(0, Math.floor(e / kerbsNumber)));
    this.runs.push(e, t, (n - e) / i, (r - t) / i, i);
    for (let i = fn(Math.min(t, r) - this.z0); i <= fn(Math.max(t, r) - this.z0); i++) {
      for (let t = fn(Math.min(e, n) - this.x0); t <= fn(Math.max(e, n) - this.x0); t++) {
        (this.cells[i * this.n + t] ??= []).push(count);
      }
    }
  }
  bearing(e, t, n, r) {
    return this.near(e, t, n, r, 9) || this.near(e, t, n, r);
  }
  near(e, t, n, r, i = 0) {
    const a = Math.floor((e - this.x0) / kerbsNumber);
    const o = Math.floor((t - this.z0) / kerbsNumber);
    const { runs, cells, n: n2 } = this;
    let u = n * n;
    let d = -1;
    let f = 0;
    let p = 0;
    for (let i2 = 0; i2 <= Math.ceil(n / kerbsNumber) + 1 && !(i2 > 1 && ((i2 - 1) * kerbsNumber) ** 2 > u); i2++) {
      for (let n = o - i2; n <= o + i2; n++) {
        for (let m = a - i2; m <= a + i2; m += Math.abs(n - o) === i2 ? 1 : Math.max(1, 2 * i2)) {
          if (m < 0 || n < 0 || m >= n2 || n >= n2) {
            continue;
          }
          const cell = cells[n * n2 + m];
          if (cell) {
            for (const n of cell) {
              if (runs[n + 4] < i) {
                continue;
              }
              const r = e - runs[n];
              const a = t - runs[n + 1];
              const run = Math.min(runs[n + 4], Math.max(0, r * runs[n + 2] + a * runs[n + 3]));
              const c = r - runs[n + 2] * run;
              const l = a - runs[n + 3] * run;
              const m = c * c + l * l;
              if (m < u) {
                u = m;
                d = n;
                f = c;
                p = l;
              }
            }
          }
        }
      }
    }
    if (d < 0) {
      return false;
    }
    r.d = Math.sqrt(u);
    r.dx = runs[d + 2];
    r.dz = runs[d + 3];
    r.road = f * r.dz - p * r.dx > 0;
    return true;
  }
}
export function doKerbs(line, t, n) {
  let r = 0;
  while (r < line.at.length - 2 && line.at[r + 1] < t) {
    r++;
  }
  const i = line.at[r + 1] - line.at[r];
  const a = Math.min(1, Math.max(0, (t - line.at[r]) / i));
  const o = line.xz[2 * r + 2] - line.xz[2 * r];
  const s = line.xz[2 * r + 3] - line.xz[2 * r + 1];
  n[0] = line.xz[2 * r] + o * a;
  n[1] = line.xz[2 * r + 1] + s * a;
  n[2] = o / i;
  n[3] = s / i;
}
