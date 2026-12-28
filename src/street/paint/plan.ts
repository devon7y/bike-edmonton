// @ts-nocheck

import { inGap } from '../../places/gaps.ts';
import { groundHeight } from '../ground-height.ts';
import { groundOf3 } from '../ground.ts';
import { clamp } from './noise.ts';
import { linesOf, pointAlong } from './lines.ts';
import { Ground, Line, Paving } from '../../world/schema.ts';

const promise = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Parking]);
export class Yaw {
  lines;
  tile;
  kinds = new Map();
  constructor(tile) {
    this.tile = tile;
    const list = groundOf3(tile.data.t);
    const fn = (line) => {
      if (
        !list.length ||
        !tile.placeAt(pointAlong(line, line.length / 2).x, pointAlong(line, line.length / 2).z)?.startsWith('park-')
      ) {
        return false;
      }
      for (let i = 0; i <= line.length; i += 2) {
        const r = pointAlong(line, i);
        for (const edge of list) {
          const bx = edge.bx - edge.ax;
          const bz = edge.bz - edge.az;
          const distance = Math.hypot(bx, bz);
          const a = ((r.x - edge.ax) * bx + (r.z - edge.az) * bz) / (distance * distance);
          if (
            a >= 0 &&
            a <= 1 &&
            Math.abs((r.x - edge.ax) * bz - (r.z - edge.az) * bx) / distance < edge.half &&
            Math.abs(r.ux * bz - r.uz * bx) / distance > 0.5
          ) {
            return true;
          }
        }
      }
      return false;
    };
    this.lines = linesOf(tile).filter((line) => {
      if (fn(line)) {
        return false;
      }
      if (line.kind !== Line.Centre) {
        return true;
      }
      const t = pointAlong(line, line.length / 2);
      return !inGap(t.x, t.z, 'Centre');
    });
    for (const line of this.lines) {
      const kind = this.kinds.get(line.kind);
      if (kind) {
        kind.push(line);
      } else {
        this.kinds.set(line.kind, [line]);
      }
    }
  }
  of(e) {
    return this.kinds.get(e) ?? [];
  }
  distance(e, t, n, fn) {
    let distance = Infinity;
    for (const a of this.of(e)) {
      if (!fn || fn(a)) {
        for (let i = 2; i < a.xz.length; i += 2) {
          const r = a.xz[i - 2];
          const o = a.xz[i - 1];
          const s = a.xz[i] - r;
          const c = a.xz[i + 1] - o;
          const l = Math.min(1, Math.max(0, ((t - r) * s + (n - o) * c) / (s * s + c * c)));
          distance = Math.min(distance, Math.hypot(r + s * l - t, o + c * l - n));
        }
      }
    }
    return distance;
  }
  crossing(e, t, n = 0.3) {
    for (const line of this.of(Line.Crossing)) {
      if (line.sub === 2) {
        continue;
      }
      const i = pointAlong(line, 0);
      const a = e - i.x;
      const o = t - i.z;
      const s = a * i.ux + o * i.uz;
      if (s > -n && s < line.length + n && Math.abs(a * i.rx + o * i.rz) < line.width / 2 + n) {
        return true;
      }
    }
    return false;
  }
  area(ax, az) {
    const n = groundHeight(this.tile.data, ax, az);
    return n < 0 ? -1 : this.tile.data.t.areas.kind[n];
  }
  road(e, t) {
    const { x0, z0, size } = this.tile;
    const a = groundHeight(
      this.tile.data,
      clamp(e, x0 + 0.01, x0 + size - 0.01),
      clamp(t, z0 + 0.01, z0 + size - 0.01),
    );
    const areas = this.tile.data.t.areas;
    return a >= 0 && promise.has(areas.kind[a]);
  }
  setts(ax, az) {
    const n = groundHeight(this.tile.data, ax, az);
    return n >= 0 && this.tile.data.t.areas.surface[n] === Paving.Setts;
  }
  stretches(line, t, n, r, i, a = 0.25) {
    const list = [];
    const s = Math.max(1, Math.ceil((n - t) / a));
    let count = -1;
    for (let i2 = 0; i2 <= s; i2++) {
      const count2 = t + ((n - t) * i2) / s;
      const d = pointAlong(line, count2);
      const road =
        this.road(d.x + d.rx * r, d.z + d.rz * r) && (i - r < 0.2 || this.road(d.x + d.rx * i, d.z + d.rz * i));
      if (road && count < 0) {
        count = count2;
      }
      if (count >= 0 && (!road || i2 === s)) {
        const count3 = road ? count2 : count2 - (n - t) / s;
        if (count3 - count > a) {
          list.push([count, count3]);
        }
        count = -1;
      }
    }
    return list;
  }
  on(line, count) {
    const n = pointAlong(line, count);
    return this.road(n.x, n.z);
  }
  lay(awning, t, n, r, i, a, o, s) {
    if (r - n > 0.05) {
      for (const [c, l] of this.stretches(t, n, r, i, a, 0.5)) {
        awning.stripe(t, c, l, i, a, o, s);
      }
    }
  }
  reach(line, t, n = 6) {
    const changed = [];
    for (const i of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      const a = pointAlong(line, line.length * i);
      let o = 0.2;
      while (o < n && this.area(a.x + a.rx * o, a.z + a.rz * o) === t) {
        o += 0.1;
      }
      changed.push(o > 0.25 ? o - 0.05 : 0);
    }
    return changed.sort((a, b) => a - b)[2];
  }
}
