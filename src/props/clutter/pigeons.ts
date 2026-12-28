// @ts-nocheck
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { materialOf } from './material.ts';
import { pigeonModelTable } from './pigeon-model.ts';

const count = 72;
const pigeonsNumber = 74;
const pigeonsNumber2 = 90;
const pigeonsNumber3 = 4.2;
export function makePigeons(ctx) {
  const fn = (t) => ctx.props.moving('clutter.pigeon.' + t, materialOf(ctx, t, pigeonModelTable[t], false), count);
  const n = fn('standing');
  const r = fn('flying');
  const i = fn('wingRight');
  const a = fn('wingLeft');
  const random = ctx.random('pigeons');
  const s = {
    y: 0,
    surface: '',
    kind: 'walk',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  const from = Array.from(
    {
      length: count,
    },
    () => ({
      flock: null,
      up: 0,
      x: 0,
      y: 0,
      z: 0,
      yaw: 0,
      size: 1,
      tx: 0,
      ty: 0,
      tz: 0,
      wait: 0,
      peck: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      beat: 0,
      tint: 16777215,
    }),
  );
  const byKey = new Map();
  const scale = new Matrix4().makeScale(0, 0, 0);
  const matrix4 = new Matrix4();
  const quaternion = new Matrix4();
  const quaternion2 = new Quaternion();
  const quaternion3 = new Quaternion();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3();
  const vector3_3 = new Vector3(1, 0, 0);
  const vector3_4 = new Vector3(0, 1, 0);
  const vector3_5 = new Vector3(0, 0, 1);
  const list = new Uint8Array(count);
  let x = 0;
  let S = false;
  const fn2 = (t, n, r) => ctx.world.footing(t, n, r + 0.6, s).y;
  const fn3 = (e, tx, tz, ty) => {
    e.x = tx;
    e.z = tz;
    e.y = ty;
    e.yaw = random() * 6.283;
    e.size = 0.94 + 0.16 * random();
    e.up = 0;
    e.wait = random() * 3;
    e.peck = random() * 6;
    e.tx = tx;
    e.tz = tz;
    e.ty = ty;
    const i = 175 + Math.floor(80 * random());
    e.tint =
      random() < 0.18
        ? (i << 16) | (Math.floor(i * 0.82) << 8) | Math.floor(i * 0.72)
        : (i << 16) | (i << 8) | Math.min(255, i + 6);
  };
  const fn4 = (flock) => {
    flock.live = true;
    let count = flock.count;
    for (const r of from) {
      if (r.flock || r.up) {
        continue;
      }
      const random2 = random() * 6.283;
      const a = 0.3 + 1.7 * Math.sqrt(random());
      const x = flock.x + Math.sin(random2) * a;
      const z = flock.z + Math.cos(random2) * a;
      const l = fn2(x, z, ctx.world.groundY(x, z));
      fn3(r, x, z, l);
      r.flock = flock;
      if (!--count) {
        break;
      }
    }
  };
  const fn5 = (ears, t, n, r, i) => {
    const x = ears.x - t;
    const z = ears.z - n;
    const distance = Math.hypot(x, z) || 1;
    const l = 4.5 + 3 * random();
    ears.vx = (x / distance) * l * 0.5 + r * 0.75 + (random() - 0.5) * 3;
    ears.vz = (z / distance) * l * 0.5 + i * 0.75 + (random() - 0.5) * 3;
    ears.vy = 2.6 + 1.8 * random();
    ears.up = 0.001 - random() * 0.22;
    ears.beat = random() * 6;
    ears.flock = null;
  };
  ctx.bus.on('flock', (e) => {
    if (S) {
      return;
    }
    let count = e.count;
    for (const n of from) {
      if (!count) {
        break;
      }
      if (!(n.flock || n.up)) {
        fn3(n, e.x + (random() - 0.5) * 2, e.z + (random() - 0.5) * 2, e.y);
        fn5(n, e.x, e.z, 0, 0);
        count--;
      }
    }
  });
  return {
    tile(tile, t, list) {
      const r = tile.tx + ',' + tile.tz;
      if (t === 'relod' && byKey.has(r)) {
        return;
      }
      for (const e of byKey.get(r) ?? []) {
        for (const t of from) {
          if (t.flock === e) {
            t.flock = null;
          }
        }
      }
      byKey.delete(r);
      if (t === 'out' || !list) {
        return;
      }
      const list2 = [];
      for (let i = 0; i < list.length; i += 3) {
        list2.push({
          x: list[i],
          z: list[i + 1],
          count: list[i + 2],
          live: false,
          gone: 0,
        });
      }
      byKey.set(r, list2);
    },
    frame(t) {
      const position = ctx.camera.position;
      const rider = ctx.rider;
      const D = rider.state !== 'above' && rider.state !== 'inside';
      t = Math.min(t, 0.05);
      if ((x -= t) <= 0) {
        x = 0.4;
        for (const value of byKey.values()) {
          for (let i = 0; i < value.length; i++) {
            const override = value[i];
            const distance =
              Math.hypot(override.x - position.x, override.z - position.z) + Math.max(0, position.y - 40);
            if (override.gone > 0) {
              override.gone -= 0.4;
            }
            if (
              !override.live &&
              distance < pigeonsNumber &&
              override.gone <= 0 &&
              (distance > 45 || ctx.clock.now < 3 || !ctx.world.settled())
            ) {
              fn4(override);
            } else if (override.live && distance > pigeonsNumber2) {
              override.live = false;
              for (let i = 0; i < count; i++) {
                if (from[i].flock === override) {
                  from[i].flock = null;
                }
              }
            }
          }
        }
      }
      const O = 2.6 + Math.hypot(rider.velocity.x, rider.velocity.z) * 0.55;
      let count2 = 0;
      let x2 = 0;
      let y = 0;
      let z = 0;
      for (let i2 = 0; i2 < count; i2++) {
        const from2 = from[i2];
        let x = 0;
        if (from2.up) {
          from2.up += t;
          if (from2.up > pigeonsNumber3) {
            from2.up = 0;
          } else if (from2.up > 0) {
            x = 2;
            const up = Math.min(1, from2.up * 2.2);
            const angle = Math.atan2(from2.vx, -from2.vz);
            from2.x += from2.vx * t * up;
            from2.z += from2.vz * t * up;
            from2.y += from2.vy * t * up;
            from2.vx *= 1 + t * 0.28;
            from2.vz *= 1 + t * 0.28;
            from2.yaw += Math.atan2(Math.sin(angle - from2.yaw), Math.cos(angle - from2.yaw)) * Math.min(1, t * 7);
            from2.beat += t * (from2.up < 1.2 ? 52 : 40);
          } else {
            x = 1;
          }
        } else if (from2.flock) {
          x = 1;
          const x3 = from2.x - rider.at.x;
          const z2 = from2.z - rider.at.z;
          if (D && x3 * x3 + z2 * z2 < O * O && Math.abs(rider.at.y - from2.y) < 3) {
            from2.flock.live = true;
            from2.flock.gone = 40;
            count2++;
            x2 = from2.x;
            y = from2.y;
            z = from2.z;
            fn5(
              from2,
              rider.at.x - rider.velocity.x * 0.3,
              rider.at.z - rider.velocity.z * 0.3,
              rider.velocity.x,
              rider.velocity.z,
            );
          } else if ((from2.wait -= t) > 0) {
            from2.peck += t;
          } else {
            const tx = from2.tx - from2.x;
            const tz = from2.tz - from2.z;
            const distance = Math.hypot(tx, tz);
            if (distance < 0.03) {
              from2.wait = 0.6 + random() * 3.4;
              const flock = from2.flock;
              const random2 = random() * 6.283;
              const random3 = random() * 2;
              const tx = flock.x + Math.sin(random2) * random3;
              const tz = flock.z + Math.cos(random2) * random3;
              const ty = fn2(tx, tz, from2.y);
              if (Math.abs(ty - from2.y) < 0.05) {
                from2.tx = tx;
                from2.tz = tz;
                from2.ty = ty;
              }
            } else {
              const distance2 = Math.min(distance, t * 0.32);
              const angle = Math.atan2(tx, -tz);
              from2.x += (tx / distance) * distance2;
              from2.z += (tz / distance) * distance2;
              from2.y += (from2.ty - from2.y) * (distance2 / distance);
              from2.yaw += Math.atan2(Math.sin(angle - from2.yaw), Math.cos(angle - from2.yaw)) * Math.min(1, t * 6);
            }
          }
        }
        const size = from2.size * (x === 2 ? Math.min(1, (pigeonsNumber3 - from2.up) * 2.5) : 1);
        vector3_2.setScalar(size);
        vector3.set(from2.x, from2.y, from2.z);
        quaternion2.setFromAxisAngle(vector3_4, -from2.yaw);
        if (x === 1) {
          const t =
            from2.wait <= 0
              ? 0.05 * Math.sin(ctx.clock.now * 16 + i2)
              : Math.max(0, Math.sin(from2.peck * 2.6 + i2)) ** 2 *
                (Math.sin(from2.peck * 0.9 + i2 * 2) > 0 ? 0.85 : 0.06);
          quaternion2.multiply(quaternion3.setFromAxisAngle(vector3_3, -t));
          matrix4.compose(vector3, quaternion2, vector3_2);
          n.set(i2, matrix4, from2.tint);
        } else {
          n.set(i2, scale);
        }
        if (x === 2) {
          quaternion2.multiply(
            quaternion3.setFromAxisAngle(vector3_3, Math.min(0.5, 0.16 * from2.vy * Math.max(0, 1 - from2.up * 0.5))),
          );
          vector3.y -= 0.05;
          matrix4.compose(vector3, quaternion2, vector3_2);
          r.set(i2, matrix4, from2.tint);
          const e = Math.sin(from2.beat) * (from2.up < 2 ? 1 : 0.72) + 0.18;
          for (const t of [1, -1]) {
            quaternion.makeRotationAxis(vector3_5, t * e);
            quaternion.setPosition(t * 0.035, 0.14, 0);
            quaternion.premultiply(matrix4);
            (t > 0 ? i : a).set(i2, quaternion, from2.tint);
          }
        } else {
          r.set(i2, scale);
          i.set(i2, scale);
          a.set(i2, scale);
        }
        if (x !== list[i2]) {
          list[i2] = x;
          n.jump(i2);
          r.jump(i2);
          i.jump(i2);
          a.jump(i2);
        }
      }
      n.count = r.count = i.count = a.count = count;
      n.commit();
      r.commit();
      i.commit();
      a.commit();
      if (count2) {
        S = true;
        ctx.bus.send('flock', {
          x: x2,
          y,
          z,
          count: count2,
        });
        S = false;
      }
    },
  };
}
