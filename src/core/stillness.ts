// @ts-nocheck
import { Matrix4 } from 'three/webgpu';

const stillnessNumber = 45;
const stillnessNumber2 = 12;
export function makeStillness(ctx) {
  const matrix4 = new Matrix4();
  const matrix4_2 = new Matrix4();
  let r = 0;
  let hour = NaN;
  let width = 0;
  return () => {
    const { camera, clock, sky, renderer } = ctx;
    matrix4_2.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const paused =
      clock.paused && matrix4_2.equals(matrix4) && sky.hour === hour && renderer.domElement.width === width;
    matrix4.copy(matrix4_2);
    hour = sky.hour;
    width = renderer.domElement.width;
    r = paused ? r + 1 : 0;
    return r > stillnessNumber && r % stillnessNumber2 !== 0;
  };
}
