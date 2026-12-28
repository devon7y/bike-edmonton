// @ts-nocheck
export const partsList = [2.1, 2.5, 2.95, 3.5, 4.15, 4.9, 5.8];
export const partsList2 = [2.7, 2.88, 3.07, 3.27, 3.49, 3.72, 3.97, 4.24];
export const partsNumber = 1.06;
const partsNumber2 = 0.98;
export const partsList3 = ['plain', 'crossed', 'belly'];
export const partsOf = (e) => e * 0.66;
const depth = 0.46;
export const partsList4 = [0.9600000000000001 - depth / 2, 0.31];
export const partsList5 = [26, 62, 150, 440];
const sheetOf = (edge) =>
  edge.use({
    surface: 'iron.painted',
    tint: [255, 255, 255],
    wear: 0.55,
  });
function doParts(sheet, list, list2, list3, list4 = list3, a = 4, shadow = 'near') {
  const out = sheet.pen('solid', {
    shadow,
  });
  const c = list2[0] - list[0];
  const l = list2[1] - list[1];
  const u = list2[2] - list[2];
  const distance = Math.hypot(c, l, u);
  if (distance < 0.0001) {
    return;
  }
  const distance2 = Math.hypot(c, u);
  const p = distance2 < distance * 0.02;
  const m = p ? 1 : u / distance2;
  const h = p ? 0 : -c / distance2;
  const g = (h * l) / distance;
  const _ = (m * u - h * c) / distance;
  const v = (-m * l) / distance;
  const list5 = list3 / 2;
  const list6 = list4 / 2;
  const list7 = [
    [-list5, -list6],
    [list5, -list6],
    [list5, list6],
    [-list5, list6],
  ];
  for (let i = 0; i < 4; i++) {
    if (a === 2 && (i === 1 || i === 3) == list3 > list4) {
      continue;
    }
    const o = list7[i];
    const c = list7[(i + 1) % 4];
    const fn = (point) => [m * point[0] + g * point[1], _ * point[1], h * point[0] + v * point[1]];
    const point = fn(o);
    const point2 = fn(c);
    const point3 = [point[0] + point2[0], point[1] + point2[1], point[2] + point2[2]];
    const distance2 = Math.hypot(point3[0], point3[1], point3[2]) || 1;
    const fn2 = (point, point2, u, v) =>
      out.vertex(
        point[0] + point2[0],
        point[1] + point2[1],
        point[2] + point2[2],
        point3[0] / distance2,
        point3[1] / distance2,
        point3[2] / distance2,
        u,
        v,
      );
    out.quad(
      fn2(list, point, 0, 0),
      fn2(list, point2, list3, 0),
      fn2(list2, point2, list3, distance),
      fn2(list2, point, 0, distance),
    );
  }
}
export function drawParts(out, t, width, r, i = 3.2) {
  const sheet = sheetOf(out);
  const width2 = width / 2;
  const s = t === 0 ? 8 : t === 1 ? 6 : t === 2 ? 3 : 1;
  const c = 0.9600000000000001 / s;
  const l = t === 3 ? 0.9800000000000001 : c * (t === 2 ? 0.62 : 0.6);
  const u = partsOf(i) / 2;
  const point = [u - 1.75, u + 0.05].map((e) => e * (r || 1)).sort((a, b) => a - b);
  const f = partsList4[0] - depth / 2 - 0.05;
  const out2 = sheet.pen('solid', {
    shadow: t === 0 ? 'near' : 'all',
  });
  for (let i = 0; i < s; i++) {
    const n = 0.05 + i * c + (c - l) / 2;
    const i2 = n + l;
    const a = r !== 0 && i2 > f && t < 3;
    for (const [e, r] of a
      ? [
          [-width2, Math.max(-width2, point[0])],
          [Math.min(width2, point[1]), width2],
        ]
      : [[-width2, width2]]) {
      if (r - e < 0.05) {
        continue;
      }
      const a = t === 3 ? 0.03 : 0.012;
      const fn = (x, y, z, ny) => out2.vertex(x, y, z, 0, ny, 0, x, z);
      out2.shade(1);
      out2.quad(fn(e, a, i2, 1), fn(r, a, i2, 1), fn(r, a, n, 1), fn(e, a, n, 1));
      out2.shade(0.62);
      out2.quad(fn(e, 0, n, -1), fn(r, 0, n, -1), fn(r, 0, i2, -1), fn(e, 0, i2, -1));
    }
  }
  out2.shade(1);
  const height = t === 3 ? 0.09 : 0.07;
  sheet.box(0, -0.05, 1.04, width, height, 0.04, t > 1 ? ['back', 'left', 'right'] : []);
  const h = t === 3 ? 0 : t === 2 ? 2 : width > 3.8 ? 4 : 3;
  for (let i = 0; i < h; i++) {
    const x = -width2 + 0.04 + ((width - 0.08) * i) / (h - 1);
    if (t < 2 || i === 0 || i === h - 1) {
      sheet.box(x, -0.06, partsNumber / 2, 0.05, 0.06, 1.04, t > 0 ? ['top', 'back'] : ['back']);
    }
    if (t === 0) {
      doParts(sheet, [x, -0.04, partsNumber * 0.86], [x, -0.62, 0.06], 0.034);
      doParts(sheet, [x, -0.62, 0.06], [x, -0.86, 0.02], 0.034);
      sheet.box(x, -0.98, 0.015, 0.09, 0.22, 0.03, ['back']);
    } else {
      doParts(
        sheet,
        [x, -0.04, partsNumber * 0.86],
        [x, -0.72, 0.02],
        t === 2 ? 0.06 : 0.04,
        undefined,
        t === 2 ? 2 : 4,
      );
    }
  }
}
export function drawParts2(out, t, width, r, random) {
  const sheet = sheetOf(out);
  const o = width / 2 - 0.02;
  const s = 1.03;
  const c = partsNumber2;
  const list = [0.034, 0.04, 0.055, 0.075][t];
  const u = t > 1 ? 2 : 4;
  const fn = (e, list, list2 = list) => {
    const i = t === 3 ? 2 : 4;
    doParts(sheet, [-o, e, s], [o, e, s], list, list2, i);
    doParts(sheet, [-o, e, 0], [-o, e, s], list, list2, i);
    doParts(sheet, [o, e, s], [o, e, 0], list, list2, i);
  };
  fn(c, list, t < 2 ? 0.03 : list);
  if (t < 3) {
    fn(0.14, t === 2 ? 0.04 : 0.024, t === 2 ? 0.04 : 0.03);
  }
  if (t < 2) {
    fn(0.8099999999999999, 0.018, 0.024);
  }
  for (const e of [-o, o]) {
    doParts(sheet, [e, -0.04, s], [e, c + (t < 2 ? 0.05 : 0), s], list, list, u);
  }
  const f = Math.max(1, Math.round(width / 1.5));
  if (t < 3) {
    for (let i = 1; i < f; i++) {
      doParts(sheet, [-o + (2 * o * i) / f, 0, s], [-o + (2 * o * i) / f, c, s], t === 2 ? 0.045 : 0.026, undefined, u);
    }
  }
  const list2 = [0.125, 0.19, 0.42, 0.95][t];
  const list3 = [0.0135, 0.021, 0.044, 0.075][t];
  const h = r === 'belly' && t < 2 ? 0.13 : 0;
  const fn2 = (e, n, r, o) => {
    const list = list3 * (t === 0 && random.chance(0.04) ? 0 : 1);
    if (!list) {
      return;
    }
    if (!h) {
      doParts(sheet, [e, 0.02, n], [e, c, n], list, list, t === 0 ? 4 : 2, t === 0 ? 'none' : 'near');
      return;
    }
    const list2 = t
      ? [
          [e, 0.02, n],
          [e + r * h, 0.3, n + o * h],
          [e, c, n],
        ]
      : [
          [e, 0.02, n],
          [e + r * h, 0.2, n + o * h],
          [e + r * h * 0.9, 0.42, n + o * h * 0.9],
          [e, 0.8, n],
          [e, c, n],
        ];
    for (let i = 0; i + 1 < list2.length; i++) {
      doParts(sheet, list2[i], list2[i + 1], list, list, 2, 'none');
    }
  };
  const _ = Math.max(1, Math.round((2 * o) / list2));
  const v = Math.max(1, Math.round(s / list2));
  for (let i = 1; i < _; i++) {
    fn2(-o + (2 * o * i) / _, s, 0, 1);
  }
  for (let i = 1; i < v; i++) {
    for (const t of [-1, 1]) {
      fn2(t * o, (s * i) / v, t, 0);
    }
  }
  if (r === 'crossed' && t < 3) {
    const list = t === 2 ? 0.035 : 0.016;
    for (let i = 0; i < f; i++) {
      const r = -o + (2 * o * i) / f + 0.03;
      const i2 = -o + (2 * o * (i + 1)) / f - 0.03;
      doParts(sheet, [r, 0.16, 1.046], [i2, 0.79, 1.046], list, undefined, 2);
      doParts(sheet, [r, 0.79, 1.06], [i2, 0.16, 1.06], list, undefined, 2);
      if (t === 0) {
        sheet
          .at((r + i2) / 2, 0.48, 1.066)
          .turn(0, -Math.PI / 2)
          .lathe(
            0,
            0,
            0,
            [
              [0.1, 0],
              [0.1, 0.012],
              [0.001, 0.014],
            ],
            10,
          );
      }
    }
  }
}
export function drawParts3(out, t, n) {
  const sheet = sheetOf(out);
  const i = partsOf(n);
  const a = -i / 2;
  const o = i / 2;
  const depth2 = depth / 2;
  n / i;
  const distance = Math.hypot(n, i);
  const list = [0.15, 0.15, 0.17, 0.2][t];
  const out2 = sheet.pen('solid', {
    shadow: 'all',
  });
  for (const e of t === 3 ? [0] : [-0.23, depth2]) {
    const s = -n / distance;
    const d = i / distance;
    const list2 = list / 2;
    for (const nz of [1, -1]) {
      const fn = (e, n, v, z) => out2.vertex(e + s * v, n + d * v, z, 0, 0, nz, (e - a) * 1.5, v);
      const i = [
        fn(a, 0, -list2, e + nz * 0.006),
        fn(o, n, -list2, e + nz * 0.006),
        fn(o, n, list2, e + nz * 0.006),
        fn(a, 0, list2, e + nz * 0.006),
      ];
      if (nz > 0) {
        out2.quad(i[0], i[1], i[2], i[3]);
      } else {
        out2.quad(i[1], i[0], i[3], i[2]);
      }
    }
    if (t < 2) {
      doParts(sheet, [a, 0.82, e], [o, n + 0.82, e], t ? 0.034 : 0.028);
    } else {
      doParts(sheet, [a, 0.82, e], [o, n + 0.82, e], t === 2 ? 0.05 : 0.07, undefined, 2);
    }
    if (t < 3) {
      for (let i2 = 0, s = t === 2 ? 2 : 4; i2 <= s; i2++) {
        const c = i2 / s;
        doParts(
          sheet,
          [a + i * c, n * c, e],
          [a + i * c, n * c + 0.82, e],
          t === 2 ? 0.04 : 0.018,
          undefined,
          t ? 2 : 4,
        );
      }
    }
  }
  const d = Math.round(n / (t < 2 ? 0.22 : t === 2 ? 0.44 : 0.7));
  const depth3 = t === 3 ? depth * 0.7 : 0.45;
  const p = t === 0 ? 0.085 : t === 1 ? 0.19 : t === 2 ? 0.24 : 0.3;
  for (let i2 = 1; i2 < d; i2++) {
    const r = a + (i * i2) / d;
    const o = (n * i2) / d;
    for (const e of t === 0 ? [-0.055, 0.055] : [0]) {
      const fn = (u, z, ny) => out2.vertex(r + e + u, o + (ny > 0 ? 0.01 : 0), z, 0, ny, 0, u, z);
      const n = p / 2;
      out2.shade(1);
      out2.quad(fn(-n, depth3 / 2, 1), fn(n, depth3 / 2, 1), fn(n, -depth3 / 2, 1), fn(-n, -depth3 / 2, 1));
      out2.shade(0.62);
      out2.quad(fn(-n, -depth3 / 2, -1), fn(n, -depth3 / 2, -1), fn(n, depth3 / 2, -1), fn(-n, depth3 / 2, -1));
    }
    out2.shade(1);
  }
}
export function drawEscapeDrop(out, t) {
  const sheet = sheetOf(out);
  const r = 0.07;
  const i = 0.21;
  const list = [0.03, 0.036, 0.055, 0.07][t];
  for (const e of t === 3 ? [0] : [-0.21, i]) {
    doParts(sheet, [e, -1.25, r], [e, 2.35, r], list, list, t > 1 ? 2 : 4, 'all');
    if (t < 2) {
      doParts(
        sheet,
        [e * 1.25, -0.1, 0.020000000000000004],
        [e * 1.25, 2.8000000000000003, 0.020000000000000004],
        0.022,
      );
      doParts(sheet, [e * 1.25, 2.8000000000000003, 0.020000000000000004], [e * 1.25, 2.97, -0.35], 0.022);
      doParts(sheet, [e * 1.25, 2.97, -0.35], [e * 1.25, 2.65, -1.04], 0.022);
    }
  }
  if (t === 3) {
    return;
  }
  const o = t === 0 || t === 1 ? 12 : 5;
  for (let i2 = 0; i2 < o; i2++) {
    const a = -1.13 + (i2 * 3.4) / (o - 1);
    doParts(sheet, [-0.21, a, r], [i, a, r], t === 2 ? 0.04 : 0.02, undefined, t ? 2 : 4);
  }
  if (t < 2) {
    doParts(
      sheet,
      [-0.2625, 2.8000000000000003, 0.020000000000000004],
      [i * 1.25, 2.8000000000000003, 0.020000000000000004],
      0.03,
    );
    doParts(sheet, [i * 1.6, 1.1, -0.03], [i * 1.6, 2.8000000000000003, -0.03], 0.008, undefined, 2);
    sheet.lathe(
      i * 1.6,
      0.72,
      -0.03,
      [
        [0.055, 0],
        [0.055, 0.38],
        [0.01, 0.4],
      ],
      t ? 5 : 8,
    );
  }
}
export function drawEscapeSwing(out, t) {
  const sheet = sheetOf(out);
  const r = 3.3;
  const depth2 = depth / 2;
  for (const z of t === 3 ? [0] : [-0.23, depth2]) {
    sheet.box(r / 2 - 0.6, 0.06, z, 4.5, 0.15, t > 1 ? 0.05 : 0.014, t > 1 ? ['left', 'right'] : []);
    if (t < 3) {
      doParts(sheet, [0, 0.9, z], [r, 0.9, z], t === 2 ? 0.05 : 0.026, undefined, t > 1 ? 2 : 4);
      for (const i of [0.1, r / 2, r]) {
        doParts(sheet, [i, 0.15, z], [i, 0.9, z], t === 2 ? 0.04 : 0.018, undefined, 2);
      }
    }
  }
  if (t < 3) {
    for (let i = 0, r = t === 2 ? 6 : 14; i < r; i++) {
      sheet.box(
        0.2 + (i * 3) / (r - 1),
        0.07,
        0,
        0.02,
        0.17,
        depth,
        t ? ['top', 'bottom', 'front', 'back'] : ['front', 'back'],
      );
    }
  }
  sheet.box(-1.05, -0.02, 0, 0.3, 0.32, 0.52, t > 1 ? ['bottom'] : []);
}
export function drawParts4(out, t, n) {
  const sheet = sheetOf(out);
  const i = 0.21;
  const a = n + 0.9;
  for (const e of t === 3 ? [0] : [-0.21, i]) {
    doParts(sheet, [e, 0, 0], [e, a, 0], [0.026, 0.034, 0.05, 0.08][t], undefined, t > 1 ? 2 : 4);
  }
  if (t < 3) {
    for (let i2 = 0.3; i2 < a - 0.1; i2 += t === 2 ? 0.62 : 0.31) {
      doParts(sheet, [-0.21, i2, 0], [i, i2, 0], t === 2 ? 0.035 : 0.018, undefined, t ? 2 : 4);
    }
  }
}
export function drawEscapePots(out, t, random) {
  if (t !== 3) {
    for (const [x, i] of [
      [-0.32, 1],
      [0, 0.8],
      [0.3, 1.1],
    ]) {
      out
        .use({
          surface: 'terracotta',
          tint: random.chance(0.7) ? [168, 96, 68] : [210, 206, 196],
          wear: 0.6,
        })
        .lathe(
          x,
          0.02,
          0,
          [
            [0.08 * i, 0],
            [0.12 * i, 0.2 * i],
            [0.1 * i, 0.2 * i],
          ],
          t ? 5 : 9,
        );
      const out2 = out
        .pen('solid', {
          shadow: 'near',
        })
        .surface('cloth', 0.2);
      const o = t === 2 ? 3 : t ? 6 : 30;
      const s = random.between(0, 1);
      for (let i2 = 0; i2 < o; i2++) {
        const random2 = random() * 6.283;
        const o = (0.2 + random() * 0.3) * i;
        const c = (0.05 + random() * 0.12) * i;
        const l = (t ? 0.13 : 0.055) * i;
        const u = random.between(0.4, 0.85);
        const x2 = x + Math.sin(random2) * c;
        const cos = Math.cos(random2) * c;
        out2.tint((84 + 40 * s) * u, 104 * u, 48 * u);
        for (const t of [1, -1]) {
          const n = [
            [-1, -1],
            [1, -0.7],
            [0.8, 1],
            [-0.7, 0.8],
          ].map(([u, v]) =>
            out2.vertex(
              x2 + Math.cos(random2) * u * t * l,
              o + v * l,
              cos - Math.sin(random2) * u * t * l,
              Math.sin(random2) * t * 0.7,
              0.7,
              Math.cos(random2) * t * 0.7,
              u,
              v,
            ),
          );
          out2.quad(n[0], n[1], n[2], n[3]);
        }
      }
    }
  }
}
export function drawEscapeCooler(out, t) {
  out
    .use({
      surface: 'panel.metal',
      tint: [186, 182, 170],
      wear: 0.7,
    })
    .box(0, 0.03, 0, 0.8, 0.56, 0.3, t ? ['bottom', 'back'] : ['bottom']);
  if (t < 2) {
    out
      .use({
        surface: 'mesh.dark',
      })
      .at(-0.1, 0.31, 0.152)
      .turn(0, -Math.PI / 2)
      .lathe(
        0,
        0,
        0,
        [
          [0.2, 0],
          [0.001, 0.002],
        ],
        t ? 8 : 14,
      );
  }
}
export function drawEscapeBoxes(out, t, random) {
  out
    .use({
      surface: 'plastic',
      tint: random.choose([
        [168, 44, 38],
        [46, 72, 118],
        [90, 92, 88],
      ]),
      wear: 0.6,
    })
    .box(-0.2, 0.02, 0, 0.38, 0.28, 0.32, t ? ['bottom'] : []);
  if (t < 3) {
    out
      .use({
        surface: 'wood.weathered',
        wear: 0.6,
      })
      .box(0.28, 0.02, 0.02, 0.42, 0.2, 0.3, t ? ['bottom'] : []);
  }
}
