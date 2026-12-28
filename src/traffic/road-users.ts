// @ts-nocheck
import { clamp, makePieces, piecesOf } from './pieces.ts';
import { doMovers } from './movers.ts';
import { closed, crossingsOn } from '../spans/elsewhere/crossings.ts';

const roadUsersNumber = 95;
const roadUsersNumber2 = 1.9;
const roadUsersNumber3 = 3.2;
const roadUsersNumber4 = 7.5;
const roadUsersNumber5 = 2;
const roadUsersNumber6 = 26;
export function roadUsersOf(lanes, signals, movers, rider, random, fn, fn2) {
  const list = [];
  const list2 = new Float64Array(roadUsersNumber6);
  const list3 = new Float64Array(roadUsersNumber6);
  const z = makePieces();
  const byKey = new Map();
  const drives = new Map();
  const byKey2 = new Map();
  function plan(t) {
    const route = t.route;
    let count = route[0].length - t.s;
    for (let i = 1; i < route.length; i++) {
      count += route[i].length;
    }
    for (let i = 0; i < 40; i++) {
      const route2 = route[route.length - 1];
      if (route2.bend) {
        route.push(route2.after);
        count += route2.after.length;
        continue;
      }
      if (count > roadUsersNumber && !route2.inner) {
        return;
      }
      const onward = lanes.onward(route2);
      if (!onward.length) {
        return;
      }
      const siren = (t.siren && driver.lead?.(t, onward)) || fn3(t, onward);
      route.push(siren);
      count += siren.length;
    }
  }
  function fn3(list, t) {
    const n = list.length > 7;
    const r = fn();
    let o = 0;
    for (const e of t) {
      o += fn4(e, n, r);
    }
    let random2 = random() * o;
    for (const e of t) {
      if ((random2 -= fn4(e, n, r)) <= 0) {
        return e;
      }
    }
    return t[0];
  }
  const fn4 = (make, t, n) =>
    make.pull *
    (t && Math.abs(make.turn) > 0.5 ? 0.04 : 1) *
    (t && make.after.of < 2 ? 0.15 : 1) *
    (make.after.calm > n ? 0.02 : 1) *
    (make.after.on.length * 9 > make.after.length * 0.7 ? 0.08 : 1);
  function fn5(who, out) {
    who.claims.push(out);
    let n = byKey.get(out.at);
    if (!n) {
      byKey.set(out.at, (n = []));
    }
    if (!n.includes(who)) {
      n.push(who);
    }
  }
  function fn6(who, t) {
    const claim = who.claims[t];
    for (let n = t + 1; n < who.claims.length; n++) {
      who.claims[n - 1] = who.claims[n];
    }
    who.claims.length--;
    for (const claim2 of who.claims) {
      if (claim2.at === claim.at) {
        return;
      }
    }
    const on = byKey.get(claim.at);
    if (on) {
      doMovers(on, who);
    }
  }
  function fn7(who) {
    for (let count = who.claims.length - 1; count >= 0; count--) {
      const claim = who.claims[count];
      const index = who.route.indexOf(claim);
      if (index !== 0) {
        if (index < 0) {
          let s = who.s;
          const route = who.route[0];
          if (route !== claim.after && (route.bend ? route.before : null) === claim.after) {
            s += claim.after.length;
          } else if (route !== claim.after) {
            s = 99;
          }
          if (s > who.tail + 0.3) {
            fn6(who, count);
          }
        } else if (
          index === 1 &&
          who.speed < 0.4 &&
          who.route[0].length - who.s > who.nose + 1 &&
          who.held !== 'none' &&
          signals.cars(claim.at, claim.before.edge.index) === 'stop'
        ) {
          fn6(who, count);
        }
      }
    }
  }
  function fn8(who, t) {
    let s = -who.s;
    for (const list of who.route) {
      s += list.length;
      if (list === t) {
        return s;
      }
    }
    return -1;
  }
  function fn9(who, zipAt, zip, zipOther) {
    if (
      zipAt.after !== zipOther.after ||
      fn8(who, zipAt) - who.nose - fn8(zip, zipOther) - zip.tail < 1.2 + who.speed * 0.3
    ) {
      return false;
    }
    who.zip = zip;
    who.zipAt = zipAt;
    who.zipOther = zipOther;
    return true;
  }
  function fn10(e, t) {
    const speed = rider.speed;
    const x = rider.velocity.x;
    const z = rider.velocity.z;
    const path = t.path;
    if (!driver.riding || speed < 1 || (rider.at.x - e.x) ** 2 + (rider.at.z - e.z) ** 2 > 3600) {
      return false;
    }
    const x2 = rider.at.x - e.x;
    const z2 = rider.at.z - e.z;
    const sin = Math.sin(e.yaw);
    const cos = -Math.cos(e.yaw);
    const d = x2 * sin + z2 * cos;
    if (Math.abs(t.turn) < 0.5 && d < 0 && (x * sin + z * cos) / speed > 0.8) {
      return false;
    }
    const speed2 = speed * speed;
    const p = e.width / 2 + 1.1;
    for (let i = 0; i < path.n; i += 2) {
      const t = path.x[i] - rider.at.x;
      const n = path.z[i] - rider.at.z;
      const s = (t * x + n * z) / speed2;
      if (s < -0.2 || s > 3.6) {
        continue;
      }
      const c = t - x * s;
      const l = n - z * s;
      if (c * c + l * l < p * p) {
        return true;
      }
    }
    return false;
  }
  function fn11(runner, r, i) {
    const route = runner.route;
    const speed = runner.speed;
    let c = r;
    while (c + 2 < route.length && route[c].after.inner) {
      c += 2;
    }
    const l = runner.waited < 9;
    for (let u = r; u <= c; u += 2) {
      const route2 = route[u];
      const at = route2.at;
      const { before } = route2;
      const over = before.clears && before === route[0] && runner.s + runner.nose > before.stop + 1.5;
      if (!runner.siren && !over && fn2(at)) {
        const cars = signals.cars(at, before.edge.index);
        if (u === r) {
          if (cars === 'stop' || (cars === 'amber' && i > (speed * speed) / (2 * roadUsersNumber3))) {
            runner.held = 'light';
            return false;
          }
        } else if (cars === 'stop' && l) {
          runner.held = 'light';
          return false;
        }
      }
      const walker = byKey2.get(at);
      if (walker && walker.who === runner) {
        byKey2.delete(at);
      } else if (walker && !runner.siren) {
        const who = walker.who;
        if (
          !who.live ||
          who.waited < 8 ||
          !who.route.includes(walker.way) ||
          (fn2(at) && signals.cars(at, walker.way.before.edge.index) === 'stop')
        ) {
          byKey2.delete(at);
        } else if (
          who.use === runner.use &&
          lanes.cross(route2, walker.way) &&
          i > (speed * speed) / (2 * roadUsersNumber3)
        ) {
          runner.held = 'crossing';
          return false;
        }
      }
      if (!runner.siren && runner.waited < 15 && fn10(runner, route2)) {
        runner.held = 'person';
        return false;
      }
      const h = byKey.get(at);
      if (h) {
        for (const who of h) {
          if (who === runner) {
            continue;
          }
          const r = (runner.use === 'bike') != (who.use === 'bike') && !who.piece.bend;
          if (!(r && runner.use === 'bike' && Math.abs(route2.turn) < 0.5)) {
            for (const claim of who.claims) {
              if (
                claim.at === at &&
                !(r && who.use === 'bike' && Math.abs(claim.turn) < 0.5) &&
                lanes.cross(route2, claim) &&
                !(who.speed < 0.2 && who.waited > 6 && runner.waited > 6) &&
                !fn9(runner, route2, who, claim)
              ) {
                runner.held = 'crossing';
                return false;
              }
            }
          }
        }
      }
      if (runner.siren || runner.use === 'bike') {
        continue;
      }
      if (Math.abs(route2.turn) > 0.5 && runner.waited < 10) {
        for (const r of lanes.into(at, true)) {
          for (const i of r.on) {
            const route = i.route[1];
            const count = i.route[0].length - i.s;
            if (!(
              !route?.bend ||
              count / Math.max(i.speed, 1.5) > 4.5 ||
              !lanes.cross(route2, route) ||
              (fn2(at) && signals.cars(at, r.edge.index) === 'stop')
            )) {
              runner.held = 'crossing';
              return false;
            }
          }
        }
      }
      const g = route2.turn < -0.5;
      const _ = !fn2(at);
      if ((g || _) && runner.waited < 14) {
        for (const before of lanes.into(at)) {
          if (before === route2.before || before.edge === route2.before.edge) {
            continue;
          }
          const i = Math.abs(piecesOf(before.yawOut - route2.before.yawOut)) > 2.4;
          if (
            !(_ ? !(i && g) && before.edge.cars <= route2.before.edge.cars + 0.02 : !i) &&
            !(fn2(at) && signals.cars(at, before.edge.index) === 'stop')
          ) {
            for (const who of before.on) {
              const route = who.route[1];
              if (!(
                !route?.bend ||
                !lanes.cross(route2, route) ||
                (who.route[0].length - who.s) / Math.max(who.speed, 2) > 4.2 ||
                (who.speed < 0.5 && who.waited > 2)
              )) {
                runner.held = 'crossing';
                return false;
              }
            }
          }
        }
      }
    }
    if (runner.siren || runner.use === 'bike') {
      for (let e = r; e <= c; e += 2) {
        fn5(runner, route[e]);
      }
      return true;
    }
    let u = 0;
    for (let e = c + 1; e < route.length && u < 30; e++) {
      const route2 = route[e];
      let r = Infinity;
      for (const zip of route2.on) {
        if (zip !== runner && zip.speed < 3 && zip.s - zip.tail < r) {
          r = zip.s - zip.tail;
        }
      }
      if (r < Infinity) {
        u += r;
        break;
      }
      u += route2.length;
      if (e === route.length - 1) {
        u = 99;
      }
    }
    const after = route[c].after;
    const m = byKey.get(route[c].at);
    if (m) {
      for (const who of m) {
        if (who !== runner) {
          for (const claim of who.claims) {
            if (claim.after === after && who.route.includes(claim)) {
              u -= who.length + 2;
            }
          }
        }
      }
    }
    if (u < runner.length + 1.2) {
      runner.held = 'vehicle';
      return false;
    }
    for (let e = r; e <= c; e += 2) {
      fn5(runner, route[e]);
    }
    return true;
  }
  const fn12 = (e, t, n, r, i) =>
    -1.8 * ((r + Math.max(0, e * i + (e * (e - n)) / (2 * Math.sqrt(4.32)))) / Math.max(t, 0.15)) ** 2;
  function lineBefore({ from }, route, i, s) {
    if (from >= 0.5) {
      return s + from;
    }
    const before = route[i - 2];
    return before ? s - route[i - 1].length - before.length + before.stop : -Infinity;
  }
  function mustWait(who, { crossing, from, to }, way) {
    if (closed(crossing, fn())) {
      return true;
    }
    if (who.waited > 25) {
      return false;
    }
    let end =
      to < way.stop && fn2(way.to) && signals.cars(way.to, way.edge.index) !== 'go' ? way.stop : way.length + 99;
    for (const ahead of way.on) {
      if (ahead !== who && ahead.s > to && ahead.speed < 1.5) {
        end = Math.min(end, ahead.s - ahead.tail - 2);
      }
    }
    for (const ahead of way.on) {
      if (ahead !== who && ahead.s > from && ahead.speed >= 1.5 && ahead.s < end) {
        end -= ahead.length + 2;
      }
    }
    const stuck = way.on.some((ahead) => ahead !== who && ahead.speed < 1.5 && ahead.s > from && ahead.s <= to);
    return stuck || end < to + who.length + 1;
  }
  function think(who, t) {
    if (who.parked > 0) {
      who.accelTo = -3;
      who.braking = false;
      who.signal = 2;
      if ((who.parked -= t) <= 0 && !fn17(who)) {
        who.parked = 1;
      }
      return;
    }
    plan(who);
    fn7(who);
    const route = who.route;
    const route2 = route[0];
    const speed = who.speed;
    const c = who.use === 'bike';
    who.harsh = false;
    let held = 'none';
    let speed2 = Math.min(route2.speed * (route2.bend ? 1 : who.haste), c ? 7 : 19);
    if (who.siren) {
      speed2 = Math.min(route2.bend ? route2.limit : 99, clamp(rider.speed + 9, 15, 21));
    }
    const sin = Math.sin(who.yaw);
    const cos = -Math.cos(who.yaw);
    const x = rider.at.x - who.x;
    const z = rider.at.z - who.z;
    const _ = x * sin + z * cos;
    const v = -x * cos + z * sin;
    const riding = driver.riding && Math.cos(rider.yaw - who.yaw) > 0.6 && _ < 0 && _ > -48 && Math.abs(v) < 5;
    if (riding && !c && !route2.bend) {
      speed2 = Math.max(speed2, Math.min(13.4, rider.speed + 1.2));
    }
    let S = 1.7 * (1 - (speed / Math.max(speed2, 0.5)) ** 4);
    if (who.siren) {
      S *= 1.8;
    } else if (c) {
      S *= 0.6;
    } else if (riding && S > 0) {
      S *= 1.5;
    }
    if (S < -1.9) {
      S = -1.9;
    }
    let accelTo = 0;
    let E = roadUsersNumber4;
    if (riding && !c && _ > -26 && Math.abs(v) < 1.3 && rider.speed > speed - 0.5) {
      fn18(who);
    }
    let s = -who.s;
    let signal = 0;
    let F = false;
    let I = false;
    const te = Math.min(70, 14 + speed * 3 + (speed * speed) / 4) + (route2.clears ? route2.length - route2.stop : 0);
    for (let i = 0; i < route.length && s < te; i++) {
      const way = route[i];
      const s2 = s - who.nose;
      if (!way.bend && way.crookSpeed < speed && s + way.crook > -2) {
        const e = (way.crookSpeed * way.crookSpeed - speed * speed) / (2 * Math.max(s + way.crook - 3, 0.5));
        if (e < -0.9) {
          E = Math.min(E, e);
        }
      }
      if (i && way.bend) {
        const limit = who.siren ? way.limit : way.speed;
        if (limit < speed && s > 0) {
          const e = (limit * limit - speed * speed) / (2 * Math.max(s, 0.5));
          if (e < -0.9) {
            E = Math.min(E, e * 1.05);
          }
        }
        if (Math.abs(way.turn) > 0.5 && s < 32 && !signal) {
          signal = way.turn > 0 ? 1 : -1;
        }
        if (!I && !who.claims.includes(way)) {
          I = true;
          const n = s - way.before.length + way.before.stop - who.nose;
          const s3 = n > -1.5 || !fn2(way.at) ? n : s2;
          if (
            s3 <
              (speed * speed) / (2 * (who.siren ? roadUsersNumber3 : roadUsersNumber2)) +
                (Math.abs(way.turn) > 0.5 ? 2 : 9) &&
            s2 > -1.2
          ) {
            if (fn11(who, i, s3)) {
              if (way.before === route2 && fn2(way.at)) {
                who.waited = 0;
              }
            } else {
              held = who.held;
              if (held === 'crossing' && who.waited > 9 && !byKey2.has(way.at)) {
                byKey2.set(way.at, {
                  who,
                  way,
                });
              }
              accelTo = Math.min(accelTo, fn12(speed, Math.max(0.05, s3 + 0.6), 0, 0.6, 0.35));
              if (s3 < 0.3) {
                E = -2.5;
              }
            }
          }
        }
      } else if (way.bend && Math.abs(way.turn) > 0.5) {
        signal = way.turn > 0 ? 1 : -1;
      }
      for (const crossing of crossingsOn(way)) {
        const line = lineBefore(crossing, route, i, s) - who.nose;
        if (line > -1.5 && line > (speed * speed) / (2 * roadUsersNumber3) - 1 && mustWait(who, crossing, way)) {
          held = 'light';
          accelTo = Math.min(accelTo, fn12(speed, Math.max(0.05, line + 0.6), 0, 0.6, 0.35));
          if (line < 0.3) {
            E = Math.min(E, -2.5);
          }
        }
      }
      if (!F) {
        let n = Infinity;
        let who2 = null;
        for (const who3 of way.on) {
          if (
            who3 === who ||
            (!i && (who3.s < who.s || (who3.s === who.s && who3.seed < who.seed))) ||
            Math.abs(who3.off - who.off) > (who3.width + who.width) / 2 + 0.12
          ) {
            continue;
          }
          const r = s + who3.s - who3.tail - who.nose;
          if (r < n) {
            n = r;
            who2 = who3;
          }
        }
        if (who2) {
          F = true;
          const t = fn12(speed, n, who2.speed, who2.parked > 0 ? 6 : c ? 1 : 1.9, c ? 0.7 : 1.15);
          if (t < accelTo) {
            accelTo = t;
            if (n < 8 && who2.speed < 1) {
              held = 'vehicle';
            }
          }
          if (
            !c &&
            n < (who2.parked > 0 || who.siren ? 20 + speed * 3 : 16) &&
            (who2.parked > 0 || who2.use === 'bike' || (who.siren && (who2.waited > 1 || who2.speed < 5)))
          ) {
            fn18(who, who.siren);
          }
          if (n < 0.5) {
            E = -4;
          }
        }
      }
      s += way.length;
      if (i === route.length - 1 && !way.leaves) {
        accelTo = Math.min(accelTo, fn12(speed, Math.max(0.1, s - who.nose), 0, 1, 0.5));
      }
    }
    who.signal = signal;
    const zip = who.zip;
    if (zip) {
      const t = fn8(who, who.zipAt);
      if (!zip.live || t < 0 || route.includes(zip.route[0])) {
        who.zip = null;
      } else {
        const n = fn12(speed, t - who.nose - fn8(zip, who.zipOther) - zip.tail, zip.speed, 1.9, 0.9);
        if (n < accelTo) {
          accelTo = n;
        }
      }
    }
    const ne = fn13(who, speed);
    if (ne < accelTo) {
      accelTo = ne;
      if (speed < 2 && accelTo < -1) {
        held = D ? 'person' : 'vehicle';
      }
    }
    fn15(who, _, v, riding, t);
    const siren = driver.siren;
    if (siren && siren !== who && !c) {
      E = Math.min(E, fn16(who, siren, speed));
    }
    accelTo = Math.min(S + accelTo, E);
    if (accelTo < -7.5) {
      accelTo = -7.5;
    }
    who.harsh = accelTo < -3.4;
    who.accelTo = accelTo;
    who.held = held;
    who.waited = speed < 0.6 ? who.waited + t : Math.max(0, who.waited - t * 2);
    who.braking = who.accel < -0.5 || (speed < 0.4 && accelTo < 0.4);
    who.horned -= t;
    if (
      !c &&
      !who.siren &&
      who.horned <= 0 &&
      speed < 1 &&
      who.waited > 3.5 &&
      (held === 'vehicle' || held === 'person') &&
      random() < t * (held === 'person' ? 0.05 : 0.02)
    ) {
      who.horned = 9 + random() * 16;
      driver.honk(who, random() < 0.25);
    }
  }
  const E = {
    kind: 'rider',
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    speed: 0,
    halfLength: 0.9,
    halfWidth: 0.35,
    height: 1.8,
    solid: true,
    braking: false,
    siren: false,
    engine: false,
  };
  let D = false;
  function fn13(e, t) {
    D = false;
    const i = Math.min(50, 7 + t * 1.2 + (t * t) / 5);
    const sin = Math.sin(e.yaw);
    const cos = -Math.cos(e.yaw);
    const u = e.length / 2 + i / 2;
    let d = movers.near(e.x + sin * u * 0.8, e.z + cos * u * 0.8, u + 3, list);
    const p = Math.ceil(i / roadUsersNumber5) + 1;
    const width = e.width / 2;
    let h = false;
    let g = 0;
    if (driver.riding && (rider.at.x - e.x) ** 2 + (rider.at.z - e.z) ** 2 < 2025) {
      E.x = rider.at.x;
      E.z = rider.at.z;
      E.yaw = rider.speed > 0.5 ? Math.atan2(rider.velocity.x, -rider.velocity.z) : rider.yaw;
      E.speed = rider.speed;
      list[d++] = E;
    }
    for (let i = 0; i < d; i++) {
      const mover = list[i];
      if (mover === e.mover || (mover.kind === 'rider' ? mover !== E : !mover.solid)) {
        continue;
      }
      const x = mover.x - e.x;
      const z = mover.z - e.z;
      const d = x * sin + z * cos;
      const _ = -x * cos + z * sin;
      const v = mover.kind !== 'rider' && mover.kind !== 'person' && mover.kind !== 'cyclist';
      const y = !v;
      if (d < e.length / 2) {
        if (
          y &&
          t < 1.2 &&
          d > -e.length / 2 &&
          Math.abs(_) < width + mover.halfWidth + (mover.kind === 'rider' ? 0.22 : 0.1)
        ) {
          D = true;
          return -3;
        }
        if (d < -0.5) {
          continue;
        }
      }
      if (mover.kind === 'parked' && mover.speed === 0 && Math.abs(_) > width + mover.halfWidth) {
        continue;
      }
      h ||= (fn14(e, p), true);
      const cos2 = Math.cos(mover.yaw - e.yaw);
      const sin2 = Math.sin(mover.yaw) * mover.speed;
      const S = -Math.cos(mover.yaw) * mover.speed;
      const C = cos2 > 0.7 || mover.speed < 0.3;
      if (v) {
        const drive = drives.get(mover);
        if (
          (mover.speed > 1.5 && cos2 < 0.7) ||
          (drive && e.route.includes(drive.route[0])) ||
          (e.waited > 7 && mover.speed < 0.2 && mover.kind !== 'parked' && !(drive && drive.parked > 0))
        ) {
          continue;
        }
        const halfLength = Math.max(0, mover.halfLength - mover.halfWidth);
        const a = width + mover.halfWidth + 0.1;
        for (let i = 0; i < Math.min(p, 9); i++) {
          let o = false;
          for (let e = -1; e <= 1 && !o; e++) {
            const t = mover.x + Math.sin(mover.yaw) * halfLength * e - list2[i];
            const s = mover.z - Math.cos(mover.yaw) * halfLength * e - list3[i];
            o = t * t + s * s < a * a;
          }
          if (o) {
            if (i > 0 || t > 0.3) {
              g = Math.min(
                g,
                fn12(
                  t,
                  Math.max(0.1, i * roadUsersNumber5 - mover.halfWidth * 0.8),
                  Math.max(0, mover.speed * cos2),
                  1.2,
                  0.6,
                ),
              );
            } else if (e.waited < 8) {
              g = Math.min(g, -2);
            }
            break;
          }
        }
        continue;
      }
      const T = width + mover.halfWidth + (mover.kind === 'rider' ? 0.75 : mover.kind === 'person' ? 0.5 : 0.35);
      for (let i = 0; i < p; i++) {
        const n = C ? 0 : Math.min(3.2, (i * roadUsersNumber5) / Math.max(t, 2.2));
        let i2 = false;
        for (let t = +!!C; t < (C ? 2 : 3) && !i2; t++) {
          const a = C ? 0 : Math.max(0, n + (t - 1) * 0.7);
          const o = mover.x + sin2 * a - list2[i];
          const s = mover.z + S * a - list3[i];
          i2 = o * o + s * s < T * T;
        }
        if (!i2) {
          continue;
        }
        const a = Math.max(0.1, i * roadUsersNumber5 - 0.6);
        const speed = C ? mover.speed * cos2 : 0;
        D = true;
        g = Math.min(g, fn12(t, a, speed, mover.kind === 'rider' ? (C ? 4 : 2.6) : 1.8, C ? 1.2 : 0.3));
        break;
      }
    }
    return g;
  }
  function fn14(who, t) {
    const route = who.route;
    const slope = who.slope() * 0.8;
    let i = 0;
    let x = who.s + who.nose;
    let off = who.off;
    z.piece = route[0] === who.piece ? who.at.piece : 0;
    for (let s = 0; s < t; s++, x += roadUsersNumber5) {
      while (x > route[i].length && i < route.length - 1) {
        x -= route[i++].length;
        z.piece = 0;
      }
      route[i].path.at(x, off, z);
      off += clamp(who.offTo - off, -slope * roadUsersNumber5, slope * roadUsersNumber5);
      list2[s] = z.x;
      list3[s] = z.z;
    }
  }
  function berth(e, t, n) {
    const r = (t.width - e.width) / 2;
    const i = Math.max(0, r + t.left);
    return n < 0 ? i : Math.max(-i, Math.min(Math.max(0, r + t.right), t.share - e.width / 2));
  }
  function fn15(runner, t, n, i, a) {
    const piece = runner.piece;
    runner.changed = Math.max(0, runner.changed - a);
    if (piece.bend || runner.siren) {
      runner.offTo = 0;
      return;
    }
    if (runner.use === 'bike') {
      runner.offTo =
        i && t > -22 ? Math.max(0, piece.width / 2 - 0.45) : clamp(runner.seed - 0.5, -0.3, 0.3) * piece.width * 0.5;
      return;
    }
    const berth2 = berth(runner, piece, -1);
    const berth3 = berth(runner, piece, 1);
    if (!(
      i ||
      (driver.riding && Math.cos(rider.yaw - runner.yaw) > 0.6 && t >= 0 && t < runner.length + 6 && Math.abs(n) < 4)
    )) {
      runner.side = 0;
      runner.offTo = clamp((runner.seed - 0.5) * 0.5 * (runner.width < 2.1), -berth2, berth3);
      return;
    }
    const l = n + runner.off;
    if (!runner.side || (t < -14 && Math.abs(l - runner.off) > 1.4)) {
      runner.side = Math.abs(l - runner.off) > 0.9 ? (l > runner.off ? -1 : 1) : berth3 >= berth2 * 0.8 ? 1 : -1;
    }
    runner.offTo = runner.side > 0 ? berth3 : -berth2;
  }
  function fn16(runner, t, n) {
    const x = runner.x - t.x;
    const z = runner.z - t.z;
    const sin = Math.sin(t.yaw);
    const cos = -Math.cos(t.yaw);
    const s = x * sin + z * cos;
    const c = -x * cos + z * sin;
    const piece = runner.piece;
    if (s < -8 || s > 85 || Math.abs(c) > 11 || piece.bend || Math.cos(runner.yaw - t.yaw) < 0.7) {
      return roadUsersNumber4;
    }
    const lane = t.lane;
    if (piece.rank === lane.rank && piece.use === lane.use) {
      fn18(runner, true);
      if (runner.piece === piece) {
        runner.offTo = berth(runner, piece, 1);
      }
      return roadUsersNumber4;
    }
    runner.offTo = piece.rank > lane.rank ? -berth(runner, piece, -1) : berth(runner, piece, 1);
    return n > 5 ? -1.4 : roadUsersNumber4;
  }
  function fn17(who) {
    for (const t of who.lane.on) {
      if (t !== who && t.s > who.s - who.tail - 14 && t.s < who.s + who.nose + 3 && t.speed > 0.5) {
        return false;
      }
    }
    return true;
  }
  function fn18(who, n = false) {
    const piece = who.piece;
    if (
      piece.bend ||
      who.changed > 0 ||
      piece.length - who.s < (n ? 14 : 22) ||
      (who.speed < 0.8 && who.waited < 1 && !n) ||
      who.claims.length
    ) {
      return;
    }
    const a = n ? 1.2 : 3;
    if (who.speed < 2) {
      for (const zip of piece.on) {
        if (zip !== who && zip.s > who.s && zip.s - zip.tail - who.s - who.nose < 4.5) {
          return;
        }
      }
    }
    for (const n of lanes.of(piece.edge.index)) {
      if (n.dir !== piece.dir || n.use !== 'car' || Math.abs(n.rank - piece.rank) !== 1) {
        continue;
      }
      const x = who.s * (n.length / piece.length);
      let o = true;
      for (const who2 of n.on) {
        const s = who2.s - x;
        if (
          s > -(who2.nose + who.tail + a + Math.max(0, who2.speed - who.speed) * 2.5) &&
          s <
            who2.tail +
              who.nose +
              a +
              Math.max(0, who.speed - who2.speed) * 0.8 +
              Math.max(0, who.speed - who2.speed) ** 2 / 6
        ) {
          o = false;
          break;
        }
      }
      if (!o) {
        continue;
      }
      if (driver.riding) {
        const x = rider.at.x - who.x;
        const z = rider.at.z - who.z;
        const sin = Math.sin(who.yaw);
        const cos = -Math.cos(who.yaw);
        const c = x * sin + z * cos;
        const l = -x * cos + z * sin;
        if (c > -who.length - rider.speed * 2 && c < who.length + 4 && l * (n.rank < piece.rank ? 1 : -1) > -0.5) {
          continue;
        }
      }
      z.piece = 0;
      n.path.at(x, 0, z);
      const fx = who.fx - z.x;
      const fz = who.fz - z.z;
      const sin = Math.sin(z.yaw);
      const cos = -Math.cos(z.yaw);
      doMovers(piece.on, who);
      who.route.length = 1;
      who.route[0] = n;
      n.on.push(who);
      who.s = x + fx * sin + fz * cos;
      who.off = -fx * cos + fz * sin;
      who.at.piece = 0;
      who.changed = 6;
      who.signal = n.rank < piece.rank ? 1 : -1;
      plan(who);
      return;
    }
  }
  const driver = {
    think,
    plan,
    drives,
    berth,
    siren: null,
    riding: false,
    honk: () => {},
    lead: null,
    forget(who) {
      for (let count = who.claims.length - 1; count >= 0; count--) {
        fn6(who, count);
      }
      if (who.route.length) {
        doMovers(who.route[0].on, who);
      }
      who.route.length = 0;
      if (who.mover) {
        drives.delete(who.mover);
      }
    },
  };
  return driver;
}
