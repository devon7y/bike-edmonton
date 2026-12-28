// @ts-nocheck
import { Side } from '../../world/schema.ts';
import { makeOut } from '../../core/make/make.ts';
import { surfaceSpec } from './trims.ts';
import { drawRoof } from '../parts.ts';
import { graffitiOf } from '../../shops/graffiti.ts';
import { doLobby } from './lobby.ts';
import { makeLook } from '../curtain-looks.ts';
import { doCurtain, drawCurtain2 } from './curtain.ts';
import { drawQuad, wallQuad } from '../quads.ts';
import { growRing, outlinesOf4 } from '../outlines.ts';

const leftOf = (side, side2) =>
  !side.shops &&
  (side.kind === Side.Street || side.kind === Side.Open) &&
  side.hidden < 1 &&
  side.length > 14 == side2.length > 14 &&
  side.length > 4.6;
const cos = Math.cos(0.42);
const byKey = new WeakMap();
export const copingOf = (look) => (look.top === 'blank' || look.top === 'coping' ? look.skin.end : look.lobby.metal);
export function makeTower(notes) {
  const { buildings } = notes.tile.data.t;
  const whole = notes.whole;
  const i = ((buildings.known[notes.i] >>> 10) & 3) >= 2 ? notes.i : whole;
  let height = notes.parts > 1 ? 0 : notes.roof;
  let floor = 0;
  for (let whole2 = whole; whole2 < buildings.rows; whole2++) {
    if (!(whole2 > whole && buildings.parent[whole2] !== notes.id)) {
      if (whole2 > whole || notes.parts === 1) {
        height = Math.max(height, notes.parts === 1 ? notes.roof : buildings.top[whole2] / 100);
      }
      floor = Math.max(floor, buildings.floors[whole2]);
    }
  }
  const look = makeLook(
    {
      id: notes.id,
      style: buildings.style[whole],
      wall: buildings.wall[i],
      wallRGB: [buildings.wallRGB[i * 3], buildings.wallRGB[i * 3 + 1], buildings.wallRGB[i * 3 + 2]],
      known: buildings.known[i],
      year: notes.notes.year ?? buildings.year[whole],
      use: buildings.use[whole],
      height,
    },
    notes.settings,
    notes.notes.surface || notes.notes.tint ? notes.wall : undefined,
  );
  const groundFloor = notes.notes.groundFloor ?? buildings.groundH[whole] / 100;
  const ground = Math.min(
    height,
    height > 45 ? Math.max(5, Math.min(9, groundFloor)) : Math.max(3.4, Math.min(6, groundFloor)),
  );
  const l = (notes.notes.floors ?? floor) > 2 ? (height - ground) / ((notes.notes.floors ?? floor) - 1) : 0;
  const floor2 = l > 2.7 && l < 4.9 ? l : (height - ground) / Math.max(1, Math.round((height - ground) / look.storey));
  const highest = notes.roof > height - 9;
  const f = height > 60;
  const plant = look.top === 'louvres' && f && highest && notes.roof - notes.foot > 24 ? Math.min(7, floor2 * 1.6) : 0;
  const parapet =
    look.top === 'screen' && f && highest && notes.roof - notes.foot > 12
      ? Math.min(4.2, floor2)
      : Math.min(1.1, (notes.roof - notes.foot) * 0.2);
  return {
    look,
    ground,
    floor: floor2,
    height,
    highest,
    parapet,
    plant,
  };
}
function towerTopsOf(e, tower) {
  const list = [];
  const roof = e.roof - tower.plant;
  for (
    let i = Math.max(0, Math.ceil((e.foot - tower.ground) / tower.floor - 0.02));
    tower.ground + i * tower.floor < roof - tower.floor * 0.55;
    i++
  ) {
    list.push(tower.ground + i * tower.floor);
  }
  list.push(roof);
  return list;
}
export function drawGlasstower(notes, out) {
  const tower = (notes.own.tower ??= makeTower(notes));
  const { look } = tower;
  const lod = out.lod;
  const list = towerTopsOf(notes, tower);
  const o = notes.foot < 2.5;
  for (let i = 0; i < notes.rings.length; i++) {
    const sides = notes.sides.filter((side) => side.ring === i);
    const list2 = listTowerTops(sides);
    sides.forEach((side, index) => {
      const edge = makeOut(out, notes.random('side' + i + '.' + side.index), {
        x: side.a[0],
        y: notes.base,
        z: side.a[1],
        yaw: side.yaw,
      });
      const room = {
        ...list2[index],
        k: edge,
      };
      const seen = side.seen;
      const low = o ? (seen ? side.low : 0) - 0.3 : notes.foot;
      const g = side.hidden > low + 1;
      const _ = !side.shops && side.start > Math.max(low, side.hidden) + 1;
      let low2 = Math.max(low, side.shops || _ ? side.start : low, g ? side.hidden - 0.4 : low);
      if (low2 > notes.roof - 0.3) {
        return;
      }
      const skin = seen ? look.skin : towerTopsOf2(look.skin);
      if (o && !g && !_ && !side.shops && lod < 2) {
        const top = Math.min(notes.roof - 0.4, list.find((e) => e > side.high + 2.9) ?? notes.roof);
        doLobby(
          room,
          {
            low,
            street: seen ? side.low : 0,
            high: seen ? side.high : 0,
            top,
            kind: side.kind,
            main: side.main,
            houseNo: side.houseNo,
            left: leftOf(side.left.side, side),
            right: leftOf(side.right.side, side),
            gate: side.seen && side.pave(0) > side.pave(side.length) ? 0 : 1,
            height: tower.height,
            paint: tower.height < 45 ? 0.7 * graffitiOf(notes.place) : 0,
          },
          look,
        );
        low2 = top;
      }
      const index2 = list.findIndex((e) => e >= low2 - 0.05);
      if (
        (side.kind === Side.Party && notes.roof - low2 < 14 && tower.height < 60) ||
        index2 < 0 ||
        index2 >= list.length - 1
      ) {
        doTowerTops(room, low2, notes.roof, seen ? skin.end : notes.back);
      } else {
        if (list[index2] > low2 + 0.02) {
          doTowerTops(
            room,
            low2,
            list[index2],
            side.kind !== Side.Party && skin.band && skin.band.look !== 'glass' ? skin.band.look : skin.end,
          );
        }
        doCurtain(room, 0, list.slice(index2), skin, {
          quiet: !seen,
        });
        if (tower.plant) {
          doTowerTops2(room, notes.roof - tower.plant, notes.roof, look);
        }
      }
    });
  }
  drawTowerTops(notes, tower, out);
}
function listTowerTops(sides) {
  const count = sides.length;
  const fn = (side, side2) => {
    const n = side.nx * side2.nx + side.nz * side2.nz;
    const r = side.nz * side2.nx - side.nx * side2.nz;
    return {
      t: Math.max(-1.5, Math.min(1.5, r / Math.max(0.05, 1 + n))),
      sharp: n < cos,
    };
  };
  let u = 0;
  return sides.map((side, index) => {
    const city = fn(sides[(index + count - 1) % count], side);
    const city2 = fn(side, sides[(index + 1) % count]);
    const c = {
      length: side.length,
      t0: city.t,
      t1: city2.t,
      sharp0: city.sharp,
      sharp1: city2.sharp,
      u,
    };
    u += side.length;
    return c;
  });
}
function towerTopsOf2(skin) {
  let t = byKey.get(skin);
  if (!t) {
    byKey.set(
      skin,
      (t = {
        ...skin,
        balcony: undefined,
        rail: skin.rail && skin.rail.out > 0.15 ? undefined : skin.rail,
        bar:
          skin.bar && skin.bar.out > 0.2
            ? {
                ...skin.bar,
                out: 0.1,
              }
            : skin.bar,
      }),
    );
  }
  return t;
}
function doTowerTops(room, start, roof, end) {
  if (roof - start > 0.02) {
    wallQuad(room.k.use(end).pen('solid'), 0, room.length, start, roof, 0, room.u, start);
  }
}
function doTowerTops2(room, foot, roof, look) {
  const { k: out, length } = room;
  const metal = look.lobby.metal;
  const lod = out.lod;
  const gd = lod === 0 ? -0.14 : -0.045;
  const x0 = -gd * room.t0;
  const x1 = length + gd * room.t1;
  const tint = metal.tint ?? [120, 124, 126];
  const pen = out
    .use({
      surface: 'panel.metal',
      tint: [tint[0] * 0.62, tint[1] * 0.62, tint[2] * 0.62],
      wear: 0.3,
    })
    .pen('solid');
  pen.shade(lod === 0 ? 0.7 : 0.8);
  wallQuad(pen, x0, x1, foot, roof, gd, room.u, foot);
  pen.shade(1);
  if (lod > 0) {
    return;
  }
  const p = Math.round((roof - foot) / 0.42);
  const pen2 = out.use(metal).pen('solid', {
    shadow: 'near',
  });
  for (let i = 0; i <= p; i++) {
    const r = foot + 0.1 + ((roof - foot - 0.2) * i) / p;
    drawQuad(
      pen2,
      [x0, r - 0.08, gd + 0.1],
      [x1, r - 0.08, gd + 0.1],
      [x1, r + 0.08, gd + 0.01],
      [x0, r + 0.08, gd + 0.01],
    );
  }
  const h = Math.max(1, Math.round(length / look.skin.bay / 2));
  for (let r = +!room.sharp0; r <= h; r++) {
    const e = Math.min(length - 0.06, Math.max(0.06, (r * length) / h));
    drawCurtain2(pen2, e - 0.06, e + 0.06, foot, roof, 0.02, gd, true, true);
  }
}
function drawTowerTops(buildings, tower, out) {
  const { look } = tower;
  const ring = buildings.rings[0][0];
  const edge = makeOut(out, buildings.random('top'), {
    x: ring[0],
    y: buildings.base,
    z: ring[1],
  });
  const roof = buildings.roof;
  if (drawRoof && out.lod < 2) {
    drawRoof(buildings, out);
    return;
  }
  const coping = copingOf(look);
  const c = buildings.rings.map((ring2) => ring2.map((point) => [point[0] - ring[0], point[1] - ring[1]]));
  if (out.lod < 2) {
    for (const ring of c) {
      const list = growRing(ring, -0.38);
      const count = ring.length;
      const pen = edge.use(coping).pen('solid');
      if (out.lod === 0) {
        edge.use(coping).sweep(
          ring,
          roof,
          [
            [0, -0.12],
            [0.05, -0.12],
            [0.05, 0.08],
            [-0.38, 0.08],
            [-0.38, 0],
          ],
          {
            closed: true,
          },
        );
      } else {
        ring.forEach((point, index) => {
          const r = (index + 1) % count;
          const outline = ring[r];
          const point2 = list[r];
          const point3 = list[index];
          drawQuad(
            pen,
            [point[0], roof, point[1]],
            [outline[0], roof, outline[1]],
            [point2[0], roof, point2[1]],
            [point3[0], roof, point3[1]],
          );
        });
      }
      const shade = edge
        .use({
          ...look.skin.end,
          wear: 0.5,
        })
        .pen('solid', {
          shadow: 'near',
        })
        .shade(0.8);
      list.forEach((point, index) => {
        const point2 = list[(index + 1) % count];
        drawQuad(
          shade,
          [point2[0], roof - tower.parapet, point2[1]],
          [point[0], roof - tower.parapet, point[1]],
          [point[0], roof, point[1]],
          [point2[0], roof, point2[1]],
        );
      });
    }
  }
  const pen = edge.use(surfaceSpec('roof.gravel', buildings.roofColour, 0.45)).pen('solid');
  const y = roof - (out.lod === 2 ? 0 : tower.parapet);
  const list = c.flat().map((point) => pen.vertex(point[0], y, point[1], 0, 1, 0, point[0], -point[1]));
  const list2 = outlinesOf4(c.map((list) => list.map((point) => [point[0], -point[1]])));
  for (let i = 0; i < list2.length; i += 3) {
    pen.triangle(list[list2[i]], list[list2[i + 1]], list[list2[i + 2]]);
  }
}
