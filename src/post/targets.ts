// @ts-nocheck
import {
  BlendMode,
  DepthTexture,
  FloatType,
  HalfFloatType,
  Matrix4,
  NearestFilter,
  RenderTarget,
  UnsignedByteType,
  UnsignedIntType,
} from 'three/webgpu';
import {
  Fn,
  cameraProjectionMatrixInverse,
  cameraWorldMatrix,
  float,
  getViewPosition,
  mrt,
  texture,
  uniform,
  vec2,
  vec4,
  viewportDepthTexture,
} from 'three/tsl';
import { doLayers, layersOf, layersOf10, layersOf11, layersOf12, layersOf8 } from './layers.ts';
import { same } from './motion.ts';

export const renderTarget = new RenderTarget(1, 1, {
  count: 4,
  type: HalfFloatType,
});
const [colour, velocity, normal, paint] = renderTarget.textures;
colour.name = 'output';
velocity.name = 'velocity';
normal.name = 'normal';
paint.name = 'paint';
paint.type = UnsignedByteType;
for (const dataTexture of [colour, normal, paint]) {
  dataTexture.minFilter = dataTexture.magFilter = NearestFilter;
}
velocity.minFilter = velocity.magFilter = NearestFilter;
const depthTexture = (renderTarget.depthTexture = new DepthTexture(1, 1));
depthTexture.name = 'post.depth';
export const targetsTable = {
  colour,
  velocity,
  normal,
  paint,
  depth: depthTexture,
};
export const renderTarget2 = new RenderTarget(1, 1, {
  depthBuffer: false,
  type: HalfFloatType,
});
renderTarget2.texture.name = 'post.lit';
const renderTarget3 = new RenderTarget(1, 1, {
  depthBuffer: false,
  type: HalfFloatType,
});
renderTarget3.texture.name = 'post.last';
export const renderTarget4 = renderTarget3;
export const targetsTable2 = {
  picture: texture(renderTarget3.texture),
  view: uniform(new Matrix4()),
};
export const targetsOf = (e, t) => {
  const cameraWorldMatrix2 = cameraWorldMatrix.mul(vec4(getViewPosition(e, t, cameraProjectionMatrixInverse), 1));
  const view = targetsTable2.view.mul(vec4(cameraWorldMatrix2.xyz, 1)).toVar();
  return targetsTable2.picture
    .sample(view.xy.div(view.w.max(0.0001)).mul(vec2(0.5, -0.5)).add(0.5).clamp(0.002, 0.998))
    .level(float(0)).rgb;
};
export function doTargets(e, t) {
  renderTarget.setSize(e, t);
  renderTarget2.setSize(e, t);
}
export function outputsOf(renderer) {
  depthTexture.type = renderer.reversedDepthBuffer ? FloatType : UnsignedIntType;
  viewportDepthTexture().value.type = depthTexture.type;
  const mrt2 = mrt({
    output: Fn((e) => layersOf8(e))(),
    velocity: Fn((mesh) => (layersOf(mesh.material) ? vec4(0) : vec4(same, layersOf12(mesh))))(),
    normal: Fn((mesh) => layersOf10(mesh))(),
    paint: Fn((mesh) => layersOf11(mesh))(),
  });
  const blendMode = new BlendMode(6);
  for (const e of ['velocity', 'normal', 'paint']) {
    mrt2.setBlendMode(e, blendMode).setClearColor(e, 0, +(e === 'normal'));
  }
  doLayers(mrt2);
  return mrt2;
}
