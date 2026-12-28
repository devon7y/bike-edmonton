// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { RoadClass, Strip } from '../world/schema.ts';
import { clamp, easeShare, headingOf, smoothstep, wrapAngle } from '../core/maths.ts';

const due = 1 / 14;
const from = 0.22;
const wayList = [0, 0.55, -0.55, 1.1, -1.1, 1.7, -1.7, 2.4, -2.4, 3.2, -3.2, 4.2, -4.2, 5.4, -5.4];
const count = 13;
const wayNumber = 0.46;
const wayNumber2 = 0.62;
const wayNumber3 = 3.3;
const wayNumber4 = 2.7;
const wayNumber5 = 2.4;
const wayNumber6 = 0.45;
const out = 3.8;
const makeWay = () => ({
  edge: -1,
  s: 0,
  offset: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  distance: 0,
});
const wayOf = (edge) => edge.bikes && !edge.tunnel && edge.cls !== RoadClass.Steps && edge.cls !== RoadClass.Motorway;
export class Way {
  world;
  near_;
  self;
  posts;
  help = {
    bend: 0,
    share: 0,
    top: Infinity,
    pivot: 0,
    takes: false,
    back: false,
  };
  edge = -1;
  way = 1;
  line = 0;
  s = 0;
  led = false;
  astray = false;
  still = 0;
  due = 0;
  beside = 0;
  course = 0;
  held = false;
  rounding = 0;
  blocked = 0;
  pivotTo = NaN;
  nextEdge = [-1, -1, -1];
  nextWay = [1, 1, 1];
  planned = -1;
  on = makeWay();
  near = [];
  movers = [];
  px = new Float64Array(count);
  pz = new Float64Array(count);
  rx = new Float64Array(count);
  rz = new Float64Array(count);
  lo = new Float64Array(count);
  hi = new Float64Array(count);
  off = new Float64Array(count);
  probe = new Vector3();
  foot = {
    y: 0,
    surface: '',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  reach = {
    reach: 0,
    except: undefined,
  };
  stride = 1;
  count = 0;
  trouble = 0;
  out = 0;
  outTo = NaN;
  often = 0;
  ox = 0;
  oz = 0;
  looked = 0;
  halted = 0;
  failed = NaN;
  hopeless = false;
  constructor(world, near_, self, posts = () => false) {
    this.world = world;
    this.near_ = near_;
    this.self = self;
    this.posts = posts;
    this.reach.except = self;
  }
  forget() {
    this.edge = this.planned = -1;
    this.still = 0;
    this.led = this.astray = false;
    this.held = false;
    this.beside = 0;
    this.blocked = 0;
    this.pivotTo = NaN;
    this.help.share = this.help.bend = this.help.pivot = 0;
    this.help.top = Infinity;
    this.trouble = this.out = this.often = 0;
    this.help.takes = this.help.back = this.hopeless = false;
  }
  lead(edge, way, line) {
    this.forget();
    this.edge = edge;
    this.way = way;
    this.line = line;
    this.led = this.held = true;
    this.still = 0.77;
  }
  step(e, rider, out) {
    if (this.walkOut(e, rider, out)) {
      return;
    }
    const { help } = this;
    if (Math.abs(out.steer) > 0.06 || out.brake > 0.05 || out.skid || rider.speed < -0.05 || rider.airborne) {
      this.still = 0;
      this.held = false;
      this.led = false;
      this.astray = false;
      this.edge = this.planned = -1;
      this.beside = 0;
      this.blocked = 0;
      this.pivotTo = NaN;
      help.share += (0 - help.share) * easeShare(0.05, e);
      help.top = Infinity;
      help.pivot = 0;
    } else {
      this.still += e;
      help.share = rider.speed > 1 || out.go > 0 ? smoothstep(from, 0.77, this.still) : 0;
      if (help.share <= 0) {
        help.pivot = 0;
        help.top = Infinity;
      } else if (!((this.due -= e) > 0)) {
        this.due = due;
        this.plan(rider, out.go > 0);
      }
    }
  }
  walkOut(e, rider, out2) {
    const { help } = this;
    const i = Math.abs(rider.speed) < 0.8;
    if (this.out <= 0) {
      if (out2.go > 0.1 && out2.brake < 0.05 && i && rider.touched < 0.6 && !rider.airborne) {
        this.trouble += e;
      } else if (!i) {
        this.trouble = Math.max(0, this.trouble - 1.5 * e);
      }
      if (this.trouble < wayNumber6) {
        return false;
      }
      if (Math.hypot(rider.at.x - this.ox, rider.at.z - this.oz) > 5) {
        this.often = 0;
        this.ox = rider.at.x;
        this.oz = rider.at.z;
      }
      this.hopeless = ++this.often > 2;
      this.trouble = 0;
      this.out = out;
      this.outTo = NaN;
      this.failed = rider.yaw;
      this.halted = this.looked = 0;
    }
    this.out -= e;
    if (this.out <= 0 || out2.go <= 0 || out2.brake > 0.05 || rider.airborne) {
      this.out = 0;
      help.takes = help.back = false;
      help.pivot = 0;
      help.share = 0;
      this.held = false;
      this.still = 0.77;
      this.blocked = 0;
      this.pivotTo = NaN;
      this.edge = -1;
      return false;
    }
    help.takes = true;
    help.share = 1;
    help.bend = 0;
    help.pivot = 0;
    const out3 = out - this.out;
    if (help.back || out3 < 0.1) {
      help.back = true;
      help.top = Infinity;
      this.halted = out3 > 0.15 && rider.speed > -0.15 ? this.halted + e : 0;
      if (out3 < 0.3 || (this.looked -= e) > 0) {
        return true;
      }
      this.looked = 0.12;
      this.outTo = this.wayOut(rider, clamp(out2.steer, -1, 1) * 0.9);
      const i = wrapAngle(this.outTo - rider.yaw);
      const sin = Math.sin(this.outTo) * 0.5;
      const s = -Math.cos(this.outTo) * 0.5;
      if (
        !(
          [0.35, 0.7, 1].every((e) => rider.fits(rider.at.x, rider.at.z, rider.yaw + i * e)) &&
          rider.fits(rider.at.x + sin, rider.at.z + s, this.outTo)
        ) &&
        out3 < 1.3 &&
        this.halted < 0.15
      ) {
        return true;
      }
      help.back = false;
      this.halted = 0;
    }
    const o = wrapAngle(this.outTo - rider.yaw);
    if (Math.abs(o) > 0.14) {
      help.pivot = clamp(o * 4, -3, 3);
      help.top = 0.5;
    } else {
      help.top = 3.2;
      if (rider.speed > 1.6) {
        this.out = Math.min(this.out, 0.45);
      }
      this.halted = rider.speed < 0.25 && rider.touched < 0.2 ? this.halted + e : 0;
      if (this.halted > 0.22) {
        this.often += 0.5;
        this.failed = rider.yaw;
        this.out = out;
        this.halted = this.looked = 0;
      }
    }
    return true;
  }
  find(e, t = false) {
    const { graph } = this.world;
    const { at, yaw } = e;
    const within = graph.within(at.x, at.z, t ? 34 : 13, this.near);
    let o = t ? 4.5 : 1.05;
    let edge = -1;
    let way = 1;
    let s = 0;
    let line = 0;
    for (let i = 0; i < within; i++) {
      const edge2 = graph.edges[this.near[i]];
      if (!wayOf(edge2) || !this.nearestOn(edge2, at.x, at.z)) {
        continue;
      }
      const on = this.on;
      const distance = Math.max(0, on.distance - edge2.width / 2);
      const cos = Math.cos(on.yaw - yaw);
      if ((distance > 1 && !t) || Math.abs(on.y - at.y) > 3 || /Tunnel/.test(edge2.name)) {
        continue;
      }
      const m = cos < 0 ? -1 : 1;
      const h =
        Math.acos(Math.min(1, Math.abs(cos))) * (t ? 0.6 : 1.25) +
        distance * (t ? 0.12 : 0.5) +
        (t && (m > 0 ? edge2.lanesForward : edge2.lanesBack) === 0 ? 0.8 : 0) +
        (edge2.cls >= RoadClass.Service ? 0.25 : 0) +
        (edge2.width < 3 ? 0.1 : 0);
      if (h < o) {
        o = h;
        edge = edge2.index;
        way = m;
        s = on.s;
        line = on.offset * m;
      }
    }
    this.edge = edge;
    this.planned = -1;
    if (!(edge < 0)) {
      this.way = way;
      this.s = s;
      this.line = line;
    }
  }
  nearestOn(edge, t, n) {
    const points = edge.points;
    const on = this.on;
    let a = Infinity;
    let o = 0;
    for (let i = 0; i + 5 < points.length; i += 3) {
      const dx = points[i + 3] - points[i];
      const dz = points[i + 5] - points[i + 2];
      const distance = Math.hypot(dx, dz);
      if (distance < 0.000001) {
        continue;
      }
      const u = clamp(((t - points[i]) * dx + (n - points[i + 2]) * dz) / (distance * distance), 0, 1);
      const d = t - points[i] - dx * u;
      const f = n - points[i + 2] - dz * u;
      const p = d * d + f * f;
      if (p < a) {
        a = p;
        on.s = o + distance * u;
        on.distance = Math.sqrt(p);
        on.offset = (f * dx - d * dz) / distance;
        on.yaw = headingOf(dx, dz);
        on.y = points[i + 1] + (points[i + 4] - points[i + 1]) * u;
      }
      o += distance;
    }
    on.edge = edge.index;
    return a < Infinity;
  }
  onward(x, t) {
    const { graph } = this.world;
    const edge = graph.edges[x];
    const to = t > 0 ? edge.to : edge.from;
    const node = graph.nodes[to];
    graph.at(x, t > 0 ? edge.length : 0, 0, this.on);
    const yaw = t > 0 ? this.on.yaw : wrapAngle(this.on.yaw + Math.PI);
    const s = (t > 0 ? edge.lanesForward : edge.lanesBack) === 0 && edge.lanesForward + edge.lanesBack > 0;
    let c = Infinity;
    for (const picked of node.edges) {
      const edge2 = graph.edges[picked];
      if (picked !== x && wayOf(edge2)) {
        for (let pickedWay = 1, l = 0; l < 2; l++, pickedWay = -1) {
          if ((pickedWay > 0 ? edge2.from : edge2.to) !== to) {
            continue;
          }
          graph.at(
            picked,
            pickedWay > 0 ? Math.min(4, edge2.length / 2) : edge2.length - Math.min(4, edge2.length / 2),
            0,
            this.on,
          );
          const l = Math.abs(wrapAngle((pickedWay > 0 ? this.on.yaw : this.on.yaw + Math.PI) - yaw));
          if (l > 2.5) {
            continue;
          }
          const u =
            (pickedWay > 0 ? edge2.lanesForward : edge2.lanesBack) === 0 && edge2.lanesForward + edge2.lanesBack > 0;
          const d = edge2.name === edge.name && edge2.name !== '';
          const f =
            l +
            (u && !(s && d) ? 1.9 : 0) +
            (d && (s || !u) ? -0.45 : 0) +
            (edge2.cls > edge.cls && edge2.cls >= RoadClass.Service ? 0.8 : 0) +
            (edge2.length < 6 ? 0.1 : 0) +
            (/Tunnel/.test(edge2.name) ? 1.5 : 0);
          if (f < c) {
            c = f;
            this.picked = picked;
            this.pickedWay = pickedWay;
          }
        }
      }
    }
    return c < Infinity;
  }
  picked = -1;
  pickedWay = 1;
  span(edge, t, n, r) {
    let width = Infinity;
    let width2 = -1 / 0;
    for (const strip of edge.strips) {
      if (
        strip.kind === Strip.Pavement ||
        strip.kind === Strip.Parking ||
        (n && strip.dir !== t && edge.lanesForward > 0 && edge.lanesBack > 0)
      ) {
        continue;
      }
      const at = t > 0 ? strip.at : -strip.at;
      width = Math.min(width, at - strip.width / 2);
      width2 = Math.max(width2, at + strip.width / 2);
    }
    if (width > width2) {
      width2 = edge.width / 2;
      width = -width2;
    }
    const o = Math.min(0.75, (width2 - width) / 2.2);
    this.lo[r] = width + o;
    this.hi[r] = width2 - o;
  }
  lay(e) {
    const { graph } = this.world;
    const n = clamp(e.speed * 2.1, 9, 26);
    this.stride = n / 12;
    if (this.edge < 0) {
      const sin = Math.sin(this.course);
      const cos = -Math.cos(this.course);
      for (let i = 0; i < count; i++) {
        this.px[i] = e.at.x + sin * this.stride * i;
        this.pz[i] = e.at.z + cos * this.stride * i;
        this.rx[i] = -cos;
        this.rz[i] = sin;
        this.lo[i] = -1 / 0;
        this.hi[i] = Infinity;
      }
      this.count = count;
      return;
    }
    if (this.planned !== this.edge) {
      this.planned = this.edge;
      let edge = this.edge;
      let way = this.way;
      for (let i = 0; i < 3; i++) {
        if (edge >= 0 && this.onward(edge, way)) {
          edge = this.nextEdge[i] = this.picked;
          way = this.nextWay[i] = this.pickedWay;
        } else {
          edge = this.nextEdge[i] = -1;
        }
      }
    }
    let edge = graph.edges[this.edge];
    let way = this.way;
    let s = this.s;
    let o = 0;
    let led = this.led;
    this.count = count;
    for (let count2 = 0; count2 < count; count2++) {
      let n = way > 0 ? edge.length - s : s;
      while (n < 0 && !(o > 2 || this.nextEdge[o] < 0)) {
        edge = graph.edges[this.nextEdge[o]];
        way = this.nextWay[o++];
        led = true;
        s = way > 0 ? -n : edge.length + n;
        n += edge.length;
      }
      if (n < 0) {
        this.count = count2;
        break;
      }
      graph.at(edge.index, s, 0, this.on);
      const yaw = way > 0 ? this.on.yaw : this.on.yaw + Math.PI;
      this.px[count2] = this.on.x;
      this.pz[count2] = this.on.z;
      this.rx[count2] = Math.cos(yaw);
      this.rz[count2] = Math.sin(yaw);
      this.span(edge, way, led, count2);
      s += way * this.stride;
    }
  }
  plan(e, t) {
    const { help } = this;
    const { at } = e;
    const speed = Math.max(0, e.speed);
    if (!this.held) {
      this.held = true;
      this.course = e.yaw;
      this.beside = 0;
      this.find(e);
    }
    if (this.edge >= 0) {
      this.along(e);
    }
    if (this.edge < 0 && this.still > 1.2) {
      this.find(e, this.astray);
      if (this.edge >= 0) {
        this.led = true;
        this.astray = false;
      }
    }
    this.lay(e);
    if (this.count < 3) {
      this.way = this.way > 0 ? -1 : 1;
      this.led = true;
      this.planned = -1;
      this.line = 1.2;
      this.along(e);
      this.lay(e);
      if (this.count < 3) {
        this.edge = -1;
        this.astray = true;
        this.course = e.yaw;
        this.lay(e);
      }
    }
    const count = this.count;
    const { px, pz, rx, rz, lo, hi, off } = this;
    const p = (at.x - px[0]) * rx[0] + (at.z - pz[0]) * rz[0];
    if (this.edge < 0) {
      this.line = 0;
    }
    const sin = Math.sin(e.yaw);
    const cos = -Math.cos(e.yaw);
    const g = sin * rx[0] + cos * rz[0];
    const near_ = this.near_(at.x + sin * 12, at.z + cos * 12, 26, this.movers);
    let v = Infinity;
    let y = 0;
    let b = 0;
    const x = clamp(0.7 + speed * 0.88, 1.4, 9);
    for (let i = 0; i < wayList.length; i++) {
      const n = wayList[i];
      let f = Math.abs(n) * 0.55 + Math.abs(n - this.beside) * 0.5;
      let m = Infinity;
      let x2 = at.x;
      let z = at.z;
      this.level = at.y;
      for (let i = 1; i < count; i++) {
        const r = i * this.stride;
        const a = smoothstep(0, 1, Math.min(1, r / x));
        const v = p + (clamp(this.line, lo[i], hi[i]) + n - p) * a + g * r * (1 - a) * 0.5;
        const y = px[i] + rx[i] * v;
        const b = pz[i] + rz[i] * v;
        const C = Math.max(0, lo[i] - v, v - hi[i]);
        f += C * 0.7;
        if (m === Infinity && r > 0.8) {
          if (this.wall(x2, z, y, b)) {
            m = r - this.stride;
          } else {
            const meets = this.meets(x2, z, y, b, r, speed, e.yaw, near_);
            if (meets >= 0) {
              m = Math.max(0, r - this.stride + meets - 1);
            }
          }
        }
        x2 = y;
        z = b;
      }
      if (m < Infinity) {
        f += 90 / (1.5 + m) + 6;
      }
      if (f < v) {
        v = f;
        y = i;
        b = m;
      }
    }
    this.beside = wayList[y];
    const S = clamp(1.1 + speed * 0.84, 1.3, (count - 1) * this.stride);
    for (let i = 0; i < count; i++) {
      const t = i * this.stride;
      const n = smoothstep(0, 1, Math.min(1, t / x));
      off[i] = p + (clamp(this.line, lo[i], hi[i]) + this.beside - p) * n;
    }
    const count2 = Math.min(count - 1.001, S / this.stride);
    const count3 = Math.floor(count2);
    const count4 = count2 - count3;
    const E = px[count3] + rx[count3] * off[count3];
    const D = pz[count3] + rz[count3] * off[count3];
    const O = px[count3 + 1] + rx[count3 + 1] * off[count3 + 1];
    const k = pz[count3 + 1] + rz[count3 + 1] * off[count3 + 1];
    const dx = E + (O - E) * count4 - at.x;
    const dz = D + (k - D) * count4 - at.z;
    const distance = Math.hypot(dx, dz) || 1;
    const N = wrapAngle(headingOf(dx, dz) - e.yaw);
    const P = Math.abs(N) > 2 && this.rounding !== 0 ? Math.abs(N) * this.rounding : N;
    this.rounding = Math.abs(N) > 1 ? Math.sign(P) : 0;
    const ee = Math.abs(P) > 1.25;
    const high = ee ? clamp(2 / Math.max(speed * speed, 1), 0.4, 1.5) : wayNumber3 / Math.max(speed * speed, 1.5);
    help.bend = clamp((2 * Math.sin(clamp(P, -1.5, 1.5))) / Math.min(distance, S * 1.4), -high, high);
    let I = Infinity;
    const { aim } = this;
    aim[1] = headingOf(px[1] - px[0], pz[1] - pz[0]);
    for (let i = 2, last = 1; i < count; i++) {
      const dx = px[i] - px[last] + rx[i] * off[i] - rx[last] * off[last];
      const dz = pz[i] - pz[last] + rz[i] * off[i] - rz[last] * off[last];
      if (dx * rz[i] - dz * rx[i] < this.stride * 0.4) {
        aim[i] = aim[i - 1];
      } else {
        aim[i] = headingOf(dx, dz);
        last = i;
      }
    }
    for (let i = 2; i < count; i++) {
      const n = this.bendAt(i, count) / Math.max(this.stride * 1.8, 3.2);
      if (n > 0.02) {
        I = Math.min(
          I,
          Math.sqrt(Math.max(2.4, wayNumber4 / n) + 2 * wayNumber5 * Math.max(0, (i - 1) * this.stride - 2)),
        );
      }
    }
    if (ee) {
      I = Math.min(I, 1.8);
    }
    if (b < Infinity) {
      I = Math.min(I, Math.sqrt(2 * wayNumber5 * Math.max(0, b - 0.9)));
    }
    help.top = Math.max(b < Infinity && b < 1.4 ? 0 : 1.6, I);
    help.pivot = 0;
    if (t && speed < 0.9 && (b < 2.2 || e.stuck > 0.25)) {
      this.blocked += due;
    } else if (speed > 1.6) {
      this.blocked = 0;
      this.pivotTo = NaN;
    }
    if (this.blocked > 0.9 && Number.isNaN(this.pivotTo)) {
      this.pivotTo = this.wayOut(e, P);
    }
    if (!Number.isNaN(this.pivotTo)) {
      const t = wrapAngle(this.pivotTo - e.yaw);
      if (Math.abs(t) < 0.12) {
        this.pivotTo = NaN;
        this.blocked = 0;
        this.course = e.yaw;
        this.edge = -1;
        this.find(e);
        this.led = this.edge >= 0;
        this.beside = 0;
        help.top = 2.5;
        help.bend = 0;
      } else {
        help.pivot = clamp(t * 2.5, -1.5, 1.5);
        help.bend = 0;
        help.top = 0.8;
      }
    }
  }
  along(out) {
    const { graph } = this.world;
    for (let i = 0; i < 3; i++) {
      const edge = graph.edges[this.edge];
      this.nearestOn(edge, out.at.x, out.at.z);
      const s = this.on.s;
      const i = this.way > 0 ? edge.length - s : s;
      this.s = s;
      if (i > 0.6 || this.planned !== this.edge || this.nextEdge[0] < 0) {
        if (this.on.distance > edge.width / 2 + 6) {
          this.edge = -1;
          this.astray = true;
          this.course = out.yaw;
        }
        return;
      }
      this.edge = this.nextEdge[0];
      this.way = this.nextWay[0];
      this.led = true;
      this.planned = -1;
    }
  }
  aim = new Float32Array(count);
  bendAt(i, count) {
    const { aim, px, pz, rx, rz, off } = this;
    const bend = Math.abs(wrapAngle(aim[i] - aim[i - 1]));
    const reach = Math.ceil(10 / this.stride);
    const aside = (a, b, yaw) =>
      Math.abs(
        (px[b] + rx[b] * off[b] - px[a] - rx[a] * off[a]) * Math.cos(yaw) +
          (pz[b] + rz[b] * off[b] - pz[a] - rz[a] * off[a]) * Math.sin(yaw),
      );
    let least = bend;
    for (let k = 1; k <= reach && bend < 1.5; k++) {
      if (i + k < count && aside(i - 1, i + k, aim[i - 1]) < 4.5) {
        least = Math.min(least, Math.abs(wrapAngle(aim[i + k] - aim[i - 1])));
      }
      if (i - 1 - k > 0 && aside(i - 2 - k, i, aim[i]) < 4.5) {
        least = Math.min(least, Math.abs(wrapAngle(aim[i] - aim[i - 1 - k])));
      }
    }
    return least;
  }
  level = 0;
  wall(e, t, n, r) {
    const { world, probe } = this;
    const o = n - e;
    const s = r - t;
    const distance = Math.hypot(o, s) || 1;
    const distance2 = Math.ceil(distance / 0.8);
    for (let i = 1; i <= distance2; i++) {
      const footing = world.footing(e + (o * i) / distance2, t + (s * i) / distance2, this.level, this.foot);
      const u =
        (distance / distance2) * (Math.sqrt(Math.max(0, 1 - footing.ny * footing.ny)) / Math.max(0.5, footing.ny));
      if (
        footing.y > this.level + (footing.kind === 'road' || footing.kind === 'bike' ? 0.5 : 0.3) + u ||
        footing.y < this.level - 0.9 - u ||
        footing.kind === 'water' ||
        ((this.level = footing.y),
        probe.set(e + (o * i) / distance2, footing.y, t + (s * i) / distance2),
        this.posts(probe, wayNumber))
      ) {
        return true;
      }
      const x = probe.x;
      const z = probe.z;
      const push = world.push(probe, wayNumber, this.reach);
      if (
        push !== null &&
        (push.mover === null || (push.mover.speed < 0.3 && Math.hypot(probe.x - x, probe.z - z) > 0.02))
      ) {
        return true;
      }
    }
    return false;
  }
  meets(e, t, n, r, i, a, o, s) {
    const c = i / Math.max(a, 2);
    for (let i = 0; i < s; i++) {
      const mover = this.movers[i];
      if (mover === this.self || !mover.solid || mover.speed < 0.3 || c > 2.6) {
        continue;
      }
      const sin = Math.sin(mover.yaw);
      const cos = -Math.cos(mover.yaw);
      const u = (e + n) / 2 - mover.x - sin * mover.speed * c;
      const d = (t + r) / 2 - mover.z - cos * mover.speed * c;
      const f = Math.cos(mover.yaw - o) > 0.7;
      const p = Math.abs(u * sin + d * cos);
      const m = Math.abs(d * sin - u * cos);
      if (p < mover.halfLength + (f ? 0.9 : 1.5) && m < mover.halfWidth + wayNumber2) {
        return 0;
      }
    }
    return -1;
  }
  wayOut(out, t) {
    let n = -1 / 0;
    let yaw = out.yaw + Math.PI;
    for (let i = 0; i < 24; i++) {
      const a = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * (Math.PI / 12);
      const yaw2 = out.yaw + a;
      const sin = Math.sin(yaw2);
      const cos = -Math.cos(yaw2);
      let l = 0;
      this.level = out.at.y;
      while (
        l < 9 &&
        !this.wall(out.at.x + sin * l, out.at.z + cos * l, out.at.x + sin * (l + 1.5), out.at.z + cos * (l + 1.5))
      ) {
        l += 1.5;
      }
      if (l < 1.5) {
        continue;
      }
      const u =
        Math.min(l, 7.5) -
        2.2 * Math.abs(wrapAngle(a - t)) -
        0.8 * Math.abs(a) -
        (this.out > 0 && Math.abs(wrapAngle(yaw2 - this.failed)) < 0.3 ? 4 : 0) -
        (l < 4.5 ? 3 : 0);
      if (u > n) {
        n = u;
        yaw = yaw2;
      }
    }
    return wrapAngle(yaw);
  }
}
