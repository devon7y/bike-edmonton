// @ts-nocheck
import '../places/lookup.ts';
import { keys as keys4 } from '../signs/art-pieces.ts';
import { drawGhostSigns2 } from '../signs/ghost-signs.ts';
import { isLettering } from '../signs/lettering.ts';
import { data } from '../places/all-data.ts';

let backend;
const keys = keys4.filter((key) => key.startsWith('throw.'));
const keys2 = keys4.filter((key) => key.startsWith('tag.'));
const keys3 = keys4.filter((key) => key.startsWith('flyer.'));
export function graffitiOf(place) {
  backend ??= new Map(data.map((extra) => [extra.id, Math.min(1, Math.max(0, (extra.mood?.graffiti ?? 1) - 1))]));
  return backend.get(place ?? '') ?? 0;
}
export function drawGraffiti(out, t, count, top, from, pave, o, paint, random) {
  if (paint <= 0 || out.lod === 2) {
    return;
  }
  const l = from
    .filter((e) => e.y < pave(e.x + e.w / 2) + 2.5)
    .map((e) => [e.x - 0.16, e.x + e.w + 0.16])
    .sort((a, b) => a[0] - b[0]);
  let u = t + 0.12;
  for (const [t, i] of [...l, [count - 0.12, count]]) {
    if (t - u > 0.4) {
      drawGraffiti2(out, u, t, top, pave, o, paint, random);
    }
    u = Math.max(u, i);
  }
}
function drawGraffiti2(out, t, n, top, pave, a, paint, random) {
  const c = n - t;
  const l = Math.max(pave(t), pave(n)) + 0.62;
  const u = Math.min(top - 0.2, l + 1.75) - l;
  const d = out.lod === 0;
  if (u < 0.5) {
    return;
  }
  let f = 0;
  if (c > 2.3 && u > 1.1 && random.chance(0.5 * paint)) {
    const n = Math.min(c * 0.92, u * 1.78, random.between(1.9, 3));
    const x = t + n / 2 + random() * (c - n);
    isLettering(
      out,
      random.choose(keys),
      x,
      l + n * 0.281 + random() * Math.max(0, u - n * 0.562) * 0.5,
      a + 0.005,
      n,
      n * 0.562,
      {
        wear: random.between(0.4, 0.65),
        gloss: -0.3,
      },
    );
    f = 0.0012;
  } else if (c > 2 && u > 1.1 && random.chance(0.16 * paint)) {
    const distance = Math.min(c - 0.1, random.between(1.5, 4.2));
    const r = t + random() * (c - distance);
    drawGhostSigns2(out, r, l - 0.1, distance, 1.08, a);
    f = 0.0012;
  }
  const p = Math.min(8, Math.floor(c * paint * random.between(0.2, 1.6) + random() * 0.8));
  for (let i = 0; i < p; i++) {
    const r = Math.min(c * 0.95, random.between(0.42, 1.2));
    const x = t + r / 2 + random() * (c - r);
    const y = l + r / 4 + random() * Math.max(0, u - r / 2);
    const choose = random.choose(keys2);
    const wear = random.between(0.25, 0.6);
    if (d) {
      isLettering(out, choose, x, y, a + 0.0055 + f + i * 0.0005, r, r / 2, {
        wear,
      });
    }
  }
  if (random.chance(0.45 * paint)) {
    const x = t + 0.12 + random() * Math.max(0, c - 0.24);
    const choose = random.choose(keys3);
    const y = l + 0.75 + random() * 0.25;
    if (d) {
      isLettering(out, choose, x, y, a + 0.011, 0.2, 0.27, {
        wear: 0.4,
        gloss: -0.3,
      });
    }
  }
}
export function drawGraffiti3(out, x0, x1, r, i, paint, random) {
  if (out.lod > 0 || paint <= 0) {
    return;
  }
  const x1_2 = x1 - x0;
  for (let i2 = 0, c = Math.floor(random() * 3.4 * paint); i2 < c; i2++) {
    const x1 = x1_2 * random.between(0.5, 0.92);
    isLettering(
      out,
      random.choose(keys2),
      x0 + x1 / 2 + random() * (x1_2 - x1),
      r + random.between(0.5, 1.85),
      i + 0.004 + i2 * 0.0006,
      x1,
      x1 / 2,
      {
        wear: random.between(0.25, 0.55),
      },
    );
  }
  if (random.chance(0.6 * paint)) {
    isLettering(
      out,
      random.choose(keys3),
      x0 + x1_2 * random.between(0.3, 0.7),
      r + random.between(1.2, 1.6),
      i + 0.0066,
      0.14,
      0.19,
      {
        wear: 0.4,
        gloss: -0.3,
      },
    );
  }
}
