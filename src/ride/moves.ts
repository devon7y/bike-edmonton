// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { eyes } from './camera/eyes.ts';
import { riderPose } from '../rider/pose.ts';
import { shot } from '../tricks/shot.ts';
import { sky } from '../rider/model.ts';
import { Stream } from './dock-moves.ts';
import { J } from './bones.ts';
import { clamp, mix } from './springs.ts';
import { Ride } from './body.ts';
import { Stance, doStance3 } from './stance.ts';
import { takesOf } from './moves-file.ts';

export const stream = new Stream();
export const stream2 = new Stream(true);
const quaternion = new Quaternion();
const vector3 = new Vector3();
const vector3_2 = new Vector3(0, 0.085, -0.095);
class Moves {
  eye = new Vector3();
  facing = new Vector3(0, 0, -1);
  glance = null;
  side = 1;
  J = null;
  takes = null;
  ride = new Ride();
  out = new Stance();
  sits = false;
  blinkAt = 2;
  seed = 1;
  fresh = true;
  wasOwn = false;
  given = {
    lean: 0,
    steer: 0,
    pitch: 0,
    speed: 0,
    accel: 0,
    yawRate: 0,
    crank: 0,
    effort: 0,
    standing: 0,
    footDown: 0,
    balance: 0,
    free: 0,
    air: 0,
    give: 0,
    side: 1,
  };
  extra = {
    braking: 0,
    height: 0,
    crouch: 0,
    slip: 0,
    weight: 0,
    tuck: 0,
    foot: 0,
    lift: 0,
    own: false,
    busy: false,
    look: 0,
    up: 0,
    now: 0,
  };
  async load(ctx) {
    this.takes = takesOf(await ctx.files.bytes('rider/moves.bin'));
    const { parent, rest, id, grips } = sky;
    this.J = new J({
      parent,
      rest,
      id,
      grips: [grips.l, grips.r].map((e) => ({
        point: e.point,
        axis: e.axis,
        fwd: e.ahead,
      })),
    });
    stream.prepare(this.J, this.takes);
    ctx.bus.on('jump', () => {
      this.fresh = true;
      this.sits = false;
    });
    ctx.bus.on('map.pick', () => {
      this.sits = false;
    });
  }
  frame(e, ctx) {
    const { J, takes, given, extra } = this;
    const { rider, clock } = ctx;
    if (!J || !takes) {
      return;
    }
    const stream3 =
      rider.state === 'mounting' || (rider.state === 'above' && riderPose.mount >= 0)
        ? stream
        : rider.state === 'docking'
          ? stream2
          : null;
    const waits = rider.state === 'above' && riderPose.waits && !stream3;
    const waits2 = waits && ctx.camera.position.distanceToSquared(riderPose.at) < 1600;
    if (rider.state === 'above' && this.sits && !waits2) {
      sky.root.visible = true;
      return;
    }
    this.sits = rider.state === 'riding' || waits;
    sky.root.visible = this.sits || stream3 !== null;
    if (!sky.root.visible) {
      this.fresh = true;
      return;
    }
    this.side = stream3 ? stream3.side : riderPose.foot;
    for (const e of movesList) {
      given[e] = riderPose[e];
    }
    given.side = this.side;
    if (stream3) {
      given.footDown = 1;
      given.crank = stream3.bike.crank;
      given.speed = 0;
      given.effort = 0;
      given.standing = 0;
    }
    const blend = clock.blend;
    extra.braking = rider.braking;
    extra.height = riderPose.at.y;
    extra.own = eyes.own;
    extra.now = clock.now;
    extra.crouch = shot.at('crouch', blend);
    extra.slip = shot.at('slip', blend);
    extra.weight = shot.at('weight', blend);
    extra.tuck = shot.at('tuck', blend);
    extra.foot = shot.at('foot', blend);
    extra.lift = shot.at('lift', blend);
    extra.busy = stream3 !== null || waits;
    extra.look = this.glance?.yaw ?? 0;
    extra.up = this.glance?.pitch ?? 0;
    if (stream3) {
      stream3.gaze(stream3.t, extra);
    }
    if (this.fresh) {
      this.ride.forget();
    }
    const frame = this.ride.frame(e, given, extra, J);
    if (stream3) {
      stream3.stance(mix(stream3.was, stream3.t, blend), J, takes, frame, riderPose.at, riderPose.turn, this.out);
    } else {
      this.out.copy(frame);
    }
    if (stream3 && extra.own) {
      this.out.mix(frame, 1, 0, 0, 0, 0);
    }
    if (extra.own !== this.wasOwn) {
      this.wasOwn = extra.own;
      if (!waits) {
        this.fresh = true;
      }
    }
    doStance3(this.out, J);
    this.face(J, clock.now);
    this.write(J);
    sky.show(ctx);
  }
  write(stance) {
    const { parent, rest, bones } = sky;
    const trunk = stance.trunk[0];
    sky.root.position.copy(riderPose.at);
    sky.root.quaternion.copy(riderPose.turn);
    for (let i = 0; i < bones.length; i++) {
      const parent2 = parent[i];
      const bone = bones[i];
      if (parent2 < 0) {
        bone.quaternion.copy(stance.turn[i]);
      } else {
        bone.quaternion.copy(stance.turn[parent2]).invert().multiply(stance.turn[i]);
      }
    }
    const parent2 = parent[trunk];
    bones[trunk].position.copy(stance.at[trunk]);
    if (parent2 >= 0) {
      bones[trunk].position.sub(rest[parent2]);
    }
    sky.root.updateMatrixWorld(true);
    sky.posed();
    if (this.fresh) {
      this.fresh = false;
      sky.jump();
    }
    const trunk2 = stance.trunk[5];
    this.eye
      .copy(vector3_2)
      .applyQuaternion(stance.turn[trunk2])
      .add(stance.at[trunk2])
      .applyQuaternion(riderPose.turn)
      .add(riderPose.at);
    this.facing.set(0, 0, -1).applyQuaternion(stance.turn[trunk2]).applyQuaternion(riderPose.turn);
  }
  face(stance, t) {
    quaternion.copy(stance.turn[stance.trunk[5]]);
    vector3.set(0, 0, -1).applyQuaternion(quaternion);
    const angle = Math.atan2(vector3.x, -vector3.z);
    const clamp2 = clamp(this.ride.goal - angle, -0.5, 0.5);
    sky.look(clamp2, clamp(-Math.asin(clamp(vector3.y, -1, 1)) * 0.6, -0.3, 0.3));
    if (t > this.blinkAt + 0.22 || t < this.blinkAt - 9) {
      this.seed = (this.seed * 16807) % 2147483647;
      this.blinkAt = t + 1.6 + 4.2 * (this.seed / 2147483647);
    }
    const i = (t - this.blinkAt) / 0.19;
    sky.blink(i > 0 && i < 1 ? Math.min(1, Math.sin(Math.PI * i ** 0.7) * 1.15) : 0);
  }
}
const movesList = [
  'lean',
  'steer',
  'pitch',
  'speed',
  'accel',
  'yawRate',
  'crank',
  'effort',
  'standing',
  'footDown',
  'balance',
  'free',
  'air',
  'give',
];
export const movesThing = new Moves();
