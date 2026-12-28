// @ts-nocheck
import { doDimensions, who } from '../bike/dimensions.ts';
import { randomOf2 } from '../core/random.ts';
import { clamp } from '../core/maths.ts';

export let stations;
export const makeSeen = () => ({
  station: -1,
  i: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
});
const stationsNumber = 0.8;
const stationsNumber2 = 260;
const stationsNumber3 = 30;
const stationsTable = {
  x: 0,
  z: 0,
  yaw: 0,
};
const stationsNumber4 = -0.8;
const stationsNumber5 = 0.62;
const high = 1;
const stationsNumber6 = 0.13;
class Stations {
  world;
  near = [];
  version = 0;
  filled = new Map();
  x = Infinity;
  z = Infinity;
  seen = makeSeen();
  constructor(world) {
    this.world = world;
  }
  count(station) {
    return clamp(station.docks || Math.floor(station.length / stationsNumber), 1, 90);
  }
  apart(list) {
    const count = list.length / Math.max(1, this.count(list));
    return count > 0.6 && count < 1.4 ? count : stationsNumber;
  }
  outward(e) {
    return e.yaw + (e.side * Math.PI) / 2;
  }
  bay(e, i, start) {
    const r = (i - (this.count(e) - 1) / 2) * this.apart(e);
    start.station = e.index;
    start.i = i;
    start.yaw = this.outward(e) + Math.PI;
    start.x = e.x + Math.sin(e.yaw) * r;
    start.z = e.z - Math.cos(e.yaw) * r;
    start.y = this.world.groundY(start.x, start.z) + 0.15;
    if (this.ground) {
      start.y = this.ground(start.x, start.z);
    }
    return start;
  }
  ground = null;
  state(e) {
    let list = this.filled.get(e.index);
    if (list) {
      return list;
    }
    list = new Uint8Array(this.count(e));
    const n = 0.46 + 0.3 * stationsOf(e.index, 1);
    for (let i = 0; i < list.length; i++) {
      list[i] = +(0.55 * stationsOf(e.index, 7 + (i >> 2)) + 0.45 * stationsOf(e.index, 900 + i) < n);
    }
    const r = list.length >> 1;
    list[r] = 1;
    if (list.length > 3) {
      list[list.length - 1] = list[Math.max(0, r - 2)] = 0;
    }
    this.filled.set(e.index, list);
    return list;
  }
  full(e, t) {
    return this.state(e)[t] === 1;
  }
  fill(e, t, n) {
    const state = this.state(e);
    if (state[t] !== +n) {
      state[t] = +n;
      this.version++;
    }
  }
  middle(e, t) {
    const count = this.count(e);
    const r = count >> 1;
    let i = r;
    for (let i2 = 0; i2 < count; i2++) {
      const a = r + (i2 % 2 ? -1 : 1) * ((i2 + 1) >> 1);
      if (a > 0 && a < count - 1 && this.full(e, a)) {
        i = a;
        break;
      }
    }
    this.fill(e, i, true);
    return this.bay(e, i, t);
  }
  sunlit(e, t, n) {
    this.middle(e, n);
    if (t.y < 0.06) {
      return n;
    }
    const count = this.count(e);
    const i = count >> 1;
    const seen = this.seen;
    const o = {
      x: 0,
      y: 0,
      z: 0,
    };
    const s = {
      x: 0,
      y: 0,
      z: 0,
    };
    for (let i2 = 0; i2 < 2 * count; i2++) {
      const l = i + (i2 % 2 ? -1 : 1) * ((i2 + 1) >> 1);
      if (l < 0 || l >= count || !this.full(e, l)) {
        continue;
      }
      this.bay(e, l, seen);
      o.x = seen.x - Math.sin(seen.yaw) * 1.5;
      o.z = seen.z + Math.cos(seen.yaw) * 1.5;
      let u = true;
      for (const e of [0.7, 1.7]) {
        o.y = this.world.groundY(o.x, o.z) + e;
        s.x = o.x + t.x * 240;
        s.y = o.y + t.y * 240;
        s.z = o.z + t.z * 240;
        if (this.world.sees(o, s) < 1) {
          u = false;
          break;
        }
      }
      if (u) {
        return Object.assign(n, seen);
      }
    }
    return n;
  }
  find(e, t, n, r, i) {
    let a = n * n;
    const seen = this.seen;
    for (const s of this.near) {
      if (!(Math.hypot(s.x - e, s.z - t) > n + s.length / 2 + 1)) {
        for (let i2 = 0, count = this.count(s); i2 < count; i2++) {
          if (this.full(s, i2) !== r) {
            continue;
          }
          this.bay(s, i2, seen);
          const c = e - seen.x;
          const l = t - seen.z;
          const u = c * c + l * l;
          if (!(u >= a || c * Math.sin(seen.yaw) - l * Math.cos(seen.yaw) > 0.7)) {
            a = u;
            Object.assign(i, seen);
          }
        }
      }
    }
    return a < n * n;
  }
  push(e, t) {
    let n = false;
    for (const r of this.near) {
      const i = r.length / 2 + 2 + t;
      const x = e.x - r.x;
      const z = e.z - r.z;
      if (x * x + z * z > i * i) {
        continue;
      }
      const count = this.count(r);
      const apart = this.apart(r);
      const sin = Math.sin(r.yaw);
      const cos = -Math.cos(r.yaw);
      const outward = this.outward(r) + Math.PI;
      const sin2 = Math.sin(outward);
      const cos2 = -Math.cos(outward);
      const m = x * sin + z * cos;
      const h = x * sin2 + z * cos2;
      if (h < stationsNumber4 - t - stationsNumber6 || h > high + t + stationsNumber6) {
        continue;
      }
      const g = Math.max(0, Math.floor((m - t - 0.3) / apart + (count - 1) / 2));
      const count2 = Math.min(count - 1, Math.ceil((m + t + 0.3) / apart + (count - 1) / 2));
      for (let i = g; i <= count2; i++) {
        if (this.skip === i && this.skipAt === r.index) {
          continue;
        }
        const a = (i - (count - 1) / 2) * apart;
        const o = (e.x - r.x) * sin + (e.z - r.z) * cos - a;
        const d = (e.x - r.x) * sin2 + (e.z - r.z) * cos2;
        const m = clamp(d, this.full(r, i) ? stationsNumber4 : stationsNumber5, high);
        const distance = Math.hypot(o, d - m);
        const g = t + stationsNumber6;
        if (distance >= g) {
          continue;
        }
        const _ = distance > 0.0001 ? o / distance : 0;
        const v = distance > 0.0001 ? (d - m) / distance : -1;
        e.x += (sin * _ + sin2 * v) * (g - distance);
        e.z += (cos * _ + cos2 * v) * (g - distance);
        n = true;
      }
    }
    return this.offKiosks(e, t) || n;
  }
  offKiosks(e, t) {
    let n = false;
    for (const station of this.near) {
      if (Math.abs(e.x - station.x) > station.length / 2 + 5 || Math.abs(e.z - station.z) > station.length / 2 + 5) {
        continue;
      }
      doDimensions(this, station, stationsTable);
      const cos = Math.cos(stationsTable.yaw);
      const sin = Math.sin(stationsTable.yaw);
      const x = e.x - stationsTable.x;
      const z = e.z - stationsTable.z;
      const c = clamp(x * cos + z * sin, 0, who.off + who.wide - 0.15);
      const x2 = x - cos * c;
      const z2 = z - sin * c;
      const distance = Math.hypot(x2, z2);
      const f = t + 0.22;
      if (distance >= f) {
        continue;
      }
      const p = distance > 0.0001 ? (f - distance) / distance : 0;
      e.x += distance > 0.0001 ? x2 * p : Math.sin(stationsTable.yaw) * f;
      e.z += distance > 0.0001 ? z2 * p : -Math.cos(stationsTable.yaw) * f;
      n = true;
    }
    return n;
  }
  skip = -1;
  skipAt = -1;
  update(x, z) {
    if (!(Math.hypot(x - this.x, z - this.z) < stationsNumber3)) {
      this.x = x;
      this.z = z;
      this.near.length = 0;
      for (const station of this.world.stations) {
        if (Math.hypot(station.x - x, station.z - z) < stationsNumber2) {
          this.near.push(station);
        }
      }
      this.near.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      this.version++;
    }
  }
}
const stationsOf = (index, t) => randomOf2(index + ':' + t) / 4294967296;
export const stationsOf2 = (world) => (stations = new Stations(world));
