// @ts-nocheck
import { Ground, Thing } from '../../world/schema.ts';
import { foundOf3 } from '../../places/found.ts';
import { groundHeight } from '../../street/ground-height.ts';
import { turnsValue } from '../turns.ts';

const roomNumber = (Math.PI * 2) / 65536;
const roomTable = {
  [Thing.Tree]: 0.85,
  [Thing.Lamp]: 0.4,
  [Thing.Signal]: 0.7,
  [Thing.PedSignal]: 0.5,
  [Thing.StopSign]: 0.4,
  [Thing.StreetSign]: 0.4,
  [Thing.SignPost]: 0.3,
  [Thing.Hydrant]: 1.1,
  [Thing.Bin]: 0.6,
  [Thing.Bench]: 1.3,
  [Thing.Bollard]: 0.4,
  [Thing.Grate]: 0,
  [Thing.Manhole]: 0,
  [Thing.Drain]: 0.5,
  [Thing.SubwayEntrance]: 4,
  [Thing.PostBox]: 0.6,
  [Thing.CellarDoor]: 1.3,
  [Thing.FoodCart]: 2.6,
  [Thing.Newsstand]: 3,
  [Thing.NewsBox]: 0.5,
  [Thing.LinkKiosk]: 1.3,
  [Thing.Planter]: 1,
  [Thing.BikeRack]: 1.2,
  [Thing.SteamStack]: 1.2,
  [Thing.TrashBags]: 1.6,
  [Thing.Shrub]: 0.5,
  [Thing.Flagpole]: 0.5,
  [Thing.Fountain]: 2.5,
  [Thing.Statue]: 2.5,
  [Thing.ParkedCar]: 0,
  [Thing.Shed]: 0,
  [Thing.VaultLights]: 0,
  [Thing.Rock]: 1,
};
export class Room {
  tile;
  at = [];
  constructor(tile) {
    this.tile = tile;
    for (const t of foundOf3(tile.tx, tile.tz)) {
      this.add(t.x, t.z, 0.8);
    }
    for (let i = 0; i < turnsValue.length; i += 4) {
      const n = turnsValue[i];
      const r = turnsValue[i + 1];
      const i2 = turnsValue[i + 3] * 0.8;
      if (Math.abs(n - tile.x0 - 64) < 68 + i2 && Math.abs(r - tile.z0 - 64) < 68 + i2) {
        this.line(n, r, (turnsValue[i + 2] * Math.PI) / 180 + Math.PI / 2, i2 + 1.5, 2);
      }
    }
    const points = tile.t.points;
    for (let i = 0; i < points.rows; i++) {
      const n = points.xz[2 * i] / 100;
      const r = points.xz[2 * i + 1] / 100;
      const i2 = points.kind[i];
      if (i2 === Thing.Ramp) {
        this.add(n, r, points.a[i] / 200 + 0.7);
      } else if (i2 === Thing.BusStop) {
        this.line(n, r, points.yaw[i] * roomNumber, Math.max(9, points.a[i] / 100), 1.2);
      } else if (i2 === Thing.Dock) {
        this.line(n, r, points.yaw[i] * roomNumber + Math.PI / 2, points.b[i] * 0.72 + 3, 2);
      } else {
        const e = roomTable[i2] ?? 0.5;
        if (e > 0) {
          this.add(n, r, e);
        }
      }
    }
  }
  add(e, t, n) {
    this.at.push(e, t, n);
  }
  line(e, t, n, r, i) {
    const a = Math.max(1, Math.ceil(r / i));
    const cos = Math.cos(n);
    const sin = Math.sin(n);
    for (let i2 = 0; i2 <= a; i2++) {
      const c = (i2 / a - 0.5) * r;
      this.add(e + cos * c, t + sin * c, i);
    }
  }
  free(e, t, n) {
    const at = this.at;
    for (let i = 0; i < at.length; i += 3) {
      const a = at[i] - e;
      const o = at[i + 1] - t;
      const s = at[i + 2] + n;
      if (a * a + o * o < s * s) {
        return false;
      }
    }
    return true;
  }
  walk(e, t, n = 0) {
    return this.paved(e, t)
      ? n <= 0 || (this.paved(e + n, t) && this.paved(e - n, t) && this.paved(e, t + n) && this.paved(e, t - n))
      : false;
  }
  paved(ax, az) {
    const n = groundHeight(this.tile, ax, az);
    if (n < 0) {
      return false;
    }
    const r = this.tile.t.areas.kind[n];
    return r === Ground.Pavement || r === Ground.Plaza;
  }
  take(e, t, n, r = n) {
    if (!this.free(e, t, n) || !this.walk(e, t, Math.min(n, 0.3))) {
      return false;
    }
    this.add(e, t, r);
    return true;
  }
}
