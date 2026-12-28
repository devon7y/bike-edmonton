// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { shaders } from '../controls.ts';
import { riderPose } from '../../rider/pose.ts';
import { Stream as Stream3 } from './chase.ts';
import { act, doEyes, eyes, stream as stream7 } from './eyes.ts';
import { Stream } from './look-around.ts';
import { Stream as Stream6 } from './hand.ts';
import { Stream as Stream2, lens } from './saddle.ts';
import { smoothstep } from './maths.ts';
import { Stream as Stream4 } from './above.ts';
import { makeView, viewOf, viewOf2 } from './view.ts';
import { Stream as Stream5 } from './hold.ts';

const systemNumber = 0.7;
const systemNumber2 = 1.6;
const systemNumber3 = 0.62;
const stream = new Stream();
const stream2 = new Stream2();
const stream3 = new Stream3();
const stream4 = new Stream4();
const stream5 = new Stream5();
const stream6 = new Stream6();
const view = makeView();
const view2 = makeView();
const vector3 = new Vector3();
let systemValue = null;
let systemNumber4 = 0;
let now = 0;
let systemFlag = true;
let systemFlag2 = false;
export const system = {
  name: 'camera',
  eyes: true,
  start(ctx) {
    doEyes(ctx);
    stream.start(ctx);
    stream6.start(ctx.renderer.domElement, () => shaders.photo);
    ctx.bus.on('jump', () => {
      systemFlag = true;
    });
    ctx.bus.on('view', (view) => {
      ctx.rider.view = view;
    });
    const option = ctx.options.get('film');
    if (option) {
      ctx.bus.on('shown', () => {
        act.play(JSON.parse(option));
      });
    }
    window.__shots = Object.assign(act, {
      lens,
      eyes,
    });
  },
  frame(e, ctx) {
    doSystem(ctx);
    const camera = ctx.camera;
    const r = systemValue !== null && !systemFlag && camera.position.distanceToSquared(vector3) > 0.0025;
    if (systemFlag) {
      stream.reset();
      stream3.reset(riderPose);
      stream2.reset(riderPose);
      stream5.reset();
      stream4.reset();
    }
    let i = systemFlag || ctx.clock.now < now;
    systemFlag = false;
    now = ctx.clock.now;
    stream.update(e, Math.abs(ctx.rider.speed) * (systemValue === 'walk' ? 3 : 1));
    if (stream7.film && !shaders.photo && stream7.update(ctx, riderPose, e)) {
      i = true;
    }
    const a = systemOf(ctx);
    const o = a !== systemValue;
    if (o) {
      if (systemValue === 'take') {
        stream4.release(ctx);
      }
      if (a === 'photo') {
        stream6.enter(riderPose, vector3, eyes.own, camera.fov);
      }
      view.at.copy(camera.position);
      view.turn.copy(camera.quaternion);
      view.fov = camera.fov;
      if (a !== 'photo' && systemValue !== 'photo') {
        stream.reset();
      }
    }
    const s = systemOf2(ctx, a, e, o || i);
    if (o) {
      systemNumber4 = +(
        systemValue !== null &&
        !i &&
        a !== 'chase' &&
        systemValue !== 'chase' &&
        a !== 'take' &&
        systemValue !== 'take' &&
        a !== 'film' &&
        systemValue !== 'film' &&
        view.at.distanceTo(s.at) < systemNumber2 &&
        ctx.world.sees(view.at, s.at) >= 1
      );
      if (!systemNumber4) {
        i = true;
      }
      systemValue = a;
    }
    viewOf2(view2, s);
    if (systemNumber4 > 0) {
      systemNumber4 = Math.max(0, systemNumber4 - e / systemNumber);
      const t = 1 - smoothstep(0, 1, systemNumber4);
      view2.at.lerpVectors(view.at, s.at, t);
      view2.turn.slerpQuaternions(view.turn, s.turn, t);
      view2.fov = view.fov + (s.fov - view.fov) * t;
    }
    const distanceTo = camera.position.distanceTo(view2.at);
    doSystem2(ctx, view2);
    vector3.copy(view2.at);
    eyes.at = r ? 'other' : a;
    eyes.own = a === 'saddle' && systemNumber4 < 0.3 && (!r || distanceTo < systemNumber3);
    if (i) {
      ctx.picture.cut?.();
    }
  },
};
function doSystem(ctx) {
  const rider = ctx.rider;
  const n = riderPose;
  if (!(!systemFlag2 && n.at.lengthSq() > 0)) {
    systemFlag2 = true;
    n.at.copy(rider.at);
    n.yaw = n.heading = rider.yaw;
    n.pitch = rider.pitch;
    n.lean = rider.lean;
    n.steer = rider.steer;
    n.speed = rider.speed;
    n.crank = rider.crank;
    n.effort = +!!rider.pedalling;
    viewOf(n.turn, rider.yaw, rider.pitch, rider.lean);
  }
}
function systemOf(ctx) {
  if (shaders.photo) {
    return 'photo';
  }
  if (stream7.film) {
    const borrowed = stream7.borrowed;
    return borrowed === 'bars' ? 'saddle' : (borrowed ?? 'film');
  }
  const { state, view } = ctx.rider;
  return state === 'inside'
    ? 'walk'
    : riderPose.mount >= 0 && (riderPose.mount < 0.97 || state === 'docking') && state !== 'riding'
      ? 'take'
      : state === 'walking'
        ? 'walk'
        : view === 'chase'
          ? state === 'mounting'
            ? 'take'
            : 'chase'
          : 'saddle';
}
function systemOf2(ctx, t, n, r) {
  const i = riderPose;
  switch (t) {
    case 'chase':
      if (r) {
        stream3.reset(i);
      }
      stream3.update(ctx, i, stream, n);
      return stream3.view;
    case 'take':
      if (r) {
        stream4.reset();
      }
      stream4.update(ctx, i, n);
      return stream4.view;
    case 'walk':
      if (r) {
        stream5.reset();
      }
      stream5.update(ctx, i, stream, n);
      return stream5.view;
    case 'film':
      return stream7.view;
    case 'photo':
      stream6.update(ctx, i);
      return stream6.view;
    default:
      if (r) {
        stream2.reset(i);
      }
      stream2.update(ctx, i, stream, n, ctx.camera.aspect);
      return stream2.view;
  }
}
function doSystem2(ctx, view) {
  const camera = ctx.camera;
  camera.position.copy(view.at);
  camera.quaternion.copy(view.turn);
  if (Math.abs(camera.fov - view.fov) > 0.005) {
    camera.fov = view.fov;
    camera.updateProjectionMatrix();
  }
}
