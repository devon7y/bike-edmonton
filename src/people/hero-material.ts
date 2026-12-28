// @ts-nocheck
import {
  bool,
  cameraViewMatrix,
  cross,
  faceDirection,
  float,
  int,
  mix,
  normalGeometry,
  normalViewGeometry,
  normalize,
  positionGeometry,
  saturate,
  smoothstep,
  texture,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { xyz } from '../core/swizzles.ts';
import { SkinNature } from '../rider/skin-nature.ts';
import { out, weaveList } from '../rider/weave.ts';
import { localOf4 } from '../surfaces/local.ts';
import { MeshStandardMaterial as MeshStandardMaterial2, makeDye } from './dye.ts';

const heroMaterialNumber = 1700;
const heroMaterialNumber2 = 92;
class MeshStandardMaterial extends MeshStandardMaterial2 {
  nature;
  setupLightingModel() {
    return new SkinNature(this.nature);
  }
  copy(material) {
    super.copy(material);
    this.nature = material.nature;
    return this;
  }
}
export function heroMaterialOf(e, colour, relief, r) {
  const { position, along, up, more, shown } = makeDye(e, null);
  const uv2 = uv();
  const int2 = int(more.x.add(0.5));
  const depth = texture(relief, uv2).depth(int2);
  const depth2 = relief.userData.apart ? localOf4(depth) : depth;
  const rgb = texture(colour, uv2).depth(int2).rgb;
  const saturate2 = saturate(depth2.w.div(0.6));
  const smoothstep2 = smoothstep(0.74, 0.92, depth2.w);
  const saturate3 = saturate2.oneMinus();
  const meshStandardMaterial = new MeshStandardMaterial();
  meshStandardMaterial.gloss = saturate2.mul(0.82).add(0.18).max(smoothstep2);
  meshStandardMaterial.nature = {
    skin: saturate2.mul(smoothstep2.oneMinus()),
    fuzz: saturate3.mul(0.4),
    thin: more.z.mul(saturate2),
  };
  meshStandardMaterial.name = 'people.hero';
  meshStandardMaterial.side = 2;
  meshStandardMaterial.userData.animated = true;
  meshStandardMaterial.userData.untinted = true;
  meshStandardMaterial.positionNode = position;
  const w = more.w;
  const mix2 = mix(float(weaveList[2]), float(weaveList[0]), saturate2.greaterThan(0.5).select(float(1), float(0)));
  const smoothstep3 = smoothstep(0.4, 0.6, more.z.mul(saturate3)).toVar();
  const varying2 = varying(positionGeometry);
  const varying3 = varying(normalGeometry);
  const fn = (e) => texture(r, vec2(e, varying2.y).mul(1000 / heroMaterialNumber2)).depth(int(out.knit));
  const mix3 = mix(
    fn(varying2.x),
    fn(varying2.z),
    smoothstep(0.42, 0.58, varying3.x.abs().div(varying3.x.abs().add(varying3.z.abs()).add(0.001))),
  ).toVar();
  const depth3 = texture(r, uv2.mul(heroMaterialNumber).div(w.mul(1.6).add(1)).div(mix2)).depth(
    saturate2.greaterThan(0.5).select(int(out.pores), int(out.knit)),
  );
  const mix4 = mix(depth3, mix3, smoothstep3).toVar();
  const depth4 = texture(
    r,
    uv2
      .mul(heroMaterialNumber)
      .div(w.mul(1.6).add(1))
      .div(float(weaveList[2] * 6.7)),
  )
    .depth(int(out.knit))
    .toVar();
  const mix5 = mix(mix(float(0.32), float(0.95), smoothstep3), float(0.55), saturate2).mul(smoothstep2.oneMinus());
  const xyz2 = depth2.xyz.mul(2).sub(1);
  const normalize2 = normalize(along).toVar();
  const normalize3 = normalize(up).toVar();
  const cross2 = cross(normalize2, normalize3);
  const normalize4 = normalize(normalize2.mul(xyz2.x).add(normalize3.mul(xyz2.y)).add(cross2.mul(xyz2.z))).toVar();
  const normalize5 = normalize(cameraViewMatrix.transpose().mul(vec4(normalViewGeometry, 0)).xyz).toVar();
  const normalize6 = normalize(mix(normalize5, normalize4, smoothstep(0.45, 0.8, normalize4.dot(normalize5)))).toVar();
  const normalize7 = normalize(cross(normalize3, normalize6).add(vec3(0.0001, 0, 0))).toVar();
  const cross3 = cross(normalize6, normalize7);
  const te = vec2(mix4.xy)
    .mul(2)
    .sub(1)
    .mul(mix5)
    .add(depth4.xy.mul(2).sub(1).mul(saturate3.mul(0.16)));
  const normalize8 = normalize(normalize6.add(normalize7.mul(te.x)).add(cross3.mul(te.y))).mul(faceDirection);
  meshStandardMaterial.normalNode = normalize(cameraViewMatrix.mul(vec4(normalize8, 0)).xyz);
  meshStandardMaterial.colorNode = vec4(
    rgb
      .mul(
        mix4.z
          .sub(mix(float(0.5), float(0.42), smoothstep3))
          .mul(mix(mix(float(0.45), float(0.9), smoothstep3), float(0.3), saturate2))
          .mul(smoothstep2.oneMinus())
          .add(1),
      )
      .mul(depth4.z.sub(0.42).mul(saturate3.mul(0.4)).add(1))
      .mul(more.y.mul(0.45).add(0.57)),
    1,
  );
  meshStandardMaterial.aoNode = more.y.mul(more.y.mul(0.5).add(0.5));
  meshStandardMaterial.roughnessNode = mix(mix(float(0.87), float(0.64), saturate2), float(0.06), smoothstep2);
  meshStandardMaterial.metalnessNode = float(0);
  meshStandardMaterial.maskNode = bool(xyz.lessThan(shown.add(0.001)));
  return meshStandardMaterial;
}
