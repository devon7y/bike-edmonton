// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { graphOf, graphOf2 } from '../core/graph.ts';
import { wrapAngle } from '../core/maths.ts';

const laneGraphNumber = 2.7;
const laneGraphNumber2 = 33;
const laneGraphNumber3 = 1.5;
const laneGraphNumber4 = 0.035;
const laneGraphNumber5 = 0.55;
const laneGraphNumber6 = 0.6;
const laneGraphNumber7 = 30;
const laneGraphNumber8 = 9;
const laneGraphList = [0, 1.5, 3, 5, 7.5, 10];
const on = {
  edge: -1,
  s: 0,
  offset: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  distance: 0,
};
const vector3 = new Vector3();
const vector3_2 = new Vector3();
function isLaneGraph(world, x, y, z, sunDir) {
  for (const a of [0.8, 1.6]) {
    vector3.set(x, y + a, z);
    if (world.sees(vector3, vector3_2.copy(sunDir).multiplyScalar(240).add(vector3)) < 1) {
      return false;
    }
  }
  return true;
}
export function laneGraphOf(world, station, sunDir, fn) {
  const { graph } = world;
  const fn2 = (edge) => edge.bikes && !edge.tunnel && edge.length > 12;
  if (
    !graph.nearest(station.x, station.z, 40, on, (e) => e.index === station.edge && fn2(e)) &&
    !graph.nearest(station.x, station.z, 60, on, fn2)
  ) {
    return null;
  }
  const edge = graph.edges[on.edge];
  const s = on.s;
  const c = on.offset >= 0 ? 1 : -1;
  const l = edge.lanesForward && edge.lanesBack ? c : graphOf2(edge, station.yaw, on.yaw);
  const u = graphOf(edge, l) * l;
  const offset = on.offset;
  const z =
    station.onStreet || Math.abs(offset - u) >= laneGraphNumber || Math.abs(offset) > edge.width / 2 + 2
      ? u
      : offset - c * laneGraphNumber;
  let p = null;
  let m = Infinity;
  for (let i = 0; i <= laneGraphNumber2; i += laneGraphNumber3) {
    for (const a of i ? [i, -i] : [0]) {
      const y = s + a;
      const u = l > 0 ? edge.length - y : y;
      const d = i * laneGraphNumber4;
      if (d >= m) {
        return p;
      }
      if (u < laneGraphNumber8 || edge.length - u < 2) {
        continue;
      }
      graph.at(edge.index, y, z, on);
      const yaw = wrapAngle(l > 0 ? on.yaw : on.yaw + Math.PI);
      const sin = Math.sin(yaw);
      const cos = -Math.cos(yaw);
      const { x, y: y2, z: z2 } = on;
      const x2 =
        d +
        (u < laneGraphNumber7 ? laneGraphNumber6 * (1 - u / laneGraphNumber7) : 0) +
        (sunDir.y > 0.06 && !isLaneGraph(world, x, y2, z2, sunDir) ? laneGraphNumber5 : 0);
      if (!(
        x2 >= m ||
        !laneGraphList.every((e) => fn(x + sin * e, z2 + cos * e, yaw, y2 + 0.3)) ||
        world.sweep(x, z2, x + sin * 8, z2 + cos * 8, y2 + 0.8) < 1
      )) {
        m = x2;
        p = {
          x,
          y: y2 + 0.3,
          z: z2,
          yaw,
        };
      }
    }
  }
  return p;
}
