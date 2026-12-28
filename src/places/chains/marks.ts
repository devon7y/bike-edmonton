// @ts-nocheck

export const paint = (tint, surface = 'panel.metal', wear = 0.12) => ({ surface, tint, wear });
export const red = paint([200, 28, 36]);
export const white = paint([238, 238, 234]);
export const yellow = paint([250, 194, 28]);
export const blue = paint([20, 62, 140]);
export const green = paint([28, 116, 62]);
export const orange = paint([236, 102, 26]);
export const black = paint([34, 34, 36]);
export const brown = paint([88, 56, 40]);
export const steel = paint([120, 124, 126]);

export const quad = (w, look, x0, x1, y0, y1, z = 0) =>
  w.use(look).face([
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]);

export function slab(w, look, x0, x1, y0, y1, d, under = false) {
  const o = w.use(look);
  o.face([
    [x0, y0, d],
    [x1, y0, d],
    [x1, y1, d],
    [x0, y1, d],
  ]);
  o.face([
    [x1, y0, d],
    [x1, y0, 0],
    [x1, y1, 0],
    [x1, y1, d],
  ]);
  o.face([
    [x0, y0, 0],
    [x0, y0, d],
    [x0, y1, d],
    [x0, y1, 0],
  ]);
  o.face([
    [x0, y1, d],
    [x1, y1, d],
    [x1, y1, 0],
    [x0, y1, 0],
  ]);
  if (under)
    o.face([
      [x0, y0, 0],
      [x1, y0, 0],
      [x1, y0, d],
      [x0, y0, d],
    ]);
}

export function disc(w, look, x, y, r, z, tall = r, n = w.lod ? 10 : 18) {
  w.use(look).face(
    Array.from({ length: n }, (_, i) => [
      x + Math.cos((i / n) * 2 * Math.PI) * r,
      y + Math.sin((i / n) * 2 * Math.PI) * tall,
      z,
    ]),
  );
}

export const words = (w, text, x, y, z, wide, high, ink, letters = 'grotesk.bold') =>
  w.lod < 2 && w.sign(x, y, z, wide, high, { text, letters, board: null, ink, raised: 0.01 });

const shape = (w, look, x, y, s, z, points) => w.use(look).face(points.map(([a, b]) => [x + a * s, y + b * s, z]));

export function arches(w, x, y, s, z, look = yellow) {
  const n = w.lod ? 4 : 8;
  const o = w.use(look);
  for (const side of [-1, 1]) {
    const line = (r, h) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = Math.PI * (i / n);
        return [x + side * s * 0.28 + Math.cos(t) * r * s, y + Math.sin(t) ** 0.7 * h * s, z];
      });
    const [a, b] = [line(0.32, 1), line(0.2, 0.86)];
    for (let i = 0; i < n; i++) o.face([a[i], a[i + 1], b[i + 1], b[i]]);
  }
}

export const leaf = (w, look, x, y, s, z) =>
  shape(w, look, x, y, s, z, [
    [-0.05, -0.5],
    [0.05, -0.5],
    [0.04, -0.25],
    [0.32, -0.28],
    [0.26, -0.18],
    [0.5, 0.06],
    [0.42, 0.1],
    [0.44, 0.27],
    [0.28, 0.22],
    [0.14, 0.14],
    [0.17, 0.4],
    [0.09, 0.36],
    [0, 0.52],
    [-0.09, 0.36],
    [-0.17, 0.4],
    [-0.14, 0.14],
    [-0.28, 0.22],
    [-0.44, 0.27],
    [-0.42, 0.1],
    [-0.5, 0.06],
    [-0.26, -0.18],
    [-0.32, -0.28],
    [-0.04, -0.25],
  ]);

function scallop(w, x, y, s, z) {
  const fan = (k) =>
    [
      [-0.2, -0.46],
      [0.2, -0.46],
      [0.24, -0.3],
      [0.5, -0.14],
      [0.47, 0.16],
      [0.3, 0.38],
      [0, 0.48],
      [-0.3, 0.38],
      [-0.47, 0.16],
      [-0.5, -0.14],
      [-0.24, -0.3],
    ].map(([a, b]) => [a * k, b * k]);
  shape(w, red, x, y, s, z, fan(1.12));
  shape(w, yellow, x, y, s, z + 0.02, fan(0.96));
  if (!w.lod)
    for (const a of [-0.5, -0.17, 0.17, 0.5])
      shape(w, red, x, y, s, z + 0.03, [
        [a * 0.25 - 0.012, -0.3],
        [a * 0.25 + 0.012, -0.3],
        [a * 0.8 + 0.015, 0.3 - Math.abs(a) * 0.14],
        [a * 0.8 - 0.015, 0.3 - Math.abs(a) * 0.14],
      ]);
}

