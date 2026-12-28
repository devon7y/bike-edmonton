// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { shot } from '../../tricks/shot.ts';
import { kindsOf2 } from '../../tricks/kinds.ts';
import { Yaw, clamp, leanOf, mathsOf, mix as mix2, smoothNoise, smoothstep } from './maths.ts';
import { makeView, viewOf3 } from './view.ts';

const chaseNumber = 3;
const from = 50;
const to = 56;
const chaseList = [0, 0.22, -0.22, 0.45, -0.45, 0.75, -0.75, 1.1, -1.1];
const chaseNumber2 = 0.3;
const chaseNumber3 = 0.35;
const value = 0.12;
const chaseNumber4 = 0.75;
const chaseNumber5 = 0.9;
const mix = 0.055;
export class Stream {
  view = makeView();
  yaw = new Yaw();
  round = new Yaw();
  reach = new Yaw();
  beside = new Yaw();
  y = 0;
  off = 0;
  drop = 0;
  lean = 0;
  far = 0;
  from = new Vector3();
  to = new Vector3();
  a = new Vector3();
  b = new Vector3();
  foot = {
    y: 0,
    surface: '',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  fresh = true;
  floor = 0;
  pace = 0;
  x = 0;
  z = 0;
  shut = 0;
  heading = 0;
  way = 1;
  long = 0;
  reset(e) {
    this.yaw.set(e.heading);
    this.heading = e.heading;
    this.y = e.at.y;
    this.round.set(0);
    this.reach.set(1);
    this.off = 0;
    this.drop = 0;
    this.lean = 0;
    this.far = 0;
    this.fresh = true;
    this.pace = smoothstep(3.5, 11.5, e.speed);
    this.x = e.at.x;
    this.z = e.at.z;
    this.shut = 0;
    this.beside.set(0);
    this.long = 0;
  }
  free(ctx, t, n, r) {
    const { from, a, b } = this;
    const sin = Math.sin(t);
    const cos = -Math.cos(t);
    const cos2 = -cos * chaseNumber2;
    const sin2 = sin * chaseNumber2;
    let sees = 1;
    for (let t = -1; t <= 1; t += 2) {
      a.set(from.x + cos2 * t, from.y, from.z + sin2 * t);
      b.set(from.x - sin * n + cos2 * t, from.y + r, from.z - cos * n + sin2 * t);
      const sees2 = ctx.world.sees(a, b);
      if (sees2 > 0.02) {
        sees = Math.min(sees, sees2);
      }
    }
    b.set(from.x - sin * n, from.y + r, from.z - cos * n);
    sees = Math.min(sees, ctx.world.sees(from, b));
    return sees >= 1 ? 1 : Math.max(value, sees - chaseNumber3 / n);
  }
  update(ctx, who, n, r) {
    this.pace = leanOf(this.pace, smoothstep(3.5, 11.5, who.speed), 0.4, r);
    const pace = this.pace;
    const a = Math.min(1, Math.abs(mathsOf(who.yaw - who.heading)) / 0.5 + Math.abs(who.balance));
    this.heading += mathsOf(who.heading - this.heading);
    const to2 = this.yaw.to(this.heading, mix2(3.6, 6.5, pace), r);
    this.y = leanOf(this.y, who.at.y, mix2(0.1, who.height > 2 ? 0.22 : 0.6, who.air), r);
    this.off = leanOf(this.off, Math.max(a, who.air), 0.3, r);
    this.drop = leanOf(this.drop, smoothstep(4, 30, who.height), 0.5, r);
    this.lean = leanOf(this.lean, who.lean, 0.2, r);
    this.far = leanOf(this.far, clamp(who.accel, -3, 3), 0.35, r);
    const s = chaseNumber + 1.1 * this.off + 5 * this.drop + 0.12 * this.far + 0.25 * pace;
    const clamp2 = clamp(n.pitch, -0.55, 0.9);
    const l = 0.41999999999999993 + 3.5 * this.drop - 1.9 * clamp2 - 0.55 * this.beside.value;
    this.x = leanOf(this.x, who.at.x, mix, r);
    this.z = leanOf(this.z, who.at.z, mix, r);
    const u = Math.abs(shot.at('lift', ctx.clock.blend)) > 0.3;
    const d = (kindsOf2()?.flipping ?? 0) > 0;
    this.long = u ? this.long + r : 0;
    const f = d || this.long > 0.9 ? 1 : 0;
    this.from.set(this.x, this.y + 1.3, this.z);
    if (f && this.beside.value < 0.02) {
      this.way = this.free(ctx, to2 + chaseNumber5, s, l) >= this.free(ctx, to2 - chaseNumber5, s, l) ? 1 : -1;
    }
    const to3 = this.beside.to(f * (1 - n.busy), d ? 9 : 3.6, r);
    const m = to2 + n.yaw + chaseNumber5 * this.way * to3;
    let h = 0;
    let g = Infinity;
    for (const t of chaseList) {
      const free = this.free(ctx, m + t, s, l);
      const r = (1 - free) * 3 + Math.abs(t) * 0.8 + Math.abs(t - this.round.value) * 0.7;
      if (r < g) {
        g = r;
        h = t;
      }
      if (!t && free >= 1 && Math.abs(this.round.value) < 0.15) {
        break;
      }
    }
    if (this.fresh) {
      this.round.set(h);
    } else {
      this.round.to(h, 4, r);
    }
    const _ = m + this.round.value;
    const free = this.free(ctx, _, s, l);
    const free2 = Math.min(this.free(ctx, _ + 0.16, s, l), this.free(ctx, _ - 0.16, s, l));
    this.shut = free < this.reach.value - 0.04 ? this.shut + r : 0;
    const free3 = Math.min(free, 0.4 + 0.6 * free2);
    if (this.fresh) {
      this.reach.set(free);
    } else {
      this.reach.to(free3, free3 < this.reach.value ? 15 : 2.6, r);
      const value = free + 0.04 + Math.exp(-this.shut / 0.03);
      if (this.reach.value > value) {
        this.reach.speed = Math.min(0, (value - this.reach.value) / Math.max(r, 0.001));
        this.reach.value = value;
      }
    }
    if (this.reach.value < value) {
      this.reach.value = value;
      this.reach.speed = Math.max(0, this.reach.speed);
    }
    const reach = this.reach.value;
    const { view, to: to4 } = this;
    const sin = Math.sin(_);
    const cos = -Math.cos(_);
    const now = ctx.clock.now;
    view.at.set(
      this.from.x - sin * s * reach,
      this.from.y + l * reach + chaseNumber4 * (1 - smoothstep(value, 0.5, reach)),
      this.from.z - cos * s * reach,
    );
    const lean = ctx.world.footing(view.at.x, view.at.z, this.y + 1, this.foot).y + 0.4;
    this.floor = this.fresh ? lean : leanOf(this.floor, lean, 0.12, r);
    view.at.y = Math.max(view.at.y, this.floor, lean - 0.2);
    const O = 2.6 * Math.max(0.5, reach);
    to4.set(
      this.x + sin * O,
      mix2(this.y, who.at.y, (who.height > 2 ? 0.6 : 0.25) * who.air) +
        1.14 +
        0.25 * Math.max(0, clamp2) +
        0.012 * smoothNoise(now, 0.7, 21),
      this.z + cos * O,
    );
    viewOf3(view.turn, view.at, to4, this.lean * 0.1 + 0.004 * smoothNoise(now, 0.5, 22));
    view.at.y += 0.012 * smoothNoise(now, 1.1, 23);
    view.at.x += 0.012 * smoothNoise(now, 0.9, 24);
    view.fov = mix2(from, to, pace);
    this.fresh = false;
  }
}
