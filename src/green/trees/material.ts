// @ts-nocheck
import { MeshStandardNodeMaterial, PhysicalLightingModel, Vector2 } from 'three/webgpu';
import {
  BRDF_GGX,
  BRDF_Lambert,
  Fn,
  If,
  atan,
  attribute,
  cameraProjectionMatrix,
  cameraWorldMatrix,
  cos,
  cross,
  dFdx,
  dFdy,
  diffuseContribution,
  float,
  floor,
  fract,
  mix,
  normalGeometry,
  normalLocal,
  normalView,
  normalViewGeometry,
  positionGeometry,
  positionLocal,
  positionPrevious,
  positionView,
  positionViewDirection,
  property,
  roughness,
  round,
  screenCoordinate,
  sin,
  smoothstep,
  step,
  texture,
  uniform,
  uniformArray,
  uv,
  varyingProperty,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { derivativesOf } from '../../post/derivatives.ts';
import { vector3 } from '../../core/props/prop-nodes.ts';
import { windList, windList2, windList3, windList4 } from './wind.ts';
import { FAR } from './far.ts';
import { LIFT_STEPS } from './sizes.ts';

const materialOf = (cameraProjectionMatrix, t) => cameraProjectionMatrix.element(t);
class Material extends PhysicalLightingModel {
  through;
  constructor(through) {
    super();
    this.through = through;
  }
  direct(e, t) {
    const { lightDirection, lightColor, reflectedLight } = e;
    const a = normalView.dot(lightDirection).negate().mul(0.6).add(0.4).clamp(0, 1);
    const o = positionViewDirection.dot(lightDirection.negate()).clamp(0, 1);
    const s = a.mul(0.5).add(o.mul(o).mul(o).mul(0.3));
    const c = normalView.dot(lightDirection).clamp(0, 1).mul(lightColor);
    const fn = (roughnessNode, t) => {
      roughnessNode.addAssign(t);
    };
    fn(
      reflectedLight.directDiffuse,
      this.through
        .mul(lightColor)
        .mul(s)
        .mul(1 / Math.PI),
    );
    fn(
      reflectedLight.directDiffuse,
      c.mul(
        BRDF_Lambert({
          diffuseColor: diffuseContribution,
        }),
      ),
    );
    fn(
      reflectedLight.directSpecular,
      c.mul(
        BRDF_GGX({
          lightDirection,
          f0: vec3(0.022),
          f90: float(0.05),
          roughness,
        }),
      ),
    );
  }
}
class MeshStandardMaterial extends MeshStandardNodeMaterial {
  throughNode = null;
  setupLightingModel() {
    return new Material(this.throughNode);
  }
}
const materialValue = Fn(() =>
  fract(float(52.9829189).mul(fract(floor(screenCoordinate.xy).dot(vec2(0.06711056, 0.00583715))))),
)();
const materialNumber = 1.6;
const materialNumber2 = 1.45;
const materialNumber3 = 0.006;
const materialNumber4 = 0.9;
const materialNumber5 = 8;
const materialOf2 = (dFdx, dFdy, n) => {
  const deep = dFdx.length().toVar();
  const i = dFdy.length().toVar();
  return deep.min(i).max(deep.max(i).div(n)).max(0.0001).log2();
};
const materialOf3 = (vec2_2, exp2, w) =>
  fract(sin(floor(vec2_2.div(exp2)).dot(vec2(12.9898, 78.233)).add(w.mul(91))).mul(43758.5453)).sub(0.5);
function makeMaterial(sprays, list, list2) {
  const r = sprays.isCompressedTexture === true;
  const fn = (e) => Math.min(0.97, list[e] * (r ? list2[e % materialNumber5] : 1));
  const uniformArray2 = uniformArray(
    list.map((e, index) => new Vector2(fn(index), fn(index % materialNumber5 === 7 ? index : index + 1))),
    'vec2',
  );
  return (pier, float) => {
    const float2 = float.clamp(0, 6.9990000000000006).toVar();
    const element = uniformArray2.element(pier.round().mul(materialNumber5).add(float2.floor()).toInt());
    return mix(element.x, element.y, float2.fract());
  };
}
const BARK_SPAN = 0.9;
/** Up to this height the trunk is drawn out; everything above it moves up with the crown. */
const TRUNK_SPAN = 1;
export function materialOf4(ctx, head, vector3_2 = vector3, raised = false) {
  const { time, wind, wet } = ctx.sky.nodes;
  let time2 = 0;
  const onFrameUpdate = uniform(0).onFrameUpdate(() => {
    const time3 = time2;
    time2 = time.value;
    return time3 || time2;
  });
  const attribute2 = attribute('look', 'vec4');
  const attribute3 = attribute('more', 'vec4');
  const attribute4 = attribute('iAt', 'vec4');
  const lift = raised ? float(16777215).sub(attribute('iLook', 'vec4').y).clamp(0, 255).div(LIFT_STEPS) : float(0);
  const round2 = round(attribute2.x.mul(255));
  const step2 = step(99.5, round2)
    .mul(step(round2, float(199.5)))
    .add(step(200.5, round2));
  const round3 = round2.sub(step2.mul(mix(float(100), float(1), step(199.5, round2))));
  const step3 = step(199.5, round3);
  const step4 = step(round3, float(0.5));
  const g = floor(fract(attribute4.xz).mul(100).add(0.5)).dot(vec2(1, 100));
  const fn = (e) => fract(sin(g.mul(0.7123 + e * 0.0931).add(e * 1.7)).mul(437.5453));
  const varyingProperty2 = varyingProperty('vec4', 'vTreeKind');
  const varyingProperty3 = varyingProperty('vec4', 'vTreeOwn');
  const varyingProperty4 = varyingProperty('vec4', 'vTreeAt');
  const varyingProperty5 = varyingProperty('vec4', 'vTreeFrom');
  const varyingProperty6 = varyingProperty('float', 'vTreeCell');
  head.sprays.anisotropy = head.spraysMore.anisotropy = 2;
  head.far.anisotropy = head.farMore.anisotropy = 1;
  const fn2 = makeMaterial(head.sprays, windList, windList2);
  const fn3 = makeMaterial(head.far, windList3, windList4);
  const varyingProperty7 = varyingProperty('vec3', 'vTreeSpot');
  const fn4 = (deep) =>
    fract(
      sin(floor(varyingProperty7.div(deep.max(8).mul(materialNumber3))).dot(vec3(12.9898, 78.233, 37.719))).mul(
        43758.5453,
      ),
    );
  const positionNode = Fn((e) => {
    const sin2 = sin(attribute4.w).toVar();
    const cos2 = cos(attribute4.w).toVar();
    const o = fn(2).sub(0.5).mul(0.4).add(0.5).clamp(0, 1).toVar();
    varyingProperty2.assign(vec4(step4, step3, attribute2.y, mix(attribute3.w, fn(4), step3)));
    varyingProperty3.assign(vec4(fn(0), fn(1), fn(3), o));
    const step5 = step(o.oneMinus(), attribute3.z).mul(step4).toVar();
    const round2 = round(mix(attribute3.y, attribute3.x, step5).mul(255)).toVar();
    varyingProperty6.assign(round2);
    const w = 3 / 512;
    const uv2 = uv()
      .mul(1 - 2 * w)
      .add(w);
    const floor2 = floor(round2.div(4));
    const vec2_2 = vec2(
      round2.sub(floor2.mul(4)).add(uv2.x).div(4),
      float(1).sub(floor2.add(float(1).sub(uv2.y)).div(8)),
    );
    const positionGeometry2 = positionGeometry.toVar();
    const raise = lift.mul(mix(positionGeometry2.y.div(TRUNK_SPAN), uv().y, step3).clamp(0, 1)).toVar();
    const barkUv = uv().add(vec2(0, raise.div(BARK_SPAN).mul(step3.oneMinus())));
    varyingProperty4.assign(vec4(mix(barkUv, vec2_2, step4), step5, round3.sub(1).clamp(0, 5)));
    varyingProperty7.assign(positionGeometry2);
    const A = wind.length().mul(0.16).min(1.4).toVar();
    const z = attribute2.z;
    const w2 = attribute2.w.mul(6.283);
    const N = vec3(wind.x.mul(cos2).add(wind.z.mul(sin2)), 0, wind.z.mul(cos2).sub(wind.x.mul(sin2)))
      .div(wind.length().max(0.01))
      .toVar();
    const P = positionGeometry2.y.max(0).mul(0.1);
    const ee = g.mul(0.37);
    const fn2 = (e) => {
      const t = sin(e.mul(0.43).add(attribute4.x.mul(0.043)).add(attribute4.z.mul(0.06)))
        .mul(0.4)
        .add(sin(e.mul(0.19).add(ee)).mul(0.2))
        .add(0.7);
      const n = P.mul(P)
        .mul(sin(e.mul(1.15).add(ee)).mul(0.55).add(0.6))
        .mul(0.022);
      const z2 = z.mul(sin(e.mul(1.9).add(w2).add(ee)).mul(0.03));
      const z3 = z.mul(sin(e.mul(1.45).add(w2.mul(1.7))).mul(0.022));
      const a = z
        .mul(step4)
        .mul(step5)
        .mul(sin(e.mul(6.1).add(w2.mul(5)).add(positionGeometry2.y.mul(4))))
        .mul(0.012);
      return N.mul(n.add(z2))
        .add(vec3(a, z3.add(a.mul(0.7)), a.negate()))
        .mul(t)
        .mul(A);
    };
    const step6 = step(0.5, materialOf(cameraProjectionMatrix, 3).w).toVar();
    const positionGeometry3 = positionGeometry2.toVar();
    const positionGeometry4 = positionGeometry2.toVar();
    const vec3_2 = vec3(normalGeometry).toVar();
    If(step3.lessThan(0.5), () => {
      positionGeometry3.addAssign(fn2(time));
      positionGeometry4.addAssign(fn2(onFrameUpdate));
      varyingProperty5.assign(vec4(0));
    }).Else(() => {
      const e = positionGeometry2.x.abs().mul(2).toVar();
      const y = positionGeometry2.y.sub(uv().y.sub(0.5).mul(e)).toVar();
      const mix2 = mix(vector3_2.sub(attribute4.xyz).sub(vec3(0, y, 0)), materialOf(cameraWorldMatrix, 2).xyz, step6)
        .normalize()
        .toVar();
      const vec3_3 = vec3(
        mix2.x.mul(cos2).add(mix2.z.mul(sin2)),
        mix2.y,
        mix2.z.mul(cos2).sub(mix2.x.mul(sin2)),
      ).toVar();
      const s = vec3_3.xz.length().max(0.001).toVar();
      const c = vec3_3.x.div(s).toVar();
      const d = vec3_3.z.div(s).toVar();
      const vec3_4 = vec3(d, 0, c.negate()).toVar();
      const vec3_5 = vec3(c.mul(vec3_3.y).negate(), s, d.mul(vec3_3.y).negate()).toVar();
      const vec3_6 = vec3_4
        .mul(uv().x.sub(0.5).mul(e))
        .add(vec3_5.mul(uv().y.sub(0.5).mul(e)))
        .toVar();
      vec3_6.addAssign(vec3_3.mul(e.mul(0.1).mul(step6.oneMinus())));
      const vec3_7 = vec3(vec3_6.x, vec3_6.y.add(y), vec3_6.z);
      positionGeometry3.assign(vec3_7);
      positionGeometry4.assign(vec3_7);
      varyingProperty7.assign(vec3_7);
      varyingProperty5.assign(
        vec4(
          atan(vec3_3.x, vec3_3.z.negate())
            .div(Math.PI / 4)
            .add(8),
          vec3_3.y.asin(),
          round(attribute3.x.mul(255)),
          0,
        ),
      );
      const x = uv().x.sub(0.5).mul(2.2);
      const y2 = uv().y.sub(0.55).mul(1.9);
      vec3_2.assign(
        vec3_4
          .mul(x)
          .add(vec3_5.mul(y2))
          .add(vec3(0, 0.25, 0))
          .add(vec3_3.mul(0.6))
          .normalize(),
      );
    });
    normalLocal.assign(vec3_2);
    positionGeometry3.y.addAssign(raise);
    positionGeometry4.y.addAssign(raise);
    positionGeometry3.mulAssign(mix(float(1), step6, step2));
    positionLocal.assign(positionGeometry3);
    if (e.needsPreviousData()) {
      positionPrevious.assign(positionGeometry4);
    }
    return positionLocal;
  })();
  const property2 = property('float', 'treeCover');
  const property3 = property('vec3', 'treeSkin');
  const throughNode = property('vec3', 'treeThrough');
  const normalNode = property('vec3', 'treeBump');
  const M = Number(ctx.options.get('passes') ?? 1) > 1;
  const N = M ? 1 : materialNumber / derivativesOf();
  const P = M ? 0.8 : materialNumber2 / derivativesOf();
  const maskNode = Fn(() => {
    const xy = varyingProperty4.xy;
    const dFdx2 = dFdx(xy).toVar();
    const dFdy2 = dFdy(xy).toVar();
    const vec3_2 = vec3(0).toVar();
    const z = varyingProperty2.z.toVar();
    const x = varyingProperty3.x;
    const y = varyingProperty3.y;
    const dFdx3 = dFdx(positionView).toVar();
    const dFdy3 = dFdy(positionView).toVar();
    const normalViewGeometry2 = normalViewGeometry.toVar();
    const positionViewDirection2 = positionViewDirection.toVar();
    property2.assign(1);
    throughNode.assign(vec3(0));
    normalNode.assign(normalViewGeometry2);
    const mix2 = mix(vec3(0.9, 1.06, 0.95), vec3(1.12, 0.92, 0.74), x)
      .mul(y.mul(0.3).add(0.85))
      .toVar();
    If(varyingProperty2.y.greaterThan(0.5), () => {
      const fract2 = fract(
        sin(floor(varyingProperty4.xy.mul(28)).dot(vec2(12.9898, 78.233)).add(varyingProperty2.w.mul(31))).mul(
          43758.5453,
        ),
      ).sub(0.5);
      const mod = floor(varyingProperty5.x.add(0.5).add(fract2.mul(0.16))).mod(8);
      const z2 = varyingProperty5.z;
      const y = varyingProperty5.y.add(fract2.mul(0.1));
      const step2 = step(0.33, y).add(step(0.88, y)).toVar();
      const side = FAR.side;
      const vec2_2 = vec2(varyingProperty4.x, float(1).sub(varyingProperty4.y)).clamp(0.004, 0.996);
      const mod2 = z2.mod(FAR.across).mul(side * 8);
      const floor2 = floor(z2.div(FAR.across)).mul(side * 1.5);
      const step3 = step(0.5, step2);
      const mix3 = mix(float(side), float(side / 2), step3);
      const mod3 = mod2.add(step3.mul(step2.sub(1)).mul(side * 4)).add(mod.add(vec2_2.x).mul(mix3));
      const floor3 = floor2.add(step3.mul(side)).add(vec2_2.y.mul(mix3));
      const vec2_3 = vec2(mod3.div(FAR.W), float(1).sub(floor3.div(FAR.H)));
      const vec2_4 = vec2(mix3.div(FAR.W), mix3.div(FAR.H)).mul(N);
      const grad = texture(head.far, vec2_3).grad(dFdx2.mul(vec2_4), dFdy2.mul(vec2_4)).toVar();
      const grad2 = texture(head.farMore, vec2_3).grad(dFdx2.mul(vec2_4), dFdy2.mul(vec2_4)).toVar();
      const x = grad2.x.toVar();
      const j = varyingProperty3.w.mul(2).min(1.6);
      property2.assign(grad.a.mul(mix(float(1), j, x)).clamp(0, 1));
      const vec2_5 = vec2(FAR.W, FAR.H);
      const points = materialOf2(dFdx2.mul(vec2_4).mul(vec2_5), dFdy2.mul(vec2_4).mul(vec2_5), 1).toVar();
      property2.divAssign(fn3(z2, points).mul(2));
      property2.addAssign(
        materialOf3(vec2_3.mul(vec2_5), points.sub(Math.log2(N)).round().exp2(), varyingProperty2.w).mul(
          materialNumber4,
        ),
      );
      z.assign(grad2.y);
      vec3_2.assign(grad.rgb.mul(mix(vec3(1), mix2, x)));
      vec3_2.mulAssign(z.mul(0.5).add(0.55));
      throughNode.assign(vec3_2.mul(x).mul(0.55));
    })
      .ElseIf(varyingProperty2.x.greaterThan(0.5), () => {
        const grad = texture(head.sprays, xy).grad(dFdx2.mul(P), dFdy2.mul(P)).toVar();
        const vec2_2 = vec2(2048, 4096);
        const shown = dFdx2.mul(vec2_2).length().max(dFdy2.mul(vec2_2).length()).toVar();
        property2.assign(
          grad.a.div(fn2(varyingProperty6, materialOf2(dFdx2.mul(vec2_2).mul(P), dFdy2.mul(vec2_2).mul(P), 2)).mul(2)),
        );
        const deep = shown.div(derivativesOf()).toVar();
        property2.addAssign(
          materialOf3(xy.mul(vec2_2), deep.max(0.5).log2().ceil().exp2(), varyingProperty2.w).mul(
            smoothstep(0.7, 2.2, shown)
              .mul(M ? 0 : 0.3)
              .add(smoothstep(12, 36, deep).mul(0.4)),
          ),
        );
        If(property2.greaterThan(0.5), () => {
          const grad2 = texture(head.spraysMore, xy).grad(dFdx2.mul(P), dFdy2.mul(P)).toVar();
          const z = grad2.z.mul(varyingProperty4.z).toVar();
          const fract2 = fract(varyingProperty2.w.mul(7.3)).mul(0.5).add(0.75);
          vec3_2.assign(grad.rgb.mul(mix(vec3(0.9), mix2.mul(fract2), z)));
          throughNode.assign(
            mix(vec3_2, vec3(vec3_2.dot(vec3(0.3, 0.6, 0.1))), 0.18)
              .mul(
                vec3_2
                  .dot(vec3(0.5, 0.4, 0.1))
                  .mul(1.1)
                  .add(0.42),
              )
              .mul(z),
          );
          const cross2 = cross(dFdx3, dFdy3).normalize().toVar();
          cross2.mulAssign(cross2.dot(positionViewDirection2).sign());
          const dFdx = dFdx3.mul(dFdy2.y).sub(dFdy3.mul(dFdx2.y)).toVar();
          const dFdy = dFdy3.mul(dFdx2.x).sub(dFdx3.mul(dFdy2.x)).toVar();
          const sign = dFdx2.x.mul(dFdy2.y).sub(dFdx2.y.mul(dFdy2.x)).sign();
          const xy2 = grad2.xy.mul(2).sub(1);
          const x = cross2
            .mul(0.75)
            .add(dFdx.normalize().mul(sign).mul(xy2.x))
            .add(dFdy.normalize().mul(sign).mul(xy2.y))
            .normalize();
          normalNode.assign(
            normalViewGeometry2
              .mul(0.55)
              .add(x.mul(mix(float(0.35), float(0.8), z)))
              .normalize(),
          );
        });
      })
      .Else(() => {
        const int = varyingProperty4.w.add(0.5).toInt();
        const xy2 = xy.add(vec2(0, varyingProperty3.x.mul(5)));
        const grad = texture(head.bark, xy2).depth(int).grad(dFdx2, dFdy2).toVar();
        const grad2 = texture(head.barkMore, xy2).depth(int).grad(dFdx2, dFdy2).toVar();
        const smoothstep2 = smoothstep(0.02, 0.004, dFdx2.length().max(dFdy2.length())).toVar();
        vec3_2.assign(grad.rgb.mul(y.mul(0.3).add(0.82)));
        vec3_2.mulAssign(wet.mul(0.4).oneMinus());
        const cross2 = cross(dFdy3, normalViewGeometry2).toVar();
        const cross3 = cross(normalViewGeometry2, dFdx3).toVar();
        const cross4 = cross2.mul(dFdx2.x).add(cross3.mul(dFdy2.x)).toVar();
        const cross5 = cross2.mul(dFdx2.y).add(cross3.mul(dFdy2.y)).toVar();
        const inverseSqrt = cross4.dot(cross4).max(cross5.dot(cross5)).max(1e-20).inverseSqrt();
        const xy3 = grad2.xy.mul(2).sub(1).mul(smoothstep2);
        normalNode.assign(
          normalViewGeometry2.add(cross4.mul(xy3.x).add(cross5.mul(xy3.y)).mul(inverseSqrt)).normalize(),
        );
      });
    z.assign(z.clamp(0.05, 1));
    const z2 = z.mul(0.45).add(0.55);
    throughNode.mulAssign(z2);
    property('float', 'treeOpen').assign(z);
    property3.assign(vec3_2.mul(z2));
    return property2.greaterThan(0.5);
  })();
  const meshStandardMaterial = new MeshStandardMaterial();
  meshStandardMaterial.name = 'trees';
  meshStandardMaterial.side = 2;
  meshStandardMaterial.positionNode = positionNode;
  meshStandardMaterial.colorNode = vec4(property3, 1);
  meshStandardMaterial.normalNode = normalNode;
  meshStandardMaterial.throughNode = throughNode;
  meshStandardMaterial.roughnessNode = mix(float(0.92), float(0.95), varyingProperty2.x.mul(varyingProperty4.z)).sub(
    wet.mul(0.25),
  );
  meshStandardMaterial.metalnessNode = float(0);
  meshStandardMaterial.aoNode = property('float', 'treeOpen');
  meshStandardMaterial.maskNode = maskNode;
  meshStandardMaterial.maskShadowNode = fract(materialValue.add(varyingProperty2.w.mul(13.7))).lessThan(
    materialOf5(head, varyingProperty2, varyingProperty4, varyingProperty5, varyingProperty3),
  );
  meshStandardMaterial.userData.animated = true;
  meshStandardMaterial.userData.untinted = true;
  meshStandardMaterial.userData.pattern = {
    at: (e) => [fn4(e.y), fn4(e.x)],
  };
  return meshStandardMaterial;
}
function materialOf5(head, varyingProperty, varyingProperty2, varyingProperty3, varyingProperty4) {
  return Fn(() => {
    const float2 = float(1).toVar();
    const dFdx2 = dFdx(varyingProperty2.xy).toVar();
    const dFdy2 = dFdy(varyingProperty2.xy).toVar();
    If(varyingProperty.y.greaterThan(0.5), () => {
      const mod = floor(varyingProperty3.x.add(0.5)).mod(8);
      const z = varyingProperty3.z;
      const step2 = step(0.33, varyingProperty3.y).add(step(0.88, varyingProperty3.y));
      const side = FAR.side;
      const step3 = step(0.5, step2);
      const mix2 = mix(float(side), float(side / 2), step3);
      const mod2 = z
        .mod(FAR.across)
        .mul(side * 8)
        .add(step3.mul(step2.sub(1)).mul(side * 4))
        .add(mod.add(varyingProperty2.x.clamp(0.004, 0.996)).mul(mix2));
      const shown = floor(z.div(FAR.across))
        .mul(side * 1.5)
        .add(step3.mul(side))
        .add(varyingProperty2.y.oneMinus().clamp(0.004, 0.996).mul(mix2));
      const vec2_2 = vec2(mod2.div(FAR.W), float(1).sub(shown.div(FAR.H)));
      const vec2_3 = vec2(mix2.div(FAR.W), mix2.div(FAR.H));
      float2.assign(
        texture(head.far, vec2_2)
          .grad(dFdx2.mul(vec2_3), dFdy2.mul(vec2_3))
          .a.mul(varyingProperty4.w.mul(0.6).add(0.7)),
      );
    }).ElseIf(varyingProperty.x.greaterThan(0.5), () => {
      float2.assign(texture(head.sprays, varyingProperty2.xy).grad(dFdx2, dFdy2).a);
    });
    return float2;
  })();
}
