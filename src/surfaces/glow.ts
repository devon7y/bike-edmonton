// @ts-nocheck
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { Fn, float, fract, mix, normalView, positionViewDirection, sin, smoothstep, step, vec3 } from 'three/tsl';
import { varying, varying2, varying3 } from './varyings.ts';

export function glowOf(ctx) {
  const { night, time } = ctx.sky.nodes;
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'glow';
  meshStandardMaterial.colorNode = varying2.mul(0.55).add(0.03);
  meshStandardMaterial.roughnessNode = float(0.35).sub(varying.y.mul(0.3)).clamp(0.05, 1);
  meshStandardMaterial.emissiveNode = Fn(() => {
    const mix2 = mix(varying3.x, varying3.y, night).toVar();
    const w = varying3.w.mul(91.7);
    const fract2 = fract(sin(time.mul(11).add(w).floor().mul(12.9898)).mul(43758.5453));
    const step2 = step(0.72, fract(time.mul(0.11).add(w)));
    const float2 = float(1)
      .sub(varying3.z.mul(step2).mul(step(0.45, fract2)).mul(0.85))
      .sub(varying3.z.mul(0.06).mul(sin(time.mul(47).add(w))));
    const smoothstep2 = smoothstep(0.35, 1, normalView.dot(positionViewDirection).abs());
    return mix(varying2, vec3(1), smoothstep2.mul(mix2).mul(0.55)).mul(mix2).mul(float2).mul(12);
  })();
  return meshStandardMaterial;
}
