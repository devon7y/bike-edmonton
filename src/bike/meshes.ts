// @ts-nocheck
import { Euler, Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { partsList, partsList2, partsList5 } from './parts.ts';
import { materialTable } from './material.ts';

const meshesList = [9, 34, 130];
let world = null;
export const doMeshes = (backend) => {
  world = backend;
};
export class Meshes {
  sets;
  body = new Matrix4();
  part = new Matrix4();
  none = new Matrix4().makeScale(0, 0, 0);
  place = new Vector3();
  one = new Vector3(1, 1, 1);
  turn = new Quaternion();
  angles = new Euler(0, 0, 0, 'YXZ');
  here = [];
  constructor(ctx, backend, count) {
    const material = ctx.materials.get('bike.body');
    const fn = (i) =>
      ctx.props.moving(
        'bike.' + i,
        meshesList.map((to, index) => {
          const geometry = backend.get(i + index);
          if (i === 'traffic') {
            Object.assign(geometry?.userData ?? {}, materialTable);
          }
          return {
            to,
            parts: geometry
              ? [
                  {
                    geometry,
                    material,
                    shadow: index < 2 ? 'all' : 'none',
                  },
                ]
              : [],
          };
        }),
        count,
      );
    this.sets = {
      traffic: fn('traffic'),
      trafficFront: fn('trafficFront'),
      trafficRear: fn('trafficRear'),
      trafficCrank: fn('trafficCrank'),
    };
    for (const e of this.all) {
      e.count = count;
    }
    for (let i = 0; i < count; i++) {
      this.here[i] = true;
      this.hide(i);
    }
  }
  static open(ctx, count) {
    return world && world.has('traffic0') ? new Meshes(ctx, world, count) : null;
  }
  get all() {
    const sets = this.sets;
    return [sets.traffic, sets.trafficFront, sets.trafficRear, sets.trafficCrank];
  }
  set(e, t, n, r, i) {
    const { body, sets } = this;
    const s = Math.min(1, Math.max(0, (r - 1.6) / 4.5));
    body.compose(
      this.place.set(t.x, t.y, t.z),
      this.turn.setFromEuler(this.angles.set(t.pitch, -t.yaw, -t.lean)),
      this.one,
    );
    const fn = (table, n, r, i, o, s) => {
      this.part
        .compose(this.place.set(0, n, r - partsList5[2]), this.turn.setFromEuler(this.angles.set(-i, -o, 0)), this.one)
        .premultiply(body);
      table.set(e, this.part, 16777215, s, 0);
    };
    fn(sets.traffic, 0, 0, 0, 0, 1);
    fn(sets.trafficFront, partsList[1], partsList[2], n, t.steer, s);
    fn(sets.trafficRear, partsList2[1], partsList2[2], n, 0, s);
    fn(sets.trafficCrank, partsList5[1], partsList5[2], t.crank, 0, 0);
    if (i || !this.here[e]) {
      for (const t of this.all) {
        t.jump(e);
      }
    }
    this.here[e] = true;
  }
  hide(e) {
    if (this.here[e]) {
      this.here[e] = false;
      for (const table of this.all) {
        table.set(e, this.none);
      }
    }
  }
  commit() {
    for (const open of this.all) {
      open.commit();
    }
  }
}
