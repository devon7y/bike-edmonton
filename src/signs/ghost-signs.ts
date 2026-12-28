// @ts-nocheck
import { drawStreetSigns6 } from './street-signs.ts';
import { artPiecesOf, keys as keys5 } from './art-pieces.ts';
import { drawLettering4, drawLettering6, isLettering } from './lettering.ts';

const ink = [226, 220, 204];
const ground = [34, 32, 34];
const second = [206, 158, 62];
const second2 = [140, 44, 34];
const ground2 = [34, 56, 92];
const ghostSignsList = [
  {
    ground,
    ink,
    second,
    aspect: 1.5,
    rows: [
      ['HARROW & VANE', 'ghost', 1.2],
      ['Fine Boots', 'script.bold', 1.1, true],
      ['WHOLESALE & RETAIL', 'slab.caps', 0.5],
    ],
  },
  {
    ground: ground2,
    ink,
    second,
    aspect: 1.3,
    rows: [
      ['DRINK', 'slab.caps', 0.6],
      ["Tolliver's", 'script.bold', 1.4, true],
      ['CELERY TONIC', 'ghost', 1],
      ['FOR NERVES', 'slab.caps', 0.5],
    ],
  },
  {
    ground: null,
    ink,
    aspect: 2.6,
    rows: [
      ['L. MANDELBAUM & SONS', 'ghost', 1],
      ['CLOAKS · SUITS · SKIRTS', 'serif.spaced', 0.6],
    ],
  },
  {
    ground: second2,
    ink,
    aspect: 0.8,
    rows: [
      ['USE', 'slab.caps', 0.5],
      ['GOLDEN', 'ghost', 1],
      ['PIKE', 'ghost', 1.2],
      ['FLOUR', 'ghost', 1],
      ['RISES EARLY', 'slab.caps', 0.42],
    ],
    mark: 'crown.0',
  },
  {
    ground: null,
    ink,
    second: ink,
    aspect: 0.7,
    rows: [
      ['PIANOS', 'ghost', 1],
      ['ORGANS', 'ghost', 1],
      ['RENTED', 'slab.caps', 0.7],
      ['TUNED', 'slab.caps', 0.7],
      ['FORGIVEN', 'slab.caps', 0.7],
    ],
  },
  {
    ground: [36, 74, 58],
    ink,
    second,
    aspect: 1.6,
    rows: [
      ["O'DOWD'S", 'slab.fat', 1.1],
      ['Stables & Livery', 'serif.old', 0.8, true],
      ['HORSES BY THE DAY', 'ghost', 0.55],
    ],
  },
  {
    ground,
    ink: second,
    second: ink,
    aspect: 1.1,
    rows: [
      ['5¢', 'slab.fat', 1.6],
      ['LITTLE ADMIRAL', 'ghost', 0.8, true],
      ['CIGARS', 'ghost', 1],
    ],
  },
  {
    ground: null,
    ink: ground,
    aspect: 2,
    rows: [
      ['FURNITURE', 'slab.fat', 1],
      ['STORED · MOVED · SHIPPED', 'ghost', 0.55],
      ['FIREPROOF, MOSTLY', 'slab.caps', 0.4],
    ],
  },
  {
    ground: ink,
    ink: ground2,
    second: second2,
    aspect: 1.2,
    rows: [
      ["Mother Keane's", 'script.bold', 1, true],
      ['SOAP', 'ghost', 1.8],
      ['IT FLOATS, BARELY', 'slab.caps', 0.4],
    ],
  },
  {
    ground: null,
    ink,
    aspect: 3.6,
    rows: [
      ['HOTEL BARDWELL ANNEX', 'ghost', 1],
      ['ROOMS 50¢ AND UP', 'slab.caps', 0.55],
    ],
  },
  {
    ground: second,
    ink: ground,
    second: second2,
    aspect: 0.9,
    rows: [
      ['BUTTONS', 'ghost', 1],
      ['BUCKLES', 'ghost', 1],
      ['& BONE', 'script.bold', 0.9, true],
      ['STEIN · PIKE · CO.', 'slab.caps', 0.45],
      ['4TH FLOOR', 'slab.caps', 0.45],
    ],
  },
  {
    ground: null,
    ink,
    second,
    aspect: 1.4,
    rows: [
      ['NEVERFALL', 'slab.fat', 1],
      ['SUSPENDERS', 'ghost', 1, true],
      ['SHELVE THE LOT', 'serif.slant', 0.6],
    ],
  },
  {
    ground,
    ink,
    aspect: 0.5,
    rows: [
      ['PAPER', 'ghost', 1],
      ['TWINE', 'ghost', 1],
      ['BAGS', 'ghost', 1],
      ['BOXES', 'ghost', 1],
      ['LABELS', 'ghost', 1],
      ['EST.', 'slab.caps', 0.5],
      ['1887', 'slab.fat', 0.9],
    ],
  },
];
const keys = keys5.filter((key) => key.startsWith('mural.'));
const keys2 = keys5.filter((key) => key.startsWith('throw.'));
const keys3 = keys5.filter((key) => key.startsWith('tag.'));
const keys4 = keys5.filter((key) => key.startsWith('poster.'));
export function ghostSign(out, x, r, i, radius, high, advert, look = {}) {
  const radius2 = radius / high;
  const list = ghostSignsList
    .map((a) => ({
      a,
      off: Math.abs(Math.log(a.aspect / radius2)),
    }))
    .sort((a, b) => a.off - b.off)
    .filter((who, index) => index < 3 || who.off < 0.5);
  const a = list[Math.floor(advert * list.length) % list.length].a;
  const wear = look.wear ?? 0.52 + 0.26 * ((advert * 53.3) % 1);
  const radius3 = Math.min(radius, high * a.aspect * 1.25);
  const g = Math.min(high, (radius / a.aspect) * 1.25);
  const _ = {
    wear,
    gloss: -0.6,
  };
  if (a.ground) {
    drawStreetSigns6(out, x, r, radius3, g, a.ground, i + 0.004, {
      wear: Math.min(0.95, wear + 0.08),
      gloss: -0.6,
    });
  }
  const v = a.rows.reduce((sum, point) => sum + point[2], 0);
  const b = r + g * 0.46;
  let x2 = b;
  for (const [text, letters, o, s] of a.rows) {
    const c = ((g * 0.92) / v) * o;
    drawLettering4(
      out,
      text,
      x,
      x2 - c / 2,
      i + 0.007,
      radius3 * 0.88,
      c * (letters.startsWith('script') ? 0.62 : 0.76),
      {
        ..._,
        letters,
        ink: s ? (a.second ?? a.ink) : a.ink,
      },
    );
    x2 -= c;
  }
  if (a.ground && out.lod < 2) {
    for (const a2 of [1, -1]) {
      drawStreetSigns6(out, x, r + a2 * g * 0.475, radius3 * 0.95, g * 0.008, a.ink, i + 0.0065, {
        wear,
        gloss: -0.6,
      });
    }
  }
  if (a.mark) {
    drawLettering6(out, a.mark, x + radius3 * 0.36, b - g * 0.06, i + 0.007, g * 0.09, g * 0.09, {
      ..._,
      ink: a.ink,
    });
  }
}
export function mural(out, x, y, r, radius, o, mural, look = {}) {
  const choose =
    typeof mural == 'string'
      ? 'mural.' + mural.replace(/^mural\./, '')
      : keys[Math.floor(mural * keys.length) % keys.length];
  const camera = artPiecesOf(choose);
  if (!camera) {
    return;
  }
  const count = Math.min(o, radius / camera.aspect);
  isLettering(out, choose, x, y, r + 0.005, count * camera.aspect, count, {
    wear: look.wear ?? 0.38,
    gloss: -0.5,
  });
}
export function drawGhostSigns(out, t, hidden, distance, i, a, o) {
  const random = out.random;
  if (out.lod === 2 || o <= 0) {
    return;
  }
  if (i > 1.1 && distance > 2 && random.chance(o * 0.6)) {
    const o = Math.min(i * 0.86, random.between(1, 1.7));
    const count = Math.min(distance * 0.96, o * 1.78);
    isLettering(
      out,
      random.choose(keys2),
      t + count / 2 + random() * (distance - count),
      hidden + o / 2 + random() * Math.max(0, Math.min(0.5, i - o)),
      a + 0.004,
      count,
      count / 1.78,
      {
        wear: 0.3,
        gloss: 0,
      },
    );
  }
  const l = Math.min(9, Math.round(distance * o * 1.1 * (0.5 + random())));
  for (let i2 = 0; i2 < l; i2++) {
    const l = random.between(0.35, 1.05);
    const u = l / 2;
    if (!(l > distance || u > i)) {
      isLettering(
        out,
        random.choose(keys3),
        t + l / 2 + random() * (distance - l),
        hidden + u / 2 + random() * Math.max(0, Math.min(1.5, i - u)),
        a + 0.005 + i2 * 0.0004,
        l,
        u,
        {
          wear: 0.3,
        },
      );
    }
  }
}
export function drawGhostSigns2(out, t, n, distance, i, a) {
  if (out.lod === 2) {
    return;
  }
  const random = out.random;
  const c = Math.min(1.02, i * 0.96);
  const l = c * 0.68;
  const u = Math.max(1, Math.floor(i / c));
  const distance2 = Math.floor(distance / l);
  const f = t + (distance - distance2 * l) / 2;
  let choose = random.choose(keys4);
  let m = 0;
  for (let i = 0; i < distance2; i++) {
    if (m-- <= 0) {
      choose = random.choose(keys4);
      m = 1 + random.whole(4);
    }
    for (let i2 = 0; i2 < u; i2++) {
      if (!random.chance(0.06)) {
        isLettering(
          out,
          choose,
          f + (i + 0.5) * l + random.between(-0.012, 0.012),
          n + (i2 + 0.5) * c + random.between(-0.015, 0.015),
          a + 0.004 + (i % 2) * 0.0006,
          l * 0.995,
          c * 0.995,
          {
            wear: random.between(0.3, 0.62),
            gloss: -0.3,
          },
        );
      }
    }
  }
}
