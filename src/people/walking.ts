// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { STEP } from '../core/lift.ts';
import { Doing, Doing2 } from './doing.ts';
import { stepOf } from './ways.ts';
import { Carried, Pose } from './pose.ts';
import { busyTable } from './busy.ts';
import { closed, crossingsOnFoot } from '../spans/elsewhere/crossings.ts';

const walkingNumber = STEP * 4;
const walkingNumber2 = Math.PI * 2;
const walkingNumber3 = 150;
const walkingNumber4 = 55;
const walkingNumber5 = 42;
const walkingNumber6 = 0.3;
const walkingNumber7 = 60;
const walkingNumber8 = 85;
const walkingNumber9 = 1.7;
const walkingNumber10 = 0.64;
const walkingNumber11 = 0.62;
const walkingNumber12 = 2.3;
const walkingTable = {
  still: true,
};
const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
const wrap = (value) => value - walkingNumber2 * Math.round(value / walkingNumber2);
const yawTo = (dx, dz) => Math.atan2(dx, -dz);
const walkingList = [
  0.2, 0.12, 0.08, 0.06, 0.07, 0.14, 0.28, 0.5, 0.78, 0.8, 0.78, 0.86, 1, 1, 0.96, 0.94, 0.97, 1, 1, 0.92, 0.78, 0.62,
  0.48, 0.34,
];
const walkingOf = (e) => {
  const t = ((e % 24) + 24) % 24;
  const n = Math.floor(t);
  return walkingList[n] + (walkingList[(n + 1) % 24] - walkingList[n]) * (t - n);
};
export function makeWalking({ world, movers, rider, random, ways, survey, spots, doors, posts }, people) {
  const walkers = [];
  const list = [];
  const list2 = new Int32Array(6000);
  const p = {
    y: 0,
    surface: '',
    kind: 'walk',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  const vector3 = new Vector3();
  const view = {
    x: 0,
    y: 0,
    z: 0,
    fx: 0,
    fz: -1,
  };
  const g = [];
  const _ = [];
  let from = Array.from(
    {
      length: 12,
    },
    (_, index) => ({
      female: index % 2 == 0,
      height: 1.62 + (index % 5) * 0.055,
      can: 127,
    }),
  );
  let y = true;
  let b = null;
  let x = 0;
  let since = 0;
  let C = 0;
  let w = 14;
  let people2 = 0;
  let ee = false;
  let te = false;
  let since2 = -1;
  let O = false;
  let k = false;
  const fn = (e, t) => e + (t - e) * random();
  const fn2 = (e) => random() < e;
  for (let i = 0; i < people; i++) {
    const movers2 = movers.add('person');
    movers2.halfLength = 0.2;
    movers2.halfWidth = 0.25;
    movers2.height = 1.75;
    movers2.x = movers2.z = 1000000;
    walkers.push(new Doing2(i, movers2));
  }
  const M = {
    x: 0,
    z: 0,
    y: 0,
  };
  function fn3(e, t, n, r) {
    const mesh = survey.of(e);
    const count = ways.length[e];
    const from = ways.from[e];
    const l = ways.to[e];
    const clamp2 = clamp(t ? n : count - n, 0, count);
    const d = Math.min(mesh.n - 2, Math.floor(clamp2 / mesh.step));
    const f = clamp2 / mesh.step - d;
    const p = mesh.lo[d] + (mesh.lo[d + 1] - mesh.lo[d]) * f;
    const m = mesh.hi[d] + (mesh.hi[d + 1] - mesh.hi[d]) * f;
    const h = (p + m) / 2 + ((t ? r : -r) * (m - p)) / 2;
    const g = (ways.x[l] - ways.x[from]) / count;
    const _ = (ways.z[l] - ways.z[from]) / count;
    M.x = ways.x[from] + g * clamp2 - _ * h;
    M.z = ways.z[from] + _ * clamp2 + g * h;
    M.y = mesh.y[d] + (mesh.y[d + 1] - mesh.y[d]) * f;
  }
  function fn4(e, t, n) {
    const from = n ? ways.from[t] : ways.to[t];
    const from2 = n ? ways.to[t] : ways.from[t];
    return (
      ((e.x - ways.x[from]) * (ways.x[from2] - ways.x[from]) + (e.z - ways.z[from]) * (ways.z[from2] - ways.z[from])) /
      ways.length[t]
    );
  }
  function fn5(e, t) {
    const way = e.way;
    const mesh = survey.of(way);
    const count = ways.length[way];
    const from = ways.from[way];
    const c = ways.to[way];
    const l = (ways.x[c] - ways.x[from]) / count;
    const u = (ways.z[c] - ways.z[from]) / count;
    const x = e.x - ways.x[from];
    const z = e.z - ways.z[from];
    const p = x * l + z * u;
    if (p < 0.5 || p > count - 0.5) {
      return;
    }
    const m = z * l - x * u;
    const h = Math.min(mesh.n - 2, Math.floor(p / mesh.step));
    const g = p / mesh.step - h;
    const _ = mesh.lo[h] + (mesh.lo[h + 1] - mesh.lo[h]) * g;
    const v = mesh.hi[h] + (mesh.hi[h + 1] - mesh.hi[h]) * g;
    const y = m < _ ? Math.min(t, _ - m) : m > v ? Math.max(-t, v - m) : 0;
    e.x -= u * y;
    e.z += l * y;
  }
  const noTracks = [];
  const fn6 = (e) => {
    const hand = survey.of(e);
    return hand !== null && hand.open;
  };
  function tracksOn(way) {
    const [from, to] = [ways.from[way], ways.to[way]];
    const known = world.liveTile(ways.x[from], ways.z[from]) && world.liveTile(ways.x[to], ways.z[to]);
    return known ? crossingsOnFoot(way, ways.x[from], ways.z[from], ways.x[to], ways.z[to], world.groundY) : noTracks;
  }
  const shutOn = (way) => {
    for (const { crossing } of tracksOn(way)) {
      if (closed(crossing, since)) {
        return true;
      }
    }
    return false;
  };
  function toTrain(walker) {
    const count = ways.length[walker.way];
    const row = (walker.row % 4) * 0.45;
    let nearest = Infinity;
    for (const { crossing, from, to } of tracksOn(walker.way)) {
      const line = walker.forward ? from : count - to;
      if (walker.s < line + 0.9 && line - walker.s < 9 && line > 0.3 && closed(crossing, since)) {
        nearest = Math.min(nearest, Math.max(0, line - row - walker.s));
      }
    }
    if (walker.next >= 0 && count - walker.s < 9) {
      for (const { crossing, from, to } of tracksOn(walker.next)) {
        const line = walker.nextForward ? from : ways.length[walker.next] - to;
        const far = walker.nextForward ? to : ways.length[walker.next] - from;
        const inside = tracksOn(walker.way).some((mine) => walker.s > (walker.forward ? mine.from : count - mine.to));
        if (line <= 0.3 && far > 0 && !inside && closed(crossing, since)) {
          nearest = Math.min(nearest, Math.max(0, count - 0.5 - row - walker.s));
        }
      }
    }
    return nearest;
  }
  const fn7 = (t) => {
    if (shutOn(t)) {
      return false;
    }
    const level = survey.of(t);
    return level.road < 0 || world.signals.walk(ways.node[t], level.road) === 'go';
  };
  let ae = 0;
  let oe = 0;
  let list3 = new Float64Array(256);
  let list4 = new Int32Array(256);
  function fn8() {
    const e = ways.near(view.x, view.z, walkingNumber3, list2);
    if (e > list4.length) {
      list4 = new Int32Array(e * 2);
      list3 = new Float64Array(e * 2);
    }
    ae = 0;
    oe = 0;
    let t = 0;
    for (let i = 0; i < e; i++) {
      const e = list2[i];
      const r = survey.of(e);
      if (r === null || !r.open) {
        continue;
      }
      const from = ways.from[e];
      const s = ways.to[e];
      const c = (ways.x[from] + ways.x[s]) / 2 - view.x;
      const l = (ways.z[from] + ways.z[s]) / 2 - view.z;
      const distance = Math.hypot(c, l);
      const d = (ways.kind[e] === busyTable.Crossing ? (r.road < 0 ? 0 : 9) : ways.length[e]) * r.busy ** 1.4;
      t += d;
      oe += d / (1 + (distance / walkingNumber7) ** 2);
      list4[ae] = e;
      list3[ae++] = oe;
    }
    people2 = y ? Math.min(people, C, Math.round(t * walkingNumber6 * walkingOf(w))) : 0;
  }
  function fn9() {
    const random2 = random() * oe;
    let t = 0;
    let n = ae - 1;
    while (t < n) {
      const r = (t + n) >> 1;
      if (list3[r] < random2) {
        t = r + 1;
      } else {
        n = r;
      }
    }
    return ae ? list4[t] : -1;
  }
  function fn10(e, t, n) {
    const r = e - view.x;
    const i = t - view.z;
    const distance = Math.hypot(r, i);
    const o = (r * view.fx + i * view.fz) / (distance + 0.01);
    return distance > walkingNumber3 ||
      distance < 4.5 ||
      (distance > walkingNumber4 && o < 0.1) ||
      (b && Math.hypot(e - b.x, t - b.z) < b.r) ||
      (O && (distance < 9 || (!n && distance < walkingNumber8)))
      ? false
      : n
        ? distance > 7 || o < 0.75
        : distance > walkingNumber8 || (o < 0.2 && distance > 22);
  }
  function fn11(e, t, n, r) {
    for (let i = 0; i < people; i++) {
      const walker = walkers[i];
      if (walker.here && walker !== e && Math.abs(walker.x - t) < r && Math.abs(walker.z - n) < r) {
        return true;
      }
    }
    return false;
  }
  function fn12(walker, t) {
    walker.who++;
    let body = 0;
    let i = Infinity;
    let a = 0;
    const o = Math.floor(random() * from.length);
    const s = O || (b !== null && Math.hypot(walker.x - b.x, walker.z - b.z) < b.r + 12);
    for (let i2 = 0; i2 < (s ? from.length : 40) && (s || a < 3); i2++) {
      const d = s ? (o + i2) % from.length : Math.floor(random() * from.length);
      if (
        (s && k && !from[d].best) ||
        (t !== undefined && from[d].female !== t) ||
        (!s && random() > (from[d].share ?? 1))
      ) {
        continue;
      }
      a++;
      let f = 0;
      for (let i = 0; i < people; i++) {
        const walker2 = walkers[i];
        if (walker2.here && walker2 !== walker && walker2.body === d) {
          const t = Math.abs(walker2.x - walker.x) + Math.abs(walker2.z - walker.z);
          const r = s ? 90 : 30;
          if (t < r) {
            f += r - t;
          }
        }
      }
      if (f < i) {
        i = f;
        body = d;
      }
    }
    if (i === Infinity && t !== undefined) {
      body = Math.max(
        0,
        from.findIndex((member) => member.female === t),
      );
    }
    walker.body = body;
    walker.seed = Math.floor(random() * 2147483647);
    const can = from[body].can;
    const random2 = random();
    walker.want = clamp(fn(1.12, 1.62) + (fn2(0.12) ? 0.28 : 0), 1, 1.9);
    walker.habit = random2 < 0.15 ? Pose.Phone : random2 < 0.2 ? Pose.Call : random2 < 0.225 ? Pose.Eat : Pose.Stand;
    walker.with = walker.habit === Pose.Phone || walker.habit === Pose.Call ? Carried.Phone : 0;
    const random3 = random();
    if (random3 < 0.2) {
      walker.with |= Carried.Backpack;
    } else if (random3 < 0.33) {
      walker.with |= Carried.Tote;
    }
    if (walker.habit === Pose.Stand) {
      const random2 = random();
      if (random2 < 0.12) {
        walker.with |= Carried.Cup;
      } else if (random2 < 0.2) {
        walker.with |= Carried.PaperBag;
      } else if (random2 < 0.245) {
        walker.with |= Carried.Dog;
      } else if (random2 < 0.28) {
        walker.with |= Carried.Case;
      }
    }
    walker.with &= can | Carried.Dog | Carried.Case;
    if (walker.with & Carried.Dog) {
      walker.want = fn(0.95, 1.25);
    }
    walker.mover.height = from[body].height;
  }
  function fn13(survey) {
    if (survey.kerb !== null && survey.place >= 0) {
      survey.kerb.taken[survey.place] = -1;
    }
    if (survey.spot !== null) {
      survey.spot.taken = false;
    }
    survey.kerb = null;
    survey.place = -1;
    survey.spot = null;
  }
  function fn14(walker) {
    fn13(walker);
    for (let i = 0; i < people; i++) {
      if (walkers[i].leader === walker) {
        walkers[i].leader = null;
      }
    }
    if (walker.part) {
      walker.part.walker = null;
      walker.part.done = true;
    }
    if (walker.lent) {
      walker.lent.walker = null;
    }
    walker.part = walker.lent = null;
    walker.leader = null;
    walker.here = false;
    walker.leaving = false;
    walker.mover.x = walker.mover.z = 1000000;
    walker.mover.speed = 0;
  }
  function fn15(walker, px, py, pz, a, o, s) {
    walker.x = walker.px = px;
    walker.y = walker.py = py;
    walker.z = walker.pz = pz;
    walker.yaw = walker.pyaw = wrap(a);
    walker.pace = o ? walker.want : 0;
    walker.gait = walker.pgait = +!!o;
    walker.walked = walker.pwalked = random() * 10;
    walker.look = walker.plook = walker.nod = walker.pnod = walker.gesture = walker.steer = walker.seat = 0;
    walker.stuck = 0;
    walker.aim = 0;
    walker.leapUntil = walker.watchUntil = walker.speaks = 0;
    walker.cheers = false;
    walker.leaving = false;
    walker.next = -1;
    walker.here = true;
    walker.shown = +!!s;
    walker.since = since;
    walker.away = Math.hypot(px - view.x, pz - view.z);
    fn16(walker);
  }
  function fn16(e) {
    const mover = e.mover;
    mover.x = e.x;
    mover.y = e.y;
    mover.z = e.z;
    mover.yaw = e.yaw;
    mover.speed = e.pace;
  }
  function fn17(leader, n) {
    leader.leader = leader.mate = null;
    if (!n && !O && doors.length && fn2(0.2)) {
      for (let i = 0; i < 8; i++) {
        const door = doors[Math.floor(random() * doors.length)];
        const sin = Math.sin(door.yaw);
        const cos = Math.cos(door.yaw);
        const distance = Math.hypot(door.x - view.x, door.z - view.z);
        if (!(distance < 25 || distance > 80 || fn11(leader, door.x + sin * 0.5, door.z - cos * 0.5, 0.9))) {
          leader.x = door.x;
          leader.z = door.z;
          fn12(leader);
          leader.with &= ~(Carried.Dog | Carried.Case);
          fn15(leader, door.x - sin * 0.15, door.y, door.z + cos * 0.15, door.yaw, false, false);
          if (fn29(leader)) {
            return;
          }
          fn14(leader);
        }
      }
    }
    if (fn2(0.34)) {
      for (let e = 0, count = spots.length, a = Math.floor(random() * count); e < count; e++, a = (a + 1) % count) {
        const spot = spots[a];
        if (
          !(
            spot.taken ||
            !spot.seat ||
            spot.post === undefined ||
            Math.abs(spot.x - view.x) > 70 ||
            Math.abs(spot.z - view.z) > 70 ||
            !fn10(spot.x, spot.z, n)
          ) &&
          fn19(leader, spot, n)
        ) {
          return;
        }
      }
    }
    if (spots.length && fn2(0.17)) {
      for (let i = 0; i < 12; i++) {
        const spot = spots[Math.floor(random() * spots.length)];
        if (
          !spot.taken &&
          fn10(spot.x, spot.z, n) &&
          fn2(1 / (1 + (Math.hypot(spot.x - view.x, spot.z - view.z) / walkingNumber7) ** 2)) &&
          fn19(leader, spot, n)
        ) {
          if (spot.with && !spot.with.taken) {
            for (let people2 = people - 1; people2 >= 0; people2--) {
              if (!walkers[people2].here && walkers[people2] !== leader) {
                fn19(walkers[people2], spot.with, n);
                break;
              }
            }
          }
          return;
        }
      }
    }
    if (!(fn2(0.34) && fn21(leader, n))) {
      for (let i = 0; i < 8; i++) {
        const way = fn9();
        if (way < 0) {
          return;
        }
        const count = ways.length[way];
        const s = random() * count;
        const forward = fn2(0.5);
        const lane = clamp(0.3 + fn(-1, 1) * 0.8, -1, 1);
        const d = ways.kind[way] === busyTable.Crossing;
        if (d && !fn7(way)) {
          if (
            !fn10(ways.x[ways.from[way]], ways.z[ways.from[way]], n) ||
            ((leader.x = ways.x[ways.from[way]]), (leader.z = ways.z[ways.from[way]]), !fn22(leader, way, forward))
          ) {
            continue;
          }
          fn12(leader);
          const at = leader.kerb.at;
          const place = leader.place;
          const s = at[2 * place];
          const c = at[2 * place + 1];
          fn15(
            leader,
            s,
            world.footing(s, c, world.groundY(s, c) + 0.1, p).y,
            c,
            fn23(leader) + fn(-0.5, 0.5),
            false,
            n,
          );
          return;
        }
        fn3(way, forward, s, lane);
        if (!fn10(M.x, M.z, n) || fn11(leader, M.x, M.z, 0.75)) {
          continue;
        }
        leader.x = M.x;
        leader.z = M.z;
        fn12(leader);
        leader.way = way;
        leader.forward = forward;
        leader.s = s;
        leader.lane = lane;
        leader.mode = Doing.Walk;
        const from = forward ? ways.from[way] : ways.to[way];
        const from2 = forward ? ways.to[way] : ways.from[way];
        fn15(leader, M.x, M.y, M.z, yawTo(ways.x[from2] - ways.x[from], ways.z[from2] - ways.z[from]), true, n);
        if (!d && fn2(survey.of(way).square ? 0.28 : 0.07)) {
          fn27(leader, true);
        }
        return;
      }
    }
  }
  const count = () => {
    let e = 0;
    for (const walker of walkers) {
      if (walker.here) {
        e++;
      }
    }
    return e;
  };
  function fn18(e) {
    for (let i = 0; i < posts.length; i++) {
      const spot = posts[i].spot;
      const distance = Math.hypot(spot.x - view.x, spot.z - view.z);
      if (!(spot.taken || distance > 100 || (!e && distance < 28))) {
        for (let people2 = people - 1; people2 >= 0; people2--) {
          if (!walkers[people2].here) {
            fn19(walkers[people2], spot, e);
            break;
          }
        }
      }
    }
  }
  function fn19(walker, spot, r) {
    const groundY = spot.post === undefined ? world.groundY(spot.x, spot.z) : spot.post - 0.1;
    vector3.set(spot.x, groundY + 0.3, spot.z);
    if (
      (spot.square && (survey.inPit(spot.x, spot.z) || fn11(walker, spot.x, spot.z, 0.45))) ||
      (world.footing(spot.x, spot.z, groundY + (spot.square ? 5 : 2.4), p).kind === 'deck'
        ? (vector3.y = p.y + 0.3)
        : world.footing(spot.x, spot.z, vector3.y, p),
      spot.post === undefined && (p.kind === 'road' || p.kind === 'bike' || p.kind === 'water'))
    ) {
      return false;
    }
    const post = spot.post ?? p.y;
    if (
      !spot.seat &&
      spot.post === undefined &&
      (world.push(vector3, spot.doing === Pose.Lean || spot.doing === Pose.Phone ? 0.15 : 0.22, {
        still: true,
      }),
      Math.abs(vector3.x - spot.x) + Math.abs(vector3.z - spot.z) > 0.05 || fn11(walker, spot.x, spot.z, 0.45))
    ) {
      return false;
    }
    walker.x = spot.x;
    walker.z = spot.z;
    fn12(walker);
    spot.taken = true;
    walker.spot = spot;
    walker.mode = Doing.Spot;
    walker.way = -1;
    if (spot.doing !== Pose.Phone && spot.doing !== Pose.Call) {
      walker.with &= ~Carried.Phone;
    } else {
      walker.with = (walker.with & ~Carried.Cup) | Carried.Phone;
    }
    if (spot.seat || spot.doing === Pose.Eat) {
      walker.with &= ~(Carried.Cup | Carried.PaperBag | Carried.Case | (spot.seat ? Carried.Tote : 0));
    }
    fn15(walker, spot.x, post, spot.z, spot.yaw, false, r);
    walker.seat = spot.seat;
    walker.until = spot.square ? since + fn(0, 50) : spot.leaves ? since + fn(12, 90) : Infinity;
    walker.doing = spot.seat ? Pose.Sit : spot.doing;
    return true;
  }
  function fn20(walker) {
    for (let i = 0; i < 30; i++) {
      const spot = spots[Math.floor(random() * spots.length)];
      const distance = Math.hypot(spot.x - walker.x, spot.z - walker.z);
      if (
        !spot.square ||
        spot.taken ||
        spot.doing === Pose.Talk ||
        distance < 7 ||
        distance > 45 ||
        world.sweep(walker.x, walker.z, spot.x, spot.z, walker.y + 0.4) < 1
      ) {
        continue;
      }
      let a = true;
      for (let i = 3; i < distance && a; i += 3) {
        const kind = world.footing(
          walker.x + ((spot.x - walker.x) * i) / distance,
          walker.z + ((spot.z - walker.z) * i) / distance,
          walker.y + 0.1,
          p,
        ).kind;
        a = kind === 'plaza' || kind === 'walk' || kind === 'path' || kind === 'deck';
      }
      if (a) {
        fn13(walker);
        spot.taken = true;
        walker.spot = spot;
        walker.until = Infinity;
        return;
      }
    }
    walker.until = since + fn(3, 9);
  }
  function fn21(mate, t) {
    for (let i = 0; i < 5; i++) {
      const leader = walkers[Math.floor(random() * people)];
      if (
        !leader.here ||
        leader === mate ||
        leader.mode !== Doing.Walk ||
        leader.leader ||
        leader.with & (Carried.Case | Carried.Dog) ||
        leader.habit !== Pose.Stand ||
        !fn10(leader.x, leader.z, t)
      ) {
        continue;
      }
      let i = 0;
      for (let i2 = 0; i2 < people; i2++) {
        if (walkers[i2].leader === leader) {
          i++;
        }
      }
      if (i > 1 || (i && !fn2(0.35))) {
        continue;
      }
      mate.x = leader.x;
      mate.z = leader.z;
      fn12(mate);
      mate.with &= ~(Carried.Dog | Carried.Case);
      leader.mate = mate;
      mate.leader = leader;
      mate.beside = i ? -0.256 : leader.lane > 0 ? -0.64 : walkingNumber10;
      mate.behind = i ? 0.85 : 0.05;
      mate.way = leader.way;
      mate.forward = leader.forward;
      mate.lane = leader.lane;
      mate.s = leader.s;
      mate.mode = Doing.Walk;
      mate.want = leader.want;
      mate.habit = Pose.Stand;
      const cos = Math.cos(leader.yaw);
      const sin = Math.sin(leader.yaw);
      fn15(
        mate,
        leader.x + cos * mate.beside - sin * mate.behind,
        leader.y,
        leader.z + sin * mate.beside + cos * mate.behind,
        leader.yaw,
        true,
        t,
      );
      return true;
    }
    return false;
  }
  function fn22(e, way, forward) {
    const kerb = survey.kerb(way, forward);
    const count = kerb.taken.length;
    for (let place = 0; place < count; place++) {
      if (
        !(kerb.taken[place] >= 0 || (place < count - 1 && fn2(0.3))) &&
        !(Math.hypot(kerb.at[2 * place] - view.x, kerb.at[2 * place + 1] - view.z) < 2.6)
      ) {
        fn13(e);
        kerb.taken[place] = e.row;
        e.kerb = kerb;
        e.place = place;
        e.way = way;
        e.forward = forward;
        e.s = 0;
        e.next = -1;
        e.mode = Doing.Wait;
        e.until = 0;
        return true;
      }
    }
    return false;
  }
  const fn23 = (leader) => {
    const from = leader.forward ? ways.from[leader.way] : ways.to[leader.way];
    const from2 = leader.forward ? ways.to[leader.way] : ways.from[leader.way];
    return yawTo(ways.x[from2] - ways.x[from], ways.z[from2] - ways.z[from]);
  };
  function fn24(e, t) {
    for (let first = ways.first[t]; first < ways.first[t + 1]; first++) {
      const list = ways.list[first];
      if (list !== e && (survey.of(list) === null || fn6(list))) {
        return true;
      }
    }
    return false;
  }
  const list5 = new Float64Array(32);
  function fn25(leader, t = -1) {
    const from = leader.forward ? ways.to[leader.way] : ways.from[leader.way];
    const o = fn23(leader);
    const first = ways.first[from];
    const c = Math.min(32, ways.first[from + 1] - first);
    let l = 0;
    for (let i = 0; i < c; i++) {
      const list = ways.list[first + i];
      list5[i] = 0;
      if (list === leader.way || list === t || !fn6(list)) {
        continue;
      }
      const from2 = ways.from[list] === from ? ways.to[list] : ways.from[list];
      const wrap2 = Math.abs(wrap(yawTo(ways.x[from2] - ways.x[from], ways.z[from2] - ways.z[from]) - o));
      const f = survey.of(list);
      if (ways.kind[list] === busyTable.Crossing && !fn24(list, from2)) {
        continue;
      }
      const p = ways.kind[list] === busyTable.Crossing ? (f.road < 0 ? 0.6 : fn7(list) ? 2.2 : 0.75) : 1;
      l += list5[i] =
        p * (wrap2 < 0.6 ? 5 : wrap2 < 1.9 ? 1.2 : 0.08) * (0.15 + f.busy) * (ways.length[list] < 0.4 ? 0.3 : 1);
    }
    if (l <= 0) {
      return false;
    }
    let random2 = random() * l;
    let d = 0;
    while (d < c - 1 && (random2 -= list5[d]) > 0) {
      d++;
    }
    leader.next = ways.list[first + d];
    leader.nextForward = ways.from[leader.next] === from;
    return true;
  }
  function fn26(leader) {
    leader.forward = !leader.forward;
    leader.s = ways.length[leader.way] - leader.s;
    leader.lane = -leader.lane;
    leader.next = -1;
  }
  function fn27(walker, t) {
    const spot = survey.of(walker.way);
    const wall = spot.wall * (walker.forward ? 1 : -1) || 1;
    walker.lane = spot.square ? fn(-1, 1) : fn2(0.75) ? wall : -wall;
    walker.mode = Doing.Pause;
    walker.until = since + fn(8, 45);
    if (t) {
      fn3(walker.way, walker.forward, walker.s, walker.lane);
      walker.x = walker.px = M.x;
      walker.z = walker.pz = M.z;
      walker.pace = walker.gait = walker.pgait = 0;
      walker.yaw = walker.pyaw = wrap(walker.yaw - wall * fn(0.6, 2.2));
      fn16(walker);
    }
  }
  function fn28(e) {
    const sin = Math.sin(e.yaw);
    const cos = Math.cos(e.yaw);
    for (let i = 0; i < doors.length; i++) {
      const door = doors[i];
      const x = door.x - e.x;
      const z = door.z - e.z;
      const c = x * sin - z * cos;
      if (!(c < 0.8 || c > 4.5 || Math.hypot(x, z) > 6 || Math.abs(door.y - e.y) > 0.5)) {
        e.mode = Doing.Visit;
        e.door = door;
        e.next = -1;
        return;
      }
    }
  }
  function fn29(leader) {
    const t = ways.near(leader.x, leader.z, 14, list2);
    let distance = 14;
    let way = -1;
    for (let i = 0; i < t; i++) {
      const t = list2[i];
      if (!fn6(t) || ways.kind[t] === busyTable.Crossing) {
        continue;
      }
      const count = ways.length[t];
      const from = ways.from[t];
      const c = ways.to[t];
      const clamp2 = clamp(fn4(leader, t, true), 0, count);
      const distance2 = Math.hypot(
        ways.x[from] + ((ways.x[c] - ways.x[from]) * clamp2) / count - leader.x,
        ways.z[from] + ((ways.z[c] - ways.z[from]) * clamp2) / count - leader.z,
      );
      if (distance2 < distance) {
        distance = distance2;
        way = t;
      }
    }
    if (way < 0) {
      return false;
    }
    leader.way = way;
    leader.forward = fn2(0.5);
    leader.s = clamp(fn4(leader, way, leader.forward), 0, ways.length[way]);
    leader.lane = clamp(0.3 + fn(-0.8, 0.8), -1, 1);
    leader.next = -1;
    leader.mode = Doing.Walk;
    leader.seat = 0;
    leader.stuck = 0;
    return true;
  }
  function fn30(e) {
    const n = (ways.x[ways.from[e]] + ways.x[ways.to[e]]) / 2;
    const r = (ways.z[ways.from[e]] + ways.z[ways.to[e]]) / 2;
    for (let e = movers.near(n, r, 26, list) - 1; e >= 0; e--) {
      if (list[e].kind !== 'person' && list[e].speed > 1) {
        return false;
      }
    }
    return true;
  }
  function fn31(lent) {
    const fromX = lent.fromX ?? lent.x;
    const fromZ = lent.fromZ ?? lent.z;
    const reach = lent.reach ?? 8;
    let walker = null;
    let score = -1 / 0;
    let walker2 = null;
    let away = -1;
    for (let i = 0; i < people; i++) {
      const walker3 = walkers[i];
      if (walker3.part || walker3.lent) {
        continue;
      }
      if (!walker3.here) {
        if (away < 100000) {
          away = 100000;
          walker2 = walker3;
        }
        continue;
      }
      if (walker3.away > away && walker3.away > 60) {
        away = walker3.away;
        walker2 = walker3;
      }
      const distance = Math.hypot(walker3.x - fromX, walker3.z - fromZ);
      if (
        distance > reach ||
        (lent.female !== undefined && from[walker3.body].female !== lent.female) ||
        walker3.leaving ||
        (lent.how !== 'keep' && (walker3.mode === Doing.Spot || walker3.with & Carried.Case))
      ) {
        continue;
      }
      const score2 = lent.score ? lent.score(walker3) : -distance;
      if (!(lent.score && score2 < 0)) {
        if (score2 > score) {
          score = score2;
          walker = walker3;
        }
      }
    }
    if (walker === null && lent.how === 'bring' && walker2 !== null) {
      const walker3 = walker2;
      if (walker3.here) {
        fn14(walker3);
      }
      walker3.x = lent.x;
      walker3.z = lent.z;
      fn12(walker3, lent.female);
      if (lent.seed !== undefined) {
        walker3.seed = lent.seed;
      }
      if (lent.body !== undefined && lent.body < from.length) {
        walker3.body = lent.body;
      }
      walker3.with = 0;
      walker3.habit = Pose.Stand;
      walker3.way = -1;
      world.footing(lent.x, lent.z, (lent.y ?? world.groundY(lent.x, lent.z)) + 0.1, p);
      fn15(
        walker3,
        lent.x,
        lent.y ?? p.y,
        lent.z,
        lent.yaw,
        false,
        lent.whole === true || Math.hypot(lent.x - view.x, lent.z - view.z) > 30,
      );
      walker = walker3;
    }
    lent.walker = walker;
    if (walker !== null) {
      if (lent.how === 'keep') {
        walker.lent = lent;
      } else {
        for (let i = 0; i < people; i++) {
          if (walkers[i].leader === walker) {
            walkers[i].leader = null;
          }
        }
        fn13(walker);
        walker.leader = null;
        walker.part = lent;
        walker.mode = Doing.Part;
        walker.seat = 0;
      }
      _.push(lent);
    }
  }
  function fn32(lent) {
    const walker = lent.walker;
    lent.walker = null;
    if (walker) {
      if (walker.lent === lent) {
        walker.lent = null;
      } else {
        walker.part = null;
        walker.gesture = 0;
        if (!(lent.y === undefined && fn29(walker))) {
          walker.mode = Doing.Spot;
          walker.spot = null;
          walker.until = Infinity;
          walker.doing = Pose.Stand;
          walker.leaving = true;
        }
      }
    }
  }
  function fn33(unit, doing) {
    if (unit.doing !== doing) {
      unit.doing = doing;
      unit.since = since;
    }
  }
  function fn34(walker) {
    walker.px = walker.x;
    walker.py = walker.y;
    walker.pz = walker.z;
    walker.pyaw = walker.yaw;
    walker.pwalked = walker.walked;
    walker.pgait = walker.gait;
    walker.plook = walker.look;
    walker.pnod = walker.nod;
    const x = view.x - walker.x;
    const z = view.z - walker.z;
    const away = (walker.away = Math.hypot(x, z));
    const l = -(x * view.fx + z * view.fz) / (away + 0.01);
    walker.shown = clamp(walker.shown + (walker.leaving ? -walkingNumber : walkingNumber) * 4, 0, 1);
    const u = walker.part !== null || walker.lent !== null;
    if (b && !u && walker.mode === Doing.Walk && !walker.leader && walker.way >= 0) {
      const x = walker.x - b.x;
      const z = walker.z - b.z;
      if (Math.hypot(x, z) < b.r && x * Math.sin(walker.yaw) - z * Math.cos(walker.yaw) < 0) {
        fn26(walker);
      }
    }
    if (!u && (away > 165 || (away > 67 && l < 0) || (walker.leaving && (walker.shown <= 0 || l < -0.2)))) {
      fn14(walker);
      return;
    }
    let x2 = walker.x;
    let z2 = walker.z;
    let y = walker.y;
    let want = 0;
    let yaw = walker.yaw;
    let habit = walker.habit;
    let w = false;
    let T = 3;
    let clamp2 = 0;
    let D = 0;
    const k = away < walkingNumber5;
    if (!(walker.mate === null || (walker.mate.leader === walker && walker.mate.here))) {
      walker.mate = null;
    }
    const leader = walker.leader ?? walker.mate;
    if (walker.mode === Doing.Walk && walker.way >= 0) {
      w = true;
      const leader2 = walker.leader;
      if (
        leader2 !== null &&
        (!leader2.here ||
          leader2.mode > Doing.Pause ||
          Math.abs(leader2.x - walker.x) + Math.abs(leader2.z - walker.z) > 7)
      ) {
        walker.leader = null;
      }
      if (walker.leader !== null) {
        const leader = walker.leader;
        if (leader.mode === Doing.Wait) {
          if (leader.way >= 0 && fn22(walker, leader.way, leader.forward)) {
            return;
          }
          want = 0;
          w = false;
        } else if (leader.mode === Doing.Pause) {
          const cos = Math.cos(leader.yaw);
          const sin = Math.sin(leader.yaw);
          const beside = walker.beside * 1.15;
          const a = 0.25 - walker.behind * 0.2;
          x2 = leader.x + cos * beside + sin * a;
          z2 = leader.z + sin * beside - cos * a;
          y = leader.y;
          const distance = Math.hypot(x2 - walker.x, z2 - walker.z);
          want = leader.pace > 0.1 || distance > 0.3 ? Math.min(walker.want, 0.2 + distance * 1.3) : 0;
          w = want > 0;
          if (!w) {
            yaw = yawTo(leader.x - walker.x, leader.z - walker.z) + walker.beside * 0.7;
            habit = Pose.Talk;
          }
          walker.way = leader.way;
          walker.forward = leader.forward;
          walker.next = -1;
        } else {
          walker.way = leader.way;
          walker.forward = leader.forward;
          walker.next = leader.next;
          walker.nextForward = leader.nextForward;
          walker.s = fn4(walker, walker.way, walker.forward);
          const cos = Math.cos(leader.yaw);
          const sin = Math.sin(leader.yaw);
          const mesh = survey.of(leader.way);
          const clamp2 = clamp(
            Math.round((leader.forward ? leader.s : ways.length[leader.way] - leader.s) / mesh.step),
            0,
            mesh.n - 1,
          );
          const c = mesh.hi[clamp2] - mesh.lo[clamp2] < 1.5;
          const beside = c ? 0 : walker.beside;
          const behind = c ? 0.9 + walker.behind : walker.behind;
          x2 = leader.x + cos * beside - sin * behind + sin * 1.5;
          z2 = leader.z + sin * beside + cos * behind - cos * 1.5;
          y = leader.y;
          const d = (x2 - walker.x) * sin - (z2 - walker.z) * cos - 1.5;
          want = Math.max(0, leader.pace + clamp(d * 0.9, -0.5, 0.7));
        }
      } else {
        const count = ways.length[walker.way];
        walker.s = fn4(walker, walker.way, walker.forward);
        if (walker.next < 0 && walker.s > count - 3.5 && !fn25(walker) && walker.s > count - 0.8) {
          fn26(walker);
        }
        const way = walker.next;
        if (way >= 0) {
          if (fn6(way)) {
            if (
              ways.kind[way] === busyTable.Crossing &&
              ways.kind[walker.way] !== busyTable.Crossing &&
              walker.s > count - 3 &&
              !fn7(way)
            ) {
              if (!(
                fn22(walker, way, walker.nextForward) ||
                (fn25(walker, way) && (ways.kind[walker.next] !== busyTable.Crossing || fn7(walker.next)))
              )) {
                fn26(walker);
              }
            } else if (walker.s > count - 0.3 || fn4(walker, way, walker.nextForward) > 0.6) {
              walker.way = way;
              walker.forward = walker.nextForward;
              walker.next = -1;
              walker.s = fn4(walker, walker.way, walker.forward);
            }
          } else {
            walker.next = -1;
          }
        }
        if (walker.mode === Doing.Walk) {
          const count = ways.length[walker.way];
          const clamp2 = clamp(walker.lane + Math.sin(since * 0.31 + walker.row * 2.4) * 0.12, -1, 1);
          const n = Math.max(0, walker.s) + walkingNumber9;
          if (n > count && walker.next >= 0) {
            fn3(walker.next, walker.nextForward, Math.min(n - count, ways.length[walker.next]), clamp2);
          } else {
            fn3(walker.way, walker.forward, n, clamp2);
          }
          x2 = M.x;
          z2 = M.z;
          fn3(walker.way, walker.forward, walker.s, clamp2);
          y = M.y;
          want = walker.want;
          const o = survey.of(walker.way);
          const ahead = toTrain(walker);
          if (ahead < 4) {
            want = ahead < 0.15 ? 0 : Math.min(want, 0.25 + ahead * 0.8);
            w = want > 0;
          } else if (ways.kind[walker.way] === busyTable.Crossing) {
            if (o.road >= 0 && !fn7(walker.way)) {
              want = Math.min(2.3, want * 1.35);
            }
          } else if (
            (o.wall !== 0 || o.square) &&
            walker.next < 0 &&
            !(walker.with & Carried.Case) &&
            fn2(walkingNumber / (o.square ? 45 : 110))
          ) {
            fn27(walker, false);
          } else if (
            leader === null &&
            !O &&
            away > 25 &&
            walker.next < 0 &&
            !(walker.with & (Carried.Dog | Carried.Case)) &&
            fn2(walkingNumber / 25)
          ) {
            fn28(walker);
          }
        }
      }
    }
    if (walker.mode === Doing.Pause) {
      const spot = survey.of(walker.way);
      const wall = spot.wall * (walker.forward ? 1 : -1) || 1;
      fn3(walker.way, walker.forward, walker.s, walker.lane);
      x2 = M.x;
      z2 = M.z;
      y = M.y;
      const distance = Math.hypot(x2 - walker.x, z2 - walker.z);
      want = distance < 0.25 ? 0 : Math.min(walker.want, 0.3 + distance * 1.2);
      w = want > 0;
      const step = stepOf(walker.seed, 77);
      if (!w) {
        const wall2 = walker.lane * wall > 0 ? wall : -wall;
        yaw = fn23(walker) + wall2 * (step < 0.45 ? Math.PI / 2 : -Math.PI / 2 + (stepOf(walker.seed, 5) - 0.5) * 1.6);
        if (spot.square) {
          yaw = stepOf(walker.seed, 5) * walkingNumber2;
          habit = step < 0.3 ? Pose.Film : step < 0.55 ? Pose.Phone : leader ? Pose.Talk : Pose.Stand;
          if (step > 0.8) {
            D = 0.3;
          }
        } else {
          habit =
            step < 0.45 && walker.lane * wall > 0
              ? Pose.Look
              : walker.with & Carried.Phone || step > 0.7
                ? Pose.Phone
                : Pose.Stand;
        }
        if (habit === Pose.Phone) {
          walker.with |= Carried.Phone & from[walker.body].can;
        }
      }
      if (since > walker.until) {
        walker.mode = Doing.Walk;
        walker.lane = clamp(0.3 + fn(-0.8, 0.8), -1, 1);
      }
    } else if (walker.mode === Doing.Wait) {
      const kerb = walker.kerb;
      const place = walker.place;
      x2 = kerb.at[2 * place];
      z2 = kerb.at[2 * place + 1];
      const distance = Math.hypot(x2 - walker.x, z2 - walker.z);
      want = distance < 0.18 ? 0 : Math.min(walker.want, 0.25 + distance * 1.6);
      w = want > 0;
      y = k ? walker.y : world.groundY(walker.x, walker.z) + 0.12;
      yaw = fn23(walker) + (stepOf(walker.seed, 3) - 0.5) * 0.9;
      habit =
        walker.habit === Pose.Stand
          ? stepOf(walker.seed, 9) < 0.25 && walker.with & Carried.Phone
            ? Pose.Phone
            : Pose.Stand
          : walker.habit;
      const leader = walker.leader !== null && walker.leader.here ? walker.leader : null;
      if (leader && leader.mode === Doing.Walk && leader.way === walker.way) {
        walker.until = Math.min(walker.until || Infinity, since);
      }
      if (fn7(walker.way)) {
        if (walker.until === 0) {
          walker.until = since + fn(0.1, 1.3) + (place > 5 ? 0.5 : 0);
        }
      } else if (walker.until > since || !leader) {
        walker.until = 0;
      }
      if (
        (walker.until === 0 &&
          stepOf(walker.seed, 21) < 0.3 &&
          fn2(walkingNumber / 4) &&
          fn30(walker.way) &&
          !shutOn(walker.way)) ||
        (walker.until > 0 && since >= walker.until)
      ) {
        fn13(walker);
        walker.mode = Doing.Walk;
        walker.s = 0;
        walker.until = 0;
      }
    } else if (walker.mode === Doing.Visit) {
      const door = walker.door;
      const sin = Math.sin(door.yaw);
      const cos = Math.cos(door.yaw);
      const i = (walker.x - door.x) * sin - (walker.z - door.z) * cos;
      const a = Math.abs((walker.x - door.x) * cos + (walker.z - door.z) * sin) > 0.35 ? 0.9 : -0.4;
      x2 = door.x + sin * a;
      z2 = door.z - cos * a;
      y = door.y;
      w = true;
      want = walker.want * 0.8;
      T = 4;
      if (i < 0.3) {
        walker.leaving = true;
      }
    } else if (walker.mode === Doing.Spot) {
      const spot = walker.spot;
      if (spot) {
        const distance = spot.seat ? 0 : Math.hypot(spot.x - walker.x, spot.z - walker.z);
        yaw = spot.yaw;
        habit = spot.seat && spot.doing === Pose.Sit ? Pose.Sit : spot.doing;
        if (!spot.live) {
          walker.leaving = true;
        }
        if (spot.square && (distance > 0.22 || walker.until === Infinity)) {
          x2 = spot.x;
          z2 = spot.z;
          if (distance > 0.22) {
            w = true;
            want = Math.min(walker.want * 0.85, 0.25 + distance * 1.5);
            habit = walker.habit;
          } else {
            walker.until = since + (fn2(0.3) ? 0.1 : fn(8, 60));
          }
        } else if (spot.square && since > walker.until && !walker.leaving) {
          fn20(walker);
        } else if (since > walker.until && !walker.leaving) {
          fn13(walker);
          if (!fn29(walker)) {
            walker.mode = Doing.Spot;
            walker.leaving = true;
          }
        }
      } else {
        habit = Pose.Stand;
      }
    } else if (walker.mode === Doing.Part) {
      const part = walker.part;
      const distance = Math.hypot(part.x - walker.x, part.z - walker.z);
      x2 = part.x;
      z2 = part.z;
      y = part.y ?? walker.y;
      want = distance < 0.14 ? 0 : Math.min(part.pace ?? 1.4, 0.3 + distance * 2.2);
      w = want > 0;
      yaw = part.yaw;
      habit = part.doing ?? Pose.Stand;
      T = 5;
    }
    const part = walker.part ?? walker.lent;
    if (walker.lent && walker.lent.doing !== undefined && walker.seat === 0) {
      habit = walker.lent.doing;
    }
    let se = 0;
    const x3 = walker.x - rider.at.x;
    const z3 = walker.z - rider.at.z;
    const le = x3 * x3 + z3 * z3;
    let I = since < walker.leapUntil;
    if (le < 900 && ee) {
      const distance = Math.hypot(rider.velocity.x, rider.velocity.z);
      if (distance > 1.6 && Math.abs(rider.at.y - walker.y) < 2) {
        const x = rider.velocity.x / distance;
        const z = rider.velocity.z / distance;
        const o = x3 * x + z3 * z;
        const s = z3 * x - x3 * z;
        const c = o / distance;
        if (!I && !walker.seat && o > -0.4 && c < 1.15 + 0.4 / distance && Math.abs(s) < 1.05) {
          let t = s >= 0 ? 1 : -1;
          const y = walker.y + 0.4;
          const sweep = world.sweep(walker.x, walker.z, walker.x - z * t * 1.6, walker.z + x * t * 1.6, y);
          if (
            sweep < 0.6 &&
            world.sweep(walker.x, walker.z, walker.x + z * t * 1.6, walker.z - x * t * 1.6, y) > sweep
          ) {
            t = -t;
          }
          walker.leapX = -z * t;
          walker.leapZ = x * t;
          walker.leapUntil = since + 0.42 + (1.05 - Math.abs(s)) * 0.16;
          I = true;
          walker.leader = null;
          if (walker.mode === Doing.Wait || (walker.mode === Doing.Spot && !walker.spot?.square)) {
            fn13(walker);
            fn29(walker);
          }
          walker.watchUntil = since + fn(2, 3.5);
          walker.watchX = rider.at.x + x * 14;
          walker.watchZ = rider.at.z + z * 14;
          walker.cheers = false;
        } else if (!I && c > 0 && c < (te ? 4.5 : 3.2) && Math.abs(s) < (te ? 2.4 : 1.9)) {
          const e = s >= 0 ? 1 : -1;
          se = (-z * e * Math.cos(walker.yaw) + x * e * Math.sin(walker.yaw) >= 0 ? 1 : -1) * (te ? 0.9 : 0.6);
          if (since > walker.watchUntil && fn2(0.1)) {
            walker.watchUntil = since + 1.2;
            walker.watchX = rider.at.x;
            walker.watchZ = rider.at.z;
            walker.cheers = false;
          }
        }
      }
    }
    const ue = since < walker.watchUntil && !part;
    if (ue && !I && walker.seat === 0) {
      if (walker.cheers && (walker.mode !== Doing.Walk || ways.kind[walker.way] !== busyTable.Crossing)) {
        want = 0;
        w = false;
        habit = stepOf(walker.seed, Math.floor(walker.watchUntil)) < 0.6 ? Pose.Cheer : Pose.Film;
        yaw = yawTo(rider.at.x - walker.x, rider.at.z - walker.z);
        T = 4;
        walker.watchX = rider.at.x;
        walker.watchZ = rider.at.z;
      } else if (walker.leapUntil > 0 && since - walker.leapUntil < 1.9 && since >= walker.leapUntil) {
        want = 0;
        w = false;
        habit = Pose.Shrug;
        yaw = yawTo(walker.watchX - walker.x, walker.watchZ - walker.z);
      }
    }
    let sin = x2 - walker.x;
    let dz = z2 - walker.z;
    let me = 1;
    const distance = Math.hypot(sin, dz);
    if (distance > 0.001) {
      sin /= distance;
      dz /= distance;
    } else {
      sin = Math.sin(walker.yaw);
      dz = -Math.cos(walker.yaw);
    }
    if (k && w && !I) {
      const sin2 = sin * walker.pace;
      const dz2 = dz * walker.pace;
      const a = walker.mode === Doing.Walk && walker.way >= 0 && ways.kind[walker.way] === busyTable.Crossing;
      for (let i = movers.near(walker.x, walker.z, a ? 8 : 3.4, list) - 1; i >= 0; i--) {
        const mover = list[i];
        if (
          mover === walker.mover ||
          !mover.solid ||
          Math.abs(mover.y - walker.y) > 2 ||
          (mover.kind === 'rider' && !ee)
        ) {
          continue;
        }
        const x = mover.x - walker.x;
        const z = mover.z - walker.z;
        const distance = Math.hypot(x, z);
        const c = mover.kind === 'person';
        if (distance < 0.001 || (c && distance > 3.4)) {
          continue;
        }
        if (mover.halfLength > 1) {
          const sin2 = Math.sin(mover.yaw);
          const cos = -Math.cos(mover.yaw);
          const i = -(x * sin2 + z * cos);
          const s = -(z * sin2 - x * cos);
          const halfLength = mover.halfLength + 0.35;
          const halfWidth = mover.halfWidth + 0.35;
          if (Math.abs(s) > halfWidth + 1.6 || Math.abs(i) > halfLength + 0.3) {
            continue;
          }
          const u = i >= 0 ? 1 : -1;
          se += sin2 * u * -dz + cos * u * sin > 0 ? 1.2 : -1.2;
          if (Math.abs(i) < halfLength && Math.abs(s) < halfWidth) {
            const halfLength2 = halfLength - Math.abs(i);
            const halfWidth2 = halfWidth - Math.abs(s);
            if (halfLength2 < halfWidth2) {
              walker.x += sin2 * u * Math.min(halfLength2, 0.05);
              walker.z += cos * u * Math.min(halfLength2, 0.05);
            } else {
              const t = (s >= 0 ? 1 : -1) * Math.min(halfWidth2, 0.05);
              walker.x -= cos * t;
              walker.z += sin2 * t;
            }
          }
          continue;
        }
        if (leader !== null && mover === leader.mover) {
          continue;
        }
        const l = c ? walkingNumber11 : mover.kind === 'rider' ? 1.1 : 0.5 + mover.halfWidth;
        const u = Math.sin(mover.yaw) * mover.speed - sin2;
        const f = -Math.cos(mover.yaw) * mover.speed - dz2;
        const p = u * u + f * f;
        const clamp2 = p > 0.02 ? clamp(-(x * u + z * f) / p, 0, 2.6) : 0;
        const x2 = x + u * clamp2;
        const z2 = z + f * clamp2;
        const distance2 = Math.hypot(x2, z2);
        const v = z2 * sin - x2 * dz;
        const b = x * sin + z * dz;
        if (b > -0.1 && distance2 < l) {
          se += (Math.abs(v) < 0.08 ? 1 : v > 0 ? -1 : 1) * (1 - distance2 / l) * (1.25 - clamp2 / 2.6) * 0.9;
        }
        if (c && b > 0 && distance < 1.25 && Math.abs(z * sin - x * dz) < 0.42) {
          const e = Math.sin(mover.yaw) * sin - Math.cos(mover.yaw) * dz;
          me = Math.min(
            me,
            e > 0.3 ? clamp((mover.speed * e) / Math.max(0.3, want), distance < 0.75 ? 0.25 : 0.6, 1) : 0.7,
          );
        }
        if (c && distance < 0.52) {
          const e = Math.min(0.016, (0.52 - distance) * 0.2);
          walker.x -= (x / distance) * e;
          walker.z -= (z / distance) * e;
        }
      }
      if (away < 5 && !part) {
        const e = z * sin - x * dz;
        if (x * sin + z * dz > -0.3 && Math.abs(e) < walkingNumber12) {
          se +=
            (e > 0 ? -1 : 1) *
            clamp((walkingNumber12 - Math.abs(e)) / walkingNumber12, 0, 1) *
            clamp(1.5 - away / 5, 0, 1) *
            1.4;
        }
      }
    }
    walker.steer += (clamp(se, -1, 1) - walker.steer) * 0.22;
    if (Math.abs(walker.steer) > 0.01) {
      const e = Math.sqrt(1 + walker.steer * walker.steer);
      const t = (sin - dz * walker.steer) / e;
      dz = (dz + sin * walker.steer) / e;
      sin = t;
    }
    want *= me;
    if (I) {
      const e = (walker.leapUntil - since) / 0.45;
      const pace = 3.9 * clamp(e * 1.6, 0.25, 1);
      walker.x += walker.leapX * pace * walkingNumber;
      walker.z += walker.leapZ * pace * walkingNumber;
      walker.pace = pace;
      habit = Pose.Leap;
    } else {
      walker.pace += clamp(want - walker.pace, -2.6 * walkingNumber, 1.7 * walkingNumber);
      if (want === 0 && walker.pace < 0.08) {
        walker.pace = 0;
      }
      const yawTo2 = w ? yawTo(sin, dz) : yaw;
      const wrap2 = wrap(yawTo2 - walker.yaw);
      const high = (w && walker.pace > 0.6 ? 2.4 : T) * walkingNumber;
      walker.yaw = wrap(walker.yaw + clamp(wrap2 * (w ? 0.2 : 0.12), -high, high));
      const pace = walker.pace * (Math.abs(wrap2) > 1.1 ? 0.45 : 1);
      walker.x += Math.sin(walker.yaw) * pace * walkingNumber;
      walker.z -= Math.cos(walker.yaw) * pace * walkingNumber;
    }
    const ge = walker.pace > 0.02;
    if (ge && walker.way >= 0 && walker.mode < Doing.Part) {
      if (walker.mode === Doing.Walk && !walker.leader && !I) {
        fn5(walker, 0.02);
      }
      if (k) {
        vector3.set(walker.x, walker.y + 0.25, walker.z);
        if (world.push(vector3, 0.24, walkingTable)) {
          walker.x = vector3.x;
          walker.z = vector3.z;
        }
        if (w && want > 0.3 && Math.hypot(walker.x - walker.px, walker.z - walker.pz) < want * walkingNumber * 0.25) {
          walker.stuck += walkingNumber;
          if (walker.stuck > 2.5) {
            walker.stuck = 0;
            if (walker.mode === Doing.Walk && !walker.leader) {
              fn26(walker);
            } else if (walker.mode === Doing.Wait) {
              fn13(walker);
              fn29(walker);
            }
          }
        } else {
          walker.stuck = Math.max(0, walker.stuck - walkingNumber);
        }
      }
    } else if (ge && k && (walker.mode === Doing.Spot || (walker.mode === Doing.Part && walker.part.y === undefined))) {
      vector3.set(walker.x, walker.y + 0.25, walker.z);
      if (world.push(vector3, 0.24, walkingTable)) {
        walker.x = vector3.x;
        walker.z = vector3.z;
      }
    }
    if (ge) {
      if (k && walker.mode !== Doing.Visit && !(walker.part && walker.part.y !== undefined)) {
        y = world.footing(walker.x, walker.z, walker.y + 0.05, p).y;
      }
      walker.y += clamp(y - walker.y, -1.4 * walkingNumber, 1.4 * walkingNumber);
    }
    const distance2 = Math.hypot(walker.x - walker.px, walker.z - walker.pz);
    const ye = walker.seat ? 0 : Math.max(0, Math.abs(wrap(walker.yaw - walker.pyaw)) - 0.012) * 0.25;
    const distance3 = Math.max(distance2, ye);
    walker.walked += distance3;
    walker.gait += clamp(
      Math.min(1, distance3 / walkingNumber / 0.55) - walker.gait,
      -3.2 * walkingNumber,
      3.2 * walkingNumber,
    );
    if (walker.walked > 4096) {
      walker.walked -= 4096;
      walker.pwalked -= 4096;
    }
    const seed = Math.floor(since / 2.3 + walker.row * 0.61);
    const step = stepOf(walker.seed, seed);
    const je = stepOf(seed, walker.seed) < 0.5 ? 1 : -1;
    const with2 = walker.spot?.with;
    if (part && part.lookX !== undefined && part.lookZ !== undefined) {
      const aim = wrap(yawTo(part.lookX - walker.x, part.lookZ - walker.z) - walker.yaw);
      walker.aim = aim;
      clamp2 = clamp(aim, -1.35, 1.35);
    } else if (ue) {
      clamp2 = clamp(wrap(yawTo(walker.watchX - walker.x, walker.watchZ - walker.z) - walker.yaw), -1.3, 1.3);
    } else if (habit === Pose.Phone) {
      D = -0.5;
    } else if (D > 0) {
      clamp2 = (step - 0.5) * 0.8;
    } else if (leader && leader.here && step < 0.5) {
      clamp2 = clamp(wrap(yawTo(leader.x - walker.x, leader.z - walker.z) - walker.yaw), -1.1, 1.1);
    } else if (with2) {
      clamp2 = clamp(wrap(yawTo(with2.x - walker.x, with2.z - walker.z) - walker.yaw), -0.9, 0.9) * +(step < 0.8);
    } else if (walker.mode === Doing.Wait) {
      clamp2 = step < 0.4 ? 0 : je * (step < 0.7 ? 0.5 : 1.1);
    } else if (habit === Pose.Look) {
      clamp2 = (step - 0.5) * 0.5;
      D = step < 0.4 ? -0.25 : 0;
    } else {
      clamp2 = step < 0.55 ? (step - 0.27) * 0.4 : step < 0.9 ? je * 0.35 : je * 0.85;
    }
    if (!part && !ue && D === 0 && stepOf(seed, walker.seed + 1) > 0.84) {
      D = -0.28;
    }
    walker.look += (clamp2 - walker.look) * (ue || part ? 0.2 : 0.09);
    walker.nod += (D - walker.nod) * 0.1;
    const gesture =
      part?.gesture ??
      (since < walker.speaks
        ? 1
        : habit === Pose.Talk
          ? stepOf(Math.floor(since / 3.7), walker.seed) < 0.5
            ? 0.9
            : 0.1
          : leader && stepOf(Math.floor(since / 4.3), walker.seed) < 0.4
            ? 0.5
            : 0);
    walker.gesture += clamp(gesture - walker.gesture, -1.8 * walkingNumber, 1.8 * walkingNumber);
    if (walker.seat && habit !== Pose.Phone) {
      habit = Pose.Sit;
    }
    fn33(walker, habit);
    fn16(walker);
  }
  return {
    walkers,
    get bodies() {
      return from;
    },
    set bodies(list) {
      if (list.length) {
        from = list;
        k = list.some((e) => e.best);
        for (const walker of walkers) {
          walker.body %= list.length;
        }
      }
    },
    get open() {
      return y;
    },
    set open(e) {
      y = e;
    },
    get quiet() {
      return b;
    },
    set quiet(e) {
      b = e;
    },
    cast(lent) {
      lent.walker = null;
      g.push(lent);
      return lent;
    },
    speaker(e, t, n, r) {
      let walker = null;
      let distance = n;
      for (const walker2 of walkers) {
        if (
          !walker2.here ||
          walker2.speaks > since ||
          walker2.part ||
          (r !== undefined && from[walker2.body].female !== r)
        ) {
          continue;
        }
        const distance2 = Math.hypot(walker2.x - e, walker2.z - t);
        if (distance2 < distance) {
          distance = distance2;
          walker = walker2;
        }
      }
      return walker;
    },
    notice(watchX, watchZ, n, r, i = 0) {
      for (const walker of walkers) {
        if (!(!walker.here || Math.abs(walker.x - watchX) > n || Math.abs(walker.z - watchZ) > n)) {
          walker.watchUntil = since + r * fn(0.7, 1.3);
          walker.watchX = watchX;
          walker.watchZ = watchZ;
          walker.cheers = fn2(i);
        }
      }
    },
    people: walkers,
    view,
    set(e, t, n, r) {
      since = e;
      C = t;
      w = n;
      ee = r;
      te = e < since2;
    },
    sparse(e) {
      O = e;
    },
    ring() {
      since2 = since + 1.6;
    },
    fill() {
      for (const walker of walkers) {
        if (walker.here && !walker.part && !walker.lent) {
          fn14(walker);
        }
      }
      fn8();
      fn18(true);
      for (let i = 0, people3 = people2 - count(); i < people && people3 > 0; i++) {
        if (!walkers[i].here) {
          fn17(walkers[i], true);
          people3--;
        }
      }
    },
    empty() {
      for (const walker of walkers) {
        if (walker.here) {
          fn14(walker);
        }
      }
    },
    step() {
      if (x % 60 == 0) {
        fn8();
        fn18(false);
      }
      while (g.length) {
        const shaders = g.pop();
        if (!shaders.done) {
          fn31(shaders);
        }
      }
      for (let count = _.length - 1; count >= 0; count--) {
        if (_[count].done) {
          fn32(_[count]);
          _[count] = _[_.length - 1];
          _.pop();
        }
      }
      let e = 0;
      let t = null;
      for (let n = x % 4; n < people; n += 4) {
        const walker = walkers[n];
        if (walker.here) {
          fn34(walker);
        }
        if (walker.here) {
          e++;
        } else {
          t ??= walker;
        }
      }
      if (t && e * 4 < people2 && oe > 0) {
        fn17(t, false);
      }
      x++;
    },
    late: (e) => (x - 1 - (e % 4) + 8) % 4,
    blend: (e) => 1,
    count,
    chosen: () => people2,
    total: () => oe,
  };
}
