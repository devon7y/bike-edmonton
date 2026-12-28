// @ts-nocheck
import {
  Fn,
  If,
  attribute,
  cameraPosition,
  cameraViewMatrix,
  clamp,
  exp2,
  float as float3,
  floor,
  fract,
  fwidth,
  int,
  log2,
  mix,
  modelWorldMatrix,
  normalize,
  positionPrevious,
  positionWorld,
  property,
  select,
  sin,
  smoothstep,
  step,
  texture,
  varying,
  vec2,
  vec3 as vec3_6,
  vec4,
  vertexIndex,
} from 'three/tsl';
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardNodeMaterial,
  RedFormat,
  UnsignedByteType,
} from 'three/webgpu';
import { textureOf } from '../core/textures.ts';
import { farSpaceOf2 } from './far-space.ts';
import {
  FAR_AREA,
  numbersNumber2,
  numbersNumber3,
  numbersNumber4,
  numbersTable2,
  numbersTable3,
  numbersValue4,
  numbersValue5,
  tile,
} from './numbers.ts';
import { isPhone } from '../core/quality.ts';
import { fn2, photosOf3 } from './photos.ts';
import { readinessValue } from '../core/readiness.ts';
import { getAoNode } from '../light/ambient-node.ts';

const depthOf = (w, t) => varying(w, t).setInterpolation('flat');
const wallsMaterialOf = (xyz) => xyz.mul(xyz.mul(xyz.mul(0.305306).add(0.682171)).add(0.012523));
const wallsMaterialOf2 = (w) => {
  const int2 = int(w.add(0.5));
  return farSpaceOf2(int(int2.mod(tile.w)).add(tile.tx), int(int2.div(tile.w)).add(tile.tz));
};
const xyz = modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz;
const positionNodeOf = (fn) =>
  Fn(() => {
    const t = fn().toVar();
    positionPrevious.assign(t);
    return t;
  })();
