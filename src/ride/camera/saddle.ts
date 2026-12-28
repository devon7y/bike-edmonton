// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { partsTable3 } from '../../bike/parts.ts';
import { Chest, clamp, leanOf, mathsOf, mix, smoothNoise, smoothstep } from './maths.ts';
import { makeView, viewOf } from './view.ts';

const saddleTable = {
  x: 0.05,
  y: 1.475,
  z: 0.295,
};
const saddleTable2 = {
  x: partsTable3.at[0] + 0.07,
  y: partsTable3.at[1],
  z: partsTable3.at[2],
};
const saddle = 75;
const from = -0.205;
const saddleNumber = 1.55;
const saddleNumber2 = 104;
const saddleTable3 = {
  yaw: -0.016,
  roll: 0.018,
};
const saddleNumber3 = 0.3;
const saddleNumber4 = 0.13;
const reach = 1.15;
const saddleNumber5 = Math.PI / 180;
export const lens = {
  saddle,
};
export class Stream {
  view = makeView();
  chest = new Chest(2.1, 0.5, 0.055);
  alongX = new Chest(2.2, 0.85, 0.17);
  alongZ = new Chest(2.2, 0.85, 0.17);
  neck = new Chest(2.6, 0.9, 0.3);
  facing = 0;
  knocked = 0;
  slope = 0;
  lean = 0;
  lead = 0;
  rough = 1;
  bars = 0;
  trick = new Quaternion();
  wanted = new Quaternion();
  part = new Quaternion();
  seat = new Quaternion();
  body = new Quaternion();
  nose = 0;
  off = new Vector3();
  walk = new Vector3();
  pushX = 0;
  pushZ = 0;
  aspect = 0;
  asked = 0;
  fov = saddle;
  tip = from;
  narrow = 0;
  near = [];
  reset(e) {
    this.chest.rest();
    this.alongX.rest();
    this.alongZ.rest();
    this.neck.rest();
    this.facing = e.heading;
    this.slope = this.nose = e.pitch;
    this.lean = e.lean;
    this.lead = 0;
    this.pushX = this.pushZ = 0;
    this.bars = 0;
    this.trick.identity();
    this.body.identity();
  }
  fit(aspect) {
    this.aspect = aspect;
    this.asked = lens.saddle;
    this.narrow = clamp((1.3 - aspect) / 0.75, 0, 1);
    const t = saddleTable.z + 0.2 * this.narrow - saddleTable2.z;
    const n = saddleTable.y + 0.05 * this.narrow - saddleTable2.y;
    const mix2 = mix(from, -0.13, this.narrow);
    const i = t * Math.cos(mix2) - n * Math.sin(mix2);
    const a = (saddleTable2.x + saddleTable.x * (1 - this.narrow)) * 1.22;
    let o = Math.tan((lens.saddle / 2) * saddleNumber5);
    o = Math.max(o, a / i / aspect);
    o = Math.min(o, saddleNumber / aspect, Math.tan((saddleNumber2 / 2) * saddleNumber5));
    this.fov = (2 * Math.atan(o)) / saddleNumber5;
    this.tip = mix2 - Math.max(0, (saddle - this.fov) / 2) * saddleNumber5 * 0.95;
  }
  update(ctx, t, n, r, i) {
    if (i !== this.aspect || lens.saddle !== this.asked) {
      this.fit(i);
    }
    const now = ctx.clock.now;
    const { off, view } = this;
    const smoothstep2 = smoothstep(0.3, 7, Math.abs(t.speed)) * (1 - t.air);
    const effort = t.effort * smoothstep(0.2, 2, Math.abs(t.speed));
    this.slope = leanOf(this.slope, t.pitch, 0.2, r);
    this.lean = leanOf(this.lean, t.lean, 0.09, r);
    this.lead = leanOf(this.lead, clamp(t.yawRate * 0.13, -0.22, 0.22), 0.26, r);
    this.rough = leanOf(this.rough, saddleOf(ctx.rider.footing.surface), 0.15, r);
    this.bars = leanOf(this.bars, Math.min(0.15, 0.34 * Math.max(0, Math.abs(t.steer) - 0.05)), 0.2, r);
    viewOf(this.part, t.heading, t.pitch, t.lean).invert();
    this.wanted.multiplyQuaternions(this.part, t.turn).normalize();
    const u = 2 * Math.acos(Math.min(1, Math.abs(this.wanted.w)));
    this.late(this.body, 0.05, r);
    if (u < 0.0001) {
      this.wanted.identity();
    } else {
      this.wanted.slerp(this.part.identity(), 0.13 * (1 - smoothstep(0.6, 1.9, u)));
    }
    this.late(this.trick, 0.07, r);
    this.nose = clamp(leanOf(this.nose, t.pitch, 0.07, r), t.pitch - 0.16, t.pitch + 0.16);
    viewOf(this.seat, t.heading, this.nose, t.lean).multiply(this.body);
    const smoothstep3 = smoothstep(0.6, 1, t.free);
    const follow = this.chest.follow(t.at.y, r);
    const p = 0.0011 * smoothstep2 * this.rough;
    const m = 5 + 3 * smoothstep2;
    off
      .set(
        saddleTable.x * (1 - this.narrow) +
          0.011 * Math.sin(t.crank) * effort * (1 + t.standing) +
          p * 0.7 * smoothNoise(now, m * 1.1, 3),
        saddleTable.y +
          0.05 * this.narrow +
          0.07 * smoothstep3 +
          0.05 * t.standing +
          0.005 * Math.cos(2 * t.crank) * effort +
          p * (smoothNoise(now, m, 1) + 0.6 * smoothNoise(now, m * 1.9, 2)),
        saddleTable.z + 0.2 * this.narrow + 0.09 * smoothstep3 - 0.03 * t.standing,
      )
      .applyQuaternion(this.seat);
    view.at.copy(t.at).add(off);
    view.at.x += this.alongX.follow(t.at.x, r);
    view.at.y += follow;
    view.at.z += this.alongZ.follow(t.at.z, r);
    this.keepOut(ctx, t, r);
    const h = (0.35 + 0.65 * smoothstep2) * (1 - 0.5 * n.busy);
    const smoothstep4 = smoothstep(4, 30, t.height);
    const heading =
      n.yaw + this.lead + saddleTable3.yaw + h * (0.009 * smoothNoise(now, 0.45, 4) + 0.004 * smoothNoise(now, 1.3, 5));
    const pitch =
      this.slope * 0.8 * Math.cos(n.yaw) +
      n.pitch +
      this.tip -
      0.35 * this.lean * this.lean -
      this.bars +
      0.04 * smoothstep3 -
      0.3 * smoothstep4 -
      follow * 0.35 +
      h * (0.006 * smoothNoise(now, 0.6, 6) + 0.0025 * smoothNoise(now, 2.1, 7)) +
      0.8 * p * smoothNoise(now, m * 0.8, 8) +
      0.004 * Math.cos(2 * t.crank) * effort;
    const lean =
      this.lean * mix(0.33, 0.9, this.narrow) * Math.cos(n.yaw) +
      saddleTable3.roll +
      h * 0.005 * smoothNoise(now, 0.5, 9) +
      0.006 * Math.sin(t.crank) * effort;
    const b = mathsOf(t.heading - this.facing) - t.yawRate * r;
    this.facing = t.heading;
    if (Math.abs(b) > 0.006) {
      this.knocked += b;
    }
    viewOf(view.turn, t.heading + this.neck.follow(this.knocked, r), 0, 0)
      .multiply(this.trick)
      .multiply(viewOf(this.part, heading, pitch, lean));
    view.fov = this.fov;
  }
  late(e, t, n) {
    e.slerp(this.wanted, 1 - Math.exp(-n / t));
    const angleTo = e.angleTo(this.wanted);
    if (angleTo > 0.2) {
      e.rotateTowards(this.wanted, (angleTo - 0.2) * (1 - Math.exp(-n / 0.018)));
    }
  }
  keepOut(ctx, out, n) {
    const { at } = this.view;
    const walk = this.walk;
    let except;
    for (let i = 0, r = ctx.movers.near(out.at.x, out.at.z, 3, this.near); i < r; i++) {
      if (this.near[i].kind === 'rider') {
        except = this.near[i];
      }
    }
    saddleTable4.except = except;
    const outwards = this.outwards(ctx, out, saddleNumber3);
    const lean = outwards ? 0 : walk.x - at.x;
    const lean2 = outwards ? 0 : walk.z - at.z;
    const mix = lean * lean + lean2 * lean2 > this.pushX * this.pushX + this.pushZ * this.pushZ ? 0.06 : 0.35;
    this.pushX = leanOf(this.pushX, lean, mix, n);
    this.pushZ = leanOf(this.pushZ, lean2, mix, n);
    at.x += this.pushX;
    at.z += this.pushZ;
    if (!outwards && !this.outwards(ctx, out, saddleNumber4)) {
      at.x = walk.x;
      at.z = walk.z;
    }
  }
  outwards(ctx, out, n) {
    const { at } = this.view;
    const walk = this.walk;
    const x = at.x - out.at.x;
    const z = at.z - out.at.z;
    const s = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.12));
    let c = true;
    walk.copy(out.at);
    for (let i = 0; i < s; i++) {
      walk.x += x / s;
      walk.z += z / s;
      if (ctx.world.push(walk, n, saddleTable4)) {
        c = false;
      }
    }
    return c;
  }
}
const saddleTable4 = {
  reach,
};
function saddleOf(surface) {
  return surface.includes('setts')
    ? 5
    : surface.includes('gravel') || surface.includes('dirt') || surface.includes('rock')
      ? 3.5
      : surface.includes('brick') ||
          surface.includes('timber') ||
          surface.includes('grass') ||
          surface.includes('bluestone') ||
          surface.includes('steel')
        ? 2.4
        : surface.includes('Old') || surface.includes('Patch') || surface.includes('hex')
          ? 1.5
          : 1;
}
