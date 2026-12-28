// @ts-nocheck

import { noiseOf4, smoothstep } from './noise.ts';
import { makeWear, rgb, rgb4 } from './wear.ts';
import { linesOf2, pointAlong } from './lines.ts';
import { markOf } from '../marks.ts';
import { Ground, Line } from '../../world/schema.ts';
const lanesNumber2 = 2;
const lanesValue = makeWear(rgb);
function doLanes(yaw, awning, points, r, reach, rgb, o, list) {
  const c = Math.max(2, Math.round((reach - r) / 0.45));
  const l = (r + reach) / 2;
  const fn = (e) => list.reduce((sum, n) => Math.max(sum, Math.exp(-(((e - l - n) / 0.32) ** 2))), 0);
  const gone = (e, t) => smoothstep(o - 0.04, o + 0.04, noiseOf4(e, t, 170, 11));
  awning.sheet(
    points,
    r,
    reach,
    c,
    (t, n) => yaw.road(t, n),
    (e) =>
      makeWear(rgb, {
        more: -0.04,
        strength: 0.92,
        tread: () => fn(e) * 0.75,
        gone,
      }),
  );
}
function lanesOf(yaw, line, reach) {
  const r = pointAlong(line, line.length / 2);
  const x = r.x + r.rx * reach;
  const z = r.z + r.rz * reach;
  return (
    !(line.sub & lanesNumber2) ||
    yaw.distance(Line.BikeEdge, x, z, (points) => points !== line && !(points.sub & lanesNumber2)) > 0.5
  );
}
export function doLanes2(yaw, awning) {
  for (const line of yaw.of(Line.BikeEdge)) {
    const reach = yaw.reach(line, Ground.BikeLane);
    if (reach > 0.8 && lanesOf(yaw, line, reach)) {
      doLanes3(yaw, awning, line, reach);
    }
    yaw.lay(awning, line, 0, line.length, -0.07, 0.07, lanesValue);
  }
  for (const line of yaw.of(Line.Buffer)) {
    doLanes4(yaw, awning, line);
  }
}
function doLanes3(yaw, awning, line, reach) {
  const i = line.sub & lanesNumber2 ? -1 : 1;
  const list = linesOf2(line, 46, 5);
  if (!list.length && line.length > 12) {
    list.push(line.length / 2);
  }
  const o = pointAlong(line, line.length / 2);
  const s =
    reach > 2 &&
    yaw.distance(Line.Centre, o.x + (o.rx * reach) / 2, o.z + (o.rz * reach) / 2, (points) => points.sub === 1) < 0.5;
  for (const count of list) {
    for (const a of s ? [1, -1] : [i]) {
      const i = pointAlong(line, count);
      const reach2 = s ? reach * (a > 0 ? 0.75 : 0.25) : reach / 2;
      const x = i.x + i.rx * reach2;
      const z = i.z + i.rz * reach2;
      const ux = i.ux * a;
      const uz = i.uz * a;
      if (!yaw.crossing(x, z, 2.2)) {
        awning.picture(x, z, ux, uz, 1, 1.85, {
          ...lanesValue,
          mark: markOf('bike'),
        });
        awning.picture(x + ux * 2.3, z + uz * 2.3, ux, uz, 0.9, 1.8, {
          ...lanesValue,
          mark: markOf('arrowAhead'),
        });
      }
    }
  }
}
function doLanes4(yaw, awning, line) {
  const width = line.width / 2;
  for (const i of [-width, width]) {
    yaw.lay(awning, line, 0, line.length, i - 0.05, i + 0.05, lanesValue);
  }
  for (const i of linesOf2(line, 3.05, 0.6)) {
    if (!yaw.on(line, i)) {
      continue;
    }
    const a = pointAlong(line, i - width * 0.9);
    const o = pointAlong(line, i + width * 0.9);
    awning.bar(a.x - a.rx * width, a.z - a.rz * width, o.x + o.rx * width, o.z + o.rz * width, 0.2, lanesValue);
  }
}
function lanesOf2(yaw, points, reach, count) {
  const i = pointAlong(points, count);
  const x = i.x + i.rx * reach;
  const z = i.z + i.rz * reach;
  return (
    !(points.sub & lanesNumber2) ||
    yaw.distance(Line.BusEdge, x, z, (points2) => points2 !== points && !(points2.sub & lanesNumber2)) > 1.2
  );
}
export function doLanes5(yaw, awning) {
  for (const line of yaw.of(Line.BusEdge)) {
    const reach = yaw.reach(line, Ground.BusLane) || 3.2;
    const i = line.sub & lanesNumber2 ? -1 : 1;
    yaw.lay(awning, line, 0, line.length, -0.1, 0.1, lanesValue);
    if ([0.04, 0.25, 0.5, 0.75, 0.96].some((t) => lanesOf2(yaw, line, reach, line.length * t))) {
      doLanes(yaw, awning, line, 0.12, reach - 0.1, rgb4, 0.85, [-0.9, 0.9]);
    }
    for (const count of linesOf2(line, 64, 5)) {
      if (lanesOf2(yaw, line, reach, count)) {
        for (const [index, s] of ['wordBus', 'wordOnly'].entries()) {
          const c = pointAlong(line, count + (index - 0.5) * 4.6 * i);
          const x = c.x + (c.rx * reach) / 2;
          const z = c.z + (c.rz * reach) / 2;
          if (!yaw.crossing(x, z, 1.6)) {
            awning.picture(x, z, c.ux * i, c.uz * i, Math.min(2.3, reach - 0.6), 2.45, {
              ...lanesValue,
              mark: markOf(s),
            });
          }
        }
      }
    }
  }
}