export function spark(w, x, y, s, z) {
  for (let i = 0; i < 6; i++) {
    const t = (i * Math.PI) / 3 + Math.PI / 2;
    const [c, q] = [Math.cos(t), Math.sin(t)];
    shape(w, yellow, x, y, s, z, [
      [0.18 * c + 0.05 * q, 0.18 * q - 0.05 * c],
      [0.5 * c + 0.08 * q, 0.5 * q - 0.08 * c],
      [0.5 * c - 0.08 * q, 0.5 * q + 0.08 * c],
      [0.18 * c - 0.05 * q, 0.18 * q + 0.05 * c],
    ]);
  }
}

export function tire(w, x, y, s, z) {
  shape(w, red, x, y, s, z, [
    [0, -0.5],
    [0.58, 0.42],
    [-0.58, 0.42],
  ]);
  leaf(w, green, x, y + s * 0.5, s * 0.42, z + 0.02);
}

function oval(
  w,
  x,
  y,
  r,
  tall,
  z,
  { rim = white, board = red, text, ink = [240, 240, 236], letters, fill = 1.5, high = 0.95 },
) {
  disc(w, rim, x, y, r, z, tall);
  disc(w, board, x, y, r * 0.93, z + 0.02, tall * 0.88);
  if (text) words(w, text, x, y, z + 0.04, r * fill, tall * high, ink, letters);
}

export function stripes(w, x0, x1, y, high, z) {
  const parts = [
    [orange, 0.72, 0.9],
    [green, 0.4, 0.6],
    [red, 0.1, 0.3],
  ];
  quad(w, white, x0, x1, y, y + high, z);
  for (const [look, a, b] of parts) quad(w, look, x0, x1, y + high * a, y + high * b, z + 0.02);
}

export const mark = {
  mcd: (w, x, y, s, z) => arches(w, x, y - s / 2, s, z),
  shell: (w, x, y, s, z) => scallop(w, x, y, s, z),
  walmart: (w, x, y, s, z) => spark(w, x, y, s, z),
  cdntire: (w, x, y, s, z) => tire(w, x, y - s * 0.12, s * 0.85, z),
  petro: (w, x, y, s, z) => {
    quad(w, red, x - s / 2, x + s / 2, y - s / 2, y + s / 2, z);
    leaf(w, white, x, y, s * 0.8, z + 0.02);
  },
  esso: (w, x, y, s, z) =>
    oval(w, x, y, s * 0.72, s * 0.5, z, {
      rim: blue,
      board: white,
      text: 'Esso',
      ink: [206, 30, 40],
      letters: 'rounded',
      fill: 1.35,
    }),
  tims: (w, x, y, s, z) =>
    oval(w, x, y, s, s * 0.42, z, { board: red, text: 'Tim Hortons', letters: 'script.bold', fill: 1.6 }),
  circlek: (w, x, y, s, z) => {
    quad(w, red, x - s / 2, x + s / 2, y - s / 2, y + s / 2, z);
    disc(w, white, x, y, s * 0.4, z + 0.02);
    disc(w, red, x, y, s * 0.33, z + 0.03);
    words(w, 'K', x, y, z + 0.05, s * 0.5, s * 0.62, [244, 244, 240]);
  },
  seven: (w, x, y, s, z) => {
    quad(w, white, x - s / 2, x + s / 2, y - s / 2, y + s / 2, z);
    words(w, '7', x, y + s * 0.02, z + 0.03, s * 0.9, s * 1.2, [226, 90, 30]);
    quad(w, green, x - s * 0.4, x + s * 0.4, y - s * 0.12, y + s * 0.06, z + 0.05);
  },
  coop: (w, x, y, s, z) => {
    quad(w, red, x - s * 0.8, x + s * 0.8, y - s / 2, y + s / 2, z);
    words(w, 'CO-OP', x, y, z + 0.02, s * 1.4, s * 0.75, [244, 244, 240]);
  },
  husky: (w, x, y, s, z) => {
    quad(w, blue, x - s * 0.95, x + s * 0.95, y - s / 2, y + s / 2, z);
    words(w, 'HUSKY', x, y, z + 0.02, s * 1.7, s * 0.7, [244, 244, 240]);
  },
  aw: (w, x, y, s, z) => {
    disc(w, orange, x, y, s * 0.8, z, s * 0.52);
    words(w, 'A&W', x, y, z + 0.02, s * 1.2, s * 0.85, [74, 40, 26], 'slab.fat');
  },
  wendys: (w, x, y, s, z) => {
    quad(w, red, x - s * 1.1, x + s * 1.1, y - s / 2, y + s / 2, z);
    words(w, "Wendy's", x, y, z + 0.02, s * 1.95, s * 0.85, [244, 244, 240], 'rounded');
  },
  bp: (w, x, y, s, z) => {
    quad(w, blue, x - s * 1.2, x + s * 1.2, y - s / 2, y + s / 2, z);
    words(w, 'BOSTON\nPIZZA', x, y, z + 0.02, s * 2.1, s * 0.95, [244, 244, 240]);
  },
};
