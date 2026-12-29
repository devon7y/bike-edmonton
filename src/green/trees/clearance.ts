// @ts-nocheck
import { groundHeightOf3 } from '../../street/ground-height.ts';
import { graphOf } from '../../core/graph.ts';
import { Ground, RoadClass, Thing, TreeKind } from '../../world/schema.ts';
import { drawnHigh } from './sizes.ts';

/** The survey puts some trees on the ways themselves. They stand aside, and the crowns over a way are raised. */
const REACH = 14;
/** How far a trunk may be moved before the tree is left out. */
const MOST = 4.5;
const STEP = 0.75;
const TURNS = 16;
const TRUNK = 0.5;
const PINE_SKIRT = 1.4;
/** Half of the strip kept open along the line a bike follows on a street. */
const LINE = 0.9;
/** The height the lowest leaves should have over a way. */
const HEADROOM = 3.3;
/** Shape of the tree models, as shares of their height. */
const LOWEST_LEAVES = 0.17;
const CROWN = 0.42;
const PINE_CROWN = 0.23;
const MOST_LIFT = 0.42;
const LEAST_HEIGHT = 5;
const GONE = 255;

const ways = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Path]);
/** Crowns are raised over the pavement too, though trees may stand on it. */
const walks = new Set([...ways, Ground.Pavement]);
const closed = new Set([...ways, Ground.Water, Ground.Rail]);
const narrow = new Set([RoadClass.Cycleway, RoadClass.Path, RoadClass.Pedestrian, RoadClass.Service]);
const ring = Array.from({ length: TURNS }, (_, i) => [
  Math.cos((i / TURNS) * Math.PI * 2),
  Math.sin((i / TURNS) * Math.PI * 2),
]);
const near = [];

/** The strips to keep open round a tile, as rows of x0, z0, x1, z1, half width. */
function stripsOf(tile, graph) {
  const strips = [];
  const add = (points, offset, half) => {
    for (let i = 0; i + 5 < points.length; i += 3) {
      const dx = points[i + 3] - points[i];
      const dz = points[i + 5] - points[i + 2];
      const length = Math.hypot(dx, dz);
      if (length < 0.01) {
        continue;
      }
      const x = (-dz / length) * offset;
      const z = (dx / length) * offset;
      const x0 = points[i] + x;
      const z0 = points[i + 2] + z;
      const x1 = points[i + 3] + x;
      const z1 = points[i + 5] + z;
      const reach = half + REACH;
      if (
        Math.max(x0, x1) > tile.x0 - reach &&
        Math.min(x0, x1) < tile.x0 + 128 + reach &&
        Math.max(z0, z1) > tile.z0 - reach &&
        Math.min(z0, z1) < tile.z0 + 128 + reach
      ) {
        strips.push([x0, z0, x1, z1, half]);
      }
    }
  };
  const count = graph.within(tile.x0 + 64, tile.z0 + 64, 64 * Math.SQRT2 + REACH, near);
  for (let i = 0; i < count; i++) {
    const edge = graph.edges[near[i]];
    if (!edge.bikes || edge.tunnel || edge.bridge || edge.cls === RoadClass.Motorway || edge.cls === RoadClass.Steps) {
      continue;
    }
    if (narrow.has(edge.cls)) {
      add(edge.points, 0, edge.width / 2);
      continue;
    }
    for (const way of [1, -1]) {
      if (way > 0 ? edge.lanesForward || !edge.lanesBack : edge.lanesBack || !edge.lanesForward) {
        add(edge.points, graphOf(edge, way) * way, LINE);
      }
    }
  }
  return strips;
}

/** Distance from a point to the edge of the nearest strip; negative inside one. */
function gapOf(strips, x, z) {
  let gap = Infinity;
  for (const [x0, z0, x1, z1, half] of strips) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const t = Math.min(1, Math.max(0, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)));
    gap = Math.min(gap, Math.hypot(x - x0 - dx * t, z - z0 - dz * t) - half);
  }
  return gap;
}

/** The walls and fences within reach of a tree. */
function wallsBy({ wall, grid }, x, z) {
  const found = new Set();
  const cell = (value, from, count) => Math.min(count - 1, Math.max(0, Math.floor((value - from) / grid.cell)));
  const far = MOST + 1;
  const lastRow = cell(z + far, grid.z0, grid.rows);
  const lastCol = cell(x + far, grid.x0, grid.cols);
  for (let row = cell(z - far, grid.z0, grid.rows); row <= lastRow; row++) {
    for (let col = cell(x - far, grid.x0, grid.cols); col <= lastCol; col++) {
      const at = row * grid.cols + col;
      for (let i = grid.start[at]; i < grid.start[at + 1]; i++) {
        found.add(grid.items[i] * 8);
      }
    }
  }
  return [...found].map((i) => wall.subarray(i, i + 4));
}

