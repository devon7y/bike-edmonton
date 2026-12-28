// @ts-nocheck
import {
  Fn,
  attribute,
  bool,
  cameraViewMatrix,
  cos,
  cross,
  faceDirection,
  float,
  floor,
  int,
  ivec2,
  mix,
  normalGeometry,
  normalLocal,
  normalize,
  positionLocal,
  positionPrevious,
  sign,
  sin,
  specularColor,
  specularColorBlended,
  specularF90,
  texture,
  textureLoad,
  uniform,
  uv,
  varyingProperty,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { Color, MeshStandardNodeMaterial } from 'three/webgpu';
import { byKey } from '../core/cull/pipeline-keys.ts';
import { propNodesOf } from '../core/props/prop-nodes.ts';
import { xyz } from '../core/swizzles.ts';
import { castTable } from './cast.ts';

const dyeNumber = 1.6;
const dyeNumber2 = 0.8;
const dyeNumber3 = 2048;
const color = uniform(new Color(0.27, 0.25, 0.22));
const dyeNumber4 = 0.12;
export const dyeOf = (e) => {
  const t = Math.max(-1, Math.min(1, e / dyeNumber4));
  return Math.round(Math.sign(t) * Math.sqrt(Math.abs(t)) * 15) + 15;
};
const dyeOf2 = (e, normalGeometry) => {
  const normalize2 = normalize(e.X).toVar();
  const normalize3 = normalize(e.Y).toVar();
  return normalize2
    .mul(normalGeometry.x)
    .add(normalize3.mul(normalGeometry.y))
    .add(cross(normalize2, normalize3).mul(normalGeometry.z));
};
const dyeOf3 = (normalize, vec3) => {
  const cross2 = cross(normalize.xyz, vec3).mul(2).toVar();
  return vec3.add(cross2.mul(normalize.w)).add(cross(normalize.xyz, cross2));
};
export class MeshStandardMaterial extends MeshStandardNodeMaterial {
  gloss = float(0.3);
  setupSpecular() {
    specularColor.assign(vec3(0.04).mul(this.gloss));
    specularColorBlended.assign(vec3(0.04).mul(this.gloss));
    specularF90.assign(this.gloss);
  }
  copy(e) {
    super.copy(e);
    this.gloss = e.gloss;
    return this;
  }
}
export function doDye(e, row, other, arms, legs, look, look2, nod, rate, shown, indoors) {
  const fn = (e, t) => Math.max(0, Math.min(t - 1, Math.round(e * (t - 1))));
  e.a = row;
  e.b = (look % 32) + 32 * (fn(arms, 16) + 16 * (fn(legs, 16) + 16 * (Math.round(other) - dyeNumber3)));
  e.tint =
    fn(look2 / dyeNumber / 2 + 0.5, 511) +
    512 * (fn(nod / dyeNumber2 / 2 + 0.5, 127) + 128 * (fn(rate / 3, 16) + 16 * (fn(shown, 8) + (indoors ? 8 : 0))));
}
export function makeDye(e, t) {
  const along = varyingProperty('vec3', 'vAlong');
  const up = varyingProperty('vec3', 'vUp');
  const dye = varyingProperty('vec4', 'vDye');
  const more = varyingProperty('vec4', 'vRest');
  const varyingProperty2 = varyingProperty('vec2', 'vLast');
  const fn = (t, n) => vec2(t.add(0.5).div(e.width), n.add(1.5).div(e.height));
  const fn2 = (t, n) => texture(e.texture, fn(t, n)).level(float(0));
  const fn3 = (t, n) => textureLoad(e.texture, ivec2(int(t.add(0.5)), int(n.add(1.5))));
  return {
    position: Fn((e) => {
      const s = propNodesOf().toVar();
      const u = attribute('pMore', 'vec4').mul(255).add(0.5).floor().toVar();
      const list = attribute('pBone', 'vec4').mul(255).add(0.5).floor().toVar();
      const attribute2 = attribute('pWeight', 'vec4').toVar();
      const z = t ? u.z : u.x;
      const z2 = z.mul(42).toVar();
      const fn = (e, t) => {
        const floor2 = floor(e.div(t)).toVar();
        return [e.sub(floor2.mul(t)).toVar(), floor2];
      };
      const [g, _] = fn(s.z, 32);
      const [shown, y] = fn(_, 16);
      const [shown2, x] = fn(y, 16);
      const [shown3, C] = fn(s.x, 512);
      const [shown4, T] = fn(C, 128);
      const [ee, te] = fn(T, 16);
      const [shown5, D] = fn(te, 8);
      const O = x.add(dyeNumber3).toVar();
      const y2 = s.y;
      const A = shown.div(15);
      const j = shown2.div(15);
      const xyz = fn3(z2.add(1), O).xyz.toVar();
      const positionLocal2 = positionLocal.toVar();
      const vec3_2 = vec3(1, 0, 0);
      const vec3_3 = vec3(0, 1, 0);
      const fn4 = (e, t, n = null) => {
        const P = vec3(0).toVar();
        const X = vec3(0).toVar();
        const Y = vec3(0).toVar();
        const float2 = float(0).toVar();
        const xyz2 = fn2(z2.add(1), e).xyz.toVar();
        const mix2 = mix(xyz2, xyz, j).toVar();
        for (const n of ['x', 'y', 'z', 'w']) {
          const shiftRight = list[n];
          const attribute = attribute2[n];
          const z = z2.add(shiftRight.mul(2)).toVar();
          const _ = shiftRight.greaterThan(0.5).and(shiftRight.lessThan(12.5)).select(A, j);
          const v = fn2(z, e).toVar();
          const xyz3 = fn2(z.add(1), e).xyz;
          const b = fn3(z, O).toVar();
          const xyz4 = fn3(z.add(1), O).xyz;
          const xyz5 = fn3(z.add(1), float(-1)).xyz;
          const normalize2 = normalize(mix(v, b.mul(sign(v.dot(b).add(0.000001))), _)).toVar();
          const mix3 = mix2.add(mix(xyz3.sub(xyz2), xyz4.sub(xyz), _));
          P.addAssign(dyeOf3(normalize2, positionLocal2.sub(xyz5)).add(mix3).mul(attribute));
          if (t) {
            X.addAssign(dyeOf3(normalize2, vec3_2).mul(attribute));
            Y.addAssign(dyeOf3(normalize2, vec3_3).mul(attribute));
          }
          float2.addAssign(
            attribute.mul(
              shiftRight
                .equal(castTable.Head)
                .select(float(1), shiftRight.equal(castTable.Neck).select(float(0.45), float(0))),
            ),
          );
        }
        const xyz3 = fn2(z2.add(castTable.Neck * 2 + 1), e).xyz.toVar();
        const h = shown3.div(255).sub(1).mul(-1.6);
        const g = (n ? h.add(n) : h).mul(float2).toVar();
        const _ = shown4.div(63).sub(1).mul(dyeNumber2).mul(float2).toVar();
        const cos2 = cos(g).toVar();
        const sin2 = sin(g).toVar();
        const cos3 = cos(_).toVar();
        const sin3 = sin(_).toVar();
        const fn = (e) => {
          const vec3_2 = vec3(e.x, e.y.mul(cos3).sub(e.z.mul(sin3)), e.y.mul(sin3).add(e.z.mul(cos3))).toVar();
          return vec3(vec3_2.x.mul(cos2).add(vec3_2.z.mul(sin2)), vec3_2.y, vec3_2.z.mul(cos2).sub(vec3_2.x.mul(sin2)));
        };
        const mix3 = mix(mix2.add(xyz3.sub(xyz2)), xyz3, float(0));
        P.assign(fn(P.sub(mix3)).add(mix3));
        if (t) {
          X.assign(fn(X));
          Y.assign(fn(Y));
        }
        return {
          P,
          X,
          Y,
        };
      };
      const ie = fn4(y2, true);
      const slope = g.div(15).sub(1).toVar();
      const slope2 = t ? null : slope.mul(slope.abs()).mul(dyeNumber4);
      if (e.needsPreviousData()) {
        positionPrevious.assign(fn4(y2.sub(ee.mul(3 / 15)), false, slope2).P);
      }
      const point = [0, 1, 2].map((e) => attribute('iRow' + e, 'vec4'));
      const fn5 = (e) => vec3(point[0].xyz.dot(e), point[1].xyz.dot(e), point[2].xyz.dot(e));
      along.assign(fn5(ie.X));
      up.assign(fn5(ie.Y));
      if (t) {
        dye.assign(textureLoad(t, ivec2(int(g.mul(8).add(u.x).add(0.5)), int(u.z.add(0.5)))));
      } else {
        normalLocal.assign(normalize(dyeOf2(ie, normalGeometry)));
      }
      more.assign(vec4(z, u.y.div(255), u.z.div(255), u.w.div(255)));
      varyingProperty2.assign(vec2(shown5.div(7), D));
      positionLocal.assign(ie.P);
      return positionLocal;
    })(),
    along,
    up,
    dye,
    more,
    shown: varyingProperty2.x,
    indoors: varyingProperty2.y,
  };
}
export function dyeOf4(e, t, n, r) {
  const { position, along, up, dye, more, shown, indoors } = makeDye(e, t);
  const meshStandardMaterial = new MeshStandardMaterial();
  meshStandardMaterial.name = 'people';
  meshStandardMaterial.side = 2;
  meshStandardMaterial.userData.animated = true;
  meshStandardMaterial.userData.untinted = true;
  const int2 = int(more.x.add(0.5));
  meshStandardMaterial.positionNode = position;
  const rgb = texture(n, uv()).depth(int2).rgb.mul(dye.rgb).mul(more.y.mul(0.35).add(0.65));
  meshStandardMaterial.colorNode = vec4(rgb, 1);
  const m = Fn(() => {
    const xyz = texture(r, uv()).depth(int2).xyz.mul(2).sub(1).toVar();
    const vec3_2 = vec3(xyz.x.negate(), xyz.y, xyz.z.negate());
    const normalize2 = normalize(along).toVar();
    const normalize3 = normalize(up).toVar();
    const cross2 = cross(normalize2, normalize3);
    return normalize(normalize2.mul(vec3_2.x).add(normalize3.mul(vec3_2.y)).add(cross2.mul(vec3_2.z))).mul(
      faceDirection,
    );
  })().toVar();
  meshStandardMaterial.normalNode = normalize(cameraViewMatrix.mul(vec4(m, 0)).xyz);
  meshStandardMaterial.emissiveNode = rgb
    .mul(0.95)
    .add(0.022)
    .mul(color)
    .mul(m.y.mul(0.35).add(0.65))
    .mul(more.y)
    .mul(indoors);
  meshStandardMaterial.roughnessNode = dye.w;
  meshStandardMaterial.metalnessNode = float(0);
  meshStandardMaterial.aoNode = more.y.mul(indoors.mul(0.75).oneMinus());
  meshStandardMaterial.maskNode = bool(xyz.lessThan(shown.add(0.001)));
  byKey.set(meshStandardMaterial, null);
  return meshStandardMaterial;
}
