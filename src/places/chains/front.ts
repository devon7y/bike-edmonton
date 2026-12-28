// @ts-nocheck

import { pane } from '../uofa/kit.ts';
import { black, paint, quad, slab, white, words } from './marks.ts';

const glassy = { room: 'lobby', tint: [190, 204, 206] };
const frame = paint([70, 74, 78], 'steel.painted');

export const glazing = (w, x0, x1, y0, y1, z, n) =>
  pane(w, x0, x1, y0, y1, z, { n: Math.max(1, n ?? Math.round((x1 - x0) / 1.7)), m: 1, frame, glass: glassy });

export function portal(w, x, g, top, like) {
  const {
    wide,
    up = 1.2,
    deep = 0.9,
    look = white,
    trim,
    name,
    ink = [240, 240, 236],
    letters,
    sub,
    high = 1.7,
    board,
    emblem,
    door = 0.62,
    stone,
  } = like;
  const [a, b, t] = [x - wide / 2, x + wide / 2, top + up];
  slab(w, look, a, b, g - 0.3, t, deep);
  if (trim && w.lod < 2) slab(w, trim, a - 0.2, b + 0.2, t - 0.5, t + 0.05, deep + 0.2, true);
  if (stone && w.lod < 2)
    for (const c of [a + 0.7, b - 0.7]) slab(w, stone, c - 0.7, c + 0.7, g - 0.3, t - 1.2, deep + 0.35);
  const z = deep + 0.02;
  if (w.lod < 2) {
    const half = (wide * door) / 2;
    glazing(w, x - half, x + half, g, g + 3.1, z);
    if (!w.lod) slab(w, frame, x - half - 0.3, x + half + 0.3, g + 3.15, g + 3.4, deep + 1.1, true);
  } else quad(w, black, x - wide * 0.3, x + wide * 0.3, g, g + 3.1, z);
  const y = (g + 3.6 + t) / 2 + (sub ? (like.over ? -0.3 : 0.25) : 0);
  const s = Math.min(high, (t - g - 4) * (sub ? 0.62 : 0.8));
  if (board) quad(w, board, a + wide * 0.06, b - wide * 0.06, y - s * (sub ? 1.15 : 0.72), y + s * 0.72, z);
  const left = emblem ? s * 1.3 : 0;
  if (emblem && w.lod < 2) emblem(w, a + wide * 0.1 + s * 0.6, y, s * 1.2, z + 0.02);
  if (name) words(w, name, x + left / 2, y, z + 0.03, wide * 0.84 - left, s, ink, letters);
  if (sub)
    words(w, sub, x + left / 2, y + s * (like.over ? 0.72 : -0.78), z + 0.03, wide * 0.5, s * 0.4, like.subInk ?? ink);
}
