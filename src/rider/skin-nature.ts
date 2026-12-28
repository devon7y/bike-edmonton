// @ts-nocheck
import { MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu';
import {
  BRDF_GGX,
  abs,
  attribute,
  clamp,
  diffuseColor,
  dot,
  float,
  mix,
  normalMap,
  normalView,
  normalViewGeometry,
  positionGeometry,
  positionViewDirection,
  pow,
  roughness,
  saturate,
  smoothstep,
  specularColor,
  texture,
  uv,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import { localOf4 } from '../surfaces/local.ts';
import { out, weaveList } from './weave.ts';

const look = {
  skin: 0,
  eye: 1,
  fleece: 2,
  denim: 3,
  jersey: 4,
  shoe: 5,
  glove: 6,
  hair: 7,
};
const skinNatureList = [4096, 2048];
export class SkinNature extends PhysicalLightingModel {
  nature;
  constructor(nature) {
    super();
    this.nature = nature;
  }
  direct(e) {
    const { skin, fuzz, thin } = this.nature;
    const { lightDirection, lightColor, reflectedLight } = e;
    const lightColor2 = lightColor.mul(smoothstep(0.6, 1, fuzz).mul(0.58).oneMinus());
    const dot2 = dot(normalView, lightDirection);
    const dot3 = dot(normalViewGeometry, lightDirection);
    const mix2 = mix(vec3(dot2), vec3(dot3), vec3(0.75, 0.35, 0.15));
    const vec3_2 = vec3(0.24, 0.11, 0.06);
    const saturate2 = saturate(mix2.add(vec3_2).div(vec3_2.add(1)));
    const saturate3 = saturate2.mul(mix(vec3(1), saturate2, 0.35));
    const vec3_3 = vec3(0.75, 0.16, 0.07)
      .mul(saturate(dot3.negate().add(0.25)))
      .mul(thin);
    const mix3 = mix(vec3(saturate(dot2)), saturate3.add(vec3_3), skin);
    reflectedLight.directDiffuse.addAssign(
      lightColor2
        .mul(mix3)
        .mul(diffuseColor.rgb)
        .mul(1 / Math.PI),
    );
    const lightColor3 = lightColor2.mul(saturate(dot2));
    const fn = (roughness) =>
      BRDF_GGX({
        lightDirection,
        f0: specularColor,
        f90: float(1),
        roughness,
      });
    reflectedLight.directSpecular.addAssign(
      lightColor3.mul(mix(fn(roughness), fn(roughness.mul(0.45)), skin.mul(0.18))).mul(fuzz.mul(-0.75).add(1)),
    );
    const lightDirection2 = lightDirection.add(positionViewDirection).normalize();
    const saturate4 = saturate(dot(normalView, lightDirection2)).oneMinus();
    reflectedLight.directDiffuse.addAssign(
      lightColor2
        .mul(saturate(dot2.add(0.2)))
        .mul(diffuseColor.rgb.add(0.003))
        .mul(pow(saturate4, 2).mul(fuzz).mul(0.3)),
    );
  }
}
class MeshStandardMaterial extends MeshStandardNodeMaterial {
  nature;
  constructor(nature) {
    super();
    this.nature = nature;
  }
  setupLightingModel() {
    return new SkinNature(this.nature);
  }
}
export function skinNatureOf(skin, glow) {
  const varying2 = varying(attribute('made', 'uvec4').toVec4());
  const y = varying2.y;
  const uv2 = uv();
  const fn = (e) => abs(y.sub(e)).lessThan(0.5).select(float(1), float(0));
  const skin2 = fn(look.skin);
  const s = fn(look.eye);
  const c = fn(look.fleece);
  const l = fn(look.denim);
  const u = fn(look.jersey);
  const d = fn(look.shoe);
  const f = fn(look.glove);
  const fuzz = c.add(u).add(l);
  const meshStandardMaterial = new MeshStandardMaterial({
    skin: skin2,
    fuzz,
    thin: varying2.w.div(255),
  });
  meshStandardMaterial.name = 'rider.figure';
  const shown = vec2(uv2.x.mul(skinNatureList[0]), uv2.y.mul(skinNatureList[1])).div(varying2.z.div(40).max(0.05));
  const fn2 = (e, t, n, r) =>
    f.greaterThan(0.5).select(t, l.greaterThan(0.5).select(r, c.add(u).add(d).greaterThan(0.5).select(n, e)));
  const _ = fn2(float(out.pores), float(out.grain), float(out.knit), float(out.twill));
  const v = fn2(float(weaveList[0]), float(weaveList[1]), float(weaveList[2]), float(weaveList[3]));
  const depth = texture(glow.weave, shown.div(v)).depth(_.toInt());
  const b = skin2.mul(0.85).add(f.mul(0.8)).add(c.mul(0.9)).add(u.mul(0.5)).add(l.mul(0.9)).add(d.mul(0.35));
  const texture2 = texture(glow.relief, uv2);
  const texture3 = glow.relief.userData.apart ? localOf4(texture2) : texture2;
  const xy = texture3.xy.mul(2).sub(1);
  const xy2 = xy.mul(abs(xy)).mul(s.oneMinus()).add(depth.xy.mul(2).sub(1).mul(b));
  meshStandardMaterial.normalNode = normalMap(vec3(xy2.mul(0.5).add(0.5), 1));
  const rgb = texture(glow.colour, uv2).rgb;
  const z = depth.z
    .sub(0.5)
    .mul(skin2.mul(0.5).add(f.mul(0.9)).add(c.mul(2)).add(u.mul(0.7)).add(l.mul(1.7)).add(d.mul(0.3)));
  const pow2 = pow(saturate(dot(normalView, positionViewDirection)).oneMinus(), 3);
  const O = smoothstep(1.7, 1.7065, positionGeometry.y).mul(0.8).mul(s).oneMinus();
  const vec2_2 = vec2(uv2.x.mul(skinNatureList[0]), uv2.y.oneMinus().mul(skinNatureList[1]));
  const A = vec2_2.x.lessThan(1391).select(vec2(1190.8, 1850.8), vec2(1590.8, 1852.6));
  const j = smoothstep(0.082, 0.1, vec2_2.sub(A).length().div(181.8)).mul(0.98).add(0.02).mul(s).add(s.oneMinus());
  meshStandardMaterial.colorNode = rgb
    .mul(c.add(l).mul(0.6).sub(f.mul(0.25)).add(1))
    .mul(j)
    .mul(z.add(1).max(0.05))
    .mul(pow2.mul(fuzz).mul(0.5).add(1))
    .mul(O);
  meshStandardMaterial.aoNode = varying2.x.div(255).mul(texture3.w);
  meshStandardMaterial.roughnessNode = clamp(
    texture3.z.add(fuzz.mul(0.09)).add(depth.w.sub(0.5).mul(f.mul(-0.22).add(skin2.mul(-0.08)))),
    0.05,
    1,
  );
  meshStandardMaterial.positionNode = skin.position();
  meshStandardMaterial.castShadowPositionNode = skin.position(0.006);
  meshStandardMaterial.userData.animated = true;
  return meshStandardMaterial;
}
