// @ts-nocheck
import { Line } from '../world/schema.ts';
import '../places/lookup.ts';
import { parkWallsOf2 } from './park-walls.ts';
import { groundHeight, groundHeightNumber2 } from './ground-height.ts';
import { groundSurfacesOf, hashCell } from './ground-surfaces.ts';
import { inGap } from '../places/gaps.ts';
import { y } from './kerb-height.ts';

const kerbNumber = 0.165;
const kerbNumber2 = 0.022;
const kerbNumber3 = 0.022;
const kerbNumber4 = 0.005;
const cos = Math.cos(0.22);
const kerbOf = (e, x0, size) => (Math.abs(e - x0) < 0.06 ? x0 : Math.abs(e - x0 - size) < 0.06 ? x0 + size : e);
export function drawKerb(files, out) {
  const { tile } = files;
  const { lines, linePoints } = tile.data.t;
  const pen = out.pen('solid', {
    shadow: 'none',
  });
  const pen2 = out.pen('solid', {
    shadow: 'near',
  });
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] !== Line.Kerb) {
      continue;
    }
    const list = [];
    for (let point = lines.point[i]; point < lines.point[i + 1]; point++) {
      const t = linePoints.xz[2 * point] / 100;
      const n = linePoints.xz[2 * point + 1] / 100;
      const count = list.length;
      if (!count || Math.hypot(list[count - 2] - t, list[count - 1] - n) > 0.015) {
        list.push(t, n);
      }
    }
    if (list.length < 4) {
      continue;
    }
    for (const e of [0, list.length - 2]) {
      list[e] = kerbOf(list[e], tile.x0, tile.size);
      list[e + 1] = kerbOf(list[e + 1], tile.z0, tile.size);
    }
    const l = linePoints.xz[2 * lines.point[i]];
    const u = linePoints.xz[2 * lines.point[i] + 1];
    const { cut } = tile.data.t.areas;
    let p = false;
    for (let i = 0; cut && !p && i + 3 < list.length; i += 2) {
      const t = list[i + 2] - list[i];
      const r = list[i + 3] - list[i + 1];
      const distance = Math.hypot(t, r);
      const a = groundHeight(
        tile.data,
        (list[i] + list[i + 2]) / 2 + (r / distance) * 0.2,
        (list[i + 1] + list[i + 3]) / 2 - (t / distance) * 0.2,
      );
      p = a >= 0 && cut[a] > 0;
    }
    const through = p ? files.through : files.open;
    for (const n of listKerb(list, files.open.bare)) {
      if (out.lod) {
        drawKerb2(through, pen, n);
      } else {
        drawKerb3(through, pen, pen2, n, kerbOf2(files, n), (e, t) => hashCell(l + e * 7919, u, t));
      }
    }
  }
}
function listKerb(list, bare) {
  const fn = (x, z) => inGap(x, z, 'kerb') || parkWallsOf2(x, bare(x, z), z);
  const list2 = [list[0], list[1]];
  let i = fn(list[0], list[1]);
  for (let i2 = 2; i2 < list.length; i2 += 2) {
    const a = list[i2 - 2];
    const o = list[i2 - 1];
    const s = list[i2] - a;
    const c = list[i2 + 1] - o;
    const l = Math.ceil(Math.hypot(s, c) / 0.4);
    const list3 = [];
    let d = false;
    for (let i = 1; i < l; i++) {
      const t = a + (s * i) / l;
      const r = o + (c * i) / l;
      d ||= fn(t, r);
      list3.push(t, r);
    }
    if (d) {
      list2.push(...list3);
      i = true;
    }
    list2.push(list[i2], list[i2 + 1]);
    i ||= fn(list[i2], list[i2 + 1]);
  }
  if (!i) {
    return [list];
  }
  const list3 = [[]];
  for (let i = 0; i < list2.length; i += 2) {
    if (fn(list2[i], list2[i + 1])) {
      list3.push([]);
    } else {
      list3[list3.length - 1].push(list2[i], list2[i + 1]);
    }
  }
  return list3.filter((list) => list.length >= 4);
}
function makeKerb(list) {
  const count = list.length / 2;
  const dir = [];
  const at = [0];
  const nor = [];
  const sharp = [];
  for (let i = 0; i + 1 < count; i++) {
    const t = list[2 * i + 2] - list[2 * i];
    const a = list[2 * i + 3] - list[2 * i + 1];
    const distance = Math.hypot(t, a);
    dir.push(t / distance, a / distance);
    at.push(at[i] + distance);
  }
  const o = Math.hypot(list[0] - list[2 * count - 2], list[1] - list[2 * count - 1]) < 0.03;
  for (let i = 0; i < count; i++) {
    const r = i ? i - 1 : o ? count - 2 : 0;
    const s = i < count - 1 ? i : o ? 0 : count - 2;
    const c = dir[2 * r] * dir[2 * s] + dir[2 * r + 1] * dir[2 * s + 1];
    const l = 1 / Math.max(0.35, 1 + c);
    nor.push(-(dir[2 * r + 1] + dir[2 * s + 1]) * l, (dir[2 * r] + dir[2 * s]) * l);
    sharp.push(c < cos);
  }
  return {
    n: count,
    dir,
    at,
    nor,
    sharp,
  };
}
function kerbOf2(ground, list) {
  const list2 = [];
  for (const inlay of ground.inlays) {
    if (inlay.what === 'ramp') {
      for (const e of [-inlay.half - groundHeightNumber2, -inlay.half, inlay.half, inlay.half + groundHeightNumber2]) {
        const x = inlay.x - inlay.fz * e;
        const z = inlay.z + inlay.fx * e;
        let o = 0;
        let distance = 1.2;
        let c = -1;
        for (let i = 2; i < list.length; i += 2) {
          const n = list[i - 2];
          const l = list[i - 1];
          const u = list[i] - n;
          const d = list[i + 1] - l;
          const distance2 = Math.hypot(u, d);
          const p = u * inlay.fz - d * inlay.fx;
          if (Math.abs(p) > 0.000001) {
            const e = ((x - n) * inlay.fz - (z - l) * inlay.fx) / p;
            const distance3 = Math.hypot(n + u * e - x, l + d * e - z);
            if (e >= 0 && e <= 1 && distance3 < distance) {
              distance = distance3;
              c = o + distance2 * e;
            }
          }
          o += distance2;
        }
        if (c >= 0) {
          list2.push(c);
        }
      }
    }
  }
  return list2;
}
function drawKerb2(through, out, list) {
  const { n, dir, at, nor } = makeKerb(list);
  out.surface('ground.kerb', 0.45).tint(209, 207, 204).data(0, 0, 0, 0.5);
  for (let i = 0; i + 1 < n; i++) {
    const r = Math.ceil((at[i + 1] - at[i]) / 16);
    const dir2 = -dir[2 * i + 1];
    const dir3 = dir[2 * i];
    let u = [];
    for (let i2 = 0; i2 <= r; i2++) {
      const d = i2 / r;
      const x = list[2 * i] + (list[2 * i + 2] - list[2 * i]) * d;
      const z = list[2 * i + 1] + (list[2 * i + 3] - list[2 * i + 1]) * d;
      const bare = through.bare(x, z);
      const u2 = at[i] + (at[i + 1] - at[i]) * d;
      const g = (nor[2 * i] * (1 - d) + nor[2 * i + 2] * d) * kerbNumber;
      const _ = (nor[2 * i + 1] * (1 - d) + nor[2 * i + 3] * d) * kerbNumber;
      const y2 = bare + y + 0.008;
      out.shade(1);
      const list2 = [
        out.vertex(x, bare - 0.12, z, -dir2 * 0.77, 0.64, -dir3 * 0.77, u2, 0),
        out.vertex(x, y2, z, -dir2 * 0.77, 0.64, -dir3 * 0.77, u2, 0.2),
      ];
      out.shade(1);
      list2.push(out.vertex(x, y2, z, 0, 1, 0, u2, 0.2), out.vertex(x + g, y2, z + _, 0, 1, 0, u2, 0.36));
      if (i2) {
        out.quad(list2[0], u[0], u[1], list2[1]);
        out.quad(list2[2], u[2], u[3], list2[3]);
      }
      u = list2;
    }
  }
}
function drawKerb3(through, out, out2, list, list2, fn) {
  const { n, dir, at, nor, sharp } = makeKerb(list);
  const d = at[n - 1];
  const list3 = [0];
  for (let i = 1; i < n; i++) {
    if (i < n - 1 && !sharp[i]) {
      continue;
    }
    const t = list3[list3.length - 1];
    if (at[i] - t < 0.05) {
      continue;
    }
    let n2 = t;
    for (let i2 = 0; ; i2++) {
      const t = isKerb(list, at, n2) ? 4.2 + fn(list3.length, 1) * 1.6 : 1.1 + fn(list3.length, 1) * 1.3;
      if (at[i] - n2 < t * 1.35) {
        break;
      }
      n2 += t;
      list3.push(n2);
    }
    list3.push(at[i]);
  }
  if (list3[list3.length - 1] < d - 0.01) {
    list3.push(d);
  }
  let p = 0;
  const fn2 = (s, stone, end) => {
    while (p < n - 2 && s > at[p + 1]) {
      p++;
    }
    while (p > 0 && s < at[p]) {
      p--;
    }
    const i = Math.min(1, Math.max(0, (s - at[p]) / (at[p + 1] - at[p])));
    const x = list[2 * p] + (list[2 * p + 2] - list[2 * p]) * i;
    const z = list[2 * p + 1] + (list[2 * p + 3] - list[2 * p + 1]) * i;
    return i < 0.0001
      ? {
          s,
          x,
          z,
          nx: nor[2 * p],
          nz: nor[2 * p + 1],
          stone,
          end,
        }
      : i > 0.9999
        ? {
            s,
            x,
            z,
            nx: nor[2 * p + 2],
            nz: nor[2 * p + 3],
            stone,
            end,
          }
        : {
            s,
            x,
            z,
            nx: -dir[2 * p + 1],
            nz: dir[2 * p],
            stone,
            end,
          };
  };
  for (let i = 0; i + 1 < list3.length; i++) {
    const l = list3[i];
    const u = list3[i + 1];
    const d = u - l;
    if (d < 0.02) {
      continue;
    }
    const p = isKerb(list, at, l);
    const h = p ? 0.86 + 0.08 * fn(i, 2) : 0.8 + 0.2 * fn(i, 2);
    const g = p ? 0 : (fn(i, 3) - 0.5) * 0.014;
    const _ = (fn(i, 4) - 0.4) * 0.008;
    const changed = [l];
    if (d > 0.1) {
      changed.push(l + 0.01);
      const list = list2.filter((e) => e > l + 0.03 && e < u - 0.03);
      const t = list.length ? Math.ceil(d / 0.3) : Math.max(1, Math.round(d / 1.1));
      changed.push(...list);
      for (let i2 = 1; i2 < t; i2++) {
        changed.push(l + (d * (i2 + (fn(i * 31 + i2, 5) - 0.5) * 0.4)) / t);
      }
      for (let i = 1; i < n - 1; i++) {
        if (at[i] > l + 0.02 && at[i] < u - 0.02) {
          changed.push(at[i]);
        }
      }
      changed.push(u - 0.01);
    }
    changed.push(u);
    changed.sort((a, b) => a - b);
    const y = p ? 'concrete' : 'ground.kerb';
    const b = p ? 'iron.worn' : 'ground.kerb';
    const point = p ? [226 * h, 224 * h, 220 * h] : [255 * h, 253 * h, 250 * h];
    const S = !p && fn(i, 6) < 0.35 ? l + fn(i, 7) * d : -9;
    const C = [l, u].flatMap((u) => {
      const side = fn2(u, i, true);
      const x = side.x + side.nx * 0.08;
      const z = side.z + side.nz * 0.08;
      const y = through.walk(x, z) - 0.015;
      const y2 = Math.min(y - 0.01, through.bare(x, z) - 0.05);
      return [out2.vertex(x, y2, z, -side.nx, 0, -side.nz, u, 0), out2.vertex(x, y, z, -side.nx, 0, -side.nz, u, 0.15)];
    });
    out2.quad(C[2], C[0], C[1], C[3]);
    let w = null;
    for (let i2 = 0; i2 < changed.length; i2++) {
      const u = changed[i2];
      const side = fn2(u, i, i2 === 0 || i2 === changed.length - 1);
      const o = i2 === 0 || i2 === changed.length - 1;
      const c = +!o;
      const x = side.x + side.nx * 0.09;
      const z = side.z + side.nz * 0.09;
      const distance = Math.hypot(side.nx, side.nz);
      const nx = side.nx / distance;
      const nz = side.nz / distance;
      const C = Math.min(through.road(side.x, side.z), through.bare(side.x, side.z)) - 0.05;
      const T = Math.max(C + 0.07, through.walk(x, z) + kerbNumber4 + _ * c);
      const E = c * ((Math.abs(u - S) < 0.12 ? 0.014 : 0) + (p ? 0 : fn(i * 17 + i2, 8) ** 3 * 0.008));
      const D = o ? 0.35 : 1;
      const O = g * c;
      const fn3 = (e, y, a, ny, v, c) => {
        out.shade(c * D);
        return out.vertex(side.x + side.nx * (e + O), y, side.z + side.nz * (e + O), -nx * a, ny, -nz * a, u, v);
      };
      const list = [];
      const j = 0.82 + 0.18 * groundSurfacesOf(side.x, side.z, 1.3, 51);
      out
        .surface(y, 0.6)
        .tint(point[0] * 0.88 * j, point[1] * 0.87 * j, point[2] * 0.85 * j)
        .data(0.1, 0.12, 0, 0.5);
      list.push(fn3(0, C, 0.77, 0.64, 0, 1));
      out
        .surface(y, 0.45)
        .tint(point[0] * j, point[1] * j, point[2] * j)
        .data(0.1, 0.1, 0, 0.5);
      list.push(fn3(kerbNumber2, T - kerbNumber3 - E, 0.77, 0.64, T - kerbNumber3 - C, 1));
      out
        .surface(b, p ? 0.35 : 0.3)
        .tint(...(p ? [210, 204, 198] : [point[0], point[1], point[2]]))
        .data(0, 0, 0, 0.5);
      list.push(fn3(kerbNumber2, T - kerbNumber3 - E, 0.9, 0.43, T - kerbNumber3 - C, 1));
      list.push(fn3(0.028599999999999997 + E * 0.5, T - kerbNumber3 * 0.3 - E * 0.5, 0.7, 0.714, T - C - 0.005, 1));
      list.push(fn3(0.044 + E, T, 0.12, 0.993, T - C + 0.012, 1));
      if (p) {
        list.push(fn3(0.07200000000000001, T, 0, 1, T - C + 0.04, 1), -1);
      }
      out.surface(y, 0.4).tint(point[0] * j, point[1] * j, point[2] * j);
      if (p) {
        list[6] = fn3(0.07200000000000001, T, 0, 1, T - C + 0.04, 1);
      } else {
        list.push(list[4], list[4]);
      }
      list.push(fn3(kerbNumber, T, 0, 1, T - C + 0.15, 1));
      if (w) {
        out.quad(list[0], w[0], w[1], list[1]);
        out.quad(list[2], w[2], w[3], list[3]);
        out.quad(list[3], w[3], w[4], list[4]);
        if (p) {
          out.quad(list[4], w[4], w[5], list[5]);
        }
        out.quad(list[6], w[6], w[7], list[7]);
      }
      w = list;
    }
  }
}
function isKerb(list, at, n) {
  let r = 0;
  while (r < at.length - 2 && n > at[r + 1]) {
    r++;
  }
  const i = (n - at[r]) / (at[r + 1] - at[r]);
  const x = list[2 * r] + (list[2 * r + 2] - list[2 * r]) * i;
  const z = list[2 * r + 1] + (list[2 * r + 3] - list[2 * r + 1]) * i;
  return groundSurfacesOf(x, z, 90, 61) > (z > -1500 ? 0.68 : 0.52);
}
