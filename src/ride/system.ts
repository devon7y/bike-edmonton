// @ts-nocheck
import { Euler } from 'three/webgpu';
import { STEP } from '../core/lift.ts';
import './none.ts';
import { kindsOf3 } from '../tricks/kinds.ts';
import { doControls3 } from './controls.ts';
import { Bike } from './bike.ts';
import { makeSeen, stations, stationsOf2 } from './stations.ts';
import { tuningList, tuningOf, tuningOf2 } from './tuning.ts';
import { riderPose } from '../rider/pose.ts';
import { drawInput, inputOf, out } from './input.ts';
import { Turning } from './turning.ts';
import { Way } from './way.ts';
import { doKeys2, doKeys3 } from './keys.ts';
import { graphOf, graphOf2, graphOf3 } from '../core/graph.ts';
import { laneGraphOf } from './lane-graph.ts';
import { clamp, easeShare, smoothstep, wrapAngle } from '../core/maths.ts';
import { OnFoot } from './on-foot.ts';
import { stream, stream2 } from './moves.ts';
import { dockMovesNumber } from './dock-moves.ts';

let ctx;
let page;
let driver;
let systemValue;
let moves;
let movers;
const systemNumber = -0.13;
const systemNumber2 = 6.5;
const systemNumber3 = 5.2;
const systemNumber4 = 6.5;
const systemNumber5 = 0.7;
const systemNumber6 = 0.9;
const systemNumber7 = 3.6;
const systemThing = new Turning();
const seen = makeSeen();
const seen2 = makeSeen();
const systemTable = {
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
};
const runner = {
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  pitch: 0,
  lean: 0,
  bars: 0,
  crank: 0,
  give: 0,
  front: 0,
  rear: 0,
};
const euler = new Euler(0, 0, 0, 'YXZ');
let systemFlag = false;
let systemFlag2 = false;
let systemNumber8 = 0;
let systemNumber9 = 0;
let systemNumber10 = 0;
let systemFlag3 = false;
let side = 1;
let systemFlag4 = false;
let footDown = 1;
let systemNumber11 = 0;
let foot = 1;
let systemNumber12 = 0;
let text = null;
let systemValue2 = null;
let systemValue3 = null;
let systemNumber13 = 0;
let station = null;
let systemFlag5 = true;
let waits = false;
let waits2 = false;
let systemFlag6 = false;
let state = 'riding';
let systemFlag7 = false;
let systemFlag8 = false;
let systemFlag9 = false;
const ground = (x, z) => ctx.world.footing(x, z, ctx.world.groundY(x, z) + 0.4, systemTable2).y;
const systemTable2 = {
  y: 0,
  surface: 'ground.asphalt',
  kind: 'road',
  nx: 0,
  ny: 1,
  nz: 0,
};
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
let systemFlag10 = true;
export const system = {
  name: 'ride',
  eyes: true,
  start(e) {
    ctx = e;
    stationsOf2(ctx.world);
    stations.ground = ground;
    movers = ctx.movers.add('rider');
    movers.halfLength = 0.9;
    movers.halfWidth = 0.32;
    movers.height = 1.8;
    const posts = (e, t) => stations.push(e, t);
    page = new Bike(
      ctx.world,
      {
        before: (e, t) => moves.before(e, t),
        after: (e, t) => moves.after(e, t),
        met: (e) => moves.met(e),
        shock: () => moves.shock(),
        knock: (e) => moves.knock(e),
        reset: () => moves?.reset(),
        get turn() {
          return moves.turn;
        },
        get drag() {
          return moves.drag - moves.help;
        },
        get steerShare() {
          return moves.steerShare;
        },
        get drive() {
          return moves.drive;
        },
        get upright() {
          return moves.upright;
        },
        get reach() {
          return moves.reach;
        },
      },
      movers,
      posts,
    );
    moves = kindsOf3(ctx, page);
    page.bumped = (strength, mover) =>
      ctx.bus.send('bump', {
        strength,
        mover,
      });
    driver = new Way(ctx.world, (e, t, n, r) => ctx.movers.near(e, t, n, r), movers, posts);
    systemValue = new OnFoot(ctx.world, movers, posts);
    doKeys2(ctx);
    ctx.bus.on('jump', ({ x, z, yaw, y }) => {
      if (
        !systemFlag8 &&
        (stations.update(x, z),
        doSystem2(x, z, yaw, y),
        (riderPose.mount = -1),
        (riderPose.leftOn = false),
        (systemValue3 = null),
        (foot = 1),
        ctx.rider.state !== 'above' && (ctx.rider.state = 'riding'),
        !systemFlag9 && ctx.rider.state === 'above' && !ctx.options.shot)
      ) {
        const station = systemOf2(x, z);
        if (station) {
          doSystem6(station);
        }
      }
    });
    ctx.bus.on('map.fly', ({ phase }) => {
      systemFlag7 = true;
      if (phase !== 'street') {
        if (!waits2) {
          const state2 = ctx.rider.state;
          state = state2 === 'inside' || state2 === 'walking' ? state2 : 'riding';
          if (state2 === 'mounting') {
            doSystem14();
          }
          if (state2 === 'docking' || systemFlag2) {
            stations.skip = stations.skipAt = -1;
            systemFlag2 = systemFlag3 = false;
            riderPose.mount = -1;
          }
          page.speed = 0;
          page.settle();
          doSystem();
          riderPose.waits = state === 'riding';
        }
        waits2 = true;
        ctx.rider.state = 'above';
        doControls3('ride', null);
        text = null;
      } else {
        waits2 = riderPose.waits = false;
        doSystem24();
      }
    });
    ctx.bus.on('map.pick', ({ station: station2, spot, walks }) => {
      const station3 = ctx.world.stations[station2] ?? spot;
      if (station3) {
        station = station3;
        systemFlag5 = false;
        if (walks) {
          riderPose.waits = waits = false;
          systemFlag6 = true;
          doSystem5(station3);
        } else {
          doSystem6(station3);
        }
      }
    });
    let n = false;
    ctx.bus.on('shown', () => {
      n = true;
    });
    if (typeof document !== 'undefined') {
      document.addEventListener(
        'pointerdown',
        (event) => {
          if (n && event.pointerType === 'touch' && ctx.rider.state === 'mounting') {
            systemFlag = true;
          }
        },
        {
          capture: true,
          passive: true,
        },
      );
    }
    ctx.bus.on('shown', () => {
      if (!systemFlag7 && waits2) {
        systemNumber8 = -99;
      }
    });
    riderPose.shown = !ctx.options.shot || ctx.options.get('ride') === '1' || ctx.options.get('rider') !== null;
  },
  step() {
    const { rider } = ctx;
    const t = STEP;
    if (systemFlag11) {
      systemFlag11 = false;
      systemOf();
    }
    doSystem();
    systemValue.keep();
    stations.update(
      rider.state === 'inside' || rider.state === 'walking' ? systemValue.at.x : page.at.x,
      rider.state === 'inside' || rider.state === 'walking' ? systemValue.at.z : page.at.z,
    );
    if (!systemFlag5 && waits2 && waits && station && ctx.world.settled(60)) {
      systemFlag5 = true;
      doSystem6(station);
    }
    if (!systemFlag5 && waits2 && systemFlag6 && station && ctx.world.settled(60)) {
      systemFlag5 = true;
      const i = seen.i;
      stations.sunlit(station, ctx.sky.sunDir, seen);
      if (seen.i !== i) {
        doSystem5(station);
      }
      doSystem10();
    }
    if (waits2 && systemNumber8 === -99 && !ctx.options.shot) {
      if (systemFlag7) {
        systemNumber8 = 0;
      } else if (ctx.clock.now > 0.4) {
        systemNumber8 = 0;
        waits2 = riderPose.waits = false;
        doSystem24();
      }
    }
    for (let t = inputOf(); t !== undefined; t = inputOf()) {
      if (rider.state !== 'above') {
        if (t === 'use') {
          doSystem21();
        } else if (t === 'recover') {
          doSystem22();
        } else if (t === 'bell') {
          if (rider.state !== 'inside') {
            ctx.bus.send('bell', undefined);
          }
        } else {
          rider.view = rider.view === 'bars' ? 'chase' : 'bars';
          ctx.bus.send('view', rider.view);
        }
      }
    }
    switch (rider.state) {
      case 'riding':
        doSystem23(t);
        break;
      case 'mounting':
        doSystem13(t);
        break;
      case 'docking':
        doSystem17(t);
        break;
      case 'walking':
        if (systemNumber8 >= 0) {
          systemNumber8 += t;
          if (systemNumber8 > systemNumber5 || out.go > 0) {
            doSystem11();
          }
        } else {
          systemValue.step(t, out);
        }
        break;
      case 'inside':
        systemValue.step(t, out);
        if (systemValue3 && tuningOf(systemValue3, systemValue.at.x, systemValue.at.z) < -0.75) {
          doSystem19();
        }
    }
    if ((systemNumber12 -= t) <= 0) {
      systemNumber12 = 0.12;
      doSystem20();
    }
    doSystem25(rider.state === 'walking' || rider.state === 'inside');
    const n = +(
      (!(systemFlag2 && foot !== side) &&
        (rider.state !== 'riding' ||
          (Math.abs(page.speed) < (systemFlag2 ? 1.1 : 0.7) && page.effort < 0.15 && !out.lift && !page.airborne))) ||
      page.speed < -0.05
    );
    const r = n ? 10 : 9;
    systemNumber11 += ((n - footDown) * r * r - 2 * r * systemNumber11) * t;
    footDown = clamp(footDown + systemNumber11 * t, 0, 1);
    if (footDown < 0.04) {
      foot = systemFlag2 ? side : 1;
    }
    movers.x = page.at.x;
    movers.y = page.at.y;
    movers.z = page.at.z;
    movers.yaw = page.yaw;
    movers.speed = rider.state === 'riding' || rider.state === 'docking' ? page.speed : 0;
    movers.braking = page.braking > 0.3;
    movers.solid = rider.state !== 'above' && rider.state !== 'inside';
  },
  frame(e) {
    if (systemFlag11) {
      systemOf();
    }
    systemFlag11 = true;
    doSystem26(ctx.clock.blend);
    riderPose.air += (+!!ctx.rider.airborne - riderPose.air) * easeShare(0.07, e);
  },
};
let systemFlag11 = true;
const systemOf = () =>
  typeof document !== 'undefined' &&
  doKeys3(ctx, ctx.rider.state !== 'above' && (!ctx.options.shot || ctx.options.get('ride') === '1'));
