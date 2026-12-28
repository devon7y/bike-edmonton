// @ts-nocheck
import {
  Fn,
  If,
  abs,
  attribute,
  bool,
  cross,
  dFdx,
  dFdy,
  float,
  floor,
  mix,
  normalViewGeometry,
  normalWorldGeometry,
  positionGeometry,
  positionPrevious,
  positionView,
  pow,
  property,
  select,
  smoothstep,
  step,
  texture,
  uniform,
  uniformArray,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, Vector3 } from 'three/webgpu';
import { xyz } from '../core/swizzles.ts';
import { propNodesOf, x, y } from '../core/props/prop-nodes.ts';
import { figureInputsList, figureInputsOf, figureInputsOf3, figureInputsOf4 } from '../core/figure-inputs.ts';
import { dimensionsTable } from './dimensions.ts';
import { out, out2 } from './colours.ts';

export const vector3 = uniform(new Vector3());
export const vector3_2 = uniform(new Vector3());
export const materialTable = {
  moves: 0.12,
};
export const vector3_3 = uniform(new Vector3());
const flat = (node) => node.setInterpolation('flat');
export function materialOf() {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  const smear = out2.smear;
  const n = positionGeometry.yz.length();
  meshStandardMaterial.name = 'bike.smear';
  meshStandardMaterial.transparent = true;
  meshStandardMaterial.depthWrite = false;
  meshStandardMaterial.colorNode = vec3(...smear.rgb.map((e) => (e / 255) ** 2.2));
  meshStandardMaterial.roughnessNode = float(smear.rough);
  meshStandardMaterial.metalnessNode = float(smear.metal);
  meshStandardMaterial.opacityNode = x.mul(mix(float(0.34), float(0.16), smoothstep(0.08, 0.2, n)));
  return meshStandardMaterial;
}
export function materialOf2(ctx, t, n, r) {
  const attribute2 = attribute('paint', 'vec4');
  const attribute3 = attribute('more', 'vec4');
  const varying2 = varying(vec4(pow(attribute2.xyz, vec3(2.2)), attribute2.w), 'vBase');
  const xyz2 = varying2.xyz;
  const w = varying2.w;
  const varying3 = varying(vec4(attribute3.x, attribute3.y, attribute3.w, y), 'vMore');
  const x2 = varying3.x;
  const aoNode = varying3.y;
  const z = varying3.z;
  const w2 = varying3.w;
  const varying4 = varying(vec4(positionGeometry, x), 'vOwn');
  const xyz3 = varying4.xyz;
  const w3 = varying4.w;
  const varying5 = varying(attribute('normal', 'vec3'), 'vOwnNormal');
  const w4 = attribute3.w.mul(255);
  const uniformArray2 = uniformArray(figureInputsList, 'float');
  const b = Fn(() => {
    const mod = y.mod(2000).toVar();
    const mod2 = mod.mod(100).toVar();
    const floor2 = floor(mod2.div(10)).toVar();
    const step2 = step(0.01, x);
    const fn = (e) => uniformArray2.element(e.add(0.5).toInt());
    return vec3(fn(floor2).mul(step(0.5, floor2)), fn(mod2.mod(10)), floor(mod.div(100))).mul(step2);
  })();
  const flat2 = flat(varying(vec4(attribute3.z.mul(255), b), 'vKind'));
  const x3 = flat2.x;
  const fn = (e) => abs(x3.sub(e)).lessThan(0.5);
  const roughnessNode = property('float', 'bkRough');
  const metalnessNode = property('float', 'bkMetal');
  const normalNode = property('vec3', 'bkBump');
  const clearcoatNode = property('float', 'bkCoat');
  const property2 = property('float', 'bkLit');
  const fn2 = Fn(() => {
    const xyz = xyz2.toVar();
    roughnessNode.assign(w);
    metalnessNode.assign(x2);
    clearcoatNode.assign(0);
    property2.assign(0);
    const normalViewGeometry2 = normalViewGeometry;
    normalNode.assign(normalViewGeometry2);
    const abs2 = abs(varying5).toVar();
    const dFdx2 = dFdx(xyz3).toVar();
    const dFdy2 = dFdy(xyz3).toVar();
    const v = abs2.y.greaterThan(abs2.x).and(abs2.y.greaterThan(abs2.z));
    const y = abs2.x.greaterThan(abs2.z);
    const fn2 = (frame) => select(v, frame.xz, select(y, frame.zy, frame.xy));
    const S = fn2(xyz3).toVar();
    const k = fn2(dFdx2).toVar();
    const A = fn2(dFdy2).toVar();
    const sqrt = k.dot(k).max(A.dot(A)).sqrt().toVar();
    const y2 = normalWorldGeometry.y.toVar();
    const grad = texture(n, S.mul(3.1)).grad(k.mul(3.1), A.mul(3.1)).toVar();
    const grad2 = texture(n, S.mul(0.83).add(0.37)).grad(k.mul(0.83), A.mul(0.83)).toVar();
    const maskShadowNode = fn(out.lamp).or(fn(out.icon)).or(fn(out.green));
    If(maskShadowNode.not(), () => {
      const smoothstep2 = smoothstep(0.0011, 0.00025, sqrt).toVar();
      If(fn(out.grain).or(fn(out.rubber)).or(fn(out.tyre)).and(smoothstep2.greaterThan(0.01)), () => {
        const select2 = select(fn(out.grain), float(27), float(16)).toVar();
        const grad = texture(t, S.mul(select2)).grad(k.mul(select2), A.mul(select2)).toVar();
        const xy = grad.xy
          .sub(0.5)
          .mul(smoothstep2)
          .mul(select(fn(out.grain), float(0.36), float(0.5)));
        const dFdx2 = dFdx(positionView);
        const dFdy2 = dFdy(positionView);
        const cross2 = cross(dFdy2, normalViewGeometry2).toVar();
        const cross3 = cross(normalViewGeometry2, dFdx2).toVar();
        const cross4 = cross2.mul(k.x).add(cross3.mul(A.x)).toVar();
        const cross5 = cross2.mul(k.y).add(cross3.mul(A.y)).toVar();
        const inverseSqrt = cross4.dot(cross4).max(cross5.dot(cross5)).max(1e-20).inverseSqrt();
        normalNode.assign(normalViewGeometry2.add(cross4.mul(xy.x).add(cross5.mul(xy.y)).mul(inverseSqrt)).normalize());
        xyz.mulAssign(grad.z.sub(0.5).mul(0.5).mul(smoothstep2).add(1));
      });
      const x = grad.x.mul(smoothstep(0.002, 0.0004, sqrt)).toVar();
      const smoothstep3 = smoothstep(
        0.42,
        0.92,
        z.mul(0.8).add(grad.z.sub(0.5).mul(0.9)).add(grad2.y.sub(0.5).mul(0.7)),
      )
        .mul(step(0.02, z))
        .toVar();
      roughnessNode.addAssign(grad2.z.sub(0.5).mul(0.2).add(grad.z.sub(0.5).mul(0.12)));
      xyz.mulAssign(grad2.z.sub(0.5).mul(0.12).add(1));
      If(fn(out.paint), () => {
        clearcoatNode.assign(float(1).sub(smoothstep3.mul(0.9)).sub(x.mul(0.6)).clamp(0, 1));
        xyz.assign(mix(xyz, xyz.mul(0.66), x.mul(0.45)));
        const smoothstep2 = smoothstep(0.72, 0.9, smoothstep3)
          .mul(smoothstep(0.6, 0.85, z))
          .toVar();
        xyz.assign(mix(xyz, vec3(0.27, 0.272, 0.275), smoothstep2.mul(0.65)));
        metalnessNode.assign(mix(metalnessNode, float(0.35), smoothstep2));
        roughnessNode.assign(mix(roughnessNode, float(0.55), smoothstep2).add(x.mul(0.2)));
      })
        .ElseIf(fn(out.cast), () => {
          const points = grad2.y.mul(0.6).add(grad.y.mul(0.4)).toVar();
          xyz.mulAssign(mix(float(0.74), float(1.08), smoothstep(0.3, 0.7, points)));
          xyz.assign(mix(xyz, xyz.mul(0.45), smoothstep(0.7, 0.92, grad.z.mul(0.6).add(grad2.y.mul(0.4)))));
          xyz.addAssign(x.mul(0.2));
          roughnessNode.addAssign(points.sub(0.5).mul(0.3).sub(x.mul(0.15)).sub(smoothstep3.mul(0.12)));
        })
        .ElseIf(fn(out.grain).or(fn(out.plain)).or(fn(out.cable)), () => {
          xyz.mulAssign(mix(float(0.84), float(1.22), smoothstep(0.3, 0.75, grad2.y)));
          xyz.addAssign(x.mul(0.07).add(smoothstep3.mul(0.055)));
          roughnessNode.addAssign(x.mul(0.15).sub(smoothstep3.mul(0.16)));
        })
        .ElseIf(fn(out.map), () => {
          const e = xyz3.x
            .sub(dimensionsTable.x)
            .mul(varying5.z.sign())
            .div(dimensionsTable.wide)
            .add(0.5)
            .add(step(0.5, w2))
            .mul(0.5);
          const t = xyz3.y.sub(dimensionsTable.y).div(dimensionsTable.high).add(0.5);
          const n = dFdx2.x.mul(varying5.z.sign()).div(dimensionsTable.wide * 2);
          const a = dFdy2.x.mul(varying5.z.sign()).div(dimensionsTable.wide * 2);
          xyz.assign(
            texture(r, vec2(e, t))
              .grad(vec2(n, dFdx2.y.div(dimensionsTable.high)), vec2(a, dFdy2.y.div(dimensionsTable.high)))
              .rgb.mul(0.86)
              .add(x.mul(0.12)),
          );
          roughnessNode.assign(float(0.14).add(grad.z.mul(0.12)).add(x.mul(0.3)));
        })
        .ElseIf(fn(out.glass), () => {
          roughnessNode.addAssign(smoothstep(0.55, 0.8, grad.z).mul(0.22));
          xyz.addAssign(smoothstep(0.6, 0.9, grad.y).mul(0.012));
        })
        .ElseIf(fn(out.screen), () => {
          const e = figureInputsOf(xyz3).toVar();
          const t = figureInputsOf4(e, sqrt).toVar();
          property2.assign(
            figureInputsOf3(e, flat2.y, flat2.z, flat2.w, sqrt.mul(1.1).max(0.00001)).mul(step(0.01, w3)),
          );
          roughnessNode.assign(
            float(0.06)
              .add(t.mul(0.26))
              .add(x.mul(0.25))
              .add(smoothstep(0.5, 0.85, grad.z).mul(0.08)),
          );
          xyz.addAssign(
            t
              .mul(0.022)
              .add(x.mul(0.05))
              .add(smoothstep(0.55, 0.85, grad.y).mul(0.012)),
          );
        });
      const aoNode2 = aoNode.oneMinus().toVar();
      const smoothstep4 = smoothstep(0.25, 0.95, y2)
        .mul(smoothstep(0.35, 0.85, grad2.y.mul(0.6).add(grad.y.mul(0.4)).add(aoNode2.mul(0.35))))
        .mul(
          select(
            fn(out.glass).or(fn(out.screen)).or(fn(out.map)),
            float(0.04),
            select(fn(out.paint), float(0.1), float(0.16)),
          ),
        );
      const v = smoothstep(0.62, 0.12, xyz3.y)
        .mul(step(0.001, xyz3.y))
        .mul(smoothstep(0.3, 0.75, grad2.z.mul(0.6).add(grad.y.mul(0.4)).add(aoNode2.mul(0.3))))
        .mul(0.3);
      const select2 = select(fn(out.tyre), z.mul(z).mul(0.24).add(0.04), float(0));
      const b = smoothstep4
        .add(v)
        .add(select2)
        .clamp(0, 0.8)
        .mul(float(1).sub(ctx.sky.nodes.wet.mul(0.6)))
        .toVar();
      xyz.assign(mix(xyz, vec3(0.125, 0.118, 0.108).mul(grad.y.mul(0.5).add(0.75)), b));
      roughnessNode.assign(mix(roughnessNode, float(0.9), b));
      metalnessNode.mulAssign(b.oneMinus());
      clearcoatNode.mulAssign(
        b
          .mul(1.4)
          .oneMinus()
          .max(0)
          .mul(smoothstep(30, 18, positionView.z.negate())),
      );
      const wet = ctx.sky.nodes.wet.mul(smoothstep(-0.4, 0.5, y2).mul(0.6).add(0.4)).toVar();
      xyz.mulAssign(wet.mul(select(metalnessNode.greaterThan(0.3), float(0.08), float(0.3))).oneMinus());
      roughnessNode.assign(mix(roughnessNode, roughnessNode.mul(0.45).add(grad.z.mul(0.08)), wet).clamp(0.045, 1));
    });
    return xyz.mul(aoNode.mul(0.45).add(0.55));
  });
  const meshPhysicalMaterial = new MeshPhysicalNodeMaterial();
  meshPhysicalMaterial.name = 'bike.body';
  meshPhysicalMaterial.shadowSide = 2;
  meshPhysicalMaterial.colorNode = fn2();
  meshPhysicalMaterial.clearcoatNode = clearcoatNode;
  meshPhysicalMaterial.clearcoatRoughnessNode = mix(
    float(1),
    roughnessNode.mul(0.18).add(0.05),
    step(0.01, clearcoatNode),
  );
  meshPhysicalMaterial.roughnessNode = roughnessNode;
  meshPhysicalMaterial.metalnessNode = metalnessNode;
  meshPhysicalMaterial.normalNode = normalNode;
  meshPhysicalMaterial.aoNode = aoNode;
  const night = ctx.sky.nodes.night;
  meshPhysicalMaterial.emissiveNode = Fn(() => {
    const vec3_2 = vec3(0).toVar();
    If(fn(out.lamp), () => {
      vec3_2.assign(
        vec3(1, 0.97, 0.9)
          .mul(mix(float(3.2), float(9), night))
          .mul(w3),
      );
    })
      .ElseIf(fn(out.tail), () => {
        vec3_2.assign(
          vec3(1, 0.018, 0.01)
            .mul(mix(float(0.5), float(2.2), night).add(w2.clamp(0, 1).mul(2.2)))
            .mul(w3),
        );
      })
      .ElseIf(fn(out.screen), () => {
        vec3_2.assign(
          mix(vec3(0.0035, 0.005, 0.008), vec3(0.74, 0.92, 1), property2)
            .mul(mix(float(1.05), float(0.6), night))
            .mul(step(0.01, w3)),
        );
      })
      .ElseIf(fn(out.icon), () => {
        vec3_2.assign(
          vec3(0.78, 0.93, 1)
            .mul(mix(float(1.5), float(0.8), night))
            .mul(mix(float(0.12), float(1), step(w4, 0.5)))
            .mul(step(0.01, w3)),
        );
      })
      .ElseIf(fn(out.green), () => {
        vec3_2.assign(mix(vec3(0.05, 0.5, 0.12), vec3(0.25, 2.6, 0.6), w3).mul(mix(float(1), float(1.4), night)));
      });
    return vec3_2;
  })();
  meshPhysicalMaterial.maskNode = select(
    fn(out.spoke).or(fn(out.reflector).and(z.greaterThan(0))),
    xyz.greaterThanEqual(w3.mul(1.01)),
    select(fn(out.haze), xyz.lessThan(0.1), bool(true)),
  );
  meshPhysicalMaterial.userData.animated = true;
  meshPhysicalMaterial.userData.moves = 0;
  meshPhysicalMaterial.positionNode = Fn((e) => {
    const select2 = select(abs(attribute3.z.mul(255).sub(out.cable)).lessThan(0.5), attribute3.w, float(0))
      .mul(step(0.01, propNodesOf().y))
      .toVar();
    if (e.needsPreviousData()) {
      const step2 = step(2000, propNodesOf().z).mul(step(abs(attribute3.z.mul(255).sub(out.screen)), 0.5));
      positionPrevious.assign(
        mix(
          positionGeometry.add(vector3_2.mul(select2)),
          vector3_3.add(positionGeometry.sub(vector3_3).mul(2000)),
          step2,
        ),
      );
    }
    return positionGeometry.add(vector3.mul(select2));
  })();
  return meshPhysicalMaterial;
}
