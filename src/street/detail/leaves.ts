// @ts-nocheck
import { Thing, TreeKind } from '../../world/schema.ts';
import '../../places/lookup.ts';
import { Footing } from './footing.ts';
import { inGap } from '../../places/gaps.ts';

const leavesList = ['leaves', [4, 5]];
const leavesList2 = ['leavesB', [0, 2, 6]];
const leavesList3 = ['leavesC', [1, 3, 7]];
const leavesTable = {
  [TreeKind.Plane]: leavesList2,
  [TreeKind.Oak]: leavesList2,
  [TreeKind.Maple]: leavesList2,
  [TreeKind.Pear]: leavesList3,
  [TreeKind.Cherry]: leavesList3,
  [TreeKind.Linden]: leavesList3,
};
const leavesList4 = [0.17, 0.11, 0.13, 0.085, 0.08, 0.065, 0.12, 0.085];
const leavesList5 = [0.17, 0.33, 0.17, 0.3, 0.17, 0.095, 0.11, 0.06];
const leavesNumber = 0.82;
function doLeaves(colour, whole, x, z, i, random) {
  const whole2 = whole % 4;
  const s = whole >> 2;
  const c = ((whole < 8 ? leavesList4[whole] : leavesList5[whole - 8]) * random.between(0.8, 1.15)) / leavesNumber;
  const l = random.between(whole < 8 ? 150 : 165, whole < 8 ? 245 : 225);
  const chance = random.chance(0.5);
  colour.card(
    'scraps',
    x,
    z,
    random.between(0, 6.28),
    c,
    c,
    i,
    random,
    c * (whole < 8 ? 0.3 : whole === 13 ? 0.03 : 0.16),
    {
      tint: [l, l, l],
      part: [(whole2 + +!!chance) / 4, 0.75 - s / 4, (whole2 + +!chance) / 4, 1 - s / 4],
    },
  );
}
export function doLeaves2(smear) {
  if (smear.lod) {
    return;
  }
  const { points } = smear.tile.data.t;
  for (let i = 0; i < points.rows; i++) {
    if (points.kind[i] !== Thing.Tree) {
      continue;
    }
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const a = !!(points.sub[i] & 128);
    const o = points.sub[i] & 127;
    if (o === TreeKind.Pine || inGap(x, z, 'tree')) {
      continue;
    }
    const random = smear.tile.random(Math.round(x * 100) * 104729 + Math.round(z * 100));
    const [u, list] = leavesTable[o] ?? (random.chance(0.8) ? leavesList : leavesList3);
    for (let t = a ? 4 + random.whole(4) : random.chance(0.85) ? 1 + random.whole(3) : 0; t > 0; t--) {
      const t = random.between(0, 6.28);
      const n = Math.sqrt(random()) * (a ? 6 : 2.6);
      const x2 = x + Math.sin(t) * n;
      const z2 = z + Math.cos(t) * n;
      const l = random.between(1.3, a ? 3 : 2);
      const d = random.between(0, 6.28);
      const f = smear.on(x2, z2);
      if (f === Footing.Nothing || f === Footing.Soft || !leavesOf(smear, x2, z2, l * 0.7, f)) {
        continue;
      }
      const p = random.between(190, 255);
      smear.mark(u, x2, z2, Math.sin(d), Math.cos(d), l, l, f, {
        strength: random.between(0.85, 1),
        tint: [p, p, p],
        lift: 0.003,
        part: random.chance(0.5) ? [1, 0, 0, 1] : undefined,
      });
    }
    for (let t = a ? 6 + random.whole(10) : 2 + random.whole(9); t > 0; t--) {
      const t = random.between(0, 6.28);
      const n = 0.3 + random() * (a ? 5 : 3.6);
      const x2 = x + Math.sin(t) * n;
      const z2 = z + Math.cos(t) * n;
      const l = smear.on(x2, z2);
      if (l !== Footing.Nothing && l !== Footing.Soft && leavesOf(smear, x2, z2, 0.2, l)) {
        doLeaves(smear, list[random.whole(list.length)], x2, z2, l, random);
      }
    }
  }
}
function leavesOf(colour, x, z, r, i) {
  const a = i === Footing.Road || i === Footing.Stone;
  const o = r / 2;
  for (const [r, i] of [
    [-o, -o],
    [o, -o],
    [o, o],
    [-o, o],
  ]) {
    const o = colour.on(x + r, z + i);
    if (o === Footing.Nothing || (o === Footing.Road || o === Footing.Stone) !== a) {
      return false;
    }
  }
  return (
    a ||
    colour.ground.inlays.every(
      (inlay) => inlay.what !== 'ramp' || Math.hypot(inlay.x - x, inlay.z - z) > inlay.half + 1.2 + o,
    )
  );
}
export function doLeaves3(smear) {
  if (smear.lod) {
    return;
  }
  const { points } = smear.tile.data.t;
  for (let i = 0; i < points.rows; i++) {
    const r = points.kind[i];
    const i2 =
      r === Thing.Bin
        ? 3
        : r === Thing.SubwayEntrance
          ? 5
          : r === Thing.TrashBags || r === Thing.FoodCart
            ? 4
            : r === Thing.BusStop
              ? 3
              : 0;
    if (!i2) {
      continue;
    }
    const a = points.xz[2 * i] / 100;
    const o = points.xz[2 * i + 1] / 100;
    const random = smear.tile.random(Math.round(a * 100) * 15485863 + Math.round(o * 100));
    if (random.chance(0.4)) {
      const t = random.between(0, 6.28);
      const n = smear.on(a, o);
      if (n === Footing.Walk && leavesOf(smear, a, o, 1.3, n)) {
        smear.mark('litter', a, o, Math.sin(t), Math.cos(t), 1.6, 1.6, n, {
          lift: 0.002,
        });
      }
    }
    for (let whole = random.whole(i2 + 1); whole > 0; whole--) {
      const t = random.between(0, 6.28);
      const n = random.between(0.5, 2.6);
      const r = a + Math.sin(t) * n;
      const i = o + Math.cos(t) * n;
      const c = smear.on(r, i);
      if (c !== Footing.Nothing && c !== Footing.Soft && leavesOf(smear, r, i, 0.4, c)) {
        doLeaves(smear, 8 + random.whole(8), r, i, c, random);
      }
    }
  }
  smear.each(9, 501, (t, n, random) => {
    const i = smear.on(t, n);
    if (!(
      i === Footing.Nothing ||
      i === Footing.Soft ||
      random() > 0.1 + 0.32 * smear.rough(t, n) ||
      !leavesOf(smear, t, n, 0.4, i)
    )) {
      doLeaves(smear, random.chance(0.45) ? random.whole(8) : 8 + random.whole(8), t, n, i, random);
    }
  });
}
