// @ts-nocheck
import '../street/ground-height.ts';
import { clamp, smoothNoise, smoothstep } from './kit.ts';
import { rocksList } from './rocks.ts';
import { y } from '../street/kerb-height.ts';

const lawnList = [152, 52, 18];
export function drawLawn(front, out, outline) {
  const { x0, z0, size } = front;
  const o = out.lod === 0;
  const s = lawnList[out.lod];
  const size2 = size / s;
  const l = 1.1;
  let u = 0;
  let d = Infinity;
  let f = -1 / 0;
  let p = Infinity;
  let m = -1 / 0;
  outline.forEach(([e, t], index) => {
    const [i, a] = outline[(index + 1) % outline.length];
    u += e * a - i * t;
    d = Math.min(d, e);
    f = Math.max(f, e);
    p = Math.min(p, t);
    m = Math.max(m, t);
  });
  const g = Math.min(3.6, 0.35 + 0.085 * Math.sqrt(Math.abs(u) / 2));
  let _ = 0;
  let value = 0;
  const fn = (e, t) => {
    let r = Infinity;
    let i = 0;
    let a = 0;
    let o = false;
    for (let s = 0, count = outline.length - 1; s < outline.length; count = s++) {
      const [l, u] = outline[count];
      const [d, f] = outline[s];
      const p = d - l;
      const m = f - u;
      const clamp2 = clamp(((e - l) * p + (t - u) * m) / (p * p + m * m || 1));
      const g = e - l - p * clamp2;
      const _ = t - u - m * clamp2;
      const v = g * g + _ * _;
      if (v < r) {
        r = v;
        i = g;
        a = _;
      }
      if (u > t != f > t && e < ((l - d) * (t - f)) / (u - f) + d) {
        o = !o;
      }
    }
    const s = Math.sqrt(r);
    const c = o ? 1 : -1;
    _ = c * s;
    value = s > 0.0001 ? (c * (i * rocksList[0] + a * rocksList[1])) / s : 0;
  };
  const fn2 = (x0, z0) => {
    fn(x0, z0);
    const n = _ + 2.2 * (smoothNoise(x0, z0, 3.1, 91) - 0.5);
    if (n <= 0) {
      return Math.max(-0.5, n * 0.7) - 0.02;
    }
    const r = 1.5 + 5.5 * smoothstep(-0.5, 0.75, value);
    const i = smoothNoise(x0, z0, 8.5, 93) * 0.75 + smoothNoise(x0, z0, 3.4, 95) * 0.3;
    let a = g * (1 - Math.exp(-n / r)) * (0.42 + i) + 0.16 * Math.min(1, n) * (smoothNoise(x0, z0, 1.5, 97) - 0.35);
    const s = 0.3 + 0.16 * smoothNoise(x0, z0, 21, 99);
    const c = 0.2 + 0.7 * smoothstep(0.35, -0.35, value) * smoothstep(9, 2, n);
    const l = (a + (x0 * rocksList[0] + z0 * rocksList[1]) * 0.09) / s;
    a += (Math.floor(l) + smoothstep(0.55, 0.97, l - Math.floor(l)) - l) * s * c;
    if (o) {
      const n = x0 * rocksList[1] - z0 * rocksList[0];
      a -=
        0.05 * Math.abs(Math.sin(n * 2.1 + smoothNoise(x0, z0, 4, 101) * 4)) * (1 - c) +
        0.13 * smoothstep(0.04, 0, Math.abs(smoothNoise(x0, z0, 3.2, 103) - 0.5));
    }
    return Math.max(0.02, a);
  };
  const x = Math.max(0, Math.floor((d - l - x0) / size2));
  const S = Math.min(s, Math.ceil((f + l - x0) / size2));
  const C = Math.max(0, Math.floor((p - l - z0) / size2));
  const w = Math.min(s, Math.ceil((m + l - z0) / size2));
  if (S <= x || w <= C) {
    return;
  }
  const T = S - x + 3;
  const list = new Float32Array(T * (w - C + 3));
  const pen = out.pen('solid');
  const fn3 = (e, t) => (t - C + 1) * T + e - x + 1;
  for (let e = C - 1; e <= w + 1; e++) {
    for (let t = x - 1; t <= S + 1; t++) {
      list[fn3(t, e)] = fn2(x0 + t * size2, z0 + e * size2);
    }
  }
  const list2 = new Int32Array(list.length).fill(-1);
  const fn4 = (t, n) => {
    const a = fn3(t, n);
    if (list2[a] >= 0) {
      return list2[a];
    }
    const x0_2 = x0 + t * size2;
    const z0_2 = z0 + n * size2;
    const value = list[a];
    const x = x0_2 + (t === s ? -0.01 : 0);
    const z = z0_2 + (n === s ? -0.01 : 0);
    const y2 = front.ground(x, z) + y + value;
    const _ = (front.ground(x - 2, z) - front.ground(x + 2, z)) / 4;
    const v = (front.ground(x, z - 2) - front.ground(x, z + 2)) / 4;
    let nx = _ + (list[a - 1] - list[a + 1]) / (2 * size2);
    let nz = v + (list[a - T] - list[a + T]) / (2 * size2);
    const distance = Math.hypot(nx, 1, nz);
    const ny = 1 / distance;
    nx /= distance;
    nz /= distance;
    const smoothstep2 = smoothstep(0.55, 0.96, ny);
    const w = 0.72 + 0.3 * smoothNoise(x0_2, z0_2, 4.7, 43) + 0.14 * smoothNoise(x0_2, z0_2, 1.2, 45);
    const O = (0.6 + 0.4 * smoothstep2) * w;
    const smoothstep3 =
      smoothstep(0.56, 0.82, smoothNoise(x0_2, z0_2, 2.6, 41)) * (0.2 + 0.35 * smoothstep(0.9, 0.2, value));
    const A = smoothstep2 * smoothstep(0.6, 0.85, smoothNoise(x0_2, z0_2, 1.9, 47)) * 0.12;
    pen
      .surface('ground.rock', 0.4)
      .tint(
        Math.min(255, 246 * O * (1 - 0.3 * smoothstep3) + 40 * A),
        Math.min(255, 242 * O * (1 - 0.08 * smoothstep3) + 46 * A),
        Math.min(255, 232 * O * (1 - 0.45 * smoothstep3) + 30 * A),
      )
      .shade(value < 0.03 ? 0.6 : 0.72 + 0.28 * ny)
      .data(0, smoothstep(0.4, 0.05, value) * 0.22, 0, 0.5);
    return (list2[a] = pen.vertex(
      x0_2,
      y2,
      z0_2,
      nx,
      ny,
      nz,
      (x0_2 - d) * rocksList[1] - (z0_2 - p) * rocksList[0],
      (x0_2 - d) * rocksList[0] + (z0_2 - p) * rocksList[1] + value,
    ));
  };
  for (let e = C; e < w; e++) {
    for (let t = x; t < S; t++) {
      const n = fn3(t, e);
      if (Math.max(list[n], list[n + 1], list[n + T], list[n + T + 1]) < -0.04) {
        continue;
      }
      const r = fn4(t, e);
      const i = fn4(t + 1, e);
      const a = fn4(t + 1, e + 1);
      const o = fn4(t, e + 1);
      if (Math.abs(list[n] - list[n + T + 1]) < Math.abs(list[n + 1] - list[n + T])) {
        pen.triangle(r, o, a);
        pen.triangle(r, a, i);
      } else {
        pen.triangle(r, o, i);
        pen.triangle(i, o, a);
      }
    }
  }
  if (o) {
    for (let i = 0; i < outline.length; i++) {
      const [o, s] = outline[i];
      const [c, l] = outline[(i + 1) % outline.length];
      const distance = Math.hypot(c - o, l - s) || 1;
      const f = u > 0 ? 1 : -1;
      const p = (-(l - s) / distance) * f * 1.2;
      const m = ((c - o) / distance) * f * 1.2;
      const h = (o + c) / 2 + p;
      const g = (s + l) / 2 + m;
      if (h >= x0 && h < x0 + size && g >= z0 && g < z0 + size) {
        out.wall(o + p, s + m, c + p, l + m, 0.15, 0.8);
      }
    }
  }
}