const side = (ax, az, bx, bz, x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax);
const crosses = ([ax, az, bx, bz], x0, z0, x1, z1) =>
  side(ax, az, bx, bz, x0, z0) > 0 !== side(ax, az, bx, bz, x1, z1) > 0 &&
  side(x0, z0, x1, z1, ax, az) > 0 !== side(x0, z0, x1, z1, bx, bz) > 0;

/**
 * Keeps the ways of one tile open. Changes the tile's own copy of its trees: where they stand, how tall they are,
 * and `lift`, the decimetres their crowns are raised by.
 */
export function clearTrees(tile, graph, pack) {
  const { points } = tile.t;
  const lift = (points.lift = new Uint8Array(points.rows));
  let strips = null;
  const kindAt = (x, z) => {
    const area = groundHeightOf3(pack.file.t, pack.areas, x, z);
    return area < 0 ? -1 : pack.file.t.areas.kind[area];
  };
  /** Whether a trunk with this much room round it is off every way. */
  const stands = (x, z, room) => {
    if (gapOf(strips, x, z) < room || closed.has(kindAt(x, z))) {
      return false;
    }
    for (let i = 0; i < TURNS; i += 2) {
      if (ways.has(kindAt(x + ring[i][0] * room, z + ring[i][1] * room))) {
        return false;
      }
    }
    return true;
  };
  const standBy = (x, z, room) => {
    const walls = wallsBy(pack.solids, x, z);
    for (let far = STEP; far <= MOST; far += STEP) {
      for (const [dx, dz] of ring) {
        const x1 = x + dx * far;
        const z1 = z + dz * far;
        if (
          kindAt(x1, z1) >= 0 &&
          stands(x1, z1, room) &&
          !walls.some((wall) => crosses(wall, x, z, x1 + dx * 0.6, z1 + dz * 0.6))
        ) {
          return [x1, z1];
        }
      }
    }
    return null;
  };
  /** Distance to the nearest way, as far as it matters to a crown of this reach. */
  const wayBy = (x, z, reach, under) => {
    let gap = Math.min(reach, gapOf(strips, x, z));
    for (const share of [0.33, 0.66, 1]) {
      const far = reach * share;
      if (far >= gap) {
        break;
      }
      for (let i = 0; i < TURNS; i += 2) {
        if (under.has(kindAt(x + ring[i][0] * far, z + ring[i][1] * far))) {
          return far;
        }
      }
    }
    return Math.max(0, gap);
  };
  for (let i = 0; i < points.rows; i++) {
    if (points.kind[i] !== Thing.Tree) {
      continue;
    }
    strips ??= stripsOf(tile, graph);
    const kind = points.sub[i] & 127;
    const pine = kind === TreeKind.Pine;
    let x = points.xz[2 * i] / 100;
    let z = points.xz[2 * i + 1] / 100;
    let high = drawnHigh(kind, (points.a[i] || 900) / 100);
    const room = pine ? PINE_SKIRT : TRUNK;
    if (!stands(x, z, room)) {
      const spot = standBy(x, z, room) ?? (room > TRUNK && !stands(x, z, TRUNK) ? standBy(x, z, TRUNK) : null);
      if (spot) {
        [x, z] = spot;
        points.xz[2 * i] = Math.round(x * 100);
        points.xz[2 * i + 1] = Math.round(z * 100);
      } else if (!stands(x, z, TRUNK)) {
        points.kind[i] = GONE;
        continue;
      }
    }
    const reach = high * (pine ? PINE_CROWN : CROWN);
    const gap = !pine && walks.has(kindAt(x, z)) ? 0 : wayBy(x, z, reach, pine ? ways : walks);
    if (gap >= reach) {
      continue;
    }
    if (pine) {
      high = drawnHigh(kind, gap / PINE_CROWN);
    } else {
      high = Math.max(LEAST_HEIGHT, high);
      const raised = (HEADROOM - LOWEST_LEAVES * high) / (1 - LOWEST_LEAVES);
      lift[i] = Math.round(Math.max(0, Math.min(raised, high * MOST_LIFT)) * 10);
    }
    points.a[i] = Math.round(high * 100);
  }
}