function doSystem() {
  runner.x = page.at.x;
  runner.y = page.at.y;
  runner.z = page.at.z;
  runner.yaw = page.yaw;
  runner.pitch = page.pitch;
  runner.lean = page.lean;
  runner.bars = page.bars;
  runner.crank = page.crank;
  runner.give = page.give;
  runner.front = page.turned.front;
  runner.rear = page.turned.rear;
}
function doSystem2(x, z, yaw, y) {
  page.place(x, z, yaw, y);
  driver.forget();
  footDown = 1;
  systemNumber9 = 0;
  systemFlag2 = false;
  doSystem();
}
function doSystem3(x, z, yaw) {
  systemFlag8 = true;
  ctx.bus.send('jump', {
    x,
    z,
    yaw,
  });
  systemFlag8 = false;
}
function doSystem4(station) {
  stations.update(station.x, station.z);
  stations.sunlit(station, ctx.sky.sunDir, seen);
  doSystem8(station);
  doSystem7();
}
function doSystem5(station) {
  doSystem4(station);
  doSystem9();
  ctx.rider.state = 'above';
  waits2 = true;
  doSystem3(systemValue.at.x, systemValue.at.z, systemValue.yaw);
  doSystem26(1);
}
function doSystem6(station) {
  stations.update(station.x, station.z);
  const t = (e, t, n, r) => page.fits(e, t, n, r);
  const n = laneGraphOf(ctx.world, station, ctx.sky.sunDir, t) ??
    graphOf3(ctx.world, station.x, station.y, station.z, station.yaw, t) ?? {
      x: station.x,
      y: station.y + 0.3,
      z: station.z,
      yaw: station.yaw,
    };
  waits2 = waits = riderPose.waits = true;
  ctx.rider.state = 'above';
  state = 'riding';
  systemFlag6 = false;
  Object.assign(seen, {
    station: station.index,
    i: 0,
    x: n.x,
    y: n.y,
    z: n.z,
    yaw: n.yaw,
  });
  systemFlag10 = false;
  const r =
    riderPose.mount < 0 &&
    Math.hypot(n.x - page.at.x, n.z - page.at.z) < 0.05 &&
    Math.abs(wrapAngle(n.yaw - page.yaw)) < 0.01;
  if (!r) {
    riderPose.mount = -1;
    riderPose.leftOn = false;
    systemValue3 = null;
    foot = 1;
    doSystem2(n.x, n.z, n.yaw, n.y);
  }
  page.settle(n.y);
  page.speed = 0;
  doSystem();
  if (!r) {
    doSystem3(n.x, n.z, n.yaw);
  }
  doSystem26(1);
}
function doSystem7() {
  const sin = Math.sin(seen.yaw);
  const cos = -Math.cos(seen.yaw);
  const n = 1.9;
  const r = -0.75 * side;
  const thing = seen.x - sin * n - cos * r;
  const x = seen.z - cos * n + sin * r;
  systemFlag2 = systemFlag3 = false;
  doSystem2(seen.x, seen.z, seen.yaw, seen.y + 0.1);
  systemValue.stand(thing, x, seen.yaw + side * 0.5, seen.y + 0.3);
  ctx.rider.state = 'walking';
  systemValue3 = null;
  riderPose.leftOn = false;
}
function doSystem8(station) {
  const outward = stations.outward(station);
  const edge = ctx.world.graph.edges[station.edge];
  side = 1;
  if (!edge) {
    return;
  }
  const x = seen.x + Math.sin(outward) * 3;
  const z = seen.z - Math.cos(outward) * 3;
  if (!ctx.world.graph.nearest(x, z, 40, on, (t) => t.index === station.edge)) {
    return;
  }
  const a = on.offset > 0 ? 1 : -1;
  side =
    wrapAngle(
      ((edge.lanesForward && edge.lanesBack ? a : graphOf2(edge, seen.yaw, on.yaw)) > 0 ? on.yaw : on.yaw + Math.PI) -
        seen.yaw,
    ) >= 0
      ? 1
      : -1;
}
function doSystem9() {
  stream.begin(seen, side, ground);
  stream.step(0);
  riderPose.mount = 0;
  riderPose.side = side;
  riderPose.bayX = seen.x;
  riderPose.bayY = seen.y;
  riderPose.bayZ = seen.z;
  riderPose.bayYaw = seen.yaw;
  doSystem12(stream.bike);
  page.speed = 0;
  doSystem();
}
function doSystem10() {
  const station = ctx.world.stations[seen.station];
  for (let i = 1; i <= 2; i++) {
    const n = seen.i + side * i;
    if (n >= 0 && n < stations.count(station)) {
      stations.fill(station, n, false);
    }
  }
}
function doSystem11() {
  const station = ctx.world.stations[seen.station];
  ctx.rider.state = 'mounting';
  stations.skip = seen.i;
  stations.skipAt = seen.station;
  doSystem10();
  stations.fill(station, seen.i, false);
  doSystem9();
  systemNumber8 = 0;
  systemNumber13 = 0;
  systemFlag4 = false;
  systemFlag10 = false;
}
function doSystem12(bike) {
  const speed =
    (Math.hypot(bike.x - page.at.x, bike.z - page.at.z) / STEP) *
    (Math.sin(bike.yaw) * (bike.x - page.at.x) - Math.cos(bike.yaw) * (bike.z - page.at.z) < 0 ? -1 : 1);
  page.at.set(bike.x, bike.y, bike.z);
  page.yaw = bike.yaw;
  page.pitch = bike.pitch;
  page.lean = bike.lean;
  page.bars = bike.steer;
  page.crank = bike.crank;
  if (Math.abs(speed) < 6) {
    page.speed = speed;
    page.turned.front += (speed * STEP) / 0.34;
    page.turned.rear += (speed * STEP) / 0.34;
  }
}
function doSystem13(e) {
  if (!systemNumber13) {
    systemNumber13 = 1;
    ctx.bus.send('dock.take', {
      station: seen.station,
    });
  }
  if (drawInput(out)) {
    systemFlag4 = true;
  }
  stream.rate += (((systemFlag4 && out.go > 0) || systemFlag ? 3 : 1) - stream.rate) * easeShare(0.15, e);
  stream.step(e);
  doSystem12(stream.bike);
  systemNumber8 += e;
  riderPose.mount = clamp(stream.t / dockMovesNumber, 0, 0.999);
  if (stream.done) {
    systemFlag = false;
    doSystem14();
  }
}
function doSystem14() {
  const { x, z, yaw, y } = stream.bike;
  riderPose.mount = -1;
  stations.skip = stations.skipAt = -1;
  ctx.rider.state = 'riding';
  page.place(x, z, yaw, y + 0.1);
  page.crank = stream.bike.crank;
  footDown = 1;
  foot = side;
  page.lean = 0;
  systemNumber10 = 0;
  systemNumber9 = systemNumber7;
  const station = ctx.world.stations[seen.station];
  if (station && station.edge >= 0) {
    const edge = ctx.world.graph.edges[station.edge];
    if (edge && ctx.world.graph.nearest(x, z, 30, on, (e) => e.index === station.edge)) {
      const a = Math.cos(on.yaw - yaw) >= 0 ? 1 : -1;
      const yaw2 = a > 0 ? on.yaw : on.yaw + Math.PI;
      const outward = stations.outward(station);
      const c = on.offset * a + (seen.x - x) * Math.cos(yaw2) + (seen.z - z) * Math.sin(yaw2);
      const l = Math.sin(outward) * Math.cos(yaw2) - Math.cos(outward) * Math.sin(yaw2) > 0 ? 1 : -1;
      driver.lead(edge.index, a, l > 0 ? Math.max(graphOf(edge, a), c + 2.7) : Math.min(graphOf(edge, a), c - 2.7));
    }
  }
}
function doSystem15() {
  Object.assign(seen, seen2);
  doSystem16();
  stations.skip = seen.i;
  stations.skipAt = seen.station;
  stream2.begin(seen, side, ground);
  systemFlag2 = true;
  systemFlag3 = false;
  systemThing.start(
    {
      x: page.at.x,
      z: page.at.z,
      yaw: page.yaw,
    },
    stream2.bike,
    page.speed,
  );
  doControls3('ride', null);
  text = null;
}
function doSystem16() {
  side = wrapAngle(page.yaw - seen.yaw) >= 0 ? 1 : -1;
}
function doSystem17(e) {
  if (!systemFlag3) {
    const t = systemThing.step(e);
    page.speed = systemThing.speed;
    page.at.x = systemThing.x;
    page.at.z = systemThing.z;
    page.yaw = systemThing.yaw;
    page.lean +=
      (clamp(Math.atan((systemThing.bend * systemThing.speed * systemThing.speed) / 9.81), -0.3, 0.3) - page.lean) *
      easeShare(0.12, e);
    const n = (((stream2.bike.crank - page.crank) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (n < 6.2) {
      page.crank += Math.min(n * easeShare(0.3, e), 5 * e);
    }
    page.bars +=
      ((t ? 0 : clamp(Math.atan(systemThing.bend * 1.12), -0.6, 0.6) * smoothstep(0.1, 0.5, systemThing.speed)) -
        page.bars) *
      easeShare(t ? 0.06 : 0.1, e);
    page.braking = 0.25;
    page.effort = 0;
    page.settle(page.at.y + 0.2);
    page.turned.front += (systemThing.speed * e) / 0.34;
    page.turned.rear += (systemThing.speed * e) / 0.34;
    if (!t || footDown < 0.985 || Math.abs(page.bars) > 0.012 || (n > 0.04 && n < 6.2)) {
      if (t) {
        page.speed = 0;
      }
      return;
    }
    systemFlag3 = true;
    systemFlag2 = false;
    systemNumber8 = 0;
    ctx.rider.state = 'docking';
    riderPose.side = side;
    riderPose.bayX = seen.x;
    riderPose.bayY = seen.y;
    riderPose.bayZ = seen.z;
    riderPose.bayYaw = seen.yaw;
    stream2.begin(seen, side, ground);
    doSystem12(stream2.bike);
    page.speed = 0;
    doSystem();
    return;
  }
  stream2.step(e);
  doSystem12(stream2.bike);
  riderPose.mount = clamp(stream2.t / dockMovesNumber, 0, 0.999);
  if (!stream2.done) {
    return;
  }
  stations.fill(ctx.world.stations[seen.station], seen.i, true);
  stations.skip = stations.skipAt = -1;
  ctx.bus.send('dock.return', {
    station: seen.station,
  });
  riderPose.mount = -1;
  const side2 = side;
  doSystem7();
  side = side2;
  systemNumber8 = -1;
}
function doSystem18(e) {
  const sin = Math.sin(e.yaw);
  const cos = -Math.cos(e.yaw);
  const r = tuningOf2(e, page.at.x, page.at.z) >= 0 ? 1 : -1;
  systemTable.yaw = wrapAngle(e.yaw + (Math.sin(page.yaw - e.yaw) >= 0 ? 1 : -1) * (Math.PI / 2));
  for (let i = 0; i < 8; i++) {
    const a = (i & 1 ? -r : r) * (e.width / 2 + 1.25 + (i & 2 ? 0.9 : 0));
    const o = i & 4 ? 1.7 : 0.75;
    systemTable.x = e.x - sin * o - cos * a;
    systemTable.z = e.z - cos * o + sin * a;
    systemTable.y = ground(systemTable.x, systemTable.z);
    if (page.fits(systemTable.x, systemTable.z, systemTable.yaw, systemTable.y)) {
      break;
    }
  }
  riderPose.leftOn = true;
  riderPose.left.set(systemTable.x, systemTable.y, systemTable.z);
  riderPose.leftYaw = systemTable.yaw;
  systemValue3 = e;
  state = 'riding';
  systemValue.stand(e.x + sin * 0.55, e.z + cos * 0.55, e.yaw, (e.y ?? ctx.world.groundY(e.x, e.z)) + 0.4);
  page.speed = 0;
  moves.reset();
  ctx.rider.state = 'inside';
  text = null;
  doControls3('ride', null);
}
function doSystem19() {
  systemValue3 = null;
  riderPose.leftOn = false;
  doSystem2(systemTable.x, systemTable.z, systemTable.yaw, systemTable.y + 0.2);
  foot = 1;
  ctx.rider.state = 'riding';
  systemNumber10 = 0;
  doSystem3(systemTable.x, systemTable.z, systemTable.yaw);
}
function doSystem20() {
  const { state } = ctx.rider;
  const { at } = page;
  let text2 = null;
  let at2 = '';
  systemValue2 = null;
  if (state === 'riding' && !systemFlag2 && !page.airborne && Math.abs(page.speed) < systemNumber3) {
    for (const e of tuningList) {
      if (Math.abs(e.x - at.x) > 6 || Math.abs(e.z - at.z) > 6) {
        continue;
      }
      const i = tuningOf(e, at.x, at.z);
      if (i > -2.6 && i < 0.3 && Math.abs(tuningOf2(e, at.x, at.z)) < e.width / 2 + 1.4) {
        systemValue2 = e;
        text2 = 'enter';
        at2 = e.name;
      }
    }
    const e = seen.station >= 0 && Math.hypot(at.x - seen.x, at.z - seen.z) < 9 && !systemFlag10;
    if (!text2 && !e && stations.find(at.x, at.z, systemNumber2, false, seen2)) {
      text2 = 'dock';
      at2 = ctx.world.stations[seen2.station].name;
    }
  } else if (
    state === 'walking' &&
    systemNumber8 < 0 &&
    stations.find(systemValue.at.x, systemValue.at.z, 3.1999999999999997, true, seen2)
  ) {
    text2 = 'take';
    at2 = ctx.world.stations[seen2.station].name;
  } else if (state === 'inside' && systemValue3 && tuningOf(systemValue3, systemValue.at.x, systemValue.at.z) < 2.2) {
    text2 = 'leave';
    at2 = systemValue3.name;
  }
  text = text2;
  doControls3(
    'ride',
    text2 === null
      ? null
      : {
          text:
            text2 === 'dock'
              ? 'Dock the bike'
              : text2 === 'take'
                ? 'Take a bike'
                : text2 === 'enter'
                  ? 'Go in'
                  : 'Back to the bike',
          at: at2,
        },
  );
}
function doSystem21() {
  const { state } = ctx.rider;
  if (state === 'mounting') {
    if (systemNumber8 > 0.3) {
      for (let i = 0; i < 1200 && !stream.done; i++) {
        stream.step(1 / 120);
      }
      doSystem14();
      doSystem();
      doSystem3(page.at.x, page.at.z, page.yaw);
    }
  } else if (text === 'dock') {
    doSystem15();
  } else if (text === 'enter' && systemValue2) {
    doSystem18(systemValue2);
  } else if (text === 'leave') {
    doSystem19();
  } else if (text === 'take') {
    Object.assign(seen, seen2);
    doSystem8(ctx.world.stations[seen.station]);
    doSystem11();
  }
}
function doSystem22() {
  const { state } = ctx.rider;
  if (state === 'inside') {
    doSystem19();
    return;
  }
  if (state !== 'riding') {
    return;
  }
  const t = graphOf3(ctx.world, page.at.x, page.at.y, page.at.z, page.yaw, (e, t, n, r) => page.fits(e, t, n, r));
  if (t) {
    doSystem2(t.x, t.z, t.yaw, t.y);
    doSystem3(t.x, t.z, t.yaw);
  }
}
function doSystem23(e) {
  if (systemFlag2) {
    doSystem17(e);
  } else {
    if (systemNumber9 > 0) {
      if (drawInput(out)) {
        systemNumber10 += e;
        if (systemNumber10 > systemNumber6) {
          systemNumber9 -= e;
          out.go = 0.55;
          if (page.speed > 3.6) {
            systemNumber9 = 0;
          }
        }
        driver.step(e, page, out);
        page.step(e, out, driver.help);
        out.go = 0;
        return;
      }
      if (out.steer !== 0 || out.brake > 0 || out.go > 0) {
        systemNumber9 = 0;
      }
    }
    if (text === 'enter' && systemValue2 && Math.cos(page.yaw - systemValue2.yaw) > 0.8 && page.speed < 3) {
      driver.forget();
    } else {
      driver.step(e, page, out);
    }
    if (driver.hopeless) {
      driver.hopeless = false;
      doSystem22();
    } else {
      page.step(e, out, driver.help);
      if (!systemFlag10 && Math.hypot(page.at.x - seen.x, page.at.z - seen.z) > 11) {
        systemFlag10 = true;
      }
      if (out.go > 0 && systemValue2 && !page.airborne && page.speed < systemNumber4) {
        const x = page.at.x + Math.sin(page.yaw) * 0.9;
        const z = page.at.z - Math.cos(page.yaw) * 0.9;
        if (
          tuningOf(systemValue2, x, z) > -1.15 + 0.55 &&
          Math.abs(tuningOf2(systemValue2, x, z)) < systemValue2.width / 2 + 0.3 &&
          Math.cos(page.yaw - systemValue2.yaw) > 0.5
        ) {
          doSystem18(systemValue2);
        }
      }
    }
  }
}
function doSystem24() {
  systemFlag9 = true;
  if (systemFlag6) {
    systemFlag6 = false;
    doSystem11();
  } else {
    ctx.rider.state = state;
    if (state === 'walking') {
      systemNumber8 = -1;
    }
    systemNumber10 = 0;
    if (waits) {
      waits = false;
      systemNumber9 = systemNumber7;
    }
  }
}
function systemOf2(x, z) {
  let station = null;
  let distance = Infinity;
  for (const station2 of ctx.world.stations) {
    const distance2 = Math.hypot(station2.x - x, station2.z - z);
    if (distance2 < distance) {
      distance = distance2;
      station = station2;
    }
  }
  return station;
}
function doSystem25(e) {
  const rider = ctx.rider;
  if (e) {
    rider.at.copy(systemValue.at);
    rider.yaw = systemValue.yaw;
    rider.speed = systemValue.speed;
    rider.velocity.set(
      Math.sin(systemValue.yaw) * systemValue.speed,
      0,
      -Math.cos(systemValue.yaw) * systemValue.speed,
    );
    rider.pitch = rider.lean = rider.steer = rider.braking = 0;
    rider.pedalling = false;
    Object.assign(rider.footing, systemValue.under);
  } else {
    rider.at.copy(page.at);
    rider.yaw = page.yaw;
    rider.speed = page.speed;
    rider.pitch = page.pitch;
    rider.lean = page.lean + systemNumber * foot * footDown * +(rider.state === 'riding');
    rider.steer = page.bars;
    rider.velocity.set(
      Math.sin(page.yaw) * page.speed,
      page.away ? moves.up : page.rise,
      -Math.cos(page.yaw) * page.speed,
    );
    rider.crank = page.crank;
    rider.pedalling = page.effort > 0.1;
    rider.braking = page.braking;
    rider.rush = smoothstep(3.5, 11.5, Math.abs(page.speed));
    if (page.front.clear > 0.12 && page.rear.clear > 0.12) {
      rider.airborne = true;
    }
    Object.assign(rider.footing, page.rear.under);
  }
}
function doSystem26(blend) {
  const t = riderPose;
  const { state: state2 } = ctx.rider;
  const waits = state2 === 'walking' || state2 === 'inside' || (waits2 && !systemFlag6 && state !== 'riding');
  const fn = (t, n) => t + (n - t) * blend;
  if (waits) {
    const was = systemValue.was;
    const at = systemValue.at;
    t.at.set(fn(was.x, at.x), fn(was.y, at.y), fn(was.z, at.z));
    t.yaw = t.heading = was.yaw + wrapAngle(systemValue.yaw - was.yaw) * blend;
    t.pitch = t.lean = t.steer = t.balance = t.free = t.give = t.height = 0;
    t.speed = systemValue.speed;
    t.footDown = 1;
    t.foot = 1;
    t.effort = 0;
    t.turn.setFromEuler(euler.set(0, -t.yaw, 0));
    return;
  }
  t.at.set(fn(runner.x, page.at.x), fn(runner.y, page.at.y), fn(runner.z, page.at.z));
  t.yaw = t.heading = runner.yaw + wrapAngle(page.yaw - runner.yaw) * blend;
  t.pitch = fn(runner.pitch, page.pitch);
  const a = state2 === 'mounting' || (state2 === 'docking' && systemFlag3);
  const o = page.standing * page.effort * 0.055 * Math.sin(page.crank);
  t.lean =
    fn(runner.lean, page.lean) * (a ? 1 : 1 - footDown) +
    (a ? 0 : systemNumber * foot * footDown) -
    o +
    moves.look.at('rock', blend);
  t.steer = fn(runner.bars, page.bars) + moves.look.at('bar', blend);
  t.speed = page.speed;
  t.accel = page.accel;
  t.yawRate = page.yawRate;
  t.crank = fn(runner.crank, page.crank);
  t.effort = page.effort;
  t.standing = page.standing;
  t.footDown = footDown;
  t.foot = foot;
  t.wheelFront = fn(runner.front, page.turned.front);
  t.wheelRear = fn(runner.rear, page.turned.rear);
  t.give = fn(runner.give, page.give);
  t.balance = moves.look.at('lift', blend);
  t.free = moves.look.at('free', blend);
  t.height = page.airborne ? Math.max(0, t.at.y - page.rear.under.y) : 0;
  t.turn.setFromEuler(euler.set(t.pitch, -t.yaw, -t.lean));
  moves.look.tip(t.at, t.turn, blend);
}
