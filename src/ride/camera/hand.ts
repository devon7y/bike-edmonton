// @ts-nocheck
import { clamp, leanOf, yawOf } from './maths.ts';
import { makeView, viewOf3 } from './view.ts';

export class Stream {
  view = makeView();
  yaw = 0;
  high = 0;
  far = 4;
  lens = 45;
  toYaw = 0;
  toHigh = 0;
  toFar = 4;
  toLens = 45;
  before = 0;
  aim = {
    x: 0,
    y: 0,
    z: 0,
  };
  foot = {
    y: 0,
    surface: '',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  start(e, fn) {
    const byKey = new Map();
    let distance = 0;
    e.addEventListener(
      'wheel',
      (event) => {
        if (fn()) {
          event.preventDefault();
          if (event.shiftKey || event.altKey) {
            this.toLens = clamp(this.toLens * Math.exp((event.deltaY || event.deltaX) * 0.001), 14, 80);
          } else {
            this.toFar = clamp(this.toFar * Math.exp(event.deltaY * 0.0012), 1.1, 40);
          }
        }
      },
      {
        passive: false,
      },
    );
    e.addEventListener('pointerdown', (event) => {
      byKey.set(event.pointerId, [event.clientX, event.clientY]);
      distance = 0;
    });
    e.addEventListener('pointermove', (event) => {
      const point = byKey.get(event.pointerId);
      if (!point) {
        return;
      }
      const clientX = event.clientX - point[0];
      const clientY = event.clientY - point[1];
      point[0] = event.clientX;
      point[1] = event.clientY;
      if (!fn()) {
        return;
      }
      if (byKey.size === 1) {
        this.toYaw += clientX * 0.006;
        this.toHigh = clamp(this.toHigh + clientY * 0.005, -0.12, 1.45);
        return;
      }
      const [point2, point3] = [...byKey.values()];
      const distance2 = Math.hypot(point2[0] - point3[0], point2[1] - point3[1]);
      if (distance) {
        this.toFar = clamp((this.toFar * distance) / distance2, 1.1, 40);
      }
      distance = distance2;
    });
    const i = (event) => {
      byKey.delete(event.pointerId);
      distance = 0;
    };
    e.addEventListener('pointerup', i);
    e.addEventListener('pointercancel', i);
  }
  enter(out, t, n, r) {
    const x = out.at.x - t.x;
    const z = out.at.z - t.z;
    const o = t.y - out.at.y - 1;
    this.far = n ? 4.2 : clamp(Math.hypot(x, z, o), 1.5, 20);
    this.yaw = n ? out.yaw - 0.7 : Math.atan2(x, -z);
    this.high = n ? 0.14 : Math.asin(clamp(o / this.far, -0.1, 0.99));
    this.lens = n ? 44 : r;
    this.toYaw = this.yaw;
    this.toHigh = this.high;
    this.toFar = this.far;
    this.toLens = this.lens;
  }
  update(ctx, out) {
    const { view, aim } = this;
    const before = performance.now();
    const a = Math.min(0.1, (before - this.before) / 1000);
    this.before = before;
    this.yaw = yawOf(this.yaw, this.toYaw, 0.08, a);
    this.high = leanOf(this.high, this.toHigh, 0.08, a);
    this.far = leanOf(this.far, this.toFar, 0.1, a);
    this.lens = leanOf(this.lens, this.toLens, 0.1, a);
    aim.x = out.at.x;
    aim.y = out.at.y + 1;
    aim.z = out.at.z;
    const cos = Math.cos(this.high) * this.far;
    view.at.set(
      aim.x - Math.sin(this.yaw) * cos,
      aim.y + Math.sin(this.high) * this.far,
      aim.z + Math.cos(this.yaw) * cos,
    );
    const sees = ctx.world.sees(aim, view.at);
    if (sees < 1) {
      view.at.set(
        aim.x + (view.at.x - aim.x) * sees * 0.93,
        aim.y + (view.at.y - aim.y) * sees * 0.93,
        aim.z + (view.at.z - aim.z) * sees * 0.93,
      );
    }
    view.at.y = Math.max(view.at.y, ctx.world.footing(view.at.x, view.at.z, out.at.y + 1, this.foot).y + 0.15);
    viewOf3(view.turn, view.at, aim);
    view.fov = this.lens;
  }
}
