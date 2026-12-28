// @ts-nocheck
import { Vector3 } from 'three/webgpu';

const seenValue = Math.tan((29 * Math.PI) / 180);
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const vector3_3 = new Vector3();
export class Seen {
  at = new Vector3();
  looks = new Vector3(0, 0, -1);
  reach = 1;
  up = new Vector3();
  tanUp = 1;
  tanSide = 1;
  n = new Float64Array(12);
  falls = new Vector3();
  set(camera, t, n, r) {
    camera.updateMatrixWorld();
    camera.matrixWorld.extractBasis(vector3, vector3_2, vector3_3);
    this.at.setFromMatrixPosition(camera.matrixWorld);
    this.looks.copy(vector3_3).negate();
    this.up.copy(vector3_2);
    const tanUp = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom;
    this.tanUp = tanUp;
    this.tanSide = tanUp * camera.aspect;
    this.reach = Math.min(2.5, Math.max(0.25, tanUp / seenValue)) / n;
    const a = Math.min(1.5, Math.atan(this.tanUp) + r);
    const o = Math.min(1.5, Math.atan(this.tanSide) + r);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const cos2 = Math.cos(o);
    const sin2 = Math.sin(o);
    const n2 = this.n;
    for (let i = 0; i < 3; i++) {
      const component = vector3.getComponent(i);
      const component2 = vector3_2.getComponent(i);
      const component3 = -vector3_3.getComponent(i);
      n2[i] = component * cos2 + component3 * sin2;
      n2[3 + i] = -component * cos2 + component3 * sin2;
      n2[6 + i] = component2 * cos + component3 * sin;
      n2[9 + i] = -component2 * cos + component3 * sin;
    }
    const y = Math.max(0.12, t.y);
    this.falls.set(-t.x / y, -1, -t.z / y);
  }
  turned(pack) {
    return Math.max(
      this.looks.distanceTo(pack.looks),
      this.up.distanceTo(pack.up),
      Math.abs(this.tanSide - pack.tanSide),
      Math.abs(this.tanUp - pack.tanUp),
    );
  }
  copy(pack) {
    this.at.copy(pack.at);
    this.looks.copy(pack.looks);
    this.up.copy(pack.up);
    this.falls.copy(pack.falls);
    this.reach = pack.reach;
    this.tanUp = pack.tanUp;
    this.tanSide = pack.tanSide;
    this.n.set(pack.n);
  }
  ball(e, t, n, r) {
    const n2 = this.n;
    e -= this.at.x;
    t -= this.at.y;
    n -= this.at.z;
    for (let i = 0; i < 12; i += 3) {
      if (n2[i] * e + n2[i + 1] * t + n2[i + 2] * n < -r) {
        return false;
      }
    }
    return true;
  }
  shadow(e, t, n, r, i) {
    const n2 = this.n;
    const x = this.falls.x * i;
    const y = this.falls.y * i;
    const z = this.falls.z * i;
    e -= this.at.x;
    t -= this.at.y;
    n -= this.at.z;
    for (let i = 0; i < 12; i += 3) {
      const l = n2[i] * e + n2[i + 1] * t + n2[i + 2] * n;
      const u = n2[i] * x + n2[i + 1] * y + n2[i + 2] * z;
      if (l + Math.max(0, u) < -r) {
        return false;
      }
    }
    return true;
  }
}
