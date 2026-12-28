// @ts-nocheck
import { Eye } from './eye-cover.ts';

const sightList = [0, 3, 6.5];
const sightNumber = 1.2;
const sightNumber2 = 0.25;
class Ctx {
  on = false;
  turns = 0;
  now = this;
  soon;
  eye = new Eye();
  next = sightList.map(() => new Eye());
  tiles = new Map();
  changed = true;
  x = Infinity;
  z = 0;
  y = 0;
  along = 0;
  half = 0;
  constructor() {
    const { next } = this;
    this.soon = {
      hidesBox: (t, n, r, i, a) => {
        if (!this.on) {
          return false;
        }
        for (const o of next) {
          if (!o.hidesBox(t, n, r, i, a)) {
            return false;
          }
        }
        return true;
      },
      hidesRound: (t, n, r, i) => {
        if (!this.on) {
          return false;
        }
        for (const a of next) {
          if (!a.hidesRound(t, n, r, i)) {
            return false;
          }
        }
        return true;
      },
    };
  }
  tile(e, x0, z0, r) {
    const ears = r?.[0];
    if (ears) {
      this.tiles.set(e, {
        x0,
        z0,
        walls: ears.walls,
        plots: ears.plots,
      });
    } else {
      this.tiles.delete(e);
    }
    this.changed = true;
  }
  fill(hand, t, n, r, i, a) {
    hand.open(t, n, r, i, a);
    for (const value of this.tiles.values()) {
      const x0 = Math.max(value.x0 - t, 0, t - value.x0 - 128);
      const z0 = Math.max(value.z0 - r, 0, r - value.z0 - 128);
      if (x0 * x0 + z0 * z0 < 62500) {
        hand.add(value.walls);
      }
    }
    hand.close();
  }
  indoors(e, t, n) {
    for (const value of this.tiles.values()) {
      if (Math.max(value.x0 - e, e - value.x0 - 128, value.z0 - n, n - value.z0 - 128) > 60) {
        continue;
      }
      const plots = value.plots;
      for (let r = 0; r < plots.length;) {
        const plot = plots[r];
        const plot2 = plots[r + 1];
        const s = r + 2;
        r = s + plot * 2;
        if (t > plot2) {
          continue;
        }
        let c = false;
        for (let t = s, a = r - 2; t < r; a = t, t += 2) {
          if (
            plots[t + 1] > n != plots[a + 1] > n &&
            e < ((plots[a] - plots[t]) * (n - plots[t + 1])) / (plots[a + 1] - plots[t + 1]) + plots[t]
          ) {
            c = !c;
          }
        }
        if (c) {
          return true;
        }
      }
    }
    return false;
  }
  look(camera, t) {
    camera.updateMatrixWorld();
    const elements = camera.matrixWorld.elements;
    const element = elements[12];
    const element2 = elements[13];
    const element3 = elements[14];
    const distance = Math.hypot(elements[8], elements[10]);
    const on = this.on;
    this.on = !this.indoors(element, element2, element3);
    if (this.on !== on) {
      this.turns++;
    }
    if (!this.on) {
      return;
    }
    this.changed ||= !on;
    const c = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom;
    const l = Math.atan(c * camera.aspect) + 0.04;
    const u = Math.asin(Math.min(1, Math.abs(elements[9]))) + Math.atan(c);
    const along = Math.atan2(-elements[10], -elements[8]);
    const half =
      u > 1.2 || distance < 0.3
        ? Math.PI
        : Math.min(Math.PI, Math.atan(Math.tan(Math.min(1.5, l)) / Math.cos(u)) + 0.04);
    this.fill(this.eye, element, element2, element3, along, half);
    const angle = Math.abs(Math.atan2(Math.sin(along - this.along), Math.cos(along - this.along)));
    if (
      !this.changed &&
      Math.hypot(element - this.x, element2 - this.y, element3 - this.z) < sightNumber &&
      angle < sightNumber2 &&
      half < this.half + 0.05
    ) {
      return;
    }
    this.changed = false;
    this.x = element;
    this.y = element2;
    this.z = element3;
    this.along = along;
    this.half = half;
    const distance2 = Math.hypot(t.x, t.z);
    const h = distance2 > 0.5 ? t.x / distance2 : -elements[8] / (distance || 1);
    const g = distance2 > 0.5 ? t.z / distance2 : -elements[10] / (distance || 1);
    for (let i = 0; i < sightList.length; i++) {
      this.fill(
        this.next[i],
        element + h * sightList[i],
        element2,
        element3 + g * sightList[i],
        along,
        Math.min(Math.PI, half + 0.5),
      );
    }
  }
  hidesBox(e, t, n, r, i) {
    return this.on && this.eye.hidesBox(e, t, n, r, i);
  }
  hidesRound(e, t, n, r) {
    return this.on && this.eye.hidesRound(e, t, n, r);
  }
}
export const ctx = new Ctx();
