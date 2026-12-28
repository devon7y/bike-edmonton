// @ts-nocheck
import { graphOf } from '../../core/graph.ts';
import { makeYaw } from '../../street/lanes.ts';
import { Pose } from '../pose.ts';
import { Scenes, clamp, scenesOf, yawTo } from './scenes.ts';

const driver = {
  posts: [27, 30, 24, 33, 21, 36, 40, 18],
  berth: 1.4,
  pace: 2.3,
  early: 2.3,
  shout: 1.6,
  patience: 11,
  again: 540,
};
const walkersOf = (e, v) => {
  const v2 = Math.max(v, 8.5);
  const r = 1.3;
  const i = (v2 - v) / r;
  const a = v * i + (r * i * i) / 2;
  return e <= 0 ? 0 : e < a ? (Math.sqrt(v * v + 2 * r * e) - v) / r : i + (e - a) / v2;
};
export function makeWalkers(x) {
  const { rider, ctx } = x;
  const graph = ctx.world.graph;
  const yaw = makeYaw();
  let a = null;
  let o = false;
  let now = 0;
  let station = null;
  let l = 4;
  function fn(lent, r, i, x2, z, c, u) {
    let text = 'posted';
    let f = 0;
    let p = 0;
    let m = true;
    let sin = Math.sin(c);
    let fz = -Math.cos(c);
    const _ = Math.sign((i - z) * sin - (r - x2) * fz) || 1;
    return {
      get phase() {
        return text;
      },
      step(r) {
        f += r;
        const walker = lent.walker;
        const v = x.v;
        if (!walker) {
          return !lent.lost;
        }
        const y = v > 1.5 && Math.abs(scenesOf(c, yawTo(x.fx, x.fz))) < 0.35;
        if (y) {
          x2 = rider.at.x;
          z = rider.at.z;
          sin = x.fx;
          fz = x.fz;
        }
        const b = (walker.x - rider.at.x) * sin + (walker.z - rider.at.z) * fz;
        const x3 = ((walker.z - z) * sin - (walker.x - x2) * fz) * _;
        const S = walkersOf(b, v);
        const C = Math.max(0, x3 - driver.berth) / driver.pace;
        if (text === 'posted') {
          if (rider.state === 'riding' && x.moved > 3 && (b < 5 || x3 < 0.4 || x3 > 13 || (v > 2 && !y))) {
            return false;
          }
          if (
            (y || (v > 0.8 && x.moved < 6 && Math.abs(scenesOf(c, yawTo(x.fx, x.fz))) < 1.3)) &&
            S < C + driver.early &&
            b > 5
          ) {
            text = 'out';
            f = 0;
            lent.act(undefined);
          } else if (f > 1 && !y) {
            lent.act(Pose.Phone);
          }
          return true;
        }
        if (text === 'out' || text === 'said') {
          const clamp2 = clamp(driver.berth - x3, -9, 2.5);
          const fz2 = -fz * _;
          const sin2 = sin * _;
          const x2 = walker.x + fz2 * clamp2;
          const z = walker.z + sin2 * clamp2;
          m = b > -1 && (m ? Math.abs(clamp2) > 0.12 : clamp2 > 0.3 || clamp2 < -0.7);
          if (m) {
            lent.go(x2, z, text === 'said' ? 1.8 : driver.pace);
          } else {
            lent.stay();
          }
          lent.faceTo(rider.at.x, rider.at.z);
          lent.watch();
          if (text === 'out') {
            p = v > 3 && !y ? p + r : 0;
            if (b < 1.5 || p > 1.6) {
              return false;
            }
            if (!m) {
              lent.act(Pose.Shrug, 0.6);
            }
            if ((y || v < 1.5) && (S < driver.shout || (b < 7 && v > 2.5))) {
              lent.act(Pose.Shrug, 1);
              if (lent.say('say_walking')) {
                text = 'said';
                f = 0;
                o = true;
              }
            } else if (f > 7) {
              return false;
            }
          } else if (f > 1.5 && (b < -3 || v < 0.5) && !x.traffic(walker.x, walker.z, 12)) {
            text = 'leaving';
            f = 0;
            lent.act(undefined);
            lent.lookAway();
            const t = -u * _;
            const x2 = walker.x - fz * t;
            const z = walker.z + sin * t;
            const open = x.open(walker.x, walker.z, x2, z);
            const x3 = open ? x2 : walker.x + fz2 * Math.max(0, l);
            const z2 = open ? z : walker.z + sin2 * Math.max(0, l);
            lent.go(x3, z2, 1.5);
            lent.face(yawTo(x3 - walker.x, z2 - walker.z));
          } else if (f > 2.2) {
            lent.act(Pose.Stand, 0.3);
          }
          return f < 12;
        }
        return f < 9 && lent.away(lent.part.x, lent.part.z) > 0.6;
      },
      end() {
        lent.end();
      },
    };
  }
  function fn2(t) {
    if (
      !graph.nearest(t.x, t.z, 40, yaw, (edge) => edge.bikes && !edge.tunnel && edge.lanesForward + edge.lanesBack > 0)
    ) {
      return false;
    }
    const edge = graph.edges[yaw.edge];
    const s = yaw.s;
    const s2 = yaw.offset >= 0;
    const c = edge.lanesBack === 0 ? 1 : edge.lanesForward === 0 ? -1 : s2 ? 1 : -1;
    const z = graphOf(edge, c) * c;
    const f = s2 ? 1 : -1;
    for (const t of [f, -f]) {
      for (const post of driver.posts) {
        const y = s + post * c;
        if (y < 3 || y > edge.length - 3) {
          continue;
        }
        const z2 = t * (edge.width / 2 + 0.7);
        graph.at(yaw.edge, y, z, yaw);
        const x2 = yaw.x;
        const z3 = yaw.z;
        const yaw2 = c > 0 ? yaw.yaw : yaw.yaw + Math.PI;
        graph.at(yaw.edge, y, z + Math.sign(z2 - z) * (driver.berth + 0.1), yaw);
        const x3 = yaw.x;
        const z4 = yaw.z;
        graph.at(yaw.edge, y, z2, yaw);
        if (!(Math.abs(z2 - z) < 2 || !x.open(yaw.x, yaw.z, x3, z4))) {
          l = Math.abs(z2 - z) - driver.berth;
          a = fn(
            Scenes.at(x, yaw.x, yaw.z, yawTo(x3 - yaw.x, z4 - yaw.z), {
              female: false,
              reach: 5,
              doing: Pose.Phone,
            }),
            yaw.x,
            yaw.z,
            x2,
            z3,
            yaw2,
            Math.abs(-t * (edge.width / 2 + 1) - z),
          );
          return true;
        }
      }
    }
    return false;
  }
  function fn3(n) {
    if (x.road.edge < 0 || x.v < 2.5) {
      return false;
    }
    const edge = graph.edges[x.road.edge];
    const yawTo2 = yawTo(x.fx, x.fz);
    const v = x.v;
    const cos = Math.cos(x.road.yaw - yawTo2);
    if (Math.abs(cos) < 0.94 || edge.bridge || edge.tunnel) {
      return false;
    }
    const d = edge.width / 2 + 1 + Math.abs(x.road.offset);
    const fn2 = (t, n, r, i) => {
      const a = Math.abs(i);
      const o = (a - driver.berth) / driver.pace;
      const c = r / v - o - driver.early;
      const l = (a - driver.berth) / a;
      return a > 2 && a < 9 && c > 0.2 && c < 3 && x.open(t, n, t + x.fz * i * l, n - x.fx * i * l) ? 4 - c : 0;
    };
    const p = x.find((walker, index, r) =>
      x.female(walker) || index < 8 || index > 60 ? 0 : fn2(walker.x, walker.z, index, r),
    );
    if (p) {
      l = Math.abs(x.aside(p.x, p.z)) - driver.berth;
      a = fn(Scenes.of(x, p), p.x, p.z, rider.at.x, rider.at.z, yawTo2, d);
      return true;
    }
    if (!n) {
      return false;
    }
    const offset = -x.road.offset * Math.sign(cos);
    for (let n = Math.max(32, v * 4.6); n < v * 6 + 34; n += 2.5) {
      for (const r of [1, -1]) {
        const offset2 = offset + r * (edge.width / 2 + 0.8);
        const c = 1 - driver.berth / Math.abs(offset2);
        const y = rider.at.x + x.fx * n - x.fz * offset2;
        const z = rider.at.z + x.fz * n + x.fx * offset2;
        if (!(
          Math.abs(offset2) < 2 ||
          x.under(y, z) !== 'walk' ||
          !x.open(y, z, y + x.fz * offset2 * c, z - x.fx * offset2 * c)
        )) {
          l = Math.abs(offset2) - driver.berth;
          a = fn(
            Scenes.at(x, y, z, yawTo2 - (r * Math.PI) / 2, {
              female: false,
              reach: 8,
            }),
            y,
            z,
            rider.at.x,
            rider.at.z,
            yawTo2,
            d,
          );
          return true;
        }
      }
    }
    return false;
  }
  function fn4() {
    let station = null;
    let r = 14;
    for (const station2 of ctx.world.stations) {
      const n = x.far(station2.x, station2.z);
      if (n < r) {
        r = n;
        station = station2;
      }
    }
    return station;
  }
  return {
    expect(station2) {
      station = station2;
      if (station2 && x.now - x.voice.heardAt('say_walking') > driver.again) {
        o = false;
      }
    },
    get pending() {
      return !o && x.rode < 35;
    },
    get speaking() {
      return a !== null && a.phase !== 'leaving';
    },
    get phase() {
      return a?.phase ?? 'none';
    },
    step(n) {
      if (a) {
        if (a.step(n)) {
          return;
        }
        a.end();
        a = null;
        now = x.now + 0.8;
      } else if (!(o || x.now < now)) {
        now = x.now + 0.35;
        if (rider.state === 'walking' || rider.state === 'mounting' || (rider.state === 'above' && station)) {
          const station2 = station ?? fn4();
          if (station2 && !fn2(station2)) {
            now = x.now + 2;
          }
        } else if (rider.state === 'riding' && x.moved > 3) {
          fn3(x.moved > driver.patience);
        }
      }
    },
    drop() {
      a?.end();
      a = null;
    },
  };
}
