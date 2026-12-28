// @ts-nocheck
import { RoadClass } from '../world/schema.ts';

const REACH = 1500;
const KEEP = 25;
const on = { edge: -1, s: 0, offset: 0, x: 0, y: 0, z: 0, yaw: 0, distance: 0 };

const rideable = (edge) =>
  edge.bikes &&
  !edge.tunnel &&
  edge.length > 12 &&
  edge.cls !== RoadClass.Motorway &&
  edge.cls !== RoadClass.Steps &&
  edge.cls !== RoadClass.Path;

export const landsOnStreets = (world) => !world.stations.length;

export function landingAt(world, x, z, name = '', last = null) {
  if (last && Math.hypot(last.askedX - x, last.askedZ - z) < KEEP) {
    return last;
  }
  if (!world.graph.nearest(x, z, REACH, on, rideable)) {
    return null;
  }
  const edge = world.graph.edges[on.edge];
  return {
    index: -1,
    name: name || edge.name || 'Unnamed street',
    x: on.x,
    y: on.y,
    z: on.z,
    yaw: on.yaw,
    side: 1,
    length: 0,
    docks: 0,
    onStreet: true,
    edge: on.edge,
    askedX: x,
    askedZ: z,
  };
}
