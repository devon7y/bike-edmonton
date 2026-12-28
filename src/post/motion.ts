// @ts-nocheck
import { Matrix4, NodeUpdateType, TempNode, Vector2 } from 'three/webgpu';
import {
  cameraProjectionMatrix,
  nodeObject,
  positionLocal,
  positionPrevious,
  renderGroup,
  uniform,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { pixelOf, pixelOf2, pixelThing } from './pixel.ts';
import { same as same5, same2, same3, same4 } from './pass.ts';

class Stream extends TempNode {
  static get type() {
    return 'FrameMotion';
  }
  now = new Matrix4();
  was = new Matrix4();
  nowClip = uniform(new Matrix4());
  wasClip = uniform(new Matrix4());
  back = uniform(new Matrix4()).setGroup(renderGroup);
  middle = uniform(new Vector2()).setGroup(renderGroup);
  lens = cameraProjectionMatrix;
  past = new WeakMap();
  frame = 0;
  constructor() {
    super('vec3');
    this.updateType = NodeUpdateType.OBJECT;
  }
  begin(camera, t) {
    this.frame++;
    this.was.copy(this.now);
    this.now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (t) {
      this.was.copy(this.now);
    }
    this.back.value.multiplyMatrices(this.was, camera.matrixWorld);
    this.middle.value.set(camera.projectionMatrix.elements[8], camera.projectionMatrix.elements[9]);
  }
  get view() {
    return this.now;
  }
  get lastView() {
    return this.was;
  }
  update({ object: object2 }) {
    const object3 = object2;
    let n = this.past.get(object3);
    if (!n) {
      this.past.set(
        object3,
        (n = {
          frame: -1,
          world: new Matrix4(),
          was: new Matrix4(),
        }),
      );
    }
    if (n.frame !== this.frame) {
      n.was.copy(n.frame === this.frame - 1 ? n.world : object3.matrixWorld);
      n.world.copy(object3.matrixWorld);
      n.frame = this.frame;
    }
    this.nowClip.value.multiplyMatrices(this.now, object3.matrixWorld);
    this.wasClip.value.multiplyMatrices(this.was, n.was);
  }
  setup(mesh) {
    const fn = (e, t, n) => same3(varying(same4(same4(e).mul(vec4(same3(t), 1))).xyw, n));
    const same = same4(this.lens);
    const same6 = pixelOf2(mesh)
      ? same3(same4(this.back.mul(vec4(pixelThing, 1))).xyw.toVar())
      : fn(this.wasClip, positionPrevious, 'vPostWas');
    const same7 = pixelOf(mesh)
      ? same2(
          same2(pixelThing.xy)
            .mul(vec2(same.element(0).x, same.element(1).y))
            .div(same5(pixelThing.z).negate())
            .sub(this.middle),
        )
      : null;
    if (same7) {
      return same3(vec3(same7.sub(same6.xy.div(same6.z)), same6.z));
    }
    const depth = fn(this.nowClip, positionLocal, 'vPostNow');
    return same3(vec3(depth.xy.div(depth.z).sub(same6.xy.div(same6.z)), same6.z));
  }
}
export const stream = new Stream();
export const same = same3(nodeObject(stream));
