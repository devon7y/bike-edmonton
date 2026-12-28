// @ts-nocheck
const WARNING = 18;
const CLEAR = 4;
const SIDE = 3.6;

const byEdge = new Map();
const waysOf = new WeakMap();
const none = [];
const footOf = new Map();
const CELL = 64;
const FOOT = 2.6;
let cells = null;
let allRuns = [];
let longOf = null;
export let crossings = [];

export function setCrossings(list, runs, lengthOf) {
  byEdge.clear();
  footOf.clear();
  cells = null;
  allRuns = runs;
  longOf = lengthOf;
  crossings = list.map(({ e, g, t }) => {
    const tracks = t.map(([run, metres, x, z]) => ({ run: runs[run], metres, x, z, long: lengthOf(runs[run]) }));
    return { edge: e, gates: g, tracks, asked: -1, shut: false, arm: 0 };
  });
  for (const crossing of crossings) {
    byEdge.set(crossing.edge, crossing);
  }
}

export function closed(crossing, now) {
  if (crossing.asked !== now) {
    crossing.asked = now;
    crossing.shut = crossing.tracks.some(({ run, metres, long }) => {
      for (let k = 0; k < run.trains; k++) {
        const since = (now + k * run.gap) % run.lasts;
        if (run.head(since) - long < metres + CLEAR && run.head(since + WARNING) > metres) {
          return true;
        }
        const soon = since + WARNING - run.lasts;
        if (soon >= 0 && run.head(soon) > metres && run.head(0) - long < metres + CLEAR) {
          return true;
        }
      }
      return false;
    });
  }
  return crossing.shut;
}

function tracksBy(x, z) {
  if (!cells) {
    cells = new Map();
    for (const run of allRuns) {
      for (let i = 1; i < run.points.length; i++) {
        const [a, b] = [run.points[i - 1], run.points[i]];
        const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])].map((v) => Math.floor(v / CELL));
        const [z0, z1] = [Math.min(a[2], b[2]), Math.max(a[2], b[2])].map((v) => Math.floor(v / CELL));
        for (let cx = x0; cx <= x1; cx++) {
          for (let cz = z0; cz <= z1; cz++) {
            const key = cx + '/' + cz;
            cells.get(key)?.push([run, i]) ?? cells.set(key, [[run, i]]);
          }
        }
      }
    }
  }
  return cells.get(Math.floor(x / CELL) + '/' + Math.floor(z / CELL)) ?? none;
}

export function crossingsOnFoot(key, ax, az, bx, bz, groundY) {
  if (!allRuns.length) {
    return none;
  }
  let list = footOf.get(key);
  if (list) {
    return list;
  }
  list = none;
  const long = Math.hypot(bx - ax, bz - az) || 1;
  const [dx, dz] = [(bx - ax) / long, (bz - az) / long];
  const seen = new Set();
  for (let s = -FOOT; s < long + FOOT + CELL / 2; s += CELL / 2) {
    const at = Math.min(s, long + FOOT);
    for (const piece of tracksBy(ax + dx * at, az + dz * at)) {
      const [run, i] = piece;
      if (seen.has(piece)) {
        continue;
      }
      seen.add(piece);
      const [a, b] = [run.points[i - 1], run.points[i]];
      const [ux, uz] = [b[0] - a[0], b[2] - a[2]];
      const turn = dx * uz - dz * ux;
      const width = Math.hypot(ux, uz);
      if (Math.abs(turn) < 0.2 * width || a[3] || b[3]) {
        continue;
      }
      const there = ((a[0] - ax) * uz - (a[2] - az) * ux) / turn;
      const share = ((a[0] - ax) * dz - (a[2] - az) * dx) / turn;
      if (share < 0 || share > 1 || there < -FOOT || there > long + FOOT) {
        continue;
      }
      const [x, z] = [ax + dx * there, az + dz * there];
      if (Math.abs(a[1] + (b[1] - a[1]) * share - groundY(x, z)) > 1.6) {
        continue;
      }
      const room = (FOOT * width) / Math.abs(turn);
      const track = { run, metres: run.along[i - 1] + (run.along[i] - run.along[i - 1]) * share, long: longOf(run) };
      const near = list.find(({ from, to }) => there + room > from - 1.5 && there - room < to + 1.5);
      if (near) {
        near.from = Math.min(near.from, there - room);
        near.to = Math.max(near.to, there + room);
        near.crossing.tracks.push(track);
      } else {
        list = [
          ...list,
          { crossing: { tracks: [track], asked: -1, shut: false }, from: there - room, to: there + room },
        ];
      }
    }
  }
  footOf.set(key, list);
  return list;
}

export function skewOf(track, dx, dz, half) {
  const a = track.run.at(Math.max(0, track.metres - 2), [0, 0, 0, 0]);
  const b = track.run.at(track.metres + 2, [0, 0, 0, 0]);
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const [tx, tz] = [(b[0] - a[0]) / long, (b[2] - a[2]) / long];
  return Math.min(8, (half * Math.abs(tx * dx + tz * dz)) / Math.max(0.3, Math.abs(tx * dz - tz * dx)));
}

export function crossingsOn(way) {
  if (!byEdge.size || way.bend) {
    return none;
  }
  let list = waysOf.get(way);
  if (!list) {
    list = none;
    const crossing = byEdge.get(way.edge.index);
    if (crossing) {
      let from = Infinity;
      let to = -Infinity;
      for (const track of crossing.tracks) {
        const { s, dx, dz } = project(way.path, track.x, track.z);
        const room = SIDE + skewOf(track, dx, dz, way.width / 2);
        from = Math.min(from, s - room);
        to = Math.max(to, s + room);
      }
      list = [{ crossing, from, to }];
      if (from >= 0.5 && way.stop > from && way.stop < to + 7) {
        way.stop = from;
        way.clears = true;
      }
    }
    waysOf.set(way, list);
  }
  return list;
}

function project(path, x, z) {
  let best = { far: Infinity, s: 0, dx: 0, dz: 1 };
  let before = 0;
  for (let i = 0; i + 1 < path.n; i++) {
    const [ax, az] = [path.x[i], path.z[i]];
    const [ux, uz] = [path.x[i + 1] - ax, path.z[i + 1] - az];
    const long = Math.hypot(ux, uz);
    if (long < 1e-6) {
      continue;
    }
    const [dx, dz] = [ux / long, uz / long];
    let s = (x - ax) * dx + (z - az) * dz;
    s = i === 0 ? Math.min(s, long) : i + 2 === path.n ? Math.max(s, 0) : Math.min(long, Math.max(0, s));
    const far = Math.hypot(ax + dx * s - x, az + dz * s - z);
    if (far < best.far) {
      best = { far, s: before + s, dx, dz };
    }
    before += long;
  }
  return best;
}
