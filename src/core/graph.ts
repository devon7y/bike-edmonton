// @ts-nocheck
import { RoadClass, Strip } from '../world/schema.ts';
import { clamp, wrapAngle } from './maths.ts';

const yaw = {
  edge: -1,
  s: 0,
  offset: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  distance: 0,
};
const graphList = [];
const graphList2 = [0, 6, -6, 12, -12, 20, -20];
const graphList3 = [0, 1.5, 3, 5, 7.5, 10];
export function graphOf(edge, t) {
  let at = NaN;
  let r = -1;
  for (const strip of edge.strips) {
    if (strip.dir !== t) {
      continue;
    }
    const at2 = strip.at * t;
    const a =
      strip.kind === Strip.Bike ? 100 : strip.kind === Strip.Travel ? 10 + at2 : strip.kind === Strip.Bus ? 1 : -1;
    if (a > r) {
      r = a;
      at = strip.kind === Strip.Travel ? at2 + Math.max(0, strip.width / 2 - 1.3) : at2;
    }
  }
  return Number.isNaN(at) ? clamp(edge.width / 2 - 1.5, 0, 2) : at;
}
export function graphOf2(edge, yaw, yaw2) {
  return edge.lanesForward && !edge.lanesBack
    ? 1
    : edge.lanesBack && !edge.lanesForward
      ? -1
      : Math.cos(yaw2 - yaw) >= 0
        ? 1
        : -1;
}
export function graphOf3(world, x, y, z, yaw2, fn) {
  for (const o of [45, 160]) {
    const within = world.graph.within(x, z, o, graphList);
    const changed = [];
    for (let i = 0; i < within; i++) {
      const edge = world.graph.edges[graphList[i]];
      const points = edge.points;
      if (
        !edge.bikes ||
        edge.tunnel ||
        edge.cls === RoadClass.Motorway ||
        edge.cls === RoadClass.Steps ||
        edge.cls === RoadClass.Path ||
        edge.length < 12
      ) {
        continue;
      }
      let distance = Infinity;
      let s = 0;
      let u = 0;
      let point = 0;
      for (let i = 0; i + 5 < points.length; i += 3) {
        const point2 = points[i + 3] - points[i];
        const point3 = points[i + 5] - points[i + 2];
        const distance2 = Math.hypot(point2, point3) || 0.000001;
        const c = clamp(((x - points[i]) * point2 + (z - points[i + 2]) * point3) / (distance2 * distance2), 0, 1);
        const distance3 = Math.hypot(x - points[i] - point2 * c, z - points[i + 2] - point3 * c);
        if (distance3 < distance) {
          distance = distance3;
          s = u + distance2 * c;
          point = points[i + 1] + (points[i + 4] - points[i + 1]) * c;
        }
        u += distance2;
      }
      changed.push({
        e: edge,
        s,
        d: distance + Math.abs(point - y) * 4 + (edge.cls >= RoadClass.Service ? 18 : 0),
      });
    }
    changed.sort((a, b) => a.d - b.d);
    for (const { e, s } of changed) {
      for (const r of graphList2) {
        const y = s + r;
        if (y < 4 || y > e.length - 4) {
          continue;
        }
        world.graph.at(e.index, y, 0, yaw);
        const s2 = graphOf2(e, yaw2, yaw.yaw);
        const c = graphOf(e, s2);
        world.graph.at(e.index, y, c * s2, yaw);
        const yaw3 = wrapAngle(s2 > 0 ? yaw.yaw : yaw.yaw + Math.PI);
        const sin = Math.sin(yaw3);
        const cos = -Math.cos(yaw3);
        const y2 = yaw.y + 0.3;
        if (
          graphList3.every((e) => fn(yaw.x + sin * e, yaw.z + cos * e, yaw3, y2)) &&
          world.sweep(yaw.x, yaw.z, yaw.x + sin * 8, yaw.z + cos * 8, yaw.y + 0.8) === 1
        ) {
          return {
            x: yaw.x,
            z: yaw.z,
            yaw: yaw3,
            y: y2,
          };
        }
      }
    }
  }
  return null;
}
