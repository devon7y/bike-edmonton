// @ts-nocheck
const paint = (r, g, b) => ({ surface: 'paint.gloss', tint: [r, g, b], wear: 0.12 });
const BLUE = paint(26, 62, 142);
const SKY = paint(40, 86, 172);
const WHITE = paint(232, 232, 226);
const GREY = paint(158, 166, 180);
const SILVER = paint(150, 154, 158);
const BLACK = paint(14, 15, 18);
const PLASTIC = { surface: 'rubber', tint: [40, 41, 44] };
const METAL = { surface: 'steel.galvanised', tint: [170, 172, 174], wear: 0.6 };
const AMBER = [255, 150, 30];

const end = (w, z, corner) => {
  const [a, b] = corner ? [0.09, 0.4] : [0.01, 0.02];
  const [p, q, r] = corner ? [corner, corner * 0.3, corner * 0.08] : [0.02, 0.01, 0];
  const half = [
    [w, z - p],
    [w - a, z - q],
    [w - b, z - r],
    [w * 0.36, z],
  ];
  return [...half.map(([x, d]) => [-x, d]), ...half.reverse()];
};

class Body {
  constructor(out, lod, spec) {
    Object.assign(this, { out, lod, spec });
  }
  ring(y, off = 0) {
    const { w, long, front, back, side, nose, tail } = this.spec;
    const x = w - side(y) + off;
    const ahead = end(x, long / 2 - front(y) + off, nose);
    const behind = end(x, long / 2 - back(y) + off, tail);
    return [...ahead, ...behind.map(([a, b]) => [-a, -b])];
  }
  band(skin, y0, y1, from = 0, to = 16, off = 0) {
    const pen = this.out.use(skin);
    const [low, high] = [this.ring(y0, off), this.ring(y1, off)];
    for (let i = from; i < to; i++) {
      const [a, b, c, d] = [low[i % 16], low[(i + 1) % 16], high[(i + 1) % 16], high[i % 16]];
      pen.face([
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [c[0], y1, c[1]],
      ]);
      pen.face([
        [a[0], y0, a[1]],
        [c[0], y1, c[1]],
        [d[0], y1, d[1]],
      ]);
    }
  }
  lid(skin, y) {
    this.out.use(skin).face(this.ring(y).map(([x, z]) => [x, y, z]));
  }
  corners(side, z0, z1, y0, y1, off) {
    const x = side * (this.spec.w + off);
    const [a, b] = side < 0 ? [z0, z1] : [z1, z0];
    return [
      [x, y0, a],
      [x, y0, b],
      [x, y1, b],
      [x, y1, a],
    ];
  }
  patch(skin, side, z0, z1, y0, y1, off = 0.016) {
    this.out.use(skin).face(this.corners(side, z0, z1, y0, y1, off));
  }
  glass(side, z0, z1, y0, y1, off = 0.024) {
    const pen = this.out
      .pen('glow', { shadow: 'none' })
      .surface('glass.dark', 0.85)
      .tint(44, 44, 42)
      .data(0, 0.05, 0, 0.4);
    pen.quad(...this.corners(side, z0, z1, y0, y1, off).map(([x, y, z]) => pen.vertex(x, y, z, side, 0, 0, z, y)));
  }
  window(side, z0, z1, y0, y1) {
    if (this.lod === 0) this.patch(PLASTIC, side, z0 - 0.05, z1 + 0.05, y0 - 0.05, y1 + 0.05, 0.016);
    this.glass(side, z0, z1, y0, y1);
  }
  door(side, z, wide, y0, y1, leaf) {
    this.patch(BLACK, side, z - wide / 2 - 0.05, z + wide / 2 + 0.05, y0, y1 + 0.05, 0.014);
    for (const s of [-1, 1]) {
      const [a, b] = [z + (s * wide) / 4 - wide / 4 + 0.02, z + (s * wide) / 4 + wide / 4 - 0.02];
      this.patch(leaf, side, a, b, y0 + 0.02, y1, 0.022);
      if (this.lod === 0) this.glass(side, a + 0.11, b - 0.11, y0 + 0.5, y1 - 0.12, 0.03);
    }
  }
  text(side, z, y, wide, high, text, ink) {
    if (this.lod === 2) return;
    this.out
      .at(side * (this.spec.w + 0.02), 0, z, side > 0 ? -Math.PI / 2 : Math.PI / 2)
      .sign(0, y, 0, wide, high, { text, ink, board: null, raised: 0 });
  }
  front(x, y, wide, high, text, ink, lit, off = 0.03) {
    if (this.lod === 2) return;
    this.out.sign(x, y, this.spec.long / 2 - this.spec.front(y) + off, wide, high, {
      text,
      ink,
      board: null,
      raised: 0,
      ...(lit && { lit: 'neon' }),
    });
  }
  lamp(x, y, z, r, tint, day, night) {
    const s = Math.sign(z);
    const pen = this.out
      .pen('glow', { shadow: 'none' })
      .tint(...tint)
      .data(day, night, 0, 0.2);
    const n = this.lod ? 5 : 8;
    const first = pen.count;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pen.vertex(x + Math.cos(a) * r * s, y + Math.sin(a) * r, z, 0, 0, s, 0, 0);
    }
    for (let i = 1; i < n - 1; i++) pen.triangle(first, first + i, first + i + 1);
  }
}

