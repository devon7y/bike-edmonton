// @ts-nocheck
export const shapeList = ['plane', 'deep', 'ridged', 'cracked', 'plated', 'smooth'];
const shapeNumber = 0.9;
const shapeList2 = [
  {
    cut: 0.0042,
    least: 0.005,
    slack: 0.02,
    sides: (e) => (e > 0.1 ? 14 : e > 0.045 ? 8 : e > 0.024 ? 5 : e > 0.014 ? 4 : 3),
    nth: 1,
    grown: 1,
    folded: true,
  },
  {
    cut: 0.0066,
    least: 0.0085,
    slack: 0.035,
    sides: (e) => (e > 0.1 ? 9 : e > 0.045 ? 5 : 3),
    nth: 1,
    grown: 1,
    folded: false,
  },
  {
    cut: 0.015,
    least: 0.024,
    slack: 0.08,
    sides: (e) => (e > 0.1 ? 6 : e > 0.045 ? 4 : 3),
    nth: 1,
    grown: 1,
    folded: false,
  },
  {
    cut: 0.012,
    least: 0.013,
    slack: 0.06,
    sides: (e) => (e > 0.1 ? 7 : e > 0.045 ? 4 : 3),
    nth: 2,
    grown: 1.36,
    folded: false,
  },
];
const shapeOf = (i, t) => {
  let n = Math.imul(i + 1013904242, 1540483477) ^ Math.imul(t + 1, 461845907);
  n = Math.imul(n ^ (n >>> 15), 739982445);
  return ((n ^ (n >>> 12)) >>> 0) / 4294967296;
};
export function makeShape(bytes) {
  const t = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
  return {
    heads: JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + t))),
    body: new DataView(bytes.buffer, bytes.byteOffset + 4 + t),
  };
}
function doShape(list, uint16, slack, list2) {
  list2.fill(0, 0, uint16);
  list2[0] = list2[uint16 - 1] = 1;
  const i = [[0, uint16 - 1]];
  while (i.length) {
    const [t, a] = i.pop();
    const o = t * 5;
    const s = a * 5;
    const c = list[s] - list[o];
    const l = list[s + 1] - list[o + 1];
    const u = list[s + 2] - list[o + 2];
    const d = c * c + l * l + u * u || 1e-9;
    let slack2 = slack;
    let p = -1;
    for (let n = t + 1; n < a; n++) {
      const t = n * 5;
      const r = Math.min(
        1,
        Math.max(0, ((list[t] - list[o]) * c + (list[t + 1] - list[o + 1]) * l + (list[t + 2] - list[o + 2]) * u) / d),
      );
      const distance =
        Math.hypot(list[t] - list[o] - r * c, list[t + 1] - list[o + 1] - r * l, list[t + 2] - list[o + 2] - r * u) +
        Math.abs(list[t + 3] - list[o + 3] - r * (list[s + 3] - list[o + 3])) * 2;
      if (distance > slack2) {
        slack2 = distance;
        p = n;
      }
    }
    if (p > 0) {
      list2[p] = 1;
      i.push([t, p], [p, a]);
    }
  }
}
export function makeStreet(tenement, head, r) {
  const i = shapeList2[r];
  const { body } = tenement;
  const list = [];
  const list2 = [];
  const list3 = [];
  const list4 = [];
  const list5 = [];
  const list6 = [];
  let h = 0;
  const fn = (e, t, n, r, i, a, o, s, c, m, g, _, v = 0, y = 0, b = 0, x = 0) => {
    list.push(e, t, n);
    list2.push(r * 127, i * 127, a * 127, 0);
    list3.push(o, s);
    list4.push(c, m * 255, g * 255, _ * 255);
    list5.push(v, y, b, x);
    return h++;
  };
  const list7 = new Float64Array(2000);
  const list8 = new Uint8Array(400);
  let woodAt = head.woodAt;
  for (let i2 = 0; i2 < head.chains; i2++) {
    let uint16 = body.getUint16(head.lengthsAt + i2 * 2, true);
    const uint16_2 = uint16;
    for (let e = 0; e < uint16; e++, woodAt += 10) {
      for (let i = 0; i < 3; i++) {
        list7[e * 5 + i] = body.getInt16(woodAt + i * 2, true) / 1200;
      }
      list7[e * 5 + 3] = body.getUint16(woodAt + 6, true) / 100000;
      list7[e * 5 + 4] = body.getUint16(woodAt + 8, true) / 255;
    }
    while (uint16 > 1 && list7[(uint16 - 1) * 5 + 3] < i.cut) {
      uint16--;
    }
    if (uint16 < 2) {
      continue;
    }
    const u = list7[8];
    const sides = i.sides(i2 || head.low ? u : 1);
    const f = Math.max(1, Math.round((2 * Math.PI * u) / shapeNumber));
    const p = i2 === 0 && !head.low;
    doShape(list7, uint16, i.slack * (u > 0.03 ? 1 : 3), list8);
    let b = 1;
    let x = 0;
    let S = 0;
    let C = shapeOf(i2, 3) * 7;
    let w = -1;
    let T = 0;
    let E = 0;
    let D = 0;
    let O = true;
    const fn2 = (n, r, o, c, l, u, _, v) => {
      if (!O) {
        C += Math.hypot(n - T, r - E, o - D) / shapeNumber;
      }
      T = n;
      E = r;
      D = o;
      O = false;
      let y = b * u + x * _ + S * v;
      if (Math.abs(y) > 0.95) {
        b = 0;
        x = 1;
        S = 0;
        y = _;
      }
      b -= u * y;
      x -= _ * y;
      S -= v * y;
      const distance = Math.hypot(b, x, S);
      b /= distance;
      x /= distance;
      S /= distance;
      const A = _ * S - v * x;
      const j = v * b - u * S;
      const M = u * x - _ * b;
      const N = p ? Math.exp(-Math.max(0, r + 0.02) / 0.16) : 0;
      const P = h;
      const least = Math.max(c, i.least);
      const I = c > 0.05 ? 0 : Math.min(0.85, (0.05 - c) * 19);
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const m = b * cos + A * sin;
        const h = x * cos + j * sin;
        const _ = S * cos + M * sin;
        const least2 =
          least *
          (1 +
            N * (0.38 + 0.26 * Math.sin(a * 3 + head.high) + 0.14 * Math.sin(a * 5 + 1.3)) +
            (c > 0.045
              ? 0.035 * Math.sin(a * 2 + r * 1.7 + i2) +
                0.03 * Math.sin(a * 3 - r * 2.9 + head.wide) +
                0.025 * Math.sin(r * 4.3 + i2)
              : 0));
        fn(
          n + m * least2,
          r + h * least2,
          o + _ * least2,
          m,
          h + N * 0.35,
          _,
          (i / sides) * f,
          C,
          head.bark + 1,
          (0.25 + 0.75 * l) * (1 - 0.45 * N),
          I,
          shapeOf(i2, 7),
        );
      }
      if (w >= 0) {
        for (let i = 0; i < sides; i++) {
          const t = w + i;
          const n = P + i;
          list6.push(t, n + 1, n, t, t + 1, n + 1);
        }
      }
      w = P;
    };
    if (p) {
      let e = 0;
      while (list7[e * 5 + 1] < 1.1) {
        e++;
      }
      const t = list7[0];
      const n = list7[2];
      const i = list7[e * 5 + 1];
      const a = e * 5;
      for (const e of r ? [-0.2, 0.02, 0.3] : [-0.2, 0, 0.06, 0.15, 0.3, 0.55]) {
        const r = (e + 0.25) / (i + 0.25);
        fn2(
          t + (list7[a] - t) * r,
          e,
          n + (list7[a + 2] - n) * r,
          list7[a + 3] * (1.1 - 0.1 * r),
          list7[a + 4] * (0.8 + 0.2 * r),
          0,
          1,
          0,
        );
      }
      for (let i = 0; i < e; i++) {
        list8[i] = 0;
      }
      list8[e] = 1;
      if (!r) {
        for (let t = e; t < uint16 && list7[t * 5 + 3] > 0.05; t += list7[t * 5 + 3] > 0.1 ? 1 : 2) {
          list8[t] = 1;
        }
      }
    }
    let A = 0;
    for (let i2 = 0; i2 < uint16; i2++) {
      if (!list8[i2]) {
        continue;
      }
      let t = i2 + 1;
      while (t < uint16 && !list8[t]) {
        t++;
      }
      const n = (i2 ? A : 0) * 5;
      const r = (t < uint16 ? t : i2) * 5;
      const distance = Math.hypot(list7[r] - list7[n], list7[r + 1] - list7[n + 1], list7[r + 2] - list7[n + 2]) || 1;
      const s = i2 * 5;
      fn2(
        list7[s],
        list7[s + 1],
        list7[s + 2],
        uint16 < uint16_2 && i2 === uint16 - 1 ? i.least * 0.7 : list7[s + 3],
        list7[s + 4],
        (list7[r] - list7[n]) / distance,
        (list7[r + 1] - list7[n + 1]) / distance,
        (list7[r + 2] - list7[n + 2]) / distance,
      );
      A = i2;
    }
  }
  for (let i2 = 0; i2 < head.sprays; i2++) {
    if (i2 % i.nth) {
      continue;
    }
    const spraysAt = head.spraysAt + i2 * 22;
    const fn2 = (e) => body.getInt8(spraysAt + e) / 127;
    const fn3 = (e) => body.getUint8(spraysAt + e);
    const int16 = body.getInt16(spraysAt, true) / 1200;
    const int16_2 = body.getInt16(spraysAt + 2, true) / 1200;
    const int16_3 = body.getInt16(spraysAt + 4, true) / 1200;
    const d = fn2(6);
    const f = fn2(7);
    const p = fn2(8);
    const _ = fn2(9);
    const v = fn2(10);
    const y = fn2(11);
    const b = f * y - p * v;
    const x = p * _ - d * y;
    const S = d * v - f * _;
    const C = (fn3(15) / 150) * i.grown;
    const w = fn3(19) / 255;
    const T = fn3(20) / 255;
    const E = Math.floor(shapeOf(i2, 11) * 255);
    const D = shapeOf(i2, 5);
    const O = shapeOf(i2, 9) < 0.5 ? -1 : 1;
    const k = i.folded ? 2 : 1;
    const A = i.folded ? (shapeOf(i2, 13) - 0.5) * 0.7 : 0;
    const j = i.folded ? (shapeOf(i2, 17) - 0.5) * 0.3 : 0;
    const M = h;
    for (let i = 0; i < 2; i++) {
      for (let i2 = 0; i2 <= k; i2++) {
        const n = i2 / k;
        const i3 = (n - 0.5) * C;
        const s = (Math.abs(n - 0.5) * A + i * j) * C;
        const c = i * C;
        fn(
          int16 + b * i3 + _ * s + d * c,
          int16_2 + x * i3 + v * s + f * c,
          int16_3 + S * i3 + y * s + p * c,
          fn2(12),
          fn2(13),
          fn2(14),
          O < 0 ? 1 - n : n,
          i,
          0,
          w,
          i ? T : T * 0.55,
          D,
          fn3(16),
          fn3(17),
          fn3(18),
          E,
        );
      }
    }
    for (let i = 0; i < k; i++) {
      const t = M + i;
      const n = M + k + 1 + i;
      list6.push(t, t + 1, n + 1, t, n + 1, n);
    }
  }
  return {
    position: new Float32Array(list),
    normal: Int8Array.from(list2, (e) => Math.round(Math.max(-127, Math.min(127, e)))),
    uv: new Float32Array(list3),
    look: Uint8Array.from(list4, (e) => Math.round(Math.min(255, Math.max(0, e)))),
    more: new Uint8Array(list5),
    index: new Uint32Array(list6),
  };
}
