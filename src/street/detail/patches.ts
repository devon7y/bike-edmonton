// @ts-nocheck
import { Footing } from './footing.ts';

const patchesTable = {
  d: 0,
  dx: 0,
  dz: 0,
  road: false,
};
const grey = (value) => [value, value, value];
const patchesList = [
  [206, 64, 48],
  [226, 186, 44],
  [232, 122, 42],
  [58, 112, 196],
  [64, 148, 84],
  [226, 222, 214],
];
const patchesList2 = [0, 1, 2, 2];
const patchesList3 = [6, 7, 8, 9, 10, 11, 12, 13, 14, 3, 4, 5];
function patchesOf(bus, t, n, dx, dz, a, o, road) {
  const c = (-dz * a) / 2;
  const l = (dx * a) / 2;
  let u = 0;
  while (u < o) {
    const a = Math.min(o, u + 0.5);
    const d = t + dx * a;
    const f = n + dz * a;
    if (bus.on(d, f) !== road || bus.on(d + c, f + l) !== road || bus.on(d - c, f - l) !== road) {
      break;
    }
    u = a;
  }
  return u;
}
export function doPatches(smear, t) {
  smear.each(5.8, 101, (n, r, fn) => {
    const road = smear.on(n, r);
    if ((road !== Footing.Road && road !== Footing.Stone) || !smear.kerbs.bearing(n, r, 30, patchesTable)) {
      return;
    }
    const { d, dx, dz } = patchesTable;
    const rough = smear.rough(n, r);
    const u = fn();
    const d2 = fn();
    const f = fn();
    const p = fn();
    const m = fn();
    const h = fn();
    const g = d2 < 0.3;
    const _ = f < 0.07 ? 'patchConcrete' : g ? 'patchNew' : 'patchOld';
    if ((g && fn() < 0.62) !== t) {
      return;
    }
    const strength = _ === 'patchConcrete' ? 0.94 : g ? 0.72 + 0.28 * p : 0.5 + 0.5 * p;
    const y = {
      strength,
      tint: grey(_ === 'patchOld' ? (m < 0.5 ? 140 + 60 * m : 190 + 45 * m) : 190 + 50 * m),
      mottle: _ === 'patchConcrete' ? 0.25 : 0.75,
    };
    const b = 0.45 + 0.85 * rough;
    if (road === Footing.Stone) {
      if (u < 0.13 * b && smear.fits(n, r, dx, dz, 1.6, 1.6, road)) {
        smear.patch('patchTar', n, r, dx, dz, 0.6 + m * 1.2, 0.6 + h * 1.6, road, {
          strength: 0.96,
          tint: grey(200 + 50 * p),
        });
      }
    } else if (u < 0.11 * b && d > 1) {
      const t = 0.5 + 0.6 * h;
      const i = 2 + 19 * m;
      const o = patchesOf(smear, n, r, dx, dz, t + 0.1, i, road);
      const l = patchesOf(smear, n, r, -dx, -dz, t + 0.1, i, road);
      if (o + l > 3) {
        smear.patch(_, n + (dx * (o - l)) / 2, r + (dz * (o - l)) / 2, dx, dz, t, o + l, road, y);
      }
    } else if (u < 0.2 * b) {
      const t = 0.55 + 0.5 * h;
      const i = m < 0.5 ? 40 : 3 + 6 * m;
      const o = patchesOf(smear, n, r, dz, -dx, t, i, road);
      const l = patchesOf(smear, n, r, -dz, dx, t, i, road);
      if (o + l > 2 && o + l < 26) {
        smear.patch(_, n + (dz * (o - l)) / 2, r - (dx * (o - l)) / 2, dz, -dx, t, o + l, road, y);
      }
    } else if (u < 0.47 * b) {
      const t = 0.8 + 1.9 * h * h;
      const i = 0.8 + 2.4 * m * m;
      const o = (p - 0.5) * 0.08;
      const dx2 = dx - dz * o;
      const dz2 = dz + dx * o;
      const distance = Math.hypot(dx2, dz2);
      if (!smear.fits(n, r, dx2 / distance, dz2 / distance, t, i, road)) {
        return;
      }
      smear.patch(_, n, r, dx2 / distance, dz2 / distance, t, i, road, y);
      if (f > 0.6) {
        const o = t * (0.4 + 0.4 * p);
        const s = 0.6 + m;
        const c = (i + s) / 2 - 0.07;
        const h = ((t - o) / 2) * (f > 0.8 ? 1 : -1);
        const g = n + (dx2 * c - dz2 * h) / distance;
        const v = r + (dz2 * c + dx2 * h) / distance;
        if (smear.fits(g, v, dx2 / distance, dz2 / distance, o, s, road)) {
          smear.patch(_, g, v, dx2 / distance, dz2 / distance, o, s, road, y);
        }
      }
    } else if (u < 0.53 * b && d > 1.6) {
      const t = 2.7 + 0.7 * h;
      const i = 4 + 11 * m;
      const o = patchesOf(smear, n, r, dx, dz, t, i, road);
      const l = patchesOf(smear, n, r, -dx, -dz, t, i, road);
      if (o + l > 5) {
        smear.patch(
          _ === 'patchConcrete' ? 'patchOld' : _,
          n + (dx * (o - l)) / 2,
          r + (dz * (o - l)) / 2,
          dx,
          dz,
          t,
          o + l,
          road,
          {
            ...y,
            strength: strength * 0.8,
          },
        );
      }
    }
  });
}
function patchesOf2(bus, t, n, r, i, a, o, random, road) {
  const list = [t, n];
  const u = r;
  for (let i2 = 0; i2 < i; i2++) {
    r += (u - r) * 0.4 + random.between(-o, o);
    const i = a * random.between(0.7, 1.3);
    const d = t + Math.sin(r) * i;
    const f = n - Math.cos(r) * i;
    if (bus.on(d, f) !== road) {
      break;
    }
    list.push((t = d), (n = f));
  }
  return list;
}
export function doPatches2(smear) {
  smear.each(2.8, 131, (t, n, random) => {
    if (smear.on(t, n) !== Footing.Road || !smear.kerbs.bearing(t, n, 30, patchesTable)) {
      return;
    }
    const { d, dx, dz } = patchesTable;
    const rough = smear.rough(t, n);
    const random2 = random();
    const angle = Math.atan2(dx, -dz);
    if (random2 > 0.62 * (0.35 + 1.5 * rough * rough) || d < 0.5) {
      return;
    }
    const random3 = random();
    if (random3 < 0.5) {
      const list = patchesOf2(
        smear,
        t,
        n,
        angle + (random.chance(0.4) ? Math.PI / 2 : 0) + random.between(-0.2, 0.2),
        3 + random.whole(8),
        0.5,
        0.5,
        random,
        Footing.Road,
      );
      const a = random.between(0.055, 0.11);
      if (list.length > 4) {
        smear.strip('tar', list, -a, a, 2, Footing.Road, {
          phase: random(),
          fade: 0.3,
          strength: random.between(0.75, 1),
        });
      }
    } else if (random3 < 0.82) {
      const list = patchesOf2(
        smear,
        t,
        n,
        angle + (random.chance(0.45) ? Math.PI / 2 : 0) + random.between(-0.25, 0.25),
        2 + random.whole(6),
        0.8,
        0.42,
        random,
        Footing.Road,
      );
      const a = random.between(0.2, 0.32);
      if (list.length > 2) {
        smear.strip(random3 < 0.7 ? 'crack' : 'crackWide', list, -a, a, 1.6, Footing.Road, {
          phase: random(),
          fade: 0.5,
          strength: random.between(0.85, 1),
        });
      }
    } else if (random3 < 0.94) {
      const i = random.between(1.3, 3.2);
      const a = random.between(0, 6.28);
      if (smear.fits(t, n, 1, 0, i * 0.8, i * 0.8, Footing.Road)) {
        smear.mark('crazing', t, n, Math.sin(a), Math.cos(a), i, i, Footing.Road, {
          strength: random.between(0.6, 1),
        });
      }
    } else {
      const i = random.between(1, 2.8);
      const s = i * random.between(0.2, 0.3);
      if (smear.fits(t, n, dz, -dx, i, s, Footing.Road)) {
        smear.mark(random.chance(0.5) ? 'brokenA' : 'brokenB', t, n, dz, -dx, i, s, Footing.Road, {
          strength: random.between(0.6, 0.95),
          part: random.chance(0.5) ? [1, 0, 0, 1] : undefined,
        });
      }
    }
  });
  smear.each(15, 151, (t, n, random) => {
    if (
      smear.on(t, n) !== Footing.Road ||
      !smear.kerbs.bearing(t, n, 16, patchesTable) ||
      patchesTable.d < 2.6 ||
      random() > 0.25 + 0.7 * smear.rough(t, n)
    ) {
      return;
    }
    const { dx, dz } = patchesTable;
    const o = random.between(3, 16);
    const s = patchesOf(smear, t, n, dx, dz, 0.8, o, Footing.Road);
    const c = patchesOf(smear, t, n, -dx, -dz, 0.8, o, Footing.Road);
    if (s + c < 4) {
      return;
    }
    const l = Math.max(1, Math.round((s + c) / 5));
    const list = [];
    for (let i = 0; i <= l; i++) {
      const o = -c + ((s + c) * i) / l;
      const d = i && i < l ? random.between(-0.05, 0.05) : 0;
      list.push(t + dx * o - dz * d, n + dz * o + dx * d);
    }
    const chance = random.chance(0.45);
    const f = chance ? 0.11 : 0.22;
    smear.strip(chance ? 'tar' : 'crack', list, -f, f, chance ? 2.4 : 1.6, Footing.Road, {
      phase: random(),
      fade: 0.8,
      strength: random.between(0.6, 0.95),
    });
  });
}
export function doPatches3(bus) {
  bus.each(6, 161, (t, n, random) => {
    if (bus.on(t, n) !== Footing.Road || !random.chance(0.8)) {
      return;
    }
    const i = random.between(3, 8);
    const a = random.between(0, 6.28);
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    for (const a of [i, i * 0.6]) {
      if (bus.fits(t, n, sin, cos, a, a, Footing.Road)) {
        const chance = random.chance(0.35);
        bus.mark(random.chance(0.5) ? 'stain' : 'stainB', t, n, sin, cos, a, a * random.between(0.7, 1), Footing.Road, {
          strength: random.between(0.3, 0.85),
          tint: chance ? [255, 255, 255] : [150, 150, 152],
          gloss: chance ? 0 : -0.1,
        });
        return;
      }
    }
  });
}
export function doPatches4(smear) {
  smear.each(11, 171, (t, n, random) => {
    if (
      smear.on(t, n) !== Footing.Road ||
      !smear.kerbs.bearing(t, n, 24, patchesTable) ||
      patchesTable.d < 2.8 ||
      random() > 0.75
    ) {
      return;
    }
    const { d, dx, dz } = patchesTable;
    const d2 = d < 5.8 ? 4.2 : d < 9 ? 7.4 : d;
    const c = t + dz * (d2 - d);
    const l = n - dx * (d2 - d);
    const u = random.between(5, 16);
    const d3 = patchesOf(smear, c, l, dx, dz, 1, u, Footing.Road);
    const f = patchesOf(smear, c, l, -dx, -dz, 1, u, Footing.Road);
    if (d3 + f > 5) {
      smear.strip('laneOil', [c - dx * f, l - dz * f, c + dx * d3, l + dz * d3], -0.5, 0.5, 6, Footing.Road, {
        phase: random(),
        fade: 2.5,
        strength: random.between(0.45, 0.95),
      });
    }
  });
  smear.each(3.6, 181, (t, n, random) => {
    const i = smear.on(t, n);
    if (
      (i !== Footing.Road && i !== Footing.Stone) ||
      !smear.kerbs.near(t, n, 16, patchesTable) ||
      patchesTable.d < 0.6
    ) {
      return;
    }
    const a = patchesTable.d < 2.3;
    const random2 = random();
    const s = random.between(0, 6.28);
    const sin = Math.sin(s);
    const cos = Math.cos(s);
    if (random2 < (a ? 0.16 : 0.035)) {
      const a = random.between(0.5, 1.5);
      if (smear.fits(t, n, sin, cos, a, a, i)) {
        smear.mark('oil', t, n, sin, cos, a, a * random.between(0.7, 1.2), i, {
          strength: random.between(0.45, 1),
        });
      }
    } else if (random2 < (a ? 0.42 : 0.2)) {
      const a = random.between(0.7, 1.7);
      if (smear.fits(t, n, sin, cos, a, a, i)) {
        smear.mark('drip', t, n, sin, cos, a, a, i, {
          strength: random.between(0.5, 1),
        });
      }
    } else if (random2 < 0.5) {
      const a = random.between(0.8, 2.6);
      if (smear.fits(t, n, sin, cos, a, a, i)) {
        smear.mark(random.chance(0.6) ? 'stain' : 'stainB', t, n, sin, cos, a, a, i, {
          strength: random.between(0.4, 1),
        });
      }
    }
  });
  smear.each(26, 191, (t, n, random) => {
    if (
      smear.on(t, n) !== Footing.Road ||
      !smear.kerbs.bearing(t, n, 24, patchesTable) ||
      patchesTable.d < 3 ||
      random() > 0.5
    ) {
      return;
    }
    const { dx, dz } = patchesTable;
    const o = random.between(3, 11);
    const s = random.between(-0.9, 0.9) * (random.chance(0.4) ? 1 : 0.12);
    const c = random.chance(0.5) ? 1 : -1;
    const list = [];
    for (let i = 0; i <= 5; i++) {
      const u = (o * i) / 5;
      const d = s * (i / 5) ** 2 * 1.6;
      const f = t + dx * c * u - dz * d;
      const p = n + dz * c * u + dx * d;
      if (!smear.fits(f, p, dx, dz, 2.2, 0.2, Footing.Road)) {
        break;
      }
      list.push(f, p);
    }
    if (list.length < 6) {
      return;
    }
    const chance = random.chance(0.55);
    const strength = random.between(0.3, 0.85);
    const phase = random();
    for (const t of chance ? [-0.78, 0.78] : [0]) {
      smear.strip('tyre', list, t - 0.11, t + 0.11, 2, Footing.Road, {
        phase,
        fade: 1.1,
        strength,
      });
    }
  });
}
export function doPatches5(bus) {
  bus.each(13, 211, (t, n, random) => {
    const i = bus.on(t, n);
    if ((i !== Footing.Road && i !== Footing.Walk) || !bus.kerbs.near(t, n, 12, patchesTable) || random() > 0.3) {
      return;
    }
    const tint = patchesList[random.whole(6)];
    const o = random.between(-0.25, 0.25) + (random.chance(0.3) ? Math.PI / 2 : 0);
    const cos = Math.cos(o);
    const sin = Math.sin(o);
    const l = patchesTable.dx * cos - patchesTable.dz * sin;
    const u = patchesTable.dx * sin + patchesTable.dz * cos;
    const strength = random.between(0.45, 0.9);
    const wear = random.between(0.2, 0.75);
    for (let o = 1 + random.whole(4); o > 0; o--) {
      const s = o === 1 ? patchesList3[random.whole(12)] : patchesList2[random.whole(4)];
      const c = o === 1 ? random.between(0.35, 0.6) : random.between(0.45, 0.95);
      const p = t + l * o * 1.15;
      const m = n + u * o * 1.15;
      if (!bus.fits(p, m, l, u, c, c * 0.4, i)) {
        continue;
      }
      const h = s % 4;
      const g = s >> 2;
      const _ = o === 1;
      bus.mark('utility', p, m, _ ? l : -u, _ ? u : l, c, c, i, {
        tint,
        strength,
        wear,
        part: [h / 4, 0.75 - g / 4, (h + 1) / 4, 1 - g / 4],
      });
    }
  });
}