function bogie(out, lod, z, r = 0.36, w = 1.05) {
  const frame = out.use({ surface: 'iron.painted', tint: [44, 43, 42], wear: 0.8 });
  frame.box(0, 0.18, z, w * 2, 0.5, 2.5, ['top', 'bottom']);
  if (lod) return;
  for (const d of [-0.95, 0.95])
    for (const s of [-1, 1])
      out.use('iron.worn').tube(
        [
          [s * (w - 0.16), r, z + d],
          [s * (w + 0.02), r, z + d],
        ],
        r,
        12,
      );
}

function pantograph(out, lod, z, roof, wire) {
  if (lod === 2) return;
  const pen = out.use({ surface: 'steel.painted', tint: [34, 36, 40], wear: 0.4 });
  const knee = roof + (wire - roof) * 0.5;
  pen.box(0, roof, z, 1.1, 0.14, 1.5, ['bottom']);
  for (const s of [-1, 1]) {
    pen.tube(
      [
        [s * 0.35, roof + 0.14, z + 0.5],
        [s * 0.2, knee, z - 0.75],
        [s * 0.42, wire - 0.05, z + 0.25],
      ],
      0.035,
      4,
    );
  }
  for (const d of [0.1, 0.4])
    pen.tube(
      [
        [-0.95, wire - 0.14, z + d],
        [-0.7, wire, z + d],
        [0.7, wire, z + d],
        [0.95, wire - 0.14, z + d],
      ],
      0.028,
      4,
    );
}

const between = (y, a, b) => Math.max(0, Math.min(1, (y - a) / (b - a)));

