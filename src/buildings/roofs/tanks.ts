// @ts-nocheck
export const tanksList = [
  {
    legs: 4.2,
    radius: 1.85,
    height: 3.7,
    lid: 1.25,
    wood: [140, 114, 90],
    steel: [58, 50, 46],
    posts: 2,
    braced: true,
  },
  {
    legs: 5.6,
    radius: 2.1,
    height: 4.1,
    lid: 1.1,
    wood: [116, 97, 82],
    steel: [46, 46, 46],
    posts: 2,
    braced: true,
  },
  {
    legs: 2.6,
    radius: 1.7,
    height: 3.4,
    lid: 1.35,
    wood: [136, 126, 112],
    steel: [74, 54, 44],
    posts: 2,
    braced: false,
  },
  {
    legs: 4.8,
    radius: 2.5,
    height: 4.4,
    lid: 1.5,
    wood: [104, 84, 70],
    steel: [62, 60, 56],
    posts: 3,
    braced: true,
  },
];
function doTanks(sheet, radius, radius2, legs, i, length, o, fn) {
  const out = sheet.pen('solid').shade(o);
  const l = (radius - radius2) / (i - legs);
  const distance = Math.hypot(1, l);
  let d = null;
  for (let i2 = 0; i2 < length; i2++) {
    const o = (i2 / length) * Math.PI * 2;
    const f = ((i2 + 1) / length) * Math.PI * 2;
    const sin = Math.sin(o);
    const cos = Math.cos(o);
    const sin2 = Math.sin(f);
    const cos2 = Math.cos(f);
    const _ = (f - o) * radius;
    const point = fn(i2);
    if (point && point !== d) {
      out.tint(point[0], point[1], point[2]);
      d = point;
    }
    const fn2 = (e, t, n, y, u) => out.vertex(e * n, y, t * n, e / distance, l / distance, t / distance, u, y);
    out.quad(
      fn2(sin, cos, radius, legs, i2 * _),
      fn2(sin2, cos2, radius, legs, (i2 + 1) * _),
      fn2(sin2, cos2, radius2, i, (i2 + 1) * _),
      fn2(sin, cos, radius2, i, i2 * _),
    );
  }
}
function drawTanks(out, t, n, radius) {
  out.tube([t, n], radius, 4);
}
export function drawTanks2(out, t, look, random) {
  const { legs, radius, height, lid } = look;
  const radius2 = radius * 0.78;
  const legs2 = legs + 0.34;
  const out2 = out.use({
    surface: 'iron.painted',
    tint: look.steel,
    wear: 0.75,
  });
  const d = (radius2 * 2) / (look.posts - 1);
  const width = t === 0 ? 0.16 : 0.2;
  const list = [];
  for (let i = 0; i < look.posts; i++) {
    for (let i2 = 0; i2 < look.posts; i2++) {
      if (i === 0 || i2 === 0 || i === look.posts - 1 || i2 === look.posts - 1) {
        list.push([-radius2 + i * d, -radius2 + i2 * d]);
      }
    }
  }
  for (const [x, z] of list) {
    if (t < 2) {
      out2.box(x, 0, z, width, legs, width, ['top', 'bottom']);
    }
    if (t === 0) {
      out2.box(x, 0, z, 0.36, 0.12, 0.36, ['bottom']);
    }
  }
  if (t === 2) {
    for (const e of [-1, 1]) {
      out2.box(e * radius2, 0, 0, 0.25, legs, radius2 * 2 + 0.2, ['top', 'bottom', 'front', 'back']);
    }
  }
  if (t < 2) {
    for (const e of [-1, 1]) {
      out2.box(0, legs, e * radius2, radius2 * 2 + 0.5, 0.22, 0.14, []);
      out2.box(e * radius2, legs, 0, 0.14, 0.22, radius2 * 2 - 0.14, ['front', 'back']);
    }
    const e = t === 0 ? 6 : 2;
    for (let i = 0; i < e; i++) {
      out2.box(
        -radius2 * 0.95 + (i * radius2 * 1.9) / (e - 1),
        legs + 0.22,
        0,
        0.1,
        0.12,
        radius * 1.9,
        t ? ['top', 'bottom'] : [],
      );
    }
    if (look.braced) {
      for (const e of [0, 1, 2, 3]) {
        const out = out2.turn((e * Math.PI) / 2);
        const radius = radius2;
        const legs2 = legs * 0.08;
        const legs3 = legs * 0.94;
        const radius3 = t === 0 ? 0.022 : 0.04;
        drawTanks(out, [-radius2, legs2, radius], [radius2, legs3, radius], radius3);
        drawTanks(out, [-radius2, legs3, radius + 0.02], [radius2, legs2, radius + 0.02], radius3);
        if (t === 0 && legs > 4) {
          out.box(0, legs * 0.5 - 0.05, radius, radius2 * 2, 0.1, 0.08, ['left', 'right']);
        }
      }
    }
  }
  const out3 = out.use({
    surface: 'steel.painted',
    tint: [128, 124, 116],
    wear: 0.8,
  });
  if (t < 2) {
    out3.lathe(
      0,
      0,
      0,
      [
        [0.24, 0],
        [0.24, legs2],
      ],
      t ? 6 : 10,
    );
  }
  if (t === 0) {
    out
      .use({
        surface: 'steel.galvanised',
        wear: 0.7,
      })
      .tube(
        [
          [radius * 0.5, 0.2, radius2 + 0.1],
          [radius * 0.5, legs2 + 0.2, radius2 + 0.1],
        ],
        0.045,
        6,
      );
  }
  const length = t === 0 ? 28 : t === 1 ? 14 : 8;
  const wood = look.wood;
  const from = Array.from(
    {
      length,
    },
    () => {
      const e = t === 2 ? 1 : random.between(0.8, 1.14);
      const n = random.between(-6, 6);
      return [wood[0] * e + n, wood[1] * e + n, wood[2] * e + n];
    },
  );
  const out4 = out.use({
    surface: 'wood.painted',
    tint: wood,
    wear: 0.55,
    gloss: -0.6,
  });
  const legs3 = legs2 + 0.06;
  doTanks(out4, radius, radius * 0.955, legs3, legs3 + height, length, 1, (e) => from[e]);
  if (t < 2) {
    out
      .use({
        surface: 'wood.painted',
        tint: [wood[0] * 0.6, wood[1] * 0.6, wood[2] * 0.6],
        wear: 0.8,
        gloss: -0.6,
      })
      .prism(
        Array.from(
          {
            length: t ? 8 : 14,
          },
          (_, index) => {
            const r = (index / (t ? 8 : 14)) * Math.PI * 2;
            return [Math.sin(r) * radius * 0.99, Math.cos(r) * radius * 0.99];
          },
        ),
        legs3 - 0.06,
        legs3 + 0.01,
        {
          top: false,
          bottom: true,
        },
      );
  }
  if (t < 2) {
    const n = t === 0 ? 11 : 5;
    const out2 = out.use({
      surface: 'iron.painted',
      tint: [52, 47, 43],
      wear: 0.7,
    });
    const i = t === 0 ? 0.045 : 0.09;
    for (let i2 = 0; i2 < n; i2++) {
      const legs = legs3 + ((i2 + 0.4) / n) ** 1.35 * (height - 0.25);
      const radius2 = radius - (radius * 0.045 * (legs - legs3)) / height + 0.014;
      doTanks(out2, radius2, radius2, legs, legs + i, length, 0.9, () => null);
    }
  }
  const y = legs3 + height - 0.02;
  const out5 = out.use({
    surface: 'roof.tar',
    tint: [235, 225, 215],
    wear: 0.7,
  });
  const radius3 = radius * 1.07;
  const length2 = t === 0 ? 14 : t === 1 ? 10 : 8;
  doTanks(out5, radius3, radius3, y, y + 0.1, length2, 0.8, () => null);
  doTanks(out5, radius3, 0.02, y + 0.1, y + 0.1 + lid, length2, 1, () => null);
  if (t < 2) {
    const shade = out
      .pen('solid')
      .surface('wood.painted', 0.7)
      .tint(wood[0] * 0.5, wood[1] * 0.5, wood[2] * 0.5)
      .shade(0.5);
    const vertex = shade.vertex(0, y, 0, 0, -1, 0, 0, 0);
    const from = Array.from(
      {
        length: length2 + 1,
      },
      (_, index) => {
        const r = (index / length2) * Math.PI * 2;
        return shade.vertex(Math.sin(r) * radius3, y, Math.cos(r) * radius3, 0, -1, 0, Math.sin(r), Math.cos(r));
      },
    );
    for (let i = 0; i < length2; i++) {
      shade.triangle(vertex, from[i + 1], from[i]);
    }
  }
  if (t === 0) {
    out5
      .at(0, y + 0.1 + lid * 0.42, radius * 0.58)
      .turn(0, -Math.atan2(lid, radius3))
      .box(0, 0.02, 0, 0.6, 0.08, 0.6, ['bottom']);
    const radius2 = radius + 0.12;
    const out2 = out
      .use({
        surface: 'iron.painted',
        tint: [64, 60, 56],
        wear: 0.7,
      })
      .turn(2.2);
    for (const e of [-0.2, 0.2]) {
      drawTanks(out2, [e, 0, radius2 + 0.25], [e, legs3 + height + 0.5, radius2], 0.018);
    }
    for (let i = 0.3; i < legs3 + height + 0.3; i += 0.32) {
      const z = radius2 + 0.25 * (1 - i / (legs3 + height));
      out2.box(0, i, z, 0.4, 0.022, 0.022, ['left', 'right', 'back']);
    }
  }
}
