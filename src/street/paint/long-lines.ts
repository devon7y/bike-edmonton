// @ts-nocheck

import { noiseOf2 } from './noise.ts';
import { makeWear, rgb, rgb2, rgb3 } from './wear.ts';
import { makeLine, pointAlong } from './lines.ts';
import { Ground, Line } from '../../world/schema.ts';

function longLinesOf(lanes, t) {
  const list = [];
  for (const line of lanes.of(t)) {
    const e = pointAlong(line, 0);
    const t = pointAlong(line, line.length);
    if (!line.cutAtStart) {
      list.push({
        line,
        x: e.x,
        z: e.z,
        ux: -e.ux,
        uz: -e.uz,
        last: false,
      });
    }
    if (!line.cutAtEnd) {
      list.push({
        line,
        x: t.x,
        z: t.z,
        ux: t.ux,
        uz: t.uz,
        last: true,
      });
    }
  }
  return list;
}
function longLinesOf2(list) {
  const list2 = [];
  list.forEach((lot, index) => {
    let lot2 = null;
    let a = 52;
    for (const lot3 of list) {
      if (lot3 === lot || lot.ux * lot3.ux + lot.uz * lot3.uz > -0.985 || lot.last === lot3.last) {
        continue;
      }
      const x = lot3.x - lot.x;
      const z = lot3.z - lot.z;
      const o = x * lot.ux + z * lot.uz;
      if (o > 8 && o < a && Math.abs(z * lot.ux - x * lot.uz) < 1.1) {
        lot2 = lot3;
        a = o;
      }
    }
    if (lot2 && index < list.indexOf(lot2)) {
      list2.push([lot, lot2]);
    }
  });
  return list2;
}
export function doLongLines(yaw, awning) {
  const n = makeWear(rgb, {
    more: 0.22,
    strength: 0.85,
  });
  const r = makeWear(rgb2, {
    more: 0.22,
    strength: 0.85,
  });
  const i = makeWear(rgb3, {
    more: 0.2,
    strength: 0.8,
  });
  for (const a of [Line.Centre, Line.Lane, Line.BikeEdge]) {
    for (const [lot, s] of longLinesOf2(longLinesOf(yaw, a))) {
      const [c, l] = lot.last ? [lot, s] : [s, lot];
      const line = makeLine(c.x, c.z, l.x, l.z);
      const f = a === Line.BikeEdge;
      const x = (c.x + l.x) / 2;
      const sub = (c.z + l.z) / 2;
      if (yaw.setts(x, sub) || (!f && noiseOf2(x, sub, 41, 5) < (a === Line.Centre ? 0.55 : 0.72))) {
        continue;
      }
      const reach = f ? yaw.reach(c.line, Ground.BikeLane) : 0;
      const _ = 0.6;
      const v = f ? 1.2 : 1.8;
      const y = Math.floor((line.length - 0.8) / v);
      for (let i2 = 0; i2 < y; i2++) {
        const count = (line.length - y * v) / 2 + (i2 + 0.5) * v;
        const c = pointAlong(line, count);
        if (yaw.road(c.x, c.z) && !yaw.crossing(c.x, c.z, 0.5)) {
          awning.stripe(line, count - _ / 2, count + _ / 2, -0.07, 0.07, a === Line.Centre ? r : n);
          if (reach > 0.8) {
            awning.stripe(line, count - _ / 2, count + _ / 2, 0.18, reach - 0.15, i);
          }
        }
      }
    }
  }
}
