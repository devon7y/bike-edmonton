// @ts-nocheck
import {
  attribute,
  cameraPosition,
  cross,
  float,
  mix,
  mx_noise_float,
  normalize,
  pow,
  smoothstep,
  transformNormalToView,
  varying,
  vec3,
} from 'three/tsl';
import {
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshStandardNodeMaterial,
  Vector3,
} from 'three/webgpu';

const steamNumber = 14;
const steamNumber2 = 160;
const steamNumber3 = 260;
export function makeSteam(ctx) {
  const { time, wind, sunDir } = ctx.sky.nodes;
  const attribute2 = attribute('plume', 'vec4');
  const attribute3 = attribute('strip', 'vec2');
  const w = attribute2.w;
  const w2 = w.mul(7.5);
  const fract = attribute2.x.mul(0.37).add(attribute2.z.mul(0.73)).fract().mul(40);
  const vec3_2 = vec3(wind.x, 0, wind.z);
  const fract2 = fract.add(time.mul(0.35));
  const fn = (e) =>
    attribute2.xyz
      .add(vec3(0, pow(e, 0.85).mul(w2), 0))
      .add(vec3_2.mul(pow(e, 1.7)).mul(w).mul(2.1))
      .add(
        vec3(fract2.add(e.mul(3)).sin(), 0, fract2.mul(1.3).add(e.mul(2.4)).cos())
          .mul(e.mul(e))
          .mul(w)
          .mul(0.7),
      );
  const y = attribute3.y;
  const p = fn(y);
  const points = fn(y.add(0.02));
  const normalize2 = normalize(cameraPosition.sub(p));
  const normalize3 = normalize(cross(normalize(points.sub(p)), normalize2));
  const smoothstep2 = smoothstep(0.7, 0.3, w);
  const mix2 = mix(mix(float(0.3), float(0.62), smoothstep2), float(2.3), pow(y, 0.9)).mul(w.add(0.12));
  const meshStandardMaterial = new MeshStandardNodeMaterial({
    transparent: true,
    depthWrite: false,
    roughness: 1,
    metalness: 0,
  });
  meshStandardMaterial.positionNode = p.add(normalize3.mul(attribute3.x.mul(mix2)));
  meshStandardMaterial.normalNode = transformNormalToView(normalize(sunDir.mul(0.7).add(vec3(0, 0.6, 0))));
  const varying2 = varying(attribute3.x);
  const varying3 = varying(y);
  const varying4 = varying(fract);
  const varying5 = varying(mix2);
  const varying6 = varying(w2);
  const varying7 = varying(smoothstep2);
  const vec3_3 = vec3(varying2.mul(varying5), varying3.mul(varying6).sub(time.mul(1.5)), varying4.add(time.mul(0.25)));
  const mx_noise_float2 = mx_noise_float(vec3_3.mul(0.9)).mul(0.55);
  const A = mx_noise_float(vec3_3.mul(vec3(1.5, 1.1, 1.2)).add(mx_noise_float2))
    .mul(0.6)
    .add(mx_noise_float(vec3_3.mul(3.4).add(mx_noise_float2.mul(2))).mul(0.3))
    .add(mx_noise_float(vec3_3.mul(7.5)).mul(0.13))
    .add(0.5);
  const j = varying2.abs().add(mx_noise_float2.mul(0.35)).oneMinus();
  meshStandardMaterial.opacityNode = smoothstep(0.3, 1.15, A.add(j.mul(0.7)).sub(varying3.mul(0.46)))
    .mul(smoothstep(0, 0.6, j))
    .mul(smoothstep(0, mix(float(0.05), float(0.3), varying7), varying3))
    .mul(pow(varying3.oneMinus(), 1.25))
    .mul(smoothstep(0, 0.12, varying2.abs().oneMinus()))
    .mul(mix(float(0.78), float(0.5), varying7));
  meshStandardMaterial.colorNode = vec3(0.93, 0.94, 0.95).mul(mix(float(0.72), float(1), A));
  meshStandardMaterial.name = 'clutter.steam';
  const instancedBufferGeometry = new InstancedBufferGeometry();
  const list = [];
  const list2 = [];
  for (let i = 0; i <= steamNumber; i++) {
    list.push(-1, i / steamNumber, 1, i / steamNumber);
    if (i < steamNumber) {
      const t = i * 2;
      list2.push(t, t + 1, t + 3, t, t + 3, t + 2, t, t + 3, t + 1, t, t + 2, t + 3);
    }
  }
  instancedBufferGeometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(90), 3));
  instancedBufferGeometry.setAttribute('normal', new Float32BufferAttribute(new Float32Array(90).fill(0.577), 3));
  instancedBufferGeometry.setAttribute('strip', new Float32BufferAttribute(list, 2));
  instancedBufferGeometry.setIndex(list2);
  const instancedBufferAttribute = new InstancedBufferAttribute(new Float32Array(640), 4);
  instancedBufferGeometry.setAttribute('plume', instancedBufferAttribute);
  instancedBufferGeometry.instanceCount = 0;
  const mesh = new Mesh(instancedBufferGeometry, meshStandardMaterial);
  mesh.name = 'clutter.steam';
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.renderOrder = 5;
  ctx.scene.add(mesh);
  const byKey = new Map();
  const vector3 = new Vector3(1000000000, 0, 0);
  let ne = true;
  return {
    tile(tile, t, list) {
      const r = tile.tx + ',' + tile.tz;
      if (t === 'out' || !list?.length) {
        byKey.delete(r);
      } else {
        byKey.set(r, list);
      }
      ne = true;
    },
    frame() {
      const position = ctx.camera.position;
      if (!ne && position.distanceToSquared(vector3) < 9) {
        return;
      }
      ne = false;
      vector3.copy(position);
      const changed = [];
      for (const a of byKey.values()) {
        for (let i = 0; i < a.length; i += 4) {
          const distance = Math.hypot(a[i] - position.x, a[i + 2] - position.z);
          if (distance < steamNumber3 * (0.3 + a[i + 3])) {
            changed.push({
              d: distance,
              a,
              i,
            });
          }
        }
      }
      changed.sort((a, b) => b.d - a.d);
      const instanceCount = Math.min(steamNumber2, changed.length);
      const count = changed.length - instanceCount;
      for (let i = 0; i < instanceCount; i++) {
        const { a, i: i2 } = changed[i + count];
        instancedBufferAttribute.array.set(a.subarray(i2, i2 + 4), i * 4);
      }
      instancedBufferAttribute.needsUpdate = true;
      instancedBufferGeometry.instanceCount = instanceCount;
    },
  };
}