export function drawSd160(out, lod, lit) {
  const rake = (y) => 0.1 * between(y, 1, 0.62) + 0.62 * between(y, 1.7, 3.3) + 0.35 * between(y, 3.3, 3.72);
  const side = (y) => 0.16 * between(y, 3.15, 3.42) + 0.4 * between(y, 3.42, 3.72);
  const long = 24.8;
  const car = new Body(out, lod, { w: 1.325, long, front: rake, back: rake, side, nose: 0.55, tail: 0.55 });
  for (const [skin, a, b] of [
    [WHITE, 0.62, 1.02],
    [GREY, 1.02, 1.3],
    [BLUE, 1.3, 1.34],
    [WHITE, 1.34, 1.38],
    [BLUE, 1.38, 1.74],
    [WHITE, 1.74, 3.15],
    [WHITE, 3.15, 3.42],
    [WHITE, 3.42, 3.72],
  ])
    car.band(skin, a, b);
  car.lid(paint(196, 196, 190), 3.72);
  for (const [a, b] of [
    [1, 6],
    [9, 14],
  ]) {
    car.band(PLASTIC, 1.76, 3.06, a, b, 0.012);
    car.band(BLACK, 1.82, 3, a, b, 0.024);
  }
  for (const s of [-1, 1]) {
    if (lod === 2) {
      for (const e of [-1, 1]) car.glass(s, Math.min(e * 1.2, e * 11), Math.max(e * 1.2, e * 11), 1.9, 2.8);
      continue;
    }
    for (const e of [-1, 1]) {
      const span = (a, b) => [Math.min(e * a, e * b), Math.max(e * a, e * b)];
      car.window(s, ...span(10.75, 11.6), 1.9, 2.85);
      for (const [a, b] of [
        [1.3, 2.7],
        [5.15, 6.2],
        [6.35, 7.4],
        [7.55, 8.6],
      ])
        car.window(s, ...span(a, b), 1.86, 2.82);
      car.door(s, e * 9.65, 1.3, 0.94, 2.92, WHITE);
      car.door(s, e * 3.95, 1.3, 0.94, 2.92, WHITE);
      car.text(s, e * 6.8, 1.55, 3.1, 0.26, 'Edmonton Transit System', [200, 212, 236]);
    }
    car.patch(PLASTIC, s, -0.28, 0.28, 0.66, 3.15, 0.02);
  }
  out.use(PLASTIC).box(0, 3.1, 0, 2.3, 0.64, 0.56, ['bottom']);
  for (const e of [1, -1]) {
    const face = new Body(e > 0 ? out : out.turn(Math.PI), lod, car.spec);
    face.front(-0.25, 1.56, 0.62, 0.27, 'ETS', [238, 240, 244]);
    face.front(0, 2.84, 1.4, 0.17, 'Century Park', AMBER, true, 0.05);
    const z = long / 2 + 0.035;
    for (const x of [-0.86, 0.86]) {
      if (lod < 2) face.out.use(PLASTIC).box(x, 1.06, z - 0.09, 0.42, 0.2, 0.1, ['back']);
      if (lit && e > 0) {
        face.lamp(x * 0.93, 1.16, z, 0.075, [255, 246, 224], 0.9, 1);
        face.lamp(x * 1.12, 1.16, z, 0.05, [255, 48, 36], 0.4, 0.5);
      }
    }
    if (lod === 0) {
      face.out.use(PLASTIC).box(0, 0.5, long / 2 + 0.05, 0.42, 0.3, 0.34);
      face.out.use(WHITE).box(1.42, 2.98, long / 2 - 0.95, 0.26, 0.12, 0.16);
      face.out.use(WHITE).box(-1.42, 2.98, long / 2 - 0.95, 0.26, 0.12, 0.16);
    }
  }
  out.use(PLASTIC).box(0, 0.4, 0, 2.3, 0.24, 20, lod ? ['top'] : []);
  for (const z of [-8.4, 0, 8.4]) bogie(out, lod, z);
  if (lod < 2) for (const z of [-7.6, 6.2]) out.use(METAL).box(0, 3.7, z, 1.4, 0.2, 2.6, ['bottom']);
  pantograph(out, lod, 2.6, 3.72, 5.35);
}

