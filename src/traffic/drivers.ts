// @ts-nocheck
import { spacingOf } from './spacing.ts';
import { makePieces, piecesOf } from './pieces.ts';

const driversList = [24, 40];
const driversList2 = [75, 150];
export function makeDrivers({ ctx, lanes, driver, put, seen, remove }) {
  const { world, rider, clock, bus } = ctx;
  const { graph, signals } = world;
  const random = ctx.random('sirens');
  const on = {
    edge: 0,
    s: 0,
    offset: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    distance: 0,
  };
  const z = makePieces();
  const fn = (point) => point[0] + (point[1] - point[0]) * random();
  let g = fn(driversList);
  let siren = null;
  driver.lead = (siren, t) => {
    let n = null;
    let r = Infinity;
    for (const i of t) {
      const after = i.after;
      const a = after.path.n - 1;
      const distance = Math.hypot(after.path.x[a] - rider.at.x, after.path.z[a] - rider.at.z);
      const c = (siren.passed ? 0 : distance) + Math.abs(i.turn) * (siren.passed ? 60 : 25) + (after.of > 1 ? 0 : 35);
      if (c < r) {
        r = c;
        n = i;
      }
    }
    return n;
  };
  function fn2() {
    if (!graph.nearest(rider.at.x, rider.at.z, 30, on, (e) => lanes.of(e.index).some((lanes) => lanes.of > 1))) {
      return false;
    }
    let before =
      lanes
        .of(on.edge)
        .find(
          (e) =>
            e.use === 'car' &&
            e.of > 1 &&
            e.rank === 0 &&
            Math.cos((e.dir > 0 ? on.yaw : on.yaw + Math.PI) - rider.yaw) > 0.3,
        ) ?? lanes.of(on.edge).find((e) => e.use === 'car' && e.of > 1 && e.rank === 0);
    if (!before) {
      return false;
    }
    let s = before.dir > 0 ? on.s : before.edge.length - on.s;
    for (let i = 0; i < 9; i++) {
      for (let x = Math.min(before.length - 8, before.length); x > 8; x -= 12) {
        const c = i ? s + before.length - x : s - x;
        if (
          c < (rider.speed > 4 ? 75 : 120) ||
          c > 420 ||
          before.on.some((e) => e.s > x && e.s < x + 35 && e.speed < 6) ||
          (before.path.at(x, 0, z), seen(z.x, z.y, z.z))
        ) {
          continue;
        }
        const siren2 = put(before, x, spacingOf('emergency', random()), true);
        if (siren2) {
          siren = driver.siren = siren2;
          bus.send('siren', {
            mover: siren2.mover,
            on: true,
          });
          return true;
        }
      }
      if (i) {
        s += before.length;
      }
      let before2 = null;
      let u = 0.6;
      for (const before3 of lanes.into(before.from)) {
        const t = Math.abs(piecesOf(before.yawIn - before3.yawOut));
        if (before3.use === 'car' && before3.of > 1 && before3.rank === 0 && before3.edge !== before.edge && t < u) {
          u = t;
          before2 = before3;
        }
      }
      if (!before2) {
        return false;
      }
      before = before2;
    }
    return false;
  }
  return {
    call() {
      g = 0;
    },
    step(e) {
      if (siren && (!siren.live || driver.siren !== siren)) {
        siren = null;
        g = fn(driversList2);
      }
      if (!siren) {
        if ((g -= e) <= 0) {
          g = fn2() ? 1000000000 : 3;
        }
        return;
      }
      const x = siren.x - rider.at.x;
      const z = siren.z - rider.at.z;
      const distance = Math.hypot(x, z);
      if (distance < 16) {
        siren.passed = true;
      }
      if (siren.age > 45) {
        siren.passed = true;
      }
      let count = siren.route[0].length - siren.s;
      for (let e = 1; e < siren.route.length && count < 110; count += siren.route[e++].length) {
        const route = siren.route[e];
        if (route.bend) {
          signals.hold(route.at, route.before.edge.index, clock.now + count / Math.max(siren.speed, 6) + 1.5);
        }
      }
      if (
        ((siren.passed && distance > 230) || siren.age > 110 || siren.waited > 25) &&
        (!seen(siren.x, siren.y, siren.z) || distance > 600)
      ) {
        remove(siren);
      }
    },
  };
}