const wallsMaterialNumber = 0.09;
const float = property('float', 'farRough');
const float2 = property('float', 'farMetal');
const vec3 = property('vec3', 'farGlow');
const wallsMaterialOf3 = (floor) => fract(sin(floor.dot(vec2(12.9898, 78.233))).mul(43758.5453));
const normalNodeOf = (normalize2) => normalize(cameraViewMatrix.mul(vec4(normalize2, 0)).xyz);
const wallsMaterialOf4 = (xyz) => xyz.mul(float3(0.8).div(xyz.g.mul(1.8).add(1)));
const wallsMaterialTable = {
  roads: roadsOf(new Uint8Array(1), 1, 1, true),
  near: roadsOf(new Uint8Array(1), 1, 1, false),
  wide: roadsOf(new Uint8Array(1), 1, 1, false),
};
const wallsMaterialTable2 = {
  roads: [],
  near: [],
  wide: [],
};
const vec3_2 = vec3_6(0.37, 0.15, 0);
const vec3_3 = vec3_6(0.57, 0.28, 0);
const wallsMaterialList = [0.86, 0.62];
const vec3_4 = vec3_6(0.088, 0.088, 0.09);
const vec3_5 = vec3_6(0.21, 0.205, 0.19);
function wallsMaterialOf5(xyz, t, xyz2) {
  const xyz3 = xyz.add(xyz2).sub(cameraPosition);
  return select(
    t.greaterThan(0.998),
    vec3_6(0, -5000, 0),
    xyz.add(xyz3.mul(select(t.greaterThan(0), float3(0.004), float3(0)))),
  );
}
function wallsMaterialOf6(x, z, x2) {
  const fn = (e) =>
    floor(e)
      .mul(z)
      .add(clamp(fract(e).sub(z.oneMinus().mul(0.5)), 0, z));
  return fn(x.add(x2.mul(0.5)))
    .sub(fn(x.sub(x2.mul(0.5))))
    .div(x2);
}
function colorNodeOf(e) {
  const smoothstep2 = smoothstep(500, 1250, cameraPosition.y);
  const n = e.dot(vec3_6(0.2126, 0.7152, 0.0722)).toVar();
  return mix(e, mix(vec3_6(n), e, 0.55).mul(float3(0.86).div(n.mul(0.9).add(1))), smoothstep2);
}
function wallsMaterialOf7(ctx, xy, xy2, r, i, depth, varying, vec4, c, z) {
  const u = xy.div(xy2).toVar();
  const smoothstep2 = smoothstep(0.84, 0.9, depth.z).toVar();
  const fn = (e, n) => clamp(xy.y.sub(e).div(i).add(0.5), 0, 1).mul(clamp(float3(n).sub(xy.y).div(i).add(0.5), 0, 1));
  const fn2 = (e) => clamp(float3(e).sub(z).div(i).add(0.5), 0, 1);
  const m = fn2(1.1).toVar();
  const h = wallsMaterialOf6(u.x, depth.z, r.x).toVar();
  const g = h
    .mul(wallsMaterialOf6(u.y, depth.w, r.y))
    .mul(m.oneMinus())
    .toVar();
  const smoothstep3 = smoothstep(0.4, 0.14, r.x.max(r.y)).toVar();
  const mix2 = mix(float3(0.3), step(0.68, wallsMaterialOf3(floor(u).add(c.mul(vec2(917, 331))))), smoothstep3).mul(
    smoothstep2.mul(-0.75).add(1),
  );
  const mix3 = mix(
    mix(vec4.rgb.mul(0.35).add(vec3_6(0.006, 0.008, 0.01)), vec3_6(0.2, 0.19, 0.17), mix2),
    vec4.rgb.mul(1.5),
    smoothstep2.mul(0.9),
  );
  const fract2 = fract(
    sin(
      floor(u.y.div(6).add(c.mul(5)))
        .mul(7.13)
        .add(c.mul(91)),
    ).mul(631.7),
  )
    .sub(0.5)
    .mul(0.1);
  const x = h.mul(vec4.a.max(0)).mul(0.35);
  const S = fn(0.4, 3.6).mul(0.55);
  const C = varying
    .mul(fract2.add(1))
    .mul(x.oneMinus())
    .mul(m.mul(0.16).add(1))
    .mul(fn2(1.9).sub(m).mul(-0.32).add(1))
    .mul(S.oneMinus());
  float.assign(mix(float3(0.9), float3(0.16), g));
  float2.assign(g.mul(smoothstep2).mul(0.8));
  const night = ctx.sky.nodes.night;
  If(night.greaterThan(0.005), () => {
    const log2_2 = log2(r.mul(1.6).max(1)).toVar();
    const floor2 = floor(log2_2);
    const n = log2_2.x.max(log2_2.y).toVar();
    const fn = (e) =>
      wallsMaterialOf3(
        floor(u.div(exp2(e)))
          .add(c.mul(vec2(613, 97)))
          .add(e),
      );
    const fn2 = (e) => e.mul(e).mul(e).mul(e).mul(0.55);
    const mix2 = mix(fn2(fn(floor2)), fn2(fn(floor2.add(1))), fract(n));
    const mix3 = mix(step(0.8, fn(vec2(0, 0))), mix2, smoothstep(0.3, 0.9, n)).mul(g);
    const l = wallsMaterialOf3(floor(u.div(vec2(2, 3))).add(c.mul(vec2(71, 419))));
    vec3.assign(
      mix(vec3_6(1, 0.68, 0.36), vec3_6(0.86, 0.92, 0.88), step(0.72, l))
        .mul(fract(l.mul(7.7)).mul(1.3).add(0.35))
        .mul(mix3)
        .mul(night)
        .mul(wallsMaterialNumber),
    );
  });
  return mix(C, mix3, g);
}
function wallsMaterialOf8(meshStandardMaterial, normalize, fn) {
  meshStandardMaterial.normalNode = normalNodeOf(normalize);
  meshStandardMaterial.colorNode = Fn(() => {
    float.assign(0.88);
    float2.assign(0);
    vec3.assign(vec3_6(0));
    return colorNodeOf(fn().toVar());
  })();
  meshStandardMaterial.roughnessNode = float.clamp(0.08, 1);
  meshStandardMaterial.metalnessNode = float2;
  meshStandardMaterial.emissiveNode = vec3;
  meshStandardMaterial.aoNode = getAoNode();
  return meshStandardMaterial;
}
export function wallsMaterialOf9(ctx) {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'far.walls';
  const attribute2 = attribute('position', 'vec4').mul(numbersNumber3);
  const attribute3 = attribute('rise', 'vec4').mul(65535);
  const int2 = int(vertexIndex);
  const select2 = select(int2.equal(1).or(int2.equal(2)), float3(1), float3(0));
  const select3 = select(int2.greaterThan(1), float3(1), float3(0));
  const zw = attribute2.zw.sub(attribute2.xy);
  const c = zw.length().max(0.01);
  const x = attribute3.x.mul(numbersNumber2).add(numbersNumber4);
  const y = attribute3.y.mul(numbersNumber2).add(numbersNumber4);
  const mix2 = mix(x, y, select3);
  const mix3 = mix(attribute2.xy, attribute2.zw, select2);
  meshStandardMaterial.positionNode = positionNodeOf(() =>
    wallsMaterialOf5(vec3_6(mix3.x, mix2, mix3.y), wallsMaterialOf2(attribute3.w), xyz),
  );
  const attribute4 = attribute('paint', 'vec4');
  const depth = depthOf(attribute('bays', 'vec4'), 'vBays');
  const depth2 = depthOf(wallsMaterialOf(attribute4.xyz), 'vPaint');
  const depth3 = depthOf(attribute4.w, 'vSeed');
  const attribute5 = attribute('pane', 'vec4');
  const depth4 = depthOf(vec4(wallsMaterialOf(attribute5.xyz), attribute5.w.mul(2).sub(1)), 'vPane');
  const varying2 = varying(
    vec3_6(select2.mul(c), mix2.sub(attribute3.z.mul(numbersNumber2).add(numbersNumber4)), y.sub(mix2)),
    'vWay',
  );
  return wallsMaterialOf8(meshStandardMaterial, depthOf(vec3_6(zw.y.negate(), 0, zw.x).div(c), 'vFacing'), () => {
    const xy = depth.xy.mul(255 / 32).toVar();
    const n = fwidth(varying2.xy).max(0.0001).toVar();
    return wallsMaterialOf7(
      ctx,
      varying2.xy,
      xy,
      n.div(xy).min(64).toVar(),
      n.y.max(0.02),
      depth,
      depth2,
      depth4,
      depth3,
      varying2.z,
    );
  });
}
export function wallsMaterialOf10(ctx) {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'far.faces';
  const attribute2 = attribute('position', 'vec4');
  const varying2 = varying(attribute('facing', 'vec4'), 'vFace');
  meshStandardMaterial.positionNode = positionNodeOf(() =>
    wallsMaterialOf5(attribute2.xyz.mul(numbersNumber3), wallsMaterialOf2(attribute2.w.mul(32767)), xyz),
  );
  const attribute3 = attribute('paint', 'vec4');
  const depth = depthOf(attribute('bays', 'vec4'), 'vBays');
  const varying3 = varying(wallsMaterialOf(attribute3.xyz), 'vPaint');
  const depth2 = depthOf(attribute3.w, 'vSeed');
  const normalize2 = normalize(varying2.xyz);
  return wallsMaterialOf8(meshStandardMaterial, normalize2, () => {
    const xy = vec2(positionWorld.x.mul(normalize2.z).sub(positionWorld.z.mul(normalize2.x)), positionWorld.y).toVar();
    const n = fwidth(xy).max(0.0001).toVar();
    const varying = varying3.mul(0.66).toVar();
    If(depth.z.greaterThan(0.01), () => {
      const xy2 = depth.xy.mul(255 / 32).toVar();
      const vec4_2 = vec4(mix(vec3_6(0.035, 0.045, 0.055), varying3, smoothstep(0.84, 0.9, depth.z)), 0);
      varying.assign(
        wallsMaterialOf7(
          ctx,
          xy,
          xy2,
          n.div(xy2).min(64).toVar(),
          n.y.max(0.02),
          depth,
          varying3,
          vec4_2,
          depth2,
          float3(99),
        ),
      );
    })
      .ElseIf(varying2.w.greaterThan(0.05), () => {
        const e = photosOf3().toVar();
        varying.assign(mix(varying.mul(e.w), wallsMaterialOf4(e.xyz), smoothstep(0.6, 0.9, varying2.w)));
      })
      .Else(() => {
        vec3.assign(
          mix(vec3_6(varying3.g), varying3, 0.65)
            .mul(vec3_6(1, 0.9, 0.76))
            .mul(depth.w.mul(1.4))
            .mul(ctx.sky.nodes.night),
        );
      });
    return varying;
  });
}
export function roadsOf(roads, w, h, generateMipmaps) {
  const dataTexture = new DataTexture(roads, w, h, RedFormat, UnsignedByteType);
  dataTexture.magFilter = LinearFilter;
  dataTexture.minFilter = generateMipmaps ? LinearMipmapLinearFilter : LinearFilter;
  dataTexture.generateMipmaps = generateMipmaps;
  dataTexture.unpackAlignment = 1;
  dataTexture.anisotropy = generateMipmaps ? 8 : 1;
  dataTexture.needsUpdate = true;
  return textureOf(dataTexture);
}
function wallsMaterialOf11(e, t) {
  const texture2 = texture(wallsMaterialTable[e], t);
  wallsMaterialTable2[e].push(texture2);
  return texture2;
}
export function doWallsMaterial(e, roads) {
  for (const n of wallsMaterialTable2[e]) {
    n.value = roads;
  }
  wallsMaterialTable[e].dispose();
  wallsMaterialTable[e] = roads;
}
export function wallsMaterialOf12(ctx, t) {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = t ? 'far.coast' : 'far.ground';
  const attribute2 = attribute('position', 'vec4');
  const attribute3 = isPhone()
    ? attribute2.mul(32767).mul(vec4(numbersValue4, numbersValue5, numbersValue4, 1))
    : attribute2;
  meshStandardMaterial.positionNode = positionNodeOf(() =>
    wallsMaterialOf5(attribute3.xyz, wallsMaterialOf2(attribute3.w), vec3_6(0)),
  );
  const a = positionWorld.xz
    .sub(vec2(numbersTable3.x, numbersTable3.z))
    .div(vec2(numbersTable3.w * numbersTable3.stepX, numbersTable3.h * numbersTable3.stepZ));
  const o = a.x.sub(0.5).abs().max(a.y.sub(0.5).abs()).lessThan(0.5);
  const s = photosOf3().toVar();
  const c = s.z.div(s.xyz.dot(vec3_6(0.2126, 0.7152, 0.0722)).max(0.001));
  const mix2 = mix(
    wallsMaterialOf4(s.xyz),
    mix(mix(vec3_2, vec3_3, smoothstep(0.7, 1.2, s.w)), s.xyz, 0.05),
    smoothstep(wallsMaterialList[1], wallsMaterialList[0], c)
      .oneMinus()
      .mul(readinessValue)
      .mul(select(o, float3(0.95), float3(0))),
  ).toVar();
  const select2 = select(o, wallsMaterialOf11('roads', a).r, float3(0));
  const w = s.w.mul(0.5).add(0.5);
  const mix3 = mix(vec3_5, vec3_4, smoothstep(0.55, 0.95, select2)).mul(w);
  const smoothstep2 = smoothstep(0.08, 0.45, select2).toVar();
  meshStandardMaterial.colorNode = colorNodeOf(mix(mix2, mix3, smoothstep2.mul(0.9)).mul(fn2()).toVar());
  const m = mix2.g.mul(7).pow(3).min(1.5).mul(0.0009);
  meshStandardMaterial.emissiveNode = vec3_6(1, 0.66, 0.36)
    .mul(mix(m, w.mul(w).mul(0.008), smoothstep2))
    .mul(ctx.sky.nodes.night);
  meshStandardMaterial.normalNode = normalNodeOf(vec3_6(0, 1, 0));
  meshStandardMaterial.roughnessNode = float3(0.93);
  meshStandardMaterial.metalnessNode = float3(0);
  meshStandardMaterial.aoNode = getAoNode();
  if (t) {
    const xz = positionWorld.xz;
    const fn = (t) => xz.sub(vec2(t.x, t.z)).div(vec2(t.w * t.step, t.h * t.step));
    const r = fn(FAR_AREA);
    const i = r.x.sub(0.5).abs().max(r.y.sub(0.5).abs()).lessThan(0.499);
    meshStandardMaterial.maskNode = select(
      i,
      wallsMaterialOf11('near', r).r,
      wallsMaterialOf11('wide', fn(numbersTable2)).r,
    ).greaterThan(0.5);
  }
  return meshStandardMaterial;
}
