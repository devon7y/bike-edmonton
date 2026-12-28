// @ts-nocheck
import {
  cross,
  dFdx,
  dFdy,
  mix as mix2,
  normalWorldGeometry as normalWorldGeometry2,
  positionGeometry,
  positionView,
  step,
  texture,
  varying as varying2,
  vec2,
  vec4,
} from 'three/tsl';

export const y = normalWorldGeometry2.y;
export const varying = varying2(positionGeometry, 'vLocal');
const normalWorldGeometry = normalWorldGeometry2;
const mix = mix2(varying.z, varying.x, step(normalWorldGeometry.x.abs(), normalWorldGeometry.z.abs()));
export const localOf = () => step(0.7, y.abs());
export const localOf2 = (e) => mix2(vec2(mix, varying.y), varying.xz, e);
export const localOf3 = (wear, t, n, r = n) => texture(wear, t.mul(vec2(n, r)).div(128));
export const localNumber = 0.65;
export const localOf4 = (depth) => vec4(depth.w, depth.y, depth.x, depth.z);
export function localOf5(uv, vec3, xy) {
  const dFdx2 = dFdx(uv);
  const dFdy2 = dFdy(uv);
  const dFdx3 = dFdx(positionView);
  const dFdy3 = dFdy(positionView);
  const cross2 = cross(dFdy3, vec3).toVar();
  const cross3 = cross(vec3, dFdx3).toVar();
  const cross4 = cross2.mul(dFdx2.x).add(cross3.mul(dFdy2.x)).toVar();
  const cross5 = cross2.mul(dFdx2.y).add(cross3.mul(dFdy2.y)).toVar();
  return cross4
    .mul(xy.x)
    .add(cross5.mul(xy.y))
    .mul(cross4.dot(cross4).max(cross5.dot(cross5)).max(1e-20).inverseSqrt());
}
export function makeLocal(renderer, int, dFdx, dFdy) {
  if (renderer.backend?.device?.adapterInfo?.architecture !== 'swiftshader') {
    return (e, i) => texture(e, i).depth(int).grad(dFdx, dFdy);
  }
  const deep = dFdx.dot(dFdx).toVar();
  const a = dFdy.dot(dFdy).toVar();
  const mix = mix2(dFdy, dFdx, step(a, deep)).toVar();
  const log2 = deep.min(a).max(deep.max(a).div(16)).max(1e-12).log2().mul(0.5).toVar();
  return (e, n) =>
    [-0.375, -0.125, 0.125, 0.375]
      .map((r) =>
        texture(e, n.add(mix.mul(r)))
          .depth(int)
          .level(log2.add(Math.log2(e.image.width)).max(0)),
      )
      .reduce((sum, t) => sum.add(t))
      .div(4);
}
