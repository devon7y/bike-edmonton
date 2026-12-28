// @ts-nocheck
import { makeOut } from '../core/make/make.ts';
import { doWallThings } from './wall-things.ts';
import { surfaceSpec } from './styles/trims.ts';
import { drawBack, drawEscape, drawRoof } from './parts.ts';
import { looksOf4 } from './looks.ts';
import { allStylesOf } from './all-styles.ts';
import { drawQuad } from './quads.ts';
import { outlinesOf4 } from './outlines.ts';

export const builder = {
  owner: 'buildings',
  lods: [0, 1, 2],
  build(tile, sheet) {
    const list = [];
    for (const buildings of looksOf4(tile)) {
      sheet.anchor?.(buildings.rings[0][0][0], buildings.rings[0][0][1]);
      try {
        drawHouse(buildings, sheet);
      } catch (error) {
        list.push(buildings.style + ' ' + buildings.id + ': ' + (error.stack ?? error));
      }
    }
    if (list.length) {
      throw Error(
        list.length +
          ` buildings
` +
          list.slice(0, 3).join(`
`),
      );
    }
  },
};
export function drawHouse(tier, sheet) {
  const runner = allStylesOf(tier.style);
  if (sheet.lod === 0 && tier.style !== 'Church') {
    doWallThings(tier, sheet, runner.draw && tier.foot < 2.5 ? 9 : -1);
  }
  if (runner.draw) {
    runner.draw(tier, sheet);
  } else if (sheet.lod === 2) {
    if (runner.far) {
      const ring = tier.rings[0][0];
      runner.far(
        tier,
        makeOut(
          sheet,
          tier.random('far'),
          {
            x: ring[0],
            y: tier.base,
            z: ring[1],
          },
          tier.far,
        ),
      );
    } else {
      doBuilder2(tier, sheet);
    }
    doBuilder3(tier, sheet);
  } else {
    doBuilder(tier, sheet);
    for (const side of tier.sides) {
      if (side.hidden >= tier.roof - 0.05 || side.start > tier.roof - 0.3) {
        continue;
      }
      const edge = makeOut(
        sheet,
        tier.random('side' + side.ring + '.' + side.index),
        {
          x: side.a[0],
          y: tier.base,
          z: side.a[1],
          yaw: side.yaw,
        },
        side.seen ? tier.wall : tier.back,
      );
      if (side.seen) {
        const front = runner.front(tier, side, edge);
        if (front?.length && tier.fireEscape) {
          drawEscape?.(tier, side, edge, front);
        }
      } else if (runner.rear) {
        const rear = runner.rear(tier, side, edge);
        if (rear?.length && tier.fireEscape) {
          drawEscape?.(tier, side, edge, rear);
        }
      } else if (drawBack) {
        drawBack(tier, side, edge);
      } else {
        edge.wall(0, side.length, Math.max(tier.foot - 1, side.hidden - 0.3), tier.roof, []);
      }
    }
    if (runner.crown) {
      for (const run of runsOf(tier)) {
        const a = run[0].a;
        const a2 = [
          ...run.map((side) => [side.a[0] - a[0], side.a[1] - a[1]]),
          [run[run.length - 1].b[0] - a[0], run[run.length - 1].b[1] - a[1]],
        ];
        runner.crown(
          tier,
          a2,
          makeOut(
            sheet,
            tier.random('crown' + run[0].index),
            {
              x: a[0],
              y: tier.base,
              z: a[1],
            },
            tier.trim,
          ),
          run,
        );
      }
    }
    doBuilder3(tier, sheet);
  }
}
function doBuilder(buildings, sheet) {
  if (buildings.foot >= 1 || buildings.style === 'Church') {
    return;
  }
  const pen = makeOut(
    sheet,
    buildings.random('return'),
    {
      x: 0,
      y: buildings.base,
      z: 0,
    },
    buildings.back,
  ).pen('solid');
  for (const side of buildings.sides) {
    if (side.seen || side.hidden < 0.8 || side.length < 0.5) {
      continue;
    }
    const hidden = side.hidden < buildings.roof - 0.05 ? side.hidden - 0.3 : buildings.roof;
    const count = Math.min(1.8, side.length);
    const a = (side.b[0] - side.a[0]) / side.length;
    const o = (side.b[1] - side.a[1]) / side.length;
    const fn = (e, i) =>
      drawQuad(
        pen,
        [side.a[0] + a * e, -0.3, side.a[1] + o * e],
        [side.a[0] + a * i, -0.3, side.a[1] + o * i],
        [side.a[0] + a * i, hidden, side.a[1] + o * i],
        [side.a[0] + a * e, hidden, side.a[1] + o * e],
      );
    if (side.left.side.seen && side.left.turn > 0) {
      fn(0, count);
    }
    if (side.right.side.seen && side.right.turn > 0) {
      fn(side.length - count, side.length);
    }
  }
}
export function runsOf(buildings) {
  const list = [];
  for (let i = 0; i < buildings.rings.length; i++) {
    const sides = buildings.sides.filter((side) => side.ring === i);
    const count = sides.length;
    const index = sides.findIndex((side, index) => side.seen && !sides[(index + count - 1) % count].seen);
    if (index < 0) {
      if (sides[0]?.seen) {
        list.push(sides);
      }
    } else {
      for (let i = 0, list2 = null; i < count; i++) {
        const side = sides[(index + i) % count];
        if (side.seen) {
          if (list2) {
            list2.push(side);
          } else {
            list.push((list2 = [side]));
          }
        } else {
          list2 = null;
        }
      }
    }
  }
  return list;
}
function doBuilder2(buildings, sheet) {
  const edge = makeOut(
    sheet,
    buildings.random('far'),
    {
      x: 0,
      y: buildings.base,
      z: 0,
    },
    buildings.far,
  );
  const pen = edge
    .use({
      ...buildings.back,
      tint: (buildings.back.tint ?? [255, 255, 255]).map((e) => e * 0.9),
    })
    .pen('solid');
  const pen2 = edge.pen('solid');
  for (const side of buildings.sides) {
    const foot = side.seen
      ? buildings.foot >= 1
        ? buildings.foot
        : -1
      : Math.max(buildings.foot - 1, side.hidden - 0.5);
    if (foot < buildings.roof - 0.05) {
      drawQuad(
        side.seen ? pen2 : pen,
        [side.a[0], foot, side.a[1]],
        [side.b[0], foot, side.b[1]],
        [side.b[0], buildings.roof, side.b[1]],
        [side.a[0], buildings.roof, side.a[1]],
      );
    }
  }
}
function doBuilder3(buildings, sheet) {
  if (drawRoof && sheet.lod < 2) {
    drawRoof(buildings, sheet);
    return;
  }
  const pen = makeOut(
    sheet,
    buildings.random('roof'),
    {
      x: 0,
      y: buildings.base,
      z: 0,
    },
    surfaceSpec('roof.tar', buildings.roofColour, 0.5),
  ).pen('solid');
  const rings = buildings.rings.flat();
  const list = rings.map((ring) =>
    pen.vertex(ring[0], buildings.roof, ring[1], 0, 1, 0, ring[0] - rings[0][0], rings[0][1] - ring[1]),
  );
  const list2 = outlinesOf4(buildings.rings.map((ring) => ring.map((point) => [point[0], -point[1]])));
  for (let i = 0; i < list2.length; i += 3) {
    pen.triangle(list[list2[i]], list[list2[i + 1]], list[list2[i + 2]]);
  }
}
