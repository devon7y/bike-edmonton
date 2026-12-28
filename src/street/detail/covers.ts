// @ts-nocheck
import { Side, Style, Thing } from '../../world/schema.ts';
import '../../places/lookup.ts';
import { Footing } from './footing.ts';
import { inGap } from '../../places/gaps.ts';

const coversNumber = (Math.PI * 2) / 65536;
const coversTable = {
  d: 0,
  dx: 0,
  dz: 0,
  road: false,
};
const lift = 0.004;
const coversList = [
  ['coverSewer', 0.86, 0.34],
  ['coverElectric', 0.96, 0.34],
  ['coverWater', 0.78, 0.2],
  ['coverSteam', 0.88, 0.12],
];
const coversOf = (random) => {
  let random2 = random();
  for (const point of coversList) {
    random2 -= point[2];
    if (random2 < 0) {
      return point;
    }
  }
  return coversList[0];
};
function doCovers(floor, random, n, r, x, z, dx, dz, walk) {
  const l = n === 'coverPhone' || n === 'coverBox' ? 0 : random.between(0, 6.28);
  const cos = Math.cos(l);
  const sin = Math.sin(l);
  const random2 = random();
  const p = r + random.between(0.25, 0.8);
  const m = r + random.between(0.25, 0.8);
  if ((walk === Footing.Road || walk === Footing.Stone) && random2 < 0.5 && floor.fits(x, z, dx, dz, p, m, walk)) {
    const n = random2 < 0.13;
    floor.patch(walk === Footing.Stone ? 'patchTar' : n ? 'patchConcrete' : 'patchNew', x, z, dx, dz, p, m, walk, {
      strength: n ? 0.9 : random.between(0.6, 0.95),
    });
  }
  if (random2 > 0.4) {
    floor.mark('stain', x, z, dx, dz, r * 2, r * 2.2, walk, {
      strength: random.between(0.5, 1),
    });
  }
  const h = random.between(205, 255);
  floor.mark(n, x, z, dx * cos - dz * sin, dx * sin + dz * cos, r, r, walk, {
    lift,
    tint: [h, h, h],
  });
}
export function doCovers2(bus) {
  const { points } = bus.tile.data.t;
  for (let i = 0; i < points.rows; i++) {
    const r = points.kind[i];
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const o = points.yaw[i] * coversNumber;
    const sin = Math.sin(o);
    const cos = -Math.cos(o);
    const u = points.a[i] / 100;
    const d = points.b[i] / 100;
    if (
      (r !== Thing.Manhole &&
        r !== Thing.Drain &&
        r !== Thing.Grate &&
        r !== Thing.VaultLights &&
        r !== Thing.CellarDoor &&
        r !== Thing.Hydrant) ||
      inGap(x, z, Thing[r])
    ) {
      continue;
    }
    const walk = bus.on(x, z);
    const random = bus.tile.random(Math.round(x * 100) * 7919 + Math.round(z * 100));
    if (r === Thing.Drain) {
      doCovers3(bus, x, z, random);
    } else if (walk !== Footing.Nothing && walk !== Footing.Soft) {
      if (r === Thing.Manhole) {
        if (!bus.kerbs.bearing(x, z, 30, coversTable)) {
          coversTable.dx = 0;
          coversTable.dz = 1;
        }
        const [r, o] =
          points.sub[i] === 1 ? (random.chance(0.6) ? ['coverPhone', 1.05] : ['coverBox', 0.66]) : coversOf(random);
        if (bus.fits(x, z, coversTable.dx, coversTable.dz, o * 0.85, o * 0.85, walk)) {
          doCovers(bus, random, r, o, x, z, coversTable.dx, coversTable.dz, walk);
        }
      } else if (r === Thing.Grate) {
        const t = Math.max(1, Math.round((u || 2.4) / 1.2));
        bus.mark('vent', x, z, sin, cos, t * 1.2, 1.2, walk, {
          lift,
          part: [0, 0, t, 1],
        });
      } else if (r === Thing.VaultLights) {
        doCovers4(bus, x, z, sin, cos, u || 2, d || 0.8, random, walk);
      } else if (r === Thing.CellarDoor) {
        const t = u || 1.5;
        const n = random.between(170, 255);
        const chance = random.chance(0.4);
        bus.mark(
          chance ? 'cellarRust' : 'cellarTread',
          x,
          z,
          sin,
          cos,
          t,
          Math.min(1.5, t * random.between(0.8, 0.95)),
          walk,
          {
            lift,
            tint: chance || random.chance(0.7) ? [n, n, n] : [n * 0.62, n * 0.74, n * 0.66],
          },
        );
      } else if (bus.kerbs.near(x, z, 5, coversTable)) {
        const t = random.chance(0.5) ? 1 : -1;
        const n = random.chance(0.6) ? coversTable.d + 0.7 : 0;
        const r = x + coversTable.dx * t * 0.8 + coversTable.dz * n;
        const o = z + coversTable.dz * t * 0.8 - coversTable.dx * n;
        const walk = bus.on(r, o);
        if ((walk === Footing.Road || walk === Footing.Walk) && bus.fits(r, o, 1, 0, 0.35, 0.35, walk)) {
          doCovers(bus, random, 'coverValve', 0.3, r, o, coversTable.dx, coversTable.dz, walk);
        }
      }
    }
  }
  bus.each(10, 401, (x, z, random) => {
    const walk = bus.on(x, z);
    const random2 = random();
    if (
      (walk !== Footing.Road && walk !== Footing.Walk) ||
      !bus.kerbs.near(x, z, 20, coversTable) ||
      random2 > (walk === Footing.Road ? 0.56 : 0.2)
    ) {
      return;
    }
    if (walk === Footing.Road && random2 > 0.42) {
      if (!bus.kerbs.bearing(x, z, 30, coversTable) || coversTable.d < 1.4) {
        return;
      }
      const [a, o] = coversOf(random);
      if (bus.fits(x, z, coversTable.dx, coversTable.dz, o, o, walk)) {
        doCovers(bus, random, a, o, x, z, coversTable.dx, coversTable.dz, walk);
      }
      return;
    }
    const chance = random.chance(0.5);
    for (let a = walk === Footing.Road && random.chance(0.3) ? 2 + random.whole(3) : 1; a > 0; a--) {
      const x2 = x + random.between(-0.9, 0.9);
      const z2 = z + random.between(-0.9, 0.9);
      const c = chance ? 0.34 : 0.3;
      if (bus.fits(x2, z2, coversTable.dx, coversTable.dz, c, c, walk)) {
        doCovers(bus, random, chance ? 'coverGas' : 'coverValve', c, x2, z2, coversTable.dx, coversTable.dz, walk);
      }
    }
  });
}
function doCovers3(bus, x, z, random) {
  if (!bus.kerbs.near(x, z, 4, coversTable)) {
    return;
  }
  const { d, dx, dz, road } = coversTable;
  const c = 0.31 - (road ? d : -d);
  const x2 = x + dz * c;
  const z2 = z - dx * c;
  const d2 = bus.on(x2, z2);
  if (d2 === Footing.Road || d2 === Footing.Stone) {
    if (bus.fits(x2 + dz * 0.35, z2 - dx * 0.35, dz, -dx, 1.5, 1.1, d2)) {
      bus.patch(
        random.chance(0.5) ? 'patchConcrete' : 'patchNew',
        x2 + dz * 0.12,
        z2 - dx * 0.12,
        dz,
        -dx,
        1.3,
        0.86,
        d2,
        {
          strength: random.between(0.7, 0.95),
        },
      );
    }
    bus.mark('drain', x2, z2, dz, -dx, 0.86, 0.56, d2, {
      lift,
    });
    if (random.chance(0.5)) {
      bus.mark('damp', x2 + dz * 0.3, z2 - dx * 0.3, dz, -dx, random.between(1.4, 2.6), random.between(0.9, 1.3), d2, {
        strength: random.between(0.5, 0.9),
      });
    }
  }
}
function doCovers4(bus, x, z, sin, cos, a, o, random, walk) {
  const l = Math.max(0.4, Math.round(a / 0.4) * 0.4);
  const u = Math.max(0.4, Math.round(o / 0.4) * 0.4);
  const d = random.between(190, 255);
  bus.mark(random.chance(0.65) ? 'vaultViolet' : 'vaultGreen', x, z, sin, cos, l, u, walk, {
    lift,
    tint: [d, d, d],
    part: [0, 0, l / 0.8, u / 0.8],
  });
}
export function doCovers5(bus) {
  const { buildings, rings, ringPoints, points } = bus.tile.data.t;
  const list = [];
  for (let i = 0; i < points.rows; i++) {
    const t = points.kind[i];
    if (
      t === Thing.CellarDoor ||
      t === Thing.VaultLights ||
      t === Thing.Grate ||
      t === Thing.SubwayEntrance ||
      t === Thing.Planter
    ) {
      list.push(points.xz[2 * i] / 100, points.xz[2 * i + 1] / 100);
    }
  }
  const fn = (e, t, n) => {
    for (let i = 0; i < list.length; i += 2) {
      if (Math.hypot(list[i] - e, list[i + 1] - t) < n) {
        return false;
      }
    }
    return true;
  };
  for (let i = 0; i < buildings.rows; i++) {
    const style = buildings.style[i];
    const c = style === Style.CastIron || style === Style.Loft || style === Style.Warehouse;
    const l = style === Style.Rowhouse || style === Style.Brownstone || style === Style.Tenement;
    if ((!c && !l) || buildings.parent[i] || buildings.ring[i] === buildings.ring[i + 1]) {
      continue;
    }
    const random = bus.tile.random(buildings.id[i] ^ 30689);
    const point = rings.point[buildings.ring[i]];
    const point2 = rings.point[buildings.ring[i] + 1];
    if (random.chance(style === Style.CastIron ? 0.6 : c ? 0.25 : 0.16)) {
      for (let point3 = point; point3 < point2; point3++) {
        if (ringPoints.edge[point3] !== Side.Street) {
          continue;
        }
        const point4 = point3 + 1 < point2 ? point3 + 1 : point;
        const i = ringPoints.xz[2 * point3] / 100;
        const a = ringPoints.xz[2 * point3 + 1] / 100;
        const s = ringPoints.xz[2 * point4] / 100 - i;
        const c = ringPoints.xz[2 * point4 + 1] / 100 - a;
        const distance = Math.hypot(s, c);
        if (distance < 4) {
          continue;
        }
        const h = s / distance;
        const g = c / distance;
        const sin = -g;
        const cos = h;
        if (l) {
          const t = random.between(1, distance - 1);
          const n = i + h * t + sin * 1.9;
          const r = a + g * t + cos * 1.9;
          if (fn(n, r, 1.2) && bus.fits(n, r, sin, cos, 0.5, 0.5, Footing.Walk)) {
            bus.mark('coverCoal', n, r, sin, cos, 0.5, 0.5, Footing.Walk, {
              lift,
            });
          }
        } else {
          for (let t = random.between(0.6, 2); t < distance - 2;) {
            const n = Math.min(distance - t - 0.4, 0.8 * (2 + random.whole(3)));
            const r = random.chance(0.5) ? 0.8 : 1.2;
            const x = i + h * (t + n / 2) + sin * (r / 2 + 0.12);
            const z = a + g * (t + n / 2) + cos * (r / 2 + 0.12);
            if (n > 1 && fn(x, z, n / 2 + 1) && bus.fits(x, z, sin, cos, n, r, Footing.Walk)) {
              doCovers4(bus, x, z, sin, cos, n, r, random, Footing.Walk);
            }
            t += n + random.between(0.4, 5);
          }
        }
      }
    }
  }
}
export function doCovers6(bus, kit) {
  let out = null;
  bus.each(38, 431, (r, i, random) => {
    if (
      !random.chance(0.3) ||
      bus.on(r, i) !== Footing.Road ||
      !bus.kerbs.near(r, i, 16, coversTable) ||
      coversTable.d < 1.9
    ) {
      return;
    }
    const o = 1 + random.whole(2);
    const s = 1.52;
    const { dx, dz } = coversTable;
    const lift = 0.028;
    if (bus.fits(r, i, dx, dz, 2.94, s * o + 0.5, Footing.Road)) {
      bus.patch('patchTar', r, i, dx, dz, 2.94, s * o + 0.5, Footing.Road, {
        strength: 0.97,
      });
      out ??= kit.pen('solid', {
        shadow: 'none',
      });
      for (let i2 = 0; i2 < o; i2++) {
        const d = (i2 - (o - 1) / 2) * 1.55;
        const f = random.between(-0.012, 0.012);
        const dx2 = dx - dz * f;
        const dz2 = dz + dx * f;
        const h = r + dx * d;
        const g = i + dz * d;
        const _ = random.between(200, 255);
        out
          .surface('steel.rust', 0.5, 0.25)
          .tint(_ * 0.72, _ * 0.82, _ * 0.94)
          .data(0, 0, 0, random());
        const fn = (t, r, i, a, nx, ny, nz) => {
          const u = (t * 2.44) / 2 + t * i;
          const v = (r * s) / 2 + r * i;
          const x = h - dz2 * u + dx2 * v;
          const z = g + dx2 * u + dz2 * v;
          return out.vertex(x, bus.ground.open.road(x, z) + a, z, nx, ny, nz, u, v);
        };
        const y = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([e, t]) => fn(e, t, 0, lift, 0, 1, 0));
        out.quad(y[0], y[1], y[2], y[3]);
        for (const [e, t, r, i] of [
          [-1, -1, 1, -1],
          [1, -1, 1, 1],
          [1, 1, -1, 1],
          [-1, 1, -1, -1],
        ]) {
          const a = (e + r) / 2;
          const o = (t + i) / 2;
          const s = -dz2 * a + dx2 * o;
          const c = dx2 * a + dz2 * o;
          out.quad(
            fn(e, t, 0.015, -0.02, s, 0.3, c),
            fn(r, i, 0.015, -0.02, s, 0.3, c),
            fn(r, i, 0, lift, s, 0.3, c),
            fn(e, t, 0, lift, s, 0.3, c),
          );
        }
        if (bus.lod === 0) {
          bus.mark('stain', h, g, dx, dz, 1.6, 1.2, Footing.Road, {
            lift,
            strength: 0.8,
          });
        }
      }
    }
  });
}
