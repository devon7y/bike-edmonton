// @ts-nocheck
import {
  Fn,
  acos,
  asin,
  atan,
  cameraPosition,
  cameraProjectionMatrix,
  exp,
  float,
  max,
  min,
  mix,
  modelViewMatrix,
  positionGeometry,
  positionLocal,
  smoothstep,
  sqrt,
  step,
  texture,
  uniform,
  varying,
  vec2,
  vec4,
} from 'three/tsl';
import { IcosahedronGeometry, Mesh, MeshBasicNodeMaterial } from 'three/webgpu';
import { cloudsNumber, small } from './clouds.ts';
import { fn, fn2 } from '../light/fog.ts';
import { SKY, small2, surroundingsValue } from './surroundings.ts';

const domeValue = Math.PI;
const domeNumber = 0.0062;
const domeNumber2 = 0.00004;
export function makeDome(ctx, small3) {
  const sunDir = ctx.sky.nodes.sunDir;
  const r = uniform(0);
  const i = uniform(0);
  const varying2 = varying(positionGeometry, 'skyWay').normalize().toVar();
  const y = varying2.y;
  const max2 = max(y, 0);
  const c = varying2.dot(sunDir).clamp(-1, 1);
  const l = acos(varying2.xz.normalize().dot(SKY.sunFlat.xz).clamp(-1, 1)).div(domeValue);
  const sqrt2 = sqrt(asin(max2.min(1)).div(domeValue / 2));
  const d = l.mul(95).add(0.5).div(96);
  const p = sqrt2.mul(127).add(0.5).div(256);
  const rgb = texture(surroundingsValue, vec2(d, p)).level(float(0)).rgb;
  const rgb2 = texture(surroundingsValue, vec2(d, p.add(0.5))).level(float(0)).rgb;
  const fn3 = (e) =>
    float((1 - e * e) / (4 * domeValue)).div(
      float(1 + e * e)
        .sub(c.mul(2 * e))
        .pow(1.5),
    );
  const _ = fn3(0.62).mul(0.72).add(fn3(0.9).mul(0.2)).add(fn3(-0.3).mul(0.08));
  const glowHigh = SKY.glowHigh.add(SKY.glowLow.mul(exp(max2.div(-0.17))));
  const y2 = rgb.add(rgb2.mul(_)).mul(SKY.lift).add(glowHigh).toVar();
  const shown = varying2.sub(sunDir).length().toVar();
  const exp2 = exp(shown.div(-0.045))
    .mul(0.006)
    .add(exp(shown.div(-0.16)).mul(0.0009));
  const S = atan(varying2.z, varying2.x)
    .div(2 * domeValue)
    .sub(i)
    .add(r);
  const C = asin(max2.min(1)).div(domeValue / 2);
  const fn4 = (e) => vec2(S.add(e), C);
  const r2 = texture(small3.veil, fn4(small.veil)).level(float(0)).r.mul(small2.veil);
  const E = texture(small3.cover, fn4(small.fair)).level(float(0)).r.mul(small2.fair).toVar();
  const D = texture(small3.shade, fn4(small.fair)).level(float(0)).r.mul(cloudsNumber).pow(2);
  const exp3 = exp(shown.div(-0.45));
  const mix2 = mix(float(1), D.mul(D).mul(0.9).add(0.3), exp3).add(exp(shown.div(-0.15)).mul(D));
  const exp4 = exp(float(-0.06).div(max(max2, 0.004)));
  const mix3 = mix(mix(y2, SKY.veilSun, r2), SKY.cloudSun.mul(D).mul(mix2).add(SKY.cloudSky), E.mul(exp4));
  const fn5 = fn(varying2).toVar();
  const max3 = max(cameraPosition.y, 2);
  const max4 = max(y.negate(), 0.00001);
  const min2 = min(max3.div(max4), 400000);
  const mix4 = mix(SKY.ground, fn5.mul(0.5), smoothstep(-0.1, 0.5, varying2.z));
  const mix5 = mix(fn5, mix4, fn2(min2, max3, float(0)));
  const mix6 = mix(fn5, mix3, smoothstep(0, 0.07, y));
  const disc = SKY.disc
    .mul(smoothstep(domeNumber * 1.2, domeNumber * 0.85, shown).add(exp2))
    .mul(E.mul(exp4).mul(0.97).oneMinus());
  const mix7 = mix(mix5, mix6.add(disc), step(0, y));
  const meshBasicMaterial = new MeshBasicNodeMaterial({
    side: 1,
    depthWrite: false,
    fog: false,
  });
  meshBasicMaterial.name = 'sky.dome';
  meshBasicMaterial.colorNode = vec4(mix7, 1);
  const reversedDepthBuffer = ctx.renderer.reversedDepthBuffer;
  meshBasicMaterial.vertexNode = Fn(() => {
    const cameraProjectionMatrix2 = cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionLocal, 1)).toVar();
    return vec4(
      cameraProjectionMatrix2.xy,
      reversedDepthBuffer ? float(0) : cameraProjectionMatrix2.w.mul(0.9999999),
      cameraProjectionMatrix2.w,
    );
  })();
  const mesh = new Mesh(new IcosahedronGeometry(1, 4), meshBasicMaterial);
  mesh.name = 'sky';
  mesh.scale.setScalar(4000);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  mesh.castShadow = mesh.receiveShadow = false;
  return {
    mesh,
    frame(t) {
      mesh.position.copy(ctx.camera.position);
      const sunDir = ctx.sky.sunDir;
      i.value = Math.atan2(sunDir.z, sunDir.x) / (2 * domeValue);
      r.value = t * domeNumber2;
    },
  };
}
