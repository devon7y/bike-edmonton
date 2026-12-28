// @ts-nocheck

import { markOf } from '../marks.ts';
import { clamp, noiseOf2 } from './noise.ts';
import { gone, makeWear, rgb, rgb2 } from './wear.ts';
import { linesOf2, pointAlong } from './lines.ts';
import { Line } from '../../world/schema.ts';

const arrowsNumber = 3.05;
const arrowsNumber2 = 12.2;
const arrowsNumber3 = 0.055;
const arrowsList = ['arrowAhead', 'arrowLeft', 'arrowRight', 'arrowAheadLeft', 'arrowAheadRight'];
export function doArrows(yaw, awning) {
  const n = makeWear(rgb);
  const r = makeWear(rgb2, {
    more: 0.05,
  });
  for (const line of yaw.of(Line.Centre)) {
    if (line.sub) {
      doArrows2(yaw, awning, line, 0, line.length, r);
    } else {
      yaw.lay(awning, line, 0, line.length, -0.16, -0.05, r);
      yaw.lay(awning, line, 0, line.length, 0.05, 0.16, r);
    }
  }
  for (const line of yaw.of(Line.Lane)) {
    if (arrowsOf(yaw, line)) {
      continue;
    }
    const [i, a] = [arrowsOf2(yaw, line, 0), arrowsOf2(yaw, line, line.length)];
    yaw.lay(awning, line, 0, i, -0.055, arrowsNumber3, n);
    yaw.lay(awning, line, line.length - a, line.length, -0.055, arrowsNumber3, n);
    doArrows2(yaw, awning, line, i, line.length - a, n);
  }
  for (const line of yaw.of(Line.Edge)) {
    if (!arrowsOf(yaw, line)) {
      yaw.lay(awning, line, 0, line.length, -0.06, 0.06, line.sub ? r : n);
    }
  }
  for (const line of yaw.of(Line.ParkEdge)) {
    if (arrowsOf(yaw, line)) {
      continue;
    }
    const i = pointAlong(line, line.length / 2);
    const a = [Line.Lane, Line.Centre, Line.BikeEdge, Line.BusEdge, Line.Buffer].some(
      (t) => yaw.distance(t, i.x, i.z) < 4.6,
    );
    yaw.lay(
      awning,
      line,
      0,
      line.length,
      -0.05,
      0.05,
      a
        ? n
        : makeWear(rgb, {
            more: 0.1,
            gone,
          }),
      4,
    );
  }
}
function arrowsOf(bus, line) {
  const n = pointAlong(line, line.length / 2);
  return bus.setts(n.x, n.z);
}
function arrowsOf2(bus, line, count) {
  if (count ? line.cutAtEnd : line.cutAtStart) {
    return 0;
  }
  const r = pointAlong(line, count);
  return bus.distance(Line.Stop, r.x, r.z) > 3.5 || noiseOf2(r.x, r.z, 21, 4) < 0.35
    ? 0
    : Math.min(15.3, line.length * 0.4);
}
function doArrows2(bus, awning, line, r, count, a) {
  const line2 = {
    ...line,
    cutAtStart: line.cutAtStart && r === 0,
    cutAtEnd: line.cutAtEnd && count === line.length,
    length: count - r,
  };
  for (const i of linesOf2(line2, arrowsNumber2, 1.2)) {
    if (bus.on(line, r + i)) {
      awning.stripe(line, r + i - arrowsNumber / 2, r + i + arrowsNumber / 2, -0.055, arrowsNumber3, a);
    }
  }
}
function listArrows(lanes, line) {
  const n = pointAlong(line, 0);
  const list = [0, line.length];
  for (const i of [Line.Centre, Line.Lane, Line.ParkEdge, Line.BikeEdge, Line.BusEdge, Line.Edge]) {
    for (const line2 of lanes.of(i)) {
      for (const count of [0, line2.length]) {
        const i = pointAlong(line2, count);
        const x = i.x - n.x;
        const z = i.z - n.z;
        const c = x * n.ux + z * n.uz;
        if (!(
          Math.abs(i.ux * n.ux + i.uz * n.uz) > 0.5 ||
          c < 0.5 ||
          c > line.length - 0.5 ||
          Math.abs(x * n.rx + z * n.rz) > 9
        )) {
          if (list.every((e) => Math.abs(e - c) > 0.7)) {
            list.push(c);
          }
        }
      }
    }
  }
  return list.sort((a, b) => a - b);
}
export function makeArrows(lanes, line) {
  const list = [];
  const list2 = listArrows(lanes, line);
  for (let i = 1; i < list2.length; i++) {
    const t = list2[i - 1];
    const i2 = list2[i] - t;
    const a = i2 < 2.6 ? 0 : Math.max(1, Math.round(i2 / 3.4));
    for (let i = 0; i < a; i++) {
      const r = t + ((i + 0.5) * i2) / a;
      list.push(r - 0.8, r + 0.8);
    }
  }
  return (e) => {
    let t = 0;
    for (const r of list) {
      t = Math.max(t, Math.exp(-(((e - r) / 0.34) ** 2)));
    }
    return t;
  };
}
export function doArrows3(yaw, awning) {
  const n = makeWear(rgb, {
    more: 0.06,
  });
  for (const line of yaw.of(Line.Turn)) {
    if (line.cutAtStart) {
      continue;
    }
    const i = pointAlong(line, 1.5);
    const fn = (r, a, o, s) => {
      const x = i.x - i.ux * a;
      const z = i.z - i.uz * a;
      if (yaw.road(x, z) && !yaw.crossing(x, z, s / 2 + 0.4)) {
        awning.picture(x, z, i.ux, i.uz, o, s, {
          ...n,
          mark: markOf(r),
        });
      }
    };
    fn(arrowsList[line.sub] ?? 'arrowAhead', 0, 1.9, 3.3);
    if (line.sub === 1 || line.sub === 2) {
      fn('wordOnly', 5.2, 2.1, 2.4);
    }
  }
  for (const line of yaw.of(Line.Shared)) {
    const list = linesOf2(line, 52, 6);
    if (!list.length && line.length > 14) {
      list.push(line.length / 2);
    }
    for (const count of list) {
      const i = pointAlong(line, count);
      if (yaw.road(i.x, i.z) && !yaw.setts(i.x, i.z) && !yaw.crossing(i.x, i.z, 2)) {
        awning.picture(i.x, i.z, i.ux, i.uz, 1.05, 2.9, {
          ...n,
          mark: markOf('sharrow'),
        });
      }
    }
  }
}
export function doArrows4(lanes, awning) {
  for (const line of lanes.of(Line.Stop)) {
    const fn = makeArrows(lanes, line);
    const i = pointAlong(line, 0);
    const fn2 = (e, t) => clamp((e - i.x) * i.ux + (t - i.z) * i.uz, 0, line.length);
    const o = makeWear(rgb, {
      tread: (e, t) => fn(fn2(e, t)),
    });
    for (const [r, i] of lanes.stretches(line, 0, line.length, -0.24, 0.24)) {
      awning.stripe(line, r, i, -0.24, 0.24, o, 0.4);
    }
  }
}
