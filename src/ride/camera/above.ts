// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { Yaw, mathsOf, smoothNoise } from './maths.ts';
import { makeView, viewOf3 } from './view.ts';

const aboveList = [
  [0, 1.9, 1.6, 6.1, -0.3, 1, 1.5, 42],
  [0.32, 1.55, 1.5, 5, -0.28, 0.97, 0.75, 39],
  [0.7, 1.25, 1.42, 4.7, -0.1, 0.88, 1.35, 40],
  [1, 1, 1.38, 4.5, 0.02, 0.88, 1.6, 41.5],
];
const aboveList2 = [0, -0.35, 0.35, -0.7, 0.65, -1.05, 0.95, -1.35, 1.25];
const aboveList3 = [1, 0.82, 0.66, 0.52];
const aboveList4 = [0, 0.55, 1.15, 1.9];
const aboveNumber = 0.14;
const aboveNumber2 = 1.15;
const aboveNumber3 = 1.3;
const aboveList5 = [];
export class Stream {
  view = makeView();
  round = 0;
  near = 1;
  high = 0;
  sure = false;
  roundNow = new Yaw();
  nearNow = new Yaw();
  highNow = new Yaw();
  share = new Yaw();
  bay = NaN;
  guard = null;
  aim = new Vector3();
  ball = new Vector3();
  probe = makeView();
  found = [];
  pose(meshStandardMaterial, t, n, r, i, view = this.view) {
    let o = 0;
    while (o < aboveList.length - 2 && aboveList[o + 1][0] <= t) {
      o++;
    }
    const list = aboveList[o];
    const list2 = aboveList[o + 1];
    const list3 = aboveList[Math.max(0, o - 1)];
    const list4 = aboveList[Math.min(aboveList.length - 1, o + 2)];
    const d = list2[0] - list[0];
    const f = Math.min(1, Math.max(0, (t - list[0]) / d));
    const p = f * f;
    const m = p * f;
    const fn = (e) => {
      const t = o ? ((list2[e] - list3[e]) / (list2[0] - list3[0])) * d : 0;
      const n = o < aboveList.length - 2 ? ((list4[e] - list[e]) / (list4[0] - list[0])) * d : 0;
      return (2 * m - 3 * p + 1) * list[e] + (m - 2 * p + f) * t + (3 * p - 2 * m) * list2[e] + (m - p) * n;
    };
    const side = meshStandardMaterial.side * fn(4);
    const _ = fn(6);
    const cos = Math.cos(meshStandardMaterial.side * n);
    const sin = Math.sin(meshStandardMaterial.side * n);
    const b = (meshStandardMaterial.side * fn(1) - side) * r;
    const x = (fn(3) - _) * r;
    this.place(meshStandardMaterial, view.at, side + b * cos - x * sin, fn(2) + i, _ + b * sin + x * cos);
    this.place(meshStandardMaterial, this.aim, side, fn(5), _);
    view.fov = (Math.atan(Math.tan((fn(7) * Math.PI) / 360) * r ** -0.8) * 360) / Math.PI;
  }
  place(e, table, n, r, i) {
    const cos = Math.cos(e.bayYaw);
    const sin = Math.sin(e.bayYaw);
    table.set(e.bayX + n * cos - i * sin, e.bayY + r, e.bayZ + n * sin + i * cos);
  }
  open(ctx, t, n) {
    const { aim } = this;
    const x = t.x - aim.x;
    const y = t.y - aim.y;
    const z = t.z - aim.z;
    const distance = Math.hypot(x, z) || 1;
    let sees = ctx.world.sees(aim, t);
    for (let n = aboveNumber2; n < distance + 0.2 && n < sees * distance; n += 0.27) {
      const set = this.ball.set(aim.x + (x / distance) * n, t.y + 50, aim.z + (z / distance) * n);
      aboveTable.reach = -50 - y * (1 - n / distance) - 0.12;
      const push = ctx.world.push(set, aboveNumber, aboveTable);
      if (push && !push.mover) {
        sees = Math.min(sees, Math.max(0, n - 0.1) / distance);
        break;
      }
    }
    const l = ctx.movers.near(aim.x + x / 2, aim.z + z / 2, distance / 2 + 5, this.found);
    for (let i = 0; i < l; i++) {
      const found = this.found[i];
      if (
        found === this.guard ||
        found.kind === 'rider' ||
        (!n && found.speed > 0.5) ||
        Math.abs(found.y - aim.y) > 3
      ) {
        continue;
      }
      const s = aboveOf(found, aim, x, z);
      if (s < 1 && aim.y - 0.25 + y * s < found.y + found.height) {
        sees = Math.min(sees, s);
      }
    }
    return sees;
  }
  looks(e, t) {
    this.pose(e, 0, t, 1, 0, this.probe);
    return Math.atan2(this.aim.x - this.probe.at.x, this.probe.at.z - this.aim.z);
  }
  choose(e, t) {
    let n = null;
    let looks = 0;
    let i = 1;
    for (const e of aboveList5) {
      if (Math.hypot(e.x - t.bayX, e.z - t.bayZ) < 30) {
        n = e;
      }
    }
    if (n) {
      looks = this.looks(t, 0);
      i = mathsOf(this.looks(t, 0.1) - looks) > 0 ? 1 : -1;
    }
    let open = -9;
    for (const near of aboveList3) {
      for (const high of aboveList4) {
        for (const c of aboveList2) {
          const round = n ? mathsOf(n.yaw + c - looks) * i : c;
          const u = (n ? 0.25 : 0.09) * Math.abs(c) + 0.5 * (1 - near) + 0.12 * high;
          if (1 - u <= open) {
            continue;
          }
          let open2 = 1;
          for (let i = 0; i <= 1 && open2 - u > open; i += 0.2) {
            this.pose(t, i, round, near, high, this.probe);
            open2 = Math.min(open2, this.open(e, this.probe.at, false));
          }
          if (open2 - u > open + 0.000001) {
            open = open2 - u;
            this.round = round;
            this.near = near;
            this.high = high;
          }
        }
      }
    }
  }
  hold(ctx, t) {
    if (!t) {
      this.release(ctx);
      return;
    }
    const guard = (this.guard ??= ctx.movers.add('cyclist'));
    const { at } = this.view;
    const { aim } = this;
    const x = at.x - aim.x;
    const z = at.z - aim.z;
    const distance = Math.hypot(x, z) || 1;
    const c = (distance + 0.2) / 2;
    guard.x = aim.x + (x / distance) * c;
    guard.y = at.y - 1.5;
    guard.z = aim.z + (z / distance) * c;
    guard.yaw = Math.atan2(x, -z);
    guard.halfLength = (distance + 1.2) / 2;
    guard.halfWidth = 0.9;
    guard.height = 0;
    guard.speed = 0;
    guard.solid = true;
  }
  release(ctx) {
    this.guard &&= (ctx.movers.remove(this.guard), null);
  }
  update(ctx, meshStandardMaterial, n) {
    const bay = meshStandardMaterial.bayX * 31 + meshStandardMaterial.bayZ + meshStandardMaterial.side * 1000;
    const i = bay !== this.bay;
    if (i || !this.sure) {
      const sure =
        ctx.world.settled(120) && ctx.world.liveTile(meshStandardMaterial.bayX, meshStandardMaterial.bayZ)?.lod === 0;
      if (i || sure) {
        this.choose(ctx, meshStandardMaterial);
      }
      this.sure = sure;
    }
    if (i) {
      this.bay = bay;
      this.share.set(1);
      this.roundNow.set(this.round);
      this.nearNow.set(this.near);
      this.highNow.set(this.high);
    }
    this.pose(
      meshStandardMaterial,
      Math.max(0, meshStandardMaterial.mount),
      this.roundNow.to(this.round, 3, n),
      this.nearNow.to(this.near, 3, n),
      this.highNow.to(this.high, 3, n),
    );
    this.hold(ctx, ctx.rider.state !== 'above');
    const { view, aim } = this;
    const now = ctx.clock.now;
    const distanceTo = view.at.distanceTo(aim);
    const open = this.open(ctx, view.at, true);
    const u = Math.max(aboveNumber3 / distanceTo, open >= 1 ? 1 : open - 0.25 / distanceTo);
    const to = this.share.to(u, u < this.share.value ? 11 : 2.2, n);
    view.at.sub(aim).multiplyScalar(to).add(aim);
    view.fov = (Math.atan(Math.min(1.1, Math.tan((view.fov * Math.PI) / 360) / to)) * 360) / Math.PI;
    const y = ctx.world.groundY(view.at.x, view.at.z) + 0.5;
    if (view.at.y < y) {
      view.at.y = y;
    }
    view.at.x += 0.02 * smoothNoise(now, 0.4, 31);
    view.at.y += 0.014 * smoothNoise(now, 0.55, 32);
    aim.y += 0.012 * smoothNoise(now, 0.6, 33);
    viewOf3(view.turn, view.at, aim, 0.004 * smoothNoise(now, 0.35, 34));
  }
  reset() {
    this.bay = NaN;
    this.sure = false;
  }
}
const aboveTable = {
  reach: 0,
};
function aboveOf(found, aim, x, z) {
  const sin = Math.sin(found.yaw);
  const cos = -Math.cos(found.yaw);
  const x2 = aim.x - found.x;
  const z2 = aim.z - found.z;
  const c = x2 * sin + z2 * cos;
  const l = x * sin + z * cos;
  const u = z2 * sin - x2 * cos;
  const d = z * sin - x * cos;
  const halfLength = found.halfLength + 0.3;
  const halfWidth = found.halfWidth + 0.3;
  let m = 0.25;
  let h = 1.1;
  const fn = (e, t, n) => {
    if (Math.abs(t) < 0.00001) {
      if (Math.abs(e) > n) {
        h = -1;
      }
      return;
    }
    const r = (-n - e) / t;
    const i = (n - e) / t;
    m = Math.max(m, Math.min(r, i));
    h = Math.min(h, Math.max(r, i));
  };
  fn(c, l, halfLength);
  fn(u, d, halfWidth);
  return h > m ? m : 1;
}
