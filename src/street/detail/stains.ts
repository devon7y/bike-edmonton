// @ts-nocheck
import { Side } from '../../world/schema.ts';
import { Footing } from './footing.ts';

export function doStains(bus) {
  bus.each(1.9, 301, (t, n, random) => {
    const i = bus.on(t, n);
    if (i !== Footing.Walk && i !== Footing.Path) {
      return;
    }
    const random2 = random();
    const o = random.between(0, 6.28);
    const sin = Math.sin(o);
    const cos = Math.cos(o);
    const rough = bus.rough(t, n);
    const fn = (a, o, u, d, f, p = 1) => {
      const m = random.between(o, u);
      const h = m * random.between(1 / p, p);
      const strength = random.between(d, f) * Math.min(1, 0.42 + rough);
      for (const r of [1, 0.7, 0.45]) {
        if (bus.fits(t, n, sin, cos, m * r * 0.78, h * r * 0.78, i)) {
          bus.mark(a, t, n, sin, cos, m * r, h * r, i, {
            strength,
            tint: a === 'splat' ? [205, 202, 194] : undefined,
          });
          return;
        }
      }
    };
    if (random2 < 0.16 + 0.34 * rough) {
      fn('gum', 0.9, 1.8, 0.6, 1);
    } else if (random2 < 0.62) {
      fn('stain', 0.7, 2.6, 0.3, 0.8, 1.5);
    } else if (random2 < 0.74) {
      fn('stainB', 0.6, 2, 0.3, 0.85, 1.4);
    } else if (random2 < 0.81) {
      fn('drip', 0.5, 1.3, 0.35, 0.85);
    } else if (random2 < 0.83) {
      fn('damp', 0.8, 2.2, 0.5, 0.95, 1.6);
    } else if (random2 < 0.855) {
      fn('splat', 0.25, 0.6, 0.5, 0.9);
    } else if (random2 < 0.855 + 0.05 * rough) {
      fn('litter', 1.1, 1.7, 0.8, 1);
    }
  });
  bus.each(9, 321, (t, n, random) => {
    if (bus.on(t, n) !== Footing.Walk) {
      return;
    }
    const random2 = random();
    const rough = bus.rough(t, n);
    const o = random.between(0, 6.28);
    const sin = Math.sin(o);
    const cos = Math.cos(o);
    if (random2 < 0.1 * rough) {
      const i = random.between(0.4, 1);
      const a = random.between(0.4, 1.2);
      if (bus.fits(t, n, sin, cos, i, a, Footing.Walk)) {
        bus.patch('patchTar', t, n, sin, cos, i, a, Footing.Walk, {
          strength: 0.97,
        });
      }
    } else if (random2 < 0.12 + 0.34 * rough) {
      const i = random.between(0.5, 1.5);
      const a = t + sin * i;
      const o = n + cos * i;
      if (bus.fits((t + a) / 2, (n + o) / 2, sin, cos, 0.3, i, Footing.Walk)) {
        bus.strip(
          'crack',
          [t, n, (t + a) / 2 + cos * 0.08, (n + o) / 2 - sin * 0.08, a, o],
          -0.13,
          0.13,
          1.6,
          Footing.Walk,
          {
            phase: random(),
            fade: 0.25,
            strength: random.between(0.6, 0.95),
          },
        );
      }
    }
  });
}
export function doStains2(smear) {
  if (smear.lod) {
    return;
  }
  const { buildings, rings, ringPoints } = smear.tile.data.t;
  for (let i = 0; i < buildings.rows; i++) {
    if (buildings.parent[i] || buildings.ring[i] === buildings.ring[i + 1]) {
      continue;
    }
    const random = smear.tile.random(buildings.id[i] ^ 20907);
    const point = rings.point[buildings.ring[i]];
    const point2 = rings.point[buildings.ring[i] + 1];
    for (let point3 = point; point3 < point2; point3++) {
      if (ringPoints.edge[point3] !== Side.Street && ringPoints.edge[point3] !== Side.Side) {
        continue;
      }
      const point4 = point3 + 1 < point2 ? point3 + 1 : point;
      const i = ringPoints.xz[2 * point3] / 100;
      const c = ringPoints.xz[2 * point3 + 1] / 100;
      const l = ringPoints.xz[2 * point4] / 100;
      const u = ringPoints.xz[2 * point4 + 1] / 100;
      const distance = Math.hypot(l - i, u - c);
      if (distance < 1.5) {
        continue;
      }
      const f = random.between(0.3, 0.6);
      const strength = random.between(0.35, 0.85);
      const phase = random();
      const g = -(u - c) / distance;
      const _ = (l - i) / distance;
      const v = (i + l) / 2 + g * 0.4;
      const y = (c + u) / 2 + _ * 0.4;
      if (smear.on(v, y) === Footing.Walk) {
        smear.strip('foot', [l, u, i, c], 0.01, f, 2.4, Footing.Walk, {
          strength,
          phase,
        });
      }
    }
  }
}
