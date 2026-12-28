// @ts-nocheck
import { Use } from '../../world/schema.ts';
import { Room, roomOf2 } from './room.ts';
import { plantTable7 } from './plant.ts';
import { tanksList } from './tanks.ts';

function thingsOf(buildings, count) {
  const n = buildings.style.toLowerCase();
  return count <= 2
    ? 'low'
    : /office|tower|civic/.test(n) ||
        buildings.use === Use.Office ||
        buildings.use === Use.Hotel ||
        buildings.use === Use.Institution
      ? count > 6
        ? 'office'
        : 'loft'
      : /castiron|loft|warehouse/.test(n)
        ? count > 14
          ? 'office'
          : 'loft'
        : /postwar|project|modern/.test(n)
          ? count > 7
            ? 'slab'
            : 'walkup'
          : count > 7
            ? 'flats'
            : 'walkup';
}
function thingsOf2(e) {
  if (e.parts < 2) {
    return [];
  }
  const { buildings, rings, ringPoints } = e.tile.data.t;
  const list = [];
  const base = e.base + e.roof;
  for (let i = 0; i < buildings.rows; i++) {
    if (
      i === e.i ||
      buildings.parent[i] !== e.id ||
      (buildings.baseY[i] + buildings.top[i]) / 100 < base + 0.5 ||
      (buildings.baseY[i] + buildings.bottom[i]) / 100 > base + 4
    ) {
      continue;
    }
    const list2 = [];
    const point = rings.point[buildings.ring[i]];
    const point2 = rings.point[buildings.ring[i] + 1];
    for (let point3 = point; point3 < point2; point3++) {
      list2.push([ringPoints.xz[point3 * 2] / 100, ringPoints.xz[point3 * 2 + 1] / 100]);
    }
    if (list2.length > 2) {
      list.push(list2);
    }
  }
  return list;
}
export function thingsOf3(ctx, tower) {
  const yaw = (
    ctx.sides.find((side) => side.main) ?? ctx.sides.reduce((sum, list) => (list.length > sum.length ? list : sum))
  ).yaw;
  const room = new Room(tower.inner, yaw, thingsOf2(ctx));
  const random = ctx.random('things');
  const count = ctx.levels.length - 1;
  const s = {
    yaw,
    copies: [],
    houses: [],
    stacks: [],
    ducts: [],
    terraces: [],
    room,
  };
  const { copies, houses, stacks, ducts, terraces } = s;
  const area = room.area;
  const s1 = room.s1 - room.s0;
  const t1 = room.t1 - room.t0;
  const roof = ctx.roof - ctx.foot;
  const _ = thingsOf(ctx, count);
  const v = ctx.foot < 1 || roof > 6;
  if (area < 14 || Math.min(s1, t1) < 2.2) {
    return s;
  }
  const fn = (point) => {
    const [x, z] = room.world(point[0], point[1]);
    return {
      x,
      z,
    };
  };
  const fn2 = (prop, t, n = {}) => {
    const look = plantTable7[prop];
    const scale = n.scale ?? random.between(0.93, 1.08);
    const turn = n.turn ?? 0;
    const l = Math.abs(Math.sin(turn)) > 0.7;
    const u = room.find(random, (l ? look.d : look.w) * scale, (l ? look.w : look.d) * scale, t, n.gap ?? 0.5, n.tries);
    if (!u) {
      return null;
    }
    const d = {
      ...fn(u),
      up: n.up ?? 0,
      turn,
      prop,
      scale,
      tint: n.tint ?? thingsOf4(random.between(0.82, 1)),
    };
    copies.push(d);
    return d;
  };
  const fn3 = (e, t, n = null, r = {}) => {
    for (let i = 0; i < t; i++) {
      fn2(e, n, {
        turn: (random.whole(4) * Math.PI) / 2,
        ...r,
      });
    }
  };
  const fn4 = (kind, w, d, h, o, wall) => {
    const c = room.find(random, w, d, o, 0.35, 22);
    if (!c) {
      return null;
    }
    const u = {
      ...fn(c),
      up: 0,
      turn: random.chance(0.5) ? 0 : Math.PI,
      kind,
      w,
      d,
      h,
      wall,
      fall: kind === 'stair' && random.chance(0.45) ? random.between(0.25, 0.8) : 0,
      flip: random.chance(0.5),
    };
    houses.push(u);
    return u;
  };
  const back = random.chance(0.55)
    ? ctx.back
    : random.chance(0.5)
      ? {
          surface: 'stucco',
          tint: ((e) => [e, e * random.between(0.94, 0.98), e * random.between(0.84, 0.93)])(random.between(128, 204)),
          wear: 0.7,
        }
      : {
          ...tower.cover,
          wear: 0.6,
        };
  const w = random.chance(0.5) ? 0.08 : 0.92;
  let T = null;
  if (v && _ !== 'low') {
    if (_ === 'walkup') {
      if (area > 55) {
        T = fn4(
          'stair',
          random.between(2, 2.6),
          random.between(3, 4.2),
          random.between(2.35, 2.8),
          [w, random.between(0.4, 0.6)],
          back,
        );
      }
    } else if (_ === 'loft') {
      if (area > 110) {
        T = fn4(
          'lift',
          random.between(2.8, 4),
          random.between(3, 4.6),
          random.between(3.6, 5.2),
          [w, random.between(0.45, 0.75)],
          back,
        );
      }
      if (area > 60) {
        fn4(
          'stair',
          random.between(2.2, 2.8),
          random.between(3.2, 4.6),
          random.between(2.4, 2.9),
          [1 - w, random.between(0.35, 0.7)],
          back,
        );
      }
    } else {
      const t = Math.min(1.6, Math.sqrt(area) / 22);
      T =
        fn4(
          'lift',
          Math.min(s1 * 0.55, random.between(4.5, 7) * (0.6 + t * 0.6)),
          Math.min(t1 * 0.5, random.between(3.6, 5.5) * (0.6 + t * 0.5)),
          random.between(3.6, 6),
          [random.between(0.35, 0.65), random.between(0.4, 0.65)],
          _ === 'slab' ? ctx.back : back,
        ) ?? fn4('lift', random.between(2.8, 3.6), random.between(2.8, 3.6), random.between(3, 4.4), [0.5, 0.5], back);
      for (let e = Math.min(3, Math.floor(area / 420) + +!!random.chance(0.6)); e > 0; e--) {
        fn4(
          'stair',
          random.between(2.2, 3.2),
          random.between(3, 5),
          random.between(2.5, 3.4),
          [random(), random.between(0.2, 0.9)],
          back,
        );
      }
      if (_ === 'office' && area > 500) {
        fn4(
          'plant',
          Math.min(s1 * 0.4, random.between(6, 14)),
          Math.min(t1 * 0.4, random.between(5, 10)),
          random.between(3, 5),
          [random.between(0.2, 0.8), random.between(0.3, 0.9)],
          {
            surface: 'panel.metal',
            tint: [154, 156, 152],
            wear: 0.5,
          },
        );
      }
    }
  }
  if (ctx.waterTank && v && count > 3 && area > 40) {
    const whole = ctx.year > 1950 ? 3 : random.whole(tanksList.length);
    const n = tanksList[whole].radius * 2 + 0.5;
    const scale = random.between(0.88, 1.06);
    const tint = thingsOf4(random.between(0.74, 1), random.between(0.94, 1.04));
    const turn = random.whole(4) * (Math.PI / 2);
    if (T && Math.min(T.w, T.d) > n * 0.72 && random.chance(0.6)) {
      copies.push({
        x: T.x,
        z: T.z,
        up: T.h + 0.1,
        turn,
        prop: 'roof.tank' + (random.chance(0.7) ? 2 : whole),
        scale: scale * Math.min(1, Math.min(T.w, T.d) / n + 0.12),
        tint,
      });
    } else {
      const e =
        room.find(random, n * scale, n * scale, [random.between(0.25, 0.75), random.between(0.45, 0.8)], 0.3, 30) ??
        room.find(random, 3.4, 3.4, [0.5, 0.6], 0.15, 40);
      if (e) {
        copies.push({
          ...fn(e),
          up: 0,
          turn,
          prop: 'roof.tank' + whole,
          scale,
          tint,
        });
      }
    }
    if (area > 900 && random.chance(0.4)) {
      const e = room.find(random, n, n, null, 0.5);
      if (e) {
        copies.push({
          ...fn(e),
          up: 0,
          turn,
          prop: 'roof.tank' + ((whole + 1) % tanksList.length),
          scale,
          tint,
        });
      }
    }
  }
  if (count < 9 && ctx.year < 1945 && _ !== 'office') {
    tower.edges.forEach((edge) =>
      edge.forEach((out) => {
        if (out.side.seen || !out.wall || out.side.length < 5 || out.side.ring) {
          return;
        }
        const o = Math.min(4, Math.floor(out.side.length / 7) + +!!random.chance(0.4));
        for (let i = 0; i < o; i++) {
          if (!random.chance(_ === 'low' ? 0.3 : 0.62)) {
            continue;
          }
          const side = out.side;
          const w = random.between(0.6, 1.7);
          const d = 0.52;
          const f = ((i + random.between(0.25, 0.75)) / o) * side.length;
          const x = side.a[0] + ((side.b[0] - side.a[0]) * f) / side.length - side.nx * 0.27;
          const z = side.a[1] + ((side.b[1] - side.a[1]) * f) / side.length - side.nz * 0.27;
          if (f < w || f > side.length - w) {
            continue;
          }
          const [h, g] = room.own(x, z);
          const v = Math.abs(Math.sin(side.yaw - yaw)) < 0.7;
          room.take(h, g, v ? w : d, v ? d : w);
          stacks.push({
            x,
            z,
            up: tower.parapet - 0.05,
            turn: side.yaw - yaw,
            w,
            d,
            h: random.between(0.7, 1.7),
            pots: random.chance(0.42) ? 1 + random.whole(4) : 0,
            wall: random.chance(0.7) ? ctx.back : back,
          });
        }
      }),
    );
  }
  const E =
    ctx.use === Use.Homes || ctx.use === Use.HomesOverShops || ctx.use === Use.Loft || _ === 'walkup' || _ === 'loft';
  if (v && E && area > 70 && random.chance(_ === 'loft' ? 0.5 : _ === 'flats' ? 0.55 : 0.24)) {
    const w = Math.min(s1 * 0.72, random.between(4, 9));
    const d = Math.min(t1 * 0.45, random.between(3.4, 7));
    const point = room.find(random, w, d, [random.between(0.3, 0.7), random.chance(0.55) ? 0.12 : 0.9], 0.3, 24);
    if (point) {
      const r = {
        ...fn(point),
        up: 0.14,
        turn: 0,
        w,
        d,
        rail: random.chance(0.6),
        grey: random.chance(0.6),
      };
      terraces.push(r);
      const fn2 = (prop, i, a, turn) => {
        const look = plantTable7[prop];
        if (!(look.w > w || look.d > d)) {
          copies.push({
            ...fn([point[0] + i * (w - look.w - 0.3) * 0.5, point[1] + a * (d - look.d - 0.3) * 0.5]),
            up: 0.2,
            turn,
            prop,
            scale: 1,
            tint: 16777215,
          });
        }
      };
      if (w > 5.5 && d > 4 && random.chance(0.5)) {
        fn2('roof.pergola', -1, 0.2, 0);
        fn2('roof.table', -0.9, 0.2, random.between(0, 6));
        fn2('roof.lounger', 0.9, 0, random.between(-0.3, 0.3));
      } else {
        fn2(random.chance(0.6) ? 'roof.parasol' : 'roof.table', -0.5, 0, random.between(0, 6));
        if (w > 5) {
          fn2('roof.lounger', 0.9, 0.2, 0);
        }
      }
      for (let r = -w / 2 + 0.9; r < w / 2 - 0.8; r += 1.8) {
        if (random.chance(0.7)) {
          copies.push({
            ...fn([point[0] + r, point[1] + d / 2 - 0.35]),
            up: 0.2,
            turn: 0,
            prop: 'roof.planter',
            scale: 1,
            tint: 16777215,
          });
        }
      }
    }
  }
  if (_ === 'loft' && ctx.year < 1945 && area > 90) {
    if (random.chance(0.55)) {
      fn3('roof.skylight.long', area > 260 ? 2 : 1, [0.5, 0.7], {
        turn: random.chance(0.5) ? 0 : Math.PI / 2,
      });
    } else {
      fn3('roof.skylight', 2, [0.5, 0.5], {
        turn: 0,
      });
    }
  } else if (_ === 'walkup') {
    if (ctx.year < 1945) {
      fn2(random.chance(0.6) ? 'roof.skylight' : 'roof.skylight.square', [random.between(0.3, 0.7), 0.5], {
        turn: random.chance(0.5) ? 0 : Math.PI / 2,
      });
    }
    if (!T && random.chance(0.7)) {
      fn2('roof.hatch', [w, 0.6]);
    }
  } else if (_ === 'low' && area > 150 && random.chance(0.4)) {
    fn3('roof.skylight', 1 + random.whole(4), null, {
      turn: 0,
    });
  }
  const fn5 = (prop, t, n) => {
    const look = plantTable7[prop];
    const o = random.between(0.1, 0.5) * s1 + room.s0;
    for (let i = 0; i < t; i++) {
      const t = o + i * (look.w + 0.9);
      const t0 = room.t0 + n * t1;
      if (room.free(t, t0, look.w, look.d, 0.6)) {
        room.take(t, t0, look.w, look.d);
        copies.push({
          ...fn([t, t0]),
          up: 0,
          turn: 0,
          prop,
          scale: 1,
          tint: 16777215,
        });
      }
    }
  };
  if (_ === 'office') {
    if (area > 260) {
      fn3('roof.cooler', Math.min(4, 1 + Math.floor(area / 900)), [random(), 0.6], {
        turn: 0,
        scale: random.between(0.8, 1.1),
      });
    }
    if (area > 420) {
      fn3('roof.unit.great', Math.min(3, Math.floor(area / 700) + 1));
    }
    fn3('roof.unit.long', Math.min(4, Math.floor(area / 300)));
    fn5('roof.fan.wide', Math.min(6, Math.floor(s1 / 5)), random.between(0.1, 0.9));
    fn3('roof.unit', Math.min(3, Math.floor(area / 200)));
    if (count > 18 && random.chance(0.3)) {
      fn2('roof.mast', [0.5, 0.5], {
        turn: 0,
      });
    }
  } else if (_ === 'low') {
    if (area > 300) {
      fn3('roof.unit.long', Math.min(5, Math.floor(area / 350)));
      fn5('roof.fan.wide', Math.min(6, Math.floor(area / 260)), random.between(0.2, 0.8));
    }
    fn3('roof.unit', Math.min(5, Math.round(area / 130) || +!!random.chance(0.6)));
    fn3('roof.upblast', random.whole(3));
    fn3('roof.condenser', random.whole(3));
  } else {
    if (_ !== 'walkup') {
      fn3('roof.unit', Math.min(3, Math.round(area / 220)));
    }
    if (random.chance(0.4)) {
      fn5('roof.condenser', 1 + random.whole(_ === 'walkup' ? 2 : 5), random.between(0.3, 0.9));
    }
    if (ctx.year > 1990 || random.chance(0.25)) {
      fn3('roof.splits', 1 + random.whole(3), [random(), 0.9], {
        turn: 0,
      });
    }
    if (_ === 'flats' || _ === 'slab') {
      fn5('roof.fan', Math.min(8, 2 + Math.floor(s1 / 6)), random.between(0.15, 0.85));
    }
    if (random.chance(0.35)) {
      fn2('roof.upblast', [random(), 0.9]);
    }
  }
  if (count > 5 && area > 90 && random.chance(_ === 'office' ? 0.3 : 0.14)) {
    fn3('roof.cells', 1 + random.whole(3));
  }
  if ((ctx.year > 1950 ? random.chance(0.16) : random.chance(0.05)) && area > 90) {
    for (let i = 0, t = Math.min(8, Math.floor(area / 40)); i < t; i++) {
      fn2('roof.solar', [0.4, 0.5], {
        turn: 0,
        scale: 1,
        tint: 16777215,
      });
    }
  }
  fn3('roof.pipes', Math.min(8, 1 + Math.round(area / 60)), null, {
    tint: 16777215,
    gap: 0.3,
  });
  fn3(random.chance(0.5) ? 'roof.gooseneck' : 'roof.turbine', Math.min(5, Math.round(area / 130) + random.whole(2)));
  fn3('roof.fan', random.whole(2));
  if (E) {
    fn3('roof.dish', random.chance(0.45) ? 1 + random.whole(2) : 0, [random(), 0.1], {
      gap: 0.15,
    });
    fn3('roof.aerial', random.chance(_ === 'walkup' ? 0.5 : 0.2) ? 1 + random.whole(2) : 0);
  }
  if (_ === 'walkup' && area > 110 && random.chance(0.03)) {
    fn2('roof.loft', [0.5, 0.8]);
  }
  const copies2 = copies.filter((copy) => /unit|cooler/.test(copy.prop));
  for (let i = 0; i + 1 < copies2.length && i < 4; i++) {
    const own = room.own(copies2[i].x, copies2[i].z);
    const own2 = room.own(copies2[i + 1].x, copies2[i + 1].z);
    const w = random.between(0.35, 0.7);
    if (Math.abs(own[0] - own2[0]) < 2.5 || Math.hypot(own[0] - own2[0], own[1] - own2[1]) > 26) {
      continue;
    }
    const list = [own, [own2[0], own[1]], own2];
    let c = true;
    for (let i = 0; i < 2 && c; i++) {
      for (let i2 = 0; i2 <= 1 && c; i2 += 0.1) {
        const [r, a] = room.world(
          list[i][0] + (list[i + 1][0] - list[i][0]) * i2,
          list[i][1] + (list[i + 1][1] - list[i][1]) * i2,
        );
        if (
          roomOf2(tower.inner, r, a) < 0.6 ||
          houses.some((house) => {
            const [t, n] = room.own(house.x, house.z);
            const [o, s] = room.own(r, a);
            return Math.abs(o - t) < house.w / 2 + 0.4 && Math.abs(s - n) < house.d / 2 + 0.4;
          })
        ) {
          c = false;
        }
      }
    }
    if (c) {
      ducts.push({
        path: list.map((point) => room.world(point[0], point[1])),
        up: 0.45,
        w,
        h: w * 0.8,
      });
    }
  }
  return s;
}
function thingsOf4(e, t = 1) {
  const fn = (t) => Math.max(0, Math.min(255, Math.round(255 * e * t)));
  return (fn(t) << 16) | (fn(1) << 8) | fn(2 - t);
}
