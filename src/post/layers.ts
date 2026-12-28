// @ts-nocheck
import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, NodeBuilder } from 'three/webgpu';
import {
  diffuseColor,
  emissive,
  faceDirection,
  float,
  metalness,
  normalView,
  normalViewGeometry,
  output,
  roughness,
  step,
  vec3,
  vec4,
} from 'three/tsl';
import { packingOf2, packingOf5, packingOf7 } from './packing.ts';
import { toneOf } from './tone.ts';

export const out = {
  plain: 0,
  far: 1,
  leaf: 2,
  glass: 3,
  coat: 4,
  figure: 5,
  own: 7,
};
const material = MeshStandardNodeMaterial.prototype;
const setupLightingModel = material.setupLightingModel;
const setupLightingModel2 = MeshPhysicalNodeMaterial.prototype.setupLightingModel;
const setupLighting = material.setupLighting;
const setupFog = material.setupFog;
let mrt = null;
export const doLayers = (mrt2) => {
  mrt = mrt2;
};
export const layersOf = (material) => material.transparent && material.blending !== 0 && !material.userData.mark;
const layersOf2 = (material) =>
  material.isMeshPhysicalNodeMaterial &&
  material.setupLightingModel === setupLightingModel2 &&
  !!material.clearcoatNode &&
  !material.sheenNode &&
  !material.transmissionNode &&
  !material.iridescenceNode;
NodeBuilder.prototype.getCodes = function (e) {
  const promise = new Map();
  for (const { code } of this.codes[e] ?? []) {
    const e = code.slice(0, code.indexOf('{')).replace(/\s+/g, ' ');
    if (!promise.has(e)) {
      promise.set(e, code);
    }
  }
  return (
    [...promise.values()].join(`
`) +
    `
`
  );
};
const byKey = new WeakMap();
const layersOf3 = (mesh) => {
  let t = byKey.get(mesh);
  if (!t) {
    byKey.set(mesh, (t = layersOf9(mesh)));
  }
  return t;
};
material.setupLighting = function (mesh) {
  const t =
    layersOf3(mesh) === 'own' &&
    mrt !== null &&
    mesh.renderer.getMRT() === mrt &&
    layersOf(this) &&
    this.setupLightingModel === setupLightingModel &&
    this.lights !== false;
  if (layersOf3(mesh) === 'own' && !t) {
    return setupLighting.call(this, mesh);
  }
  if (t) {
    const e = toneOf(!this.userData.ownReflections);
    return this.emissiveNode ? e.add(vec3(this.emissiveNode)) : e;
  }
  const emissiveNode = this.emissiveNode;
  if (emissiveNode) {
    emissive.assign(vec3(emissiveNode));
    return emissive;
  }
  return vec3(0);
};
material.setupFog = function (mesh, t) {
  return layersOf3(mesh) === 'own' ? setupFog.call(this, mesh, t) : t;
};
const layersOf4 = (rgb) => rgb.dot(vec3(0.2126, 0.7152, 0.0722));
const layersOf5 = () => diffuseColor.a;
const layersOf6 = (mesh) => (mesh.material.depthWrite ? step(0.5, layersOf5()) : float(0));
const layersOf7 = () => packingOf2(roughness.sqrt(), metalness, 64);
export const layersOf8 = (mesh) => (layersOf3(mesh) === 'late' ? vec4(output.rgb, 0) : output);
export function doLayers2(meshStandardMaterial) {
  meshStandardMaterial.userData.mark = true;
  meshStandardMaterial.transparent = true;
  meshStandardMaterial.blending = 5;
  meshStandardMaterial.blendEquation = meshStandardMaterial.blendEquationAlpha = 100;
  meshStandardMaterial.blendSrc = 204;
  meshStandardMaterial.blendDst = 205;
  meshStandardMaterial.blendSrcAlpha = 200;
  meshStandardMaterial.blendDstAlpha = 205;
}
function layersOf9(mesh) {
  const material = mesh.material;
  return !mrt ||
    mesh.renderer.getMRT() !== mrt ||
    !material.isMeshStandardNodeMaterial ||
    material.lights === false ||
    material.fragmentNode ||
    material.outputNode ||
    (material.setupLightingModel !== setupLightingModel &&
      !material.throughNode &&
      !material.nature &&
      !layersOf2(material))
    ? 'own'
    : material.userData.mark
      ? 'mark'
      : layersOf(material)
        ? 'own'
        : 'late';
}
export function layersOf10(mesh) {
  const t = layersOf3(mesh);
  const material = mesh.material;
  if (t === 'own') {
    return layersOf(mesh.material) ? vec4(0) : vec4(0.5, 0.5, 0, 1);
  }
  const r = packingOf5(normalView);
  if (t === 'mark') {
    return vec4(r, layersOf7(), layersOf6(mesh));
  }
  const far = /^far\./.test(material.name)
    ? out.far
    : material.throughNode
      ? out.leaf
      : material.userData.ownReflections
        ? out.glass
        : layersOf2(material)
          ? out.coat
          : material.nature
            ? out.figure
            : out.plain;
  const metalness =
    far === out.leaf
      ? layersOf4(vec3(material.throughNode)).div(layersOf4(diffuseColor.rgb).add(0.002)).mul(0.5)
      : far === out.coat
        ? float(material.clearcoatNode)
        : far === out.figure
          ? float(material.nature.skin).mul(0.5).sub(float(material.nature.fuzz).mul(0.5)).add(0.5)
          : float(0);
  return vec4(r, layersOf7(), packingOf2(float(far / 7), metalness, 8));
}
export function layersOf11(mesh) {
  const t = layersOf3(mesh);
  const material = mesh.material;
  return t === 'own'
    ? vec4(0)
    : vec4(
        diffuseColor.rgb.max(0).sqrt(),
        t === 'mark' ? layersOf5() : material.aoNode ? float(material.aoNode).oneMinus().clamp(0, 1) : float(0),
      );
}
export function layersOf12(mesh) {
  const t = layersOf3(mesh);
  if (t === 'own') {
    return float(+!layersOf(mesh.material));
  }
  if (t === 'mark') {
    return layersOf6(mesh);
  }
  const normalViewGeometry2 = normalViewGeometry;
  return packingOf7(mesh.material.side === 2 ? normalViewGeometry2.mul(faceDirection) : normalViewGeometry2);
}
