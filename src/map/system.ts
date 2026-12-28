// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { Euler, Vector3 } from 'three/webgpu';
import { landingAt, landsOnStreets } from './landings.ts';
import { readiness, readinessValue } from '../core/readiness.ts';
import '../core/props/levels-of-detail.ts';
import '../places/lookup.ts';
import { riderPose } from '../rider/pose.ts';
import { shaders } from '../ride/controls.ts';
import { fogValue } from '../light/fog.ts';
import {
  Span,
  Square,
  flightMathsOf,
  flightMathsOf2,
  flightMathsOf5,
  flightMathsOf6,
  flightMathsOf8,
  flightMathsOf9,
  makeFlightMaths,
} from './flight-maths.ts';
import { FlightLens } from './flight-lens.ts';
import { CityMap } from './city-map.ts';
import { nearestDock, startPlaces } from '../places/start-places.ts';
import { topsOf, topsTable } from './tops.ts';
import { data } from '../places/all-data.ts';

const systemTable = {
  least: 9,
  more: 0.3,
};
const systemTable2 = {
  least: 6.4,
  more: 0.2,
};
const systemNumber = 19;
const pass = {
  share: 0.5,
  from: 25,
  to: 62,
  least: 0.015,
};
const prop = {
  height: 330,
  most: 60,
};
const clip = {
  place: edmonton.opening,
  seconds: 5.6,
  height: 300,
  low: 180,
  patience: 0.8,
  most: 40,
  dive: 2.4,
};
const systemList = [0, 30, 13];
const systemNumber2 = 0.5;
const systemNumber3 = 0.8;
const systemNumber4 = 2.4;
const systemNumber5 = 5;
const systemNumber6 = 3;
const systemTable3 = {
  from: 0.08,
  to: 0.56,
  in: 1.5,
};
const systemNumber7 = 3;
const systemNumber8 = 1.12;
const systemNumber9 = 0.6;
const systemNumber10 = 0.5;
const systemNumber11 = 0.78;
const height = 45;
const systemTable4 = {
  from: 700,
  to: 4400,
  share: 0.62,
};
const pass2 = {
  least: 0.03,
  longer: 1.35,
  most: 0.2,
  catches: 0.18,
  owes: 1.2,
};
const systemNumber12 = 0.08;
const systemNumber13 = 9000;
const systemNumber14 = 120000;
const systemText = 'Choose a place, or click anywhere. Scroll to come closer, drag to move.';
const systemText2 = 'Choose a place, or tap anywhere. Pinch to come closer, drag to move.';
const systemText3 = 'Aim with the left stick, A to land';
const systemList2 = [0, 0];
const systemTable5 = {
  ArrowUp: [250, -820],
  ArrowDown: [-250, 820],
  ArrowLeft: [-400, -120],
  ArrowRight: [400, 120],
};
export const system = makeSystem();
function makeSystem() {
  let ctx;
  let t = null;
  let list = [];
  let stations = [];
  let phase = 'street';
  let choosingStart = false;
  let openingFlight = false;
  let o = false;
  let stage = 0;
  let pressed = true;
  let l = false;
  let entry = {
    bx: 0,
    bz: 1,
    run: 1,
    reach: 1000,
    axis: null,
  };
  let out = topsTable;
  let f = 1 / 60;
  let owes = 0;
  let at = 0;
  const span = new Span();
  const square = new Square();
  const _ = new FlightLens();
  const eye = new Vector3();
  const y = makeFlightMaths();
  const b = makeFlightMaths();
  const x = makeFlightMaths();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const vector3 = new Vector3();
  const T = {
    x: 0,
    z: 0,
  };
  const E = {
    x: -1,
    y: -1,
  };
  let D = null;
  let O = 0;
  const k = 0.4;
  let clip2 = null;
  const fn = (pass) => 1 / (pass.least + pass.more * Math.max(0, square.length - systemNumber));
  let stage2 = 0;
  let at2 = 0;
  const fn2 = () => {
    const stage = stage2 < systemNumber6 ? (ctx.stage?.() ?? (ctx.whole() ? systemNumber6 : 0)) : systemNumber6;
    at2 = stage > stage2 ? at2 + 1 : 0;
    if (at2 >= systemNumber5) {
      stage2 = stage;
      at2 = 0;
    }
    return stage2 === systemNumber6;
  };
  const fn3 = () => ctx.camera.aspect || 1;
  function fn4() {
    const camera = ctx.camera;
    const rider = ctx.rider;
    if (camera.position.x === x.x && camera.position.y === x.y && camera.position.z === x.z) {
      y.x = rider.at.x - Math.sin(rider.yaw) * 3.2;
      y.z = rider.at.z + Math.cos(rider.yaw) * 3.2;
      y.y = rider.at.y + 1.75;
      y.yaw = rider.yaw;
      y.pitch = -0.06;
      y.roll = 0;
      y.fov = 58;
    } else {
      euler.setFromQuaternion(camera.quaternion, 'YXZ');
      y.x = camera.position.x;
      y.y = camera.position.y;
      y.z = camera.position.z;
      y.yaw = -euler.y;
      y.pitch = euler.x;
      y.roll = euler.z;
      y.fov = camera.fov;
    }
  }
  const I = makeFlightMaths();
  let te = false;
  function fn5(e) {
    if (phase !== 'down' || be || !te) {
      flightMathsOf(y, I);
      te = phase === 'down';
      return;
    }
    const t = span.at < 0.12 ? 1 : 1 - Math.exp(-e * (2 + 10 * (1 - Math.min(1, span.at * 2))));
    const yaw = I.yaw;
    I.x += (y.x - I.x) * t;
    I.y += (y.y - I.y) * t;
    I.z += (y.z - I.z) * t;
    I.yaw = yaw + Math.atan2(Math.sin(y.yaw - yaw), Math.cos(y.yaw - yaw)) * t;
    I.pitch += (y.pitch - I.pitch) * t;
    I.roll += (y.roll - I.roll) * t;
    I.fov += (y.fov - I.fov) * t;
    flightMathsOf(I, y);
  }
  let ne = false;
  function fn6(phase2) {
    if (phase2 !== phase) {
      phase = phase2;
      if (phase2 === 'down') {
        stage = stage2 = at2 = at3 = at = 0;
      }
      if (phase2 === 'above') {
        pressed = true;
        l = false;
        t?.say(
          ctx.rider.using === 'pad' ? systemText3 : matchMedia('(pointer: coarse)').matches ? systemText2 : systemText,
        );
      }
      if (phase2 === 'street') {
        ctx.eye = null;
        span.gather = 0.7;
        openingFlight = false;
        fn9();
      } else {
        ctx.eye = eye;
      }
      t?.show(phase2 !== 'street', phase2 === 'above');
      D = null;
      if (!(phase2 === 'street' && ne)) {
        ctx.bus.send('map.fly', {
          phase: phase2,
        });
      }
      ne = false;
    }
  }
  function fn7(x, z) {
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
    return ctx.world.graph.nearest(x, z, 40, on, (edge) => !edge.tunnel)
      ? {
          x: on.x,
          z: on.z,
          yaw: on.yaw,
        }
      : null;
  }
  function fn8() {
    const axis = fn7(y.x, y.z);
    const { state, view } = ctx.rider;
    const over = view === 'bars' && (state === 'riding' || riderPose.waits) ? systemNumber11 : 0;
    _.view(fn3(), b);
    entry =
      (openingFlight && axis ? flightMathsOf8(y, b, axis, y.yaw + Math.PI, out.at, over) : null) ??
      flightMathsOf9(y, b, axis, out.at, over);
    square.plan(y, b, entry);
  }
  let oe = false;
  let se = false;
  let at3 = 0;
  let le = 0;
  let yaw = NaN;
  let now = 0;
  let fe = false;
  let openingStation = null;
  let R = false;
  async function fn9() {
    if (!R) {
      R = true;
      try {
        out = await topsOf(ctx);
      } catch (error) {
        console.error('the roofs did not load', error);
      }
    }
  }
  function fn10() {
    fn4();
    eye.copy(ctx.rider.at);
    _.over(ctx.rider.at.x, ctx.rider.at.z);
    fn8();
    share = readiness.stands ? 1 : pass.share;
    fn6('up');
  }
  let share = 1;
  function fn11(e) {
    const least = readiness.stands ? 1 : pass.least + pass.share * (1 - flightMathsOf2(pass.from, pass.to, x.y - y.y));
    return (share += (least - share) * (1 - Math.exp(-e * 2.5)));
  }
  let ve = false;
  function fn12() {
    // There is no previous ride to return to until the first landing.
    if (choosingStart) return;
    if (phase === 'street') {
      fn10();
    } else if (phase === 'down') {
      if (square.q(span.at) > flightMathsOf5(height, b.y - y.y)) {
        fn6('up');
      } else {
        ve = ne;
      }
    } else {
      eye.copy(ctx.rider.at);
      be = true;
      fn6('down');
    }
  }
  function landAt(t) {
    if (phase === 'above') {
      if (choosingStart) {
        if (!shown) return;
        // The opening flight may need to re-issue the pick after warm-up.
        openingStation = t;
        choosingStart = false;
      }
      eye.set(t.x, t.y, t.z);
      if (openingFlight) {
        _.upright = fn3() < 1;
      }
      be = true;
      ctx.bus.send('map.pick', {
        station: t.index,
        spot: t,
      });
      fn6('down');
    }
  }
  let be = false;
  function fn14(t, n) {
    const camera = ctx.camera;
    const position = camera.position;
    vector3
      .set((t / innerWidth) * 2 - 1, 1 - (n / innerHeight) * 2, 0.5)
      .unproject(camera)
      .sub(position)
      .normalize();
    if (vector3.y > -0.012) {
      return false;
    }
    let a = Math.max(0, (out.highest - position.y) / vector3.y);
    const o = -position.y / vector3.y;
    if (out !== topsTable) {
      for (
        const e = Math.max(6, o / 900);
        a < o && !(out.at(position.x + vector3.x * a, position.z + vector3.z * a) > position.y + vector3.y * a);
        a += e
      ) {}
    }
    a = out === topsTable ? o : Math.min(a, o);
    T.x = position.x + vector3.x * a;
    T.z = position.z + vector3.z * a;
    return true;
  }
  function point(x, y) {
    E.x = x;
    E.y = y;
    _.leanX = (x / innerWidth) * 2 - 1;
    _.leanY = (y / innerHeight) * 2 - 1;
    const n = D;
    D =
      phase !== 'above' || !fn14(x, y)
        ? null
        : landsOnStreets(ctx.world)
          ? landingAt(ctx.world, T.x, T.z, '', n)
          : nearestDock(stations, T.x, T.z);
    if (D !== n) {
      O = 0;
    }
  }
  const hands = {
    point,
    pick(clientX, clientY) {
      point(clientX, clientY);
      if (D) {
        landAt(D);
      }
    },
    start(seen) {
      landAt(seen.station);
    },
    back() {
      if (phase === 'above' && !openingFlight) {
        fn12();
      }
    },
    drag(e, t, n, r) {
      if (phase !== 'above' || !fn14(e, t)) {
        return;
      }
      const x = T.x;
      const z = T.z;
      if (fn14(n, r)) {
        _.shift(Math.max(-600, Math.min(600, x - T.x)), Math.max(-600, Math.min(600, z - T.z)));
      }
      D = null;
      E.x = -1;
    },
    zoom(e, t, n) {
      if (phase === 'above') {
        _.zoom(e, fn14(t, n) ? T : null);
      }
    },
  };
  const fn15 = () => {
    if (openingFlight && shown && phase === 'down') {
      o = true;
    }
  };
  let shown = false;
  function De(event) {
    if (openingFlight && !ne && !choosingStart) {
      fn15();
    } else if (!(
      shaders.busy ||
      shaders.photo ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !ctx.ui ||
      event.target?.tagName === 'INPUT'
    )) {
      if (event.code === 'KeyM') {
        if (phase === 'street' ? ctx.rider.state === 'riding' : !openingFlight || ne) {
          fn12();
        }
      } else if (event.code === 'Escape') {
        if (phase !== 'street' && !openingFlight) {
          fn12();
        }
      } else if (event.code === 'Enter' || event.code === 'Space') {
        if (choosingStart) {
          if (shown && event.target?.tagName !== 'BUTTON') {
            t.land();
            event.preventDefault();
          }
          return;
        }
        if (phase === 'above' && event.target?.tagName !== 'BUTTON') {
          fn12();
        }
      } else if (phase === 'above' && event.code.startsWith('Arrow')) {
        _.shift(...(systemTable5[event.code] ?? systemList2));
      } else {
        return;
      }
      if (phase !== 'street') {
        event.preventDefault();
      }
    }
  }
  function fn16(e) {
    let gamepad = null;
    if (shaders.busy) {
      pressed = true;
      return;
    }
    for (const gamepad2 of navigator.getGamepads?.() ?? []) {
      if (gamepad2?.connected && gamepad2.mapping === 'standard') {
        gamepad = gamepad2;
        break;
      }
    }
    if (!gamepad) {
      pressed = false;
      return;
    }
    const fn = (e = 0) => (Math.abs(e) < 0.16 ? 0 : e);
    const i = fn(gamepad.axes[0]);
    const a = fn(gamepad.axes[1]);
    const o = fn(gamepad.axes[2]);
    const s = fn(gamepad.axes[3]);
    if (i || a) {
      if (!l) {
        l = true;
        E.x = innerWidth / 2;
        E.y = innerHeight / 2;
        t?.say(systemText3);
      }
      point(
        Math.min(innerWidth, Math.max(0, E.x + i * innerHeight * 0.6 * e)),
        Math.min(innerHeight, Math.max(0, E.y + a * innerHeight * 0.6 * e)),
      );
    }
    if (o || s) {
      _.shift((o * Math.cos(0.3) - s * Math.sin(0.3)) * 2600 * e, (o * Math.sin(0.3) + s * Math.cos(0.3)) * 2600 * e);
    }
    const pressed2 = gamepad.buttons[0]?.pressed ?? false;
    const pressed3 =
      (gamepad.buttons[8]?.pressed || gamepad.buttons[9]?.pressed || gamepad.buttons[1]?.pressed) ?? false;
    const pressed4 = pressed2 || pressed3;
    if (pressed4 && !pressed) {
      if (pressed2 && D) {
        landAt(D);
      } else {
        fn12();
      }
    }
    pressed = pressed4;
  }
  function fn17(at) {
    const value = flightMathsOf2(systemTable4.from, systemTable4.to, at);
    fogValue.value = 1 - systemTable4.share * value;
    readinessValue.value = value;
    const camera = ctx.camera;
    const near = at > 3 ? Math.min(14, Math.max(systemNumber12, at * 0.012)) : systemNumber12;
    const far = at > 3 ? systemNumber14 : systemNumber13;
    if (!(Math.abs(camera.near - near) < near * 0.02 && camera.far === far)) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }
  function fn18(t) {
    const camera = ctx.camera;
    camera.position.set(t.x, t.y, t.z);
    camera.quaternion.setFromEuler(euler.set(t.pitch, -t.yaw, t.roll, 'YXZ'));
    if (camera.fov !== t.fov) {
      camera.fov = t.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }
  return {
    name: 'map',
    eyes: true,
    async start(ctx2) {
      ctx = ctx2;
      const option = ctx2.options.get('ride');
      const c = ctx2.options.shot !== null || option === '1';
      if (c) {
        return;
      }
      fe = ctx2.options.get('hand') === '1';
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
      stations = ctx2.world.stations.filter((station) =>
        ctx2.world.graph.nearest(station.x, station.z, 60, on, (edge) => edge.bikes && !edge.tunnel),
      );
      list = startPlaces(data, stations, ctx2.world);
      const point = ctx2.options.get('fly')?.split(',');
      choosingStart = option !== 'back' && !point && !fe && ctx2.options.hud && list.length > 0;
      if (point) {
        clip2 = {
          place: point[0],
          seconds: Number(point[1]) || clip.seconds,
          pause: Number(point[2]) || 0,
        };
        await fn9();
      }
      const initial = list.find(start => start.place === (clip2?.place ?? clip.place)) ?? list[0];
      openingStation = initial?.station;
      t = new CityMap(ctx2.ui, list, hands, '© OpenStreetMap contributors');
      ctx2.bus.on('map.open', () => {
        if (phase === 'street') {
          fn10();
        } else {
          ve = ne;
        }
      });
      ctx2.bus.on('whole', () => {
        stage2 = systemNumber6;
      });
      ctx2.bus.on('shown', () => {
        shown = true;
        if (choosingStart) {
          t.offerStart(initial);
          t.show(true, true);
          fn9();
        }
        if (option !== 'back') {
          ctx2.bus.send('map.fly', {
            phase: 'above',
          });
        }
      });
      addEventListener('keydown', De);
      addEventListener('pointerdown', fn15);
      if (option === 'back') {
        fn9();
      } else {
        openingFlight = true;
        span.at = 1;
        if (openingStation) {
          eye.set(openingStation.x, openingStation.y, openingStation.z);
        }
        fn6('above');
        t.show(true, false);
      }
    },
    frame(n) {
      const o = fn19(n);
      if (!t) {
        const position = ctx.camera.position;
        fn17(position.y - ctx.world.groundY(position.x, position.z));
      } else {
        if (phase === 'street' && ve && ctx.rider.state === 'riding') {
          fn10();
        }
        ve &&= phase === 'down';
        if (phase === 'street') {
          if (ctx.camera.far !== systemNumber13) {
            fn17(0);
          }
        } else {
          if (openingFlight && !shown) {
            _.lens = 1;
          }
          fn4();
          fn5(o);
          be &&= (fn8(), false);
          if (phase === 'above' && shown) {
            if (openingFlight && !choosingStart) {
              if (openingStation) landAt(openingStation);
            } else {
              fn16(o);
            }
          }
          _.move(phase === 'above' ? o : 0);
          _.view(fn3(), b);
          if (phase === 'up') {
            if (span.move(1, fn(systemTable2), o * fn11(o))) {
              fn6('above');
            }
          } else if (phase === 'down' && (openingFlight ? fn21(o) : fn20(o))) {
            fn18(y);
            fn17(0);
            fn6('street');
            return;
          }
          flightMathsOf6(y, b, entry, square.q(span.at), x);
          if (at3) {
            fn23();
          }
          fn24(o);
          fn18(x);
          fn17(x.y - y.y);
          if (
            phase === 'down' &&
            !ne &&
            (!openingFlight || se) &&
            span.at < 0.2 &&
            x.y - y.y < systemNumber10 &&
            Math.hypot(x.x - y.x, x.z - y.z) < 1.2
          ) {
            ne = true;
            ctx.bus.send('map.fly', {
              phase: 'street',
            });
          }
          if (phase === 'above' && shown && (!openingFlight || choosingStart)) {
            t.flagsOver(ctx.camera, o, _.close);
            t.docksRound(E.x, E.y, ctx.camera, stations);
            if (D) {
              if (O < k && (O += o) >= k) {
                eye.set(D.x, D.y, D.z);
                ctx.eye = eye;
              }
              vector3.set(D.x, D.y, D.z).project(ctx.camera);
              t.pin(
                D,
                ctx.world.whereabouts(D.x, D.z).place,
                ((vector3.x + 1) / 2) * innerWidth,
                ((1 - vector3.y) / 2) * innerHeight,
              );
            } else {
              t.pin(null, '', 0, 0);
            }
          }
        }
      }
    },
  };
  function fn19(e) {
    const now2 = performance.now();
    const n = Math.min(1, (now2 - now) / 1000);
    now = now2;
    if (e <= 0 || clip2 || fe) {
      return e;
    }
    const least = Math.min(n, Math.max(pass2.least, f * pass2.longer));
    const owes2 = Math.min(owes, least * pass2.catches);
    f += (Math.min(n, pass2.most) - f) * 0.08;
    owes = Math.min(pass2.owes, owes + n - least - owes2);
    return least + owes2;
  }
  function fn20(e) {
    const t = !fn2() && stage < prop.most;
    if (t) {
      stage += e;
    }
    fn22(e, t && !stage2);
    return span.move(
      0,
      fn(systemTable),
      e,
      t ? square.share(flightMathsOf5(systemList[stage2] || prop.height, b.y - y.y)) : 0,
    );
  }
  function fn21(t) {
    if (clip2 && (!fn2() || (clip2.pause -= t) > 0)) {
      return false;
    }
    const n = fn2();
    if (n && !riderPose.waits && !ne && !oe && openingStation) {
      oe = true;
      ctx.bus.send('map.pick', {
        station: openingStation.index,
        spot: openingStation,
      });
    }
    const r = (se = n);
    const i = stage2 > 0;
    if (!i) {
      stage += t;
    }
    fn22(t, !i);
    at += t;
    span.gather = o
      ? 0.7
      : at < systemTable3.in
        ? systemTable3.from + (systemTable3.to - systemTable3.from) * flightMathsOf2(0, systemTable3.in, at)
        : i && stage > systemNumber7
          ? systemNumber9
          : 0.35;
    const a =
      (1 / (clip2?.seconds ?? clip.seconds)) * (r ? (o ? clip.dive : stage > systemNumber7 ? systemNumber8 : 1) : 1);
    const most = Math.min(clip.most, Math.max(0, (ctx.soon?.() ?? 0) - systemNumber4));
    const low = systemList[stage2] || clip.low + (clip.height - clip.low) * flightMathsOf2(2, 10, most);
    return span.move(
      0,
      a,
      t,
      r ? 0 : square.share(flightMathsOf5(low, b.y - y.y)),
      i ? systemNumber2 : Math.max(clip.patience, most * systemNumber3),
    );
  }
  function fn22(e, t) {
    if (t) {
      at3 += e * (1 - flightMathsOf2(0.01, 0.045, Math.abs(span.speed))) * Math.min(1, at3 * 0.5 + 0.05);
    }
  }
  function fn23() {
    const e = 0.55 * Math.sin(at3 * 0.05) * flightMathsOf2(0.4, 0.6, span.at);
    if (!e) {
      return;
    }
    const cos = Math.cos(e);
    const sin = Math.sin(e);
    const x2 = x.x - y.x;
    const z = x.z - y.z;
    x.x = y.x + x2 * cos - z * sin;
    x.z = y.z + x2 * sin + z * cos;
    x.yaw += e;
  }
  function fn24(e) {
    if (e > 0) {
      const angle = Number.isNaN(yaw) ? 0 : Math.atan2(Math.sin(x.yaw - yaw), Math.cos(x.yaw - yaw)) / e;
      le += (Math.max(-0.13, Math.min(0.13, angle * 0.22)) - le) * (1 - Math.exp(-e * 1.6));
      yaw = x.yaw;
    }
    x.roll -= le * Math.min(1, Math.max(0, (x.y - y.y - 8) / 60));
  }
}