export function drawFlexity(out, lod, tip) {
  const long = 14;
  const rake = (y) => (tip ? 0.22 * between(y, 0.9, 0.25) + 0.85 * between(y, 1.15, 3.55) ** 1.25 : 0);
  const side = (y) => 0.1 * between(y, 3.2, 3.55);
  const car = new Body(out, lod, { w: 1.325, long, front: rake, back: () => 0, side, nose: tip ? 0.85 : 0, tail: 0 });
  for (const [skin, a, b] of [
    [BLUE, 0.22, 0.6],
    [BLUE, 0.6, 0.96],
    [WHITE, 0.96, 1.2],
    [BLACK, 1.2, 2.72],
    [WHITE, 2.72, 3.2],
    [WHITE, 3.2, 3.5],
    [BLUE, 3.5, 3.55],
  ])
    car.band(skin, a, b);
  car.lid(paint(186, 188, 190), 3.55);
  if (tip) {
    for (const [a, b] of [
      [1.2, 1.7],
      [1.7, 2.3],
      [2.3, 2.9],
      [2.9, 3.5],
    ]) {
      car.band(WHITE, a, b, 0, 1, 0.012);
      car.band(WHITE, a, b, 6, 7, 0.012);
      car.band(BLACK, a, b, 1, 6, 0.018);
    }
    car.front(0, 1.08, 0.62, 0.2, 'ETS', [24, 52, 168]);
    car.front(0, 3.2, 0.5, 0.17, '2012', [226, 230, 236], false, 0.05);
    car.front(0, 2.78, 1.3, 0.17, '102 Street', AMBER, true, 0.06);
    const z = long / 2 - rake(1.38) + 0.03;
    for (const x of [-0.86, -0.64, 0.64, 0.86]) car.lamp(x, 1.38, z, 0.065, [255, 246, 224], 0.9, 1);
    if (lod === 0)
      for (const x of [-0.72, 0.72]) car.lamp(x, 3.18, long / 2 - rake(3.18) + 0.06, 0.05, [70, 130, 255], 0.8, 0.9);
  }
  const seams = tip ? [-0.4] : [-2.35, 2.35];
  const doors = tip ? [2.9, -3.6] : [-4.7, 0, 4.7];
  for (const s of [-1, 1]) {
    car.glass(s, -6.95, tip ? 5.3 : 6.95, 1.26, 2.66, 0.012);
    if (lod === 2) continue;
    for (const z of seams) car.patch(PLASTIC, s, z - 0.16, z + 0.16, 0.3, 3.5, 0.02);
    for (const z of doors) car.door(s, z, 1.35, 0.32, 2.7, WHITE);
    if (tip) car.door(s, 5, 0.62, 0.32, 2.7, WHITE);
    if (lod === 0)
      for (const z of tip ? [-6.2, -1.7, 1.1] : [-6, 6]) car.patch(BLUE, s, z - 0.02, z + 0.02, 1.26, 2.66, 0.02);
  }
  for (const z of seams) out.use(PLASTIC).box(0, 3.4, z, 2.4, 0.17, 0.32, ['bottom']);
  for (const e of tip ? [-1] : [-1, 1])
    out.use(PLASTIC).box(0, 0.35, e * (long / 2 + 0.13), 2.4, 3.05, 0.3, ['bottom']);
  bogie(out, lod, tip ? 3.6 : 0, 0.3, 0.95);
  out.use(PLASTIC).box(0, 0.12, 0, 2.2, 0.14, 11, ['top']);
  if (lod < 2) for (const z of tip ? [-3.6, 3] : [-4.6]) out.use(METAL).box(0, 3.55, z, 1.9, 0.26, 2.6, ['bottom']);
  if (!tip) pantograph(out, lod, 0.6, 3.55, 5.35);
}

