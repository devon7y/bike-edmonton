// @ts-nocheck
import {
  Fn,
  attribute,
  cameraPosition,
  clamp,
  cross,
  diffuseColor,
  dot,
  float as float2,
  mix,
  modelViewMatrix,
  modelWorldMatrixInverse,
  normalLocal,
  normalView,
  normalize,
  positionGeometry,
  positionLocal,
  positionPrevious,
  positionViewDirection,
  pow,
  sRGBTransferEOTF,
  saturate,
  sqrt,
  uint,
  uniform,
  varyingProperty,
  vec3 as vec3_2,
  vec4 as vec4_2,
} from 'three/tsl';
import {
  BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshStandardNodeMaterial,
  PhysicalLightingModel,
  Vector3,
} from 'three/webgpu';
import '../core/loading.ts';
import { isPhone } from '../core/quality.ts';
import { bones, skinOf } from './skin.ts';

const strandsNumber = 32767 / 40000;
const strandsNumber2 = 0.000005;
const strandsNumber3 = 0.85;
const strandsNumber4 = 0.004;
const strandsNumber5 = 5;
const strandsNumber6 = 0;
const strandsNumber7 = 1;
const vec3 = varyingProperty('vec3', 'vHairAlong');
const vec4 = varyingProperty('vec4', 'vHairLook');
const float = varyingProperty('float', 'vHairShare');
class Strands extends PhysicalLightingModel {
  sun;
  constructor(sun) {
    super();
    this.sun = sun;
  }
  direct(e) {
    const { lightDirection, lightColor, reflectedLight } = e;
    const lightColor2 = lightColor.mul(this.sun);
    const normalize2 = normalize(vec3);
    const positionViewDirection2 = positionViewDirection;
    const normalView2 = normalView;
    const normalize3 = normalize(lightDirection.add(positionViewDirection2));
    const fn = (e, t) => {
      const normalize4 = normalize(normalize2.add(normalView2.mul(e)));
      const dot2 = dot(normalize4, normalize3);
      return pow(sqrt(saturate(dot2.mul(dot2).oneMinus())), t);
    };
    const saturate2 = saturate(dot(normalView2, lightDirection).mul(0.75).add(0.25));
    const dot2 = dot(normalize2, lightDirection);
    const sqrt2 = sqrt(saturate(dot2.mul(dot2).oneMinus()));
    reflectedLight.directDiffuse.addAssign(
      lightColor2
        .mul(diffuseColor.rgb)
        .mul(saturate2.mul(sqrt2.mul(0.55).add(0.45)))
        .mul(1 / Math.PI)
        .mul(1.15),
    );
    const w = vec4.w.sub(0.5);
    const m = fn(w.mul(0.16).sub(0.1), 90).mul(0.034 * this.sun);
    const h = fn(w.mul(0.22).add(0.14), 16);
    reflectedLight.directSpecular.addAssign(
      lightColor2.mul(saturate2).mul(vec3_2(m).add(diffuseColor.rgb.mul(h).mul(0.36))),
    );
  }
}
class Strands2 extends MeshStandardNodeMaterial {
  sun;
  constructor(sun) {
    super();
    this.sun = sun;
  }
  setupLightingModel() {
    return new Strands(this.sun);
  }
}
const strandsOf = (e) => e.object.userData;
const onObjectUpdate = uniform(new Vector3()).onObjectUpdate((e) => strandsOf(e).joint);
const onObjectUpdate2 = uniform(0.0003).onObjectUpdate((e) => strandsOf(e).least);
let strandsValue = null;
export class Strands3 {
  meshes;
  parts;
  constructor(strands, bones2, joint, head) {
    const { count, scalp, place, look } = strands;
    const c = head === null ? (strandsValue ??= strandsOf2(bones, 0, 1)) : strandsOf2(bones2, head, 0.4);
    const list = new Float32Array(36);
    const list2 = [];
    for (let i = 0; i <= strandsNumber5; i++) {
      list.set([-1, i / strandsNumber5, 0, 1, i / strandsNumber5, 0], i * 6);
      if (i < strandsNumber5) {
        list2.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
    }
    this.parts = [
      [0, scalp, 0.0005, false],
      [scalp, count, 0.0001, true],
    ].map(([e, t, wide, fine]) => {
      const instancedBufferGeometry = new InstancedBufferGeometry();
      const instanceCount = t - e;
      const c = e;
      instancedBufferGeometry.setAttribute('position', new BufferAttribute(list, 3));
      instancedBufferGeometry.setAttribute('normal', new BufferAttribute(new Float32Array(list.length).fill(1), 3));
      instancedBufferGeometry.setIndex(list2);
      for (let i = 0; i < 3; i++) {
        const list = new Int16Array(instanceCount * 4);
        for (let i2 = 0; i2 < instanceCount; i2++) {
          for (let i3 = 0; i3 < 4; i3++) {
            list[i2 * 4 + i3] = place[(c + i2) * 12 + i * 4 + i3];
          }
        }
        instancedBufferGeometry.setAttribute('bow' + i, new InstancedBufferAttribute(list, 4, true));
      }
      const table = new Uint8Array(instanceCount * 4);
      const table2 = new Uint8Array(instanceCount * 4);
      for (let i = 0; i < instanceCount; i++) {
        table.set(look.subarray((c + i) * 8, (c + i) * 8 + 4), i * 4);
        table2.set(look.subarray((c + i) * 8 + 4, (c + i) * 8 + 7), i * 4);
        table2[i * 4 + 3] = (i * 97) & 255;
      }
      instancedBufferGeometry.setAttribute('tone', new InstancedBufferAttribute(table, 4, true));
      instancedBufferGeometry.setAttribute('kind', new InstancedBufferAttribute(table2, 4, false));
      instancedBufferGeometry.instanceCount = instanceCount;
      return {
        shape: instancedBufferGeometry,
        most: instanceCount,
        wide,
        fine,
      };
    });
    this.meshes = this.parts.map(({ shape, fine }) => {
      const mesh = new Mesh(shape, c);
      mesh.name = fine ? 'rider.hair.fine' : 'rider.hair';
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.layers.set(0);
      Object.assign(mesh.userData, {
        bones: bones2,
        joint,
        least: 0.0003,
      });
      return mesh;
    });
  }
  show(visible, t, n) {
    const r = n * t * strandsNumber3;
    this.parts.forEach(({ shape, most, wide, fine }, index) => {
      const c = Math.min(1, (wide * 0.9) / r);
      const l = fine ? (c < 0.12 ? 0 : Math.min(1, c * 1.4)) : Math.max(0.16, c);
      shape.instanceCount = Math.max(1, Math.ceil(most * l));
      const mesh = this.meshes[index];
      mesh.visible = visible && l > 0;
      mesh.userData.least = n * strandsNumber3;
    });
  }
}
function strandsOf2(bones, head, sun) {
  const meshStandardMaterial = isPhone() ? new MeshStandardNodeMaterial() : new Strands2(sun);
  meshStandardMaterial.name = 'rider.hair';
  meshStandardMaterial.side = 2;
  const fn = (e) => attribute(e, 'vec4');
  meshStandardMaterial.positionNode = Fn((n) => {
    const r = fn('bow0');
    const depth = fn('bow1');
    const look = fn('bow2');
    const s = [r.xyz, vec3_2(r.w, depth.xy), vec3_2(depth.zw, look.x), look.yzw].map((e) =>
      e.mul(strandsNumber).toVar(),
    );
    const y = positionGeometry.y;
    const y2 = y.oneMinus();
    const attribute2 = attribute('kind', 'uvec4');
    const d = fn('tone');
    const f = s[0]
      .mul(y2.mul(y2).mul(y2))
      .add(s[1].mul(y2.mul(y2).mul(y).mul(3)))
      .add(s[2].mul(y2.mul(y).mul(y).mul(3)))
      .add(s[3].mul(y.mul(y).mul(y)))
      .toVar();
    const p = s[1]
      .sub(s[0])
      .mul(y2.mul(y2))
      .add(s[2].sub(s[1]).mul(y2.mul(y).mul(2)))
      .add(s[3].sub(s[2]).mul(y.mul(y)))
      .toVar();
    const fn2 = (n) => {
      const rows = bones.rows(attribute2.y, n);
      const rows2 = bones.rows(uint(head), n);
      return rows.map((row, index) => mix(rows2[index], row, attribute2.z.toFloat().div(255)).toVar());
    };
    const h = fn2(false);
    const g = skinOf(h, vec4_2(f.add(onObjectUpdate), 1)).toVar();
    const normalize2 = normalize(skinOf(h, vec4_2(p, 0))).toVar();
    const xyz = modelWorldMatrixInverse.mul(vec4_2(cameraPosition, 1)).xyz;
    const normalize3 = normalize(cross(normalize2, xyz.sub(g)));
    const b = d.w
      .mul(255 * strandsNumber2)
      .max(onObjectUpdate2.mul(xyz.sub(g).length()).min(strandsNumber4))
      .mul(0.5)
      .mul(y.mul(y).mul(y).mul(0.8).oneMinus())
      .mul(y.mul(5).add(0.3).min(1));
    const normalize4 = normalize3.mul(b).mul(positionGeometry.x).toVar();
    if (n.needsPreviousData()) {
      positionPrevious.assign(skinOf(fn2(true), vec4_2(f.add(onObjectUpdate), 1)).add(normalize4));
    }
    const normalize5 = normalize(f.add(vec3_2(0.002, -0.1, 0.01)).mul(vec3_2(1, 0.9, 1)));
    normalLocal.assign(normalize(skinOf(h, vec4_2(normalize5, 0)).add(normalize3.mul(positionGeometry.x).mul(0.35))));
    vec3.assign(modelViewMatrix.mul(vec4_2(normalize2, 0)).xyz);
    vec4.assign(vec4_2(sRGBTransferEOTF(d.xyz), attribute2.w.toFloat().div(255)));
    float.assign(mix(y, float2(1), attribute2.x.toFloat().sub(strandsNumber6).min(strandsNumber7)));
    positionLocal.assign(g.add(normalize4));
    return positionLocal;
  })();
  meshStandardMaterial.colorNode = vec4.xyz.mul(clamp(pow(float, 0.8).mul(0.42).add(0.68), 0, 1.1));
  meshStandardMaterial.aoNode = clamp(float.mul(0.4).add(0.65), 0, 1);
  meshStandardMaterial.roughnessNode = float2(0.55);
  meshStandardMaterial.userData.animated = true;
  return meshStandardMaterial;
}
