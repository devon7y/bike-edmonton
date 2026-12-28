// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { EYE_HEIGHT } from '../core/eye.ts';

export function makeJump(ctx) {
  const { camera, rider, world } = ctx;
  const vector3 = new Vector3();
  const quaternion = new Quaternion();
  const o = {
    ...rider.footing,
  };
  let ctx2 = null;
  let c = false;
  const fn = (e) => world.footing(e.x, e.z, world.groundY(e.x, e.z) + 1, o).y;
  function fn2(e, n) {
    camera.rotation.set(n, -e, 0, 'YXZ');
    quaternion.copy(camera.quaternion);
  }
  function keep() {
    if (ctx2) {
      camera.position.copy(vector3);
      camera.quaternion.copy(quaternion);
      if (camera.fov !== ctx2.fov) {
        camera.fov = ctx2.fov;
        camera.updateProjectionMatrix();
      }
    }
  }
  return {
    get pose() {
      return ctx2;
    },
    keep,
    stand(r, a) {
      const o = fn(r);
      vector3.set(r.x, o + r.eye, r.z);
      camera.position.copy(vector3);
      fn2(r.yaw, r.pitch);
      ctx2 = a ? r : null;
      keep();
      rider.at.set(r.x, o, r.z);
      rider.yaw = r.yaw;
      rider.velocity.set(0, 0, 0);
      ctx.bus.send('jump', {
        x: r.x,
        z: r.z,
        yaw: r.yaw,
      });
      ctx.picture.cut?.();
    },
    settle() {
      if (!ctx2) {
        return false;
      }
      const y = fn(ctx2);
      if (Math.abs(y + ctx2.eye - vector3.y) < 0.01) {
        return false;
      }
      vector3.y = y + ctx2.eye;
      rider.at.y = y;
      return true;
    },
    move(x, t, z, yaw, pitch, fov = ctx2?.fov ?? 58) {
      ctx2 = {
        x,
        z,
        yaw,
        pitch,
        eye: EYE_HEIGHT,
        fov,
      };
      rider.velocity.set(x, t, z).sub(vector3);
      c = true;
      vector3.set(x, t, z);
      fn2(yaw, pitch);
      rider.at.set(x, world.groundY(x, z), z);
      rider.yaw = yaw;
    },
    pace(e) {
      if (c) {
        rider.velocity.divideScalar(e || 1);
        c = false;
      } else if (ctx2) {
        rider.velocity.set(0, 0, 0);
      }
    },
  };
}