export function drawBus(out, lod) {
  const long = 12.1;
  const front = (y) => 0.16 * between(y, 1.2, 2.9) + 0.3 * between(y, 2.9, 3.14);
  const back = (y) => 0.12 * between(y, 1.4, 3.14);
  const side = (y) => 0.05 * between(y, 2.55, 2.85) + 0.24 * between(y, 2.85, 3.14);
  const bus = new Body(out, lod, { w: 1.27, long, front, back, side, nose: 0.42, tail: 0.16 });
  for (const [skin, a, b] of [
    [SILVER, 0.34, 1.24],
    [BLUE, 1.24, 1.27],
    [WHITE, 1.27, 1.3],
    [BLUE, 1.3, 2.55],
    [BLUE, 2.55, 2.85],
    [SKY, 2.85, 3.14],
  ])
    bus.band(skin, a, b);
  bus.lid(SKY, 3.14);
  bus.band(PLASTIC, 0.3, 0.66, 0, 7, 0.06);
  bus.band(PLASTIC, 0.3, 0.6, 8, 15, 0.05);
  bus.band(BLACK, 1.12, 1.4, 1, 6, 0.012);
  bus.band(BLACK, 1.4, 2.9, 1, 6, 0.016);
  const pod = out.use(SKY);
  pod.box(0, 3.1, 1.3, 1.86, 0.26, 4.2, ['bottom']);
  pod.face([
    [-0.93, 3.36, 3.4],
    [-0.8, 3.12, 5],
    [0.8, 3.12, 5],
    [0.93, 3.36, 3.4],
  ]);
  const axles = [3.72, -3.63];
  for (const s of [-1, 1]) {
    for (const z of axles) {
      const n = lod ? 6 : 12;
      const x = s * 1.288;
      const arch = Array.from({ length: n + 1 }, (_, i) => [
        x,
        0.36 + Math.sin((i / n) * Math.PI) * 0.72,
        z - Math.cos((i / n) * Math.PI) * 0.64,
      ]);
      out.use(PLASTIC).face(s < 0 ? arch.reverse() : arch);
      if (lod < 2) {
        out.use(PLASTIC).tube(
          [
            [s * 0.98, 0.49, z],
            [s * 1.3, 0.49, z],
          ],
          0.49,
          lod ? 8 : 16,
        );
        const hub = Array.from({ length: 10 }, (_, i) => [
          s * 1.31,
          0.49 + Math.sin((i / 10) * Math.PI * 2) * 0.28,
          z - Math.cos((i / 10) * Math.PI * 2) * 0.28,
        ]);
        out.use(METAL).face(s < 0 ? hub.reverse() : hub);
      }
    }
    if (lod === 2) {
      bus.glass(s, -5.6, 4.4, 1.5, 2.4);
      continue;
    }
    bus.patch(SILVER, s, -5.85, -2.1, 1.23, 1.52, 0.01);
    bus.patch(BLUE, s, -5.85, -2.1, 1.52, 1.55, 0.012);
    for (const [a, b] of [
      [-5.5, -4.45],
      [-4.3, -3.2],
    ])
      bus.window(s, a, b, 1.68, 2.38);
    const rest =
      s < 0
        ? [
            [-0.55, 0.85],
            [1, 2.4],
            [2.55, 3.95],
          ]
        : [
            [-3.05, -1.75],
            [-1.6, -0.2],
            [-0.05, 1.35],
            [1.5, 2.9],
            [3.05, 3.95],
            [4.25, 5.2],
          ];
    for (const [a, b] of rest) bus.window(s, a, b, 1.42, 2.4);
    bus.text(s, s < 0 ? 1.9 : 1.2, 2.6, 2.7, 0.24, 'Edmonton Transit Service', [244, 246, 250]);
    bus.text(s, s < 0 ? 3.7 : 4.4, 2.6, 0.5, 0.2, '7240', [244, 246, 250]);
  }
  if (lod < 2) {
    bus.door(-1, 4.88, 0.98, 0.4, 2.5, BLUE);
    bus.door(-1, -1.45, 1.2, 0.4, 2.5, BLUE);
    bus.front(0, 2.66, 1.7, 0.22, 'Go Oilers Go', AMBER, true, 0.045);
    bus.front(0.78, 1.26, 0.44, 0.18, 'ETS', [244, 246, 250]);
    bus.front(-0.78, 1.26, 0.42, 0.15, '7240', [244, 246, 250]);
    bus.band(BLACK, 1.75, 2.5, 9, 14, 0.014);
    out.use(PLASTIC).box(0, 0.85, -long / 2 - 0.01, 1.5, 0.55, 0.03, ['front']);
    for (const s of [-1, 1]) {
      out.use(BLACK).tube(
        [
          [s * 1.12, 2.62, 5.75],
          [s * 1.42, 2.55, 6.22],
          [s * 1.45, 2.3, 6.25],
        ],
        0.03,
        4,
      );
      out.use(BLACK).box(s * 1.46, 1.85, 6.24, 0.2, 0.46, 0.12);
    }
  }
  for (const x of [-0.92, 0.92]) {
    bus.lamp(x, 0.88, long / 2 + 0.012, 0.13, [255, 248, 232], 0.7, 1);
    bus.lamp(x, 1.35, -long / 2 - 0.03, 0.09, [255, 42, 30], 0.35, 0.7);
  }
  if (lod === 0) {
    for (const x of [-0.16, 0, 0.16]) bus.lamp(x, 3.0, long / 2 - 0.26, 0.035, AMBER, 0.6, 0.9);
    const rack = out.use(METAL);
    const z = long / 2 + 0.16;
    for (const x of [-0.5, -0.2, 0.2, 0.5])
      rack.tube(
        [
          [x, 0.72, z],
          [x, 1.28, z + 0.02],
        ],
        0.018,
        4,
      );
    for (const y of [0.76, 1.02, 1.26])
      rack.tube(
        [
          [-0.8, y, z],
          [0.8, y, z],
        ],
        0.018,
        4,
      );
  }
  out.use(PLASTIC).box(0, 0.26, 0, 2.1, 0.12, 11.4, ['top']);
}
