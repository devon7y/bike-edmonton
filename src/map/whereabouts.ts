// @ts-nocheck
import { Control, RoadClass } from '../world/schema.ts';
import { gridOf } from '../core/grid.ts';
import { makeYaw } from '../street/lanes.ts';

const cell = 32;
const whereaboutsOf = (edge) => edge.name !== '' && !edge.tunnel && edge.cls !== RoadClass.Steps;
export function makeWhereabouts(city) {
  const { coast, coastPoints } = city.t;
  const xz = coastPoints.xz;
  const list = [];
  const list2 = [];
  if (!coast.rows) {
    return () => true;
  }
  for (let i = 0; i < coast.rows; i++) {
    for (
      let point = coast.point[i], point2 = coast.point[i + 1], point3 = point, point4 = point2 - 1;
      point3 < point2;
      point4 = point3++
    ) {
      list.push(xz[2 * point4] / 100, xz[2 * point4 + 1] / 100, xz[2 * point3] / 100, xz[2 * point3 + 1] / 100);
      list2.push(
        0,
        Math.min(xz[2 * point3 + 1], xz[2 * point4 + 1]) / 100,
        0,
        Math.max(xz[2 * point3 + 1], xz[2 * point4 + 1]) / 100,
      );
    }
  }
  const from = Float64Array.from(list);
  const grid = gridOf(Float32Array.from(list2), cell);
  return (e, t) => {
    const n = Math.floor((t - grid.z0) / cell);
    if (n < 0 || n >= grid.rows) {
      return false;
    }
    let r = false;
    for (let start = grid.start[n]; start < grid.start[n + 1]; start++) {
      const n = 4 * grid.items[start];
      const from2 = from[n + 1];
      const from3 = from[n + 3];
      if (from2 > t != from3 > t && e < from[n] + ((from[n + 2] - from[n]) * (t - from2)) / (from3 - from2)) {
        r = !r;
      }
    }
    return r;
  };
}
function whereaboutsOf2(city) {
  const { hoods, hoodRings, hoodPoints } = city.t;
  const list = [];
  for (let i = 0; i < hoods.rows; i++) {
    for (let ring = hoods.ring[i]; ring < hoods.ring[i + 1]; ring++) {
      const outline = [];
      for (let point = hoodRings.point[ring]; point < hoodRings.point[ring + 1]; point++) {
        outline.push([hoodPoints.xz[2 * point] / 100, hoodPoints.xz[2 * point + 1] / 100]);
      }
      list.push({
        label: city.strings[hoods.name[i]],
        outline,
      });
    }
  }
  return list;
}
function makeWhereabouts2(list) {
  const list2 = list.map((inlay) => {
    let x0 = Infinity;
    let z0 = Infinity;
    let x1 = -1 / 0;
    let z1 = -1 / 0;
    for (const [a, o] of inlay.outline) {
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      z0 = Math.min(z0, o);
      z1 = Math.max(z1, o);
    }
    return {
      x0,
      z0,
      x1,
      z1,
    };
  });
  const fn = (n, r, i) => {
    const ledge = list2[n];
    const outline = list[n].outline;
    if (r < ledge.x0 || i < ledge.z0 || r > ledge.x1 || i > ledge.z1) {
      return false;
    }
    let s = false;
    for (let e = 0, count = outline.length - 1; e < outline.length; count = e++) {
      const [n, a] = outline[e];
      const [c, l] = outline[count];
      if (a > i != l > i && r < ((c - n) * (i - a)) / (l - a) + n) {
        s = !s;
      }
    }
    return s;
  };
  let index = -1;
  return (t, i) => {
    if (index < 0 || !fn(index, t, i)) {
      index = list.findIndex((e, index) => fn(index, t, i));
    }
    return index < 0 ? '' : list[index].label;
  };
}
export function makeWhereabouts3(city, graph, n) {
  const fn = makeWhereabouts2(whereaboutsOf2(city));
  const fn2 = makeWhereabouts2(n);
  const yaw = makeYaw();
  const yaw2 = makeYaw();
  let name = '';
  const c = (e) => e.name === name;
  function fn3(n, r) {
    const edge = graph.edges[n];
    const a = r < edge.length / 2 ? [edge.from, edge.to] : [edge.to, edge.from];
    for (const r of a) {
      let to = r;
      let edge2 = n;
      for (let i = 0; i < 6; i++) {
        let edge3 = -1;
        for (const edge4 of graph.nodes[to].edges) {
          const edge5 = graph.edges[edge4];
          if (edge5.name !== '' && edge5.name !== edge.name) {
            return edge5.name;
          }
          if (edge4 !== edge2 && edge5.name === edge.name) {
            edge3 = edge4;
          }
        }
        if (edge3 < 0 || city.t.nodes.flags[to] & Control.Edge) {
          break;
        }
        edge2 = edge3;
        to = graph.edges[edge3].from === to ? graph.edges[edge3].to : graph.edges[edge3].from;
      }
    }
    return '';
  }
  return (x, z) => {
    const whereabouts = {
      street: '',
      cross: '',
      place: '',
      placeId: '',
    };
    if (graph.nearest(x, z, 70, yaw, whereaboutsOf)) {
      const yaw3 =
        graph.edges[yaw.edge].name !== name &&
        name !== '' &&
        graph.nearest(x, z, 20, yaw2, c) &&
        yaw2.distance < graph.edges[yaw2.edge].width / 2 + 3
          ? yaw2
          : yaw;
      whereabouts.street = name = graph.edges[yaw3.edge].name;
      whereabouts.cross = fn3(yaw3.edge, yaw3.s);
    }
    whereabouts.place = fn(x, z);
    whereabouts.placeId = fn2(x, z);
    return whereabouts;
  };
}
