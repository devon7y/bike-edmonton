// @ts-nocheck
import {
  cameraProjectionMatrix,
  cameraViewMatrix,
  cameraWorldMatrix,
  normalWorldGeometry,
  screenSize,
  uniform,
} from 'three/tsl';
import { Matrix4, Node, VaryingNode, WGSLNodeBuilder } from 'three/webgpu';

let pixelFlag = true;
const byKey = new WeakMap();
const onObjectUpdate = uniform(new Matrix4()).onObjectUpdate(({ object: object2, camera }, n) => {
  n.value.copy(object2.matrixWorld).invert().multiply(camera.matrixWorld);
});
class Pixel extends Node {
  what;
  into;
  static get type() {
    return 'FromPixel';
  }
  lens = cameraProjectionMatrix;
  size = screenSize;
  constructor(what, into = null) {
    super('vec3');
    this.what = what;
    this.into = into;
  }
  customCacheKey() {
    return this.what.length;
  }
  generate(e) {
    let promise = byKey.get(e);
    if (!promise) {
      byKey.set(e, (promise = new Map()));
    }
    if (!promise.has('eyeToPixel')) {
      const builtin = e.getBuiltin('position', 'fragCoord', 'vec4<f32>');
      const build = this.lens.build(e, 'mat4');
      const build2 = this.size.build(e, 'vec2');
      promise.set(
        'eyeToPixel',
        `( ( ${builtin}.xy / ${build2} * vec2<f32>( 2.0, -2.0 ) + vec2<f32>( -1.0, 1.0 ) + ${build}[ 2 ].xy ) / vec2<f32>( ${build}[ 0 ].x, ${build}[ 1 ].y ) ).xyy * vec3<f32>( 1.0, 1.0, 0.0 ) / ${builtin}.w - vec3<f32>( 0.0, 0.0, 1.0 / ${builtin}.w )`,
      );
    }
    if (this.into && !promise.has(this.what)) {
      promise.set(this.what, `( ${this.into.build(e, 'mat4')} * vec4<f32>( eyeToPixel, 1.0 ) ).xyz`);
    }
    return this.what;
  }
}
const makeV_positionViewDirection = (fn) => {
  let t;
  return () => (t ??= fn());
};
export const pixelThing = new Pixel('eyeToPixel');
const pixelThing2 = new Pixel('worldAtPixel', cameraWorldMatrix);
const pixelThing3 = new Pixel('localAtPixel', onObjectUpdate);
const pixelTable = {
  v_positionView: () => pixelThing,
  v_positionViewDirection: makeV_positionViewDirection(() => pixelThing.negate()),
  v_positionWorld: () => pixelThing2,
  v_normalViewGeometry: makeV_positionViewDirection(() => cameraViewMatrix.transformDirection(normalWorldGeometry)),
  vLocal: (mesh) => (pixelOf3(mesh) ? pixelThing3 : null),
};
export const pixelOf = (mesh) =>
  !pixelFlag &&
  mesh instanceof WGSLNodeBuilder &&
  mesh.camera?.isPerspectiveCamera === true &&
  mesh.object?.isMesh === true &&
  mesh.object.isQuadMesh !== true &&
  !mesh.material.vertexNode;
export const pixelOf2 = (mesh) =>
  pixelOf(mesh) &&
  mesh.material.userData.animated !== true &&
  (mesh.object.static === true ||
    mesh.object.userData.share !== undefined ||
    /^far\./.test(mesh.material.name) ||
    mesh.geometry.hasAttribute('iAt'));
const pixelOf3 = (mesh) => pixelOf2(mesh) && !mesh.geometry.hasAttribute('iAt');
const promise = new Set([
  'v_normalWorldGeometry vec3',
  'vWorn vec3',
  'vTint vec3',
  'vData vec4',
  'vPropTint vec3',
  'vPropShown vec2',
  'vCarPaint vec3',
  'vCarToEye vec3',
  'vCarHere vec3',
  'vCarLamps vec3',
  'vCarBelt f32',
  'vCarFlank f32',
  'vCarDirt f32',
  'vCarShade f32',
  'vCarSiren f32',
  'vTreeKind vec4',
  'vTreeOwn vec4',
  'vTreeFrom vec4',
  'vAlong vec3',
  'vUp vec3',
  'vBase vec4',
  'vOwnNormal vec3',
  'vPaint vec3',
  'vFacing vec3',
]);
const pixelNumber = 16;
function listPixel(fragmentShader, vertexShader) {
  const fn = (e, t) => RegExp('(@location\\(\\s*)' + e + '(\\s*\\)(?:\\s*@interpolate\\([^)]*\\))?\\s*' + t + '\\s*:)');
  const list = [...fragmentShader.matchAll(/@location\(\s*(\d+)\s*\)(?:\s*@interpolate\([^)]*\))?\s*(\w+)\s*:/g)].map(
    ([, e, name]) => ({
      n: Number(e),
      name,
    }),
  );
  const seen = new Set(list.map((e) => e.n));
  for (const { n, name } of list) {
    if (n < pixelNumber) {
      continue;
    }
    let r = 0;
    while (seen.has(r)) {
      r++;
    }
    if (!(r >= n)) {
      seen.delete(n);
      seen.add(r);
      fragmentShader = fragmentShader.replace(fn(n, name), '$1' + r + '$2');
      vertexShader = vertexShader.replace(fn(n, name.replace(/^half_/, '')), '$1' + r + '$2');
    }
  }
  return [fragmentShader, vertexShader];
}
function listPixel2(vertexShader, fragmentShader, hasFeature) {
  const index = fragmentShader.indexOf('@fragment');
  const index2 = fragmentShader.indexOf('{', fragmentShader.indexOf('->', index));
  let fragmentShader2 = fragmentShader.slice(index, index2);
  let fragmentShader3 = fragmentShader.slice(index2 + 1);
  let s = 0;
  for (const [t, r, i = '', c, text] of [
    ...fragmentShader2.matchAll(/@location\(\s*(\d+)\s*\)(\s*@interpolate\([^)]*\))?\s*(\w+)\s*:\s*([\w<>]+),?/g),
  ]) {
    const pattern = RegExp('\\b' + c + '\\b');
    const d = RegExp('@location\\(\\s*' + r + '\\s*\\)[^:,]*\\b' + c + '\\s*:\\s*[\\w<>]+,?');
    if (!pattern.test(fragmentShader3)) {
      fragmentShader2 = fragmentShader2.replace(t, '');
      vertexShader = vertexShader
        .replace(d, '')
        .replace(
          '@vertex',
          'var<private> own_' +
            c +
            ' : ' +
            text +
            `;

@vertex`,
        )
        .replace(RegExp('varyings\\.' + c + '\\b', 'g'), 'own_' + c);
    } else if (hasFeature && text.includes('f32') && promise.has(c + ' ' + text.replace('<f32>', ''))) {
      const n = text.replace('f32', 'f16');
      const u = '@location( ' + r + ' )' + i + ' ';
      s++;
      fragmentShader2 = fragmentShader2.replace(t, u + 'half_' + c + ' : ' + n + ',');
      fragmentShader3 =
        `
	let ` +
        c +
        ' = ' +
        text +
        '( half_' +
        c +
        ' );' +
        fragmentShader3;
      vertexShader = vertexShader
        .replace(d, u + c + ' : ' + n + ',')
        .replace(
          '@vertex',
          'var<private> own_' +
            c +
            ' : ' +
            text +
            `;

@vertex`,
        )
        .replace(RegExp('varyings\\.' + c + '\\b', 'g'), 'own_' + c)
        .replace(
          /return varyings;(?=\s*\}\s*$)/,
          'varyings.' +
            c +
            ' = ' +
            n +
            '( own_' +
            c +
            ` );
	return varyings;`,
        );
    }
  }
  [fragmentShader2, vertexShader] = listPixel(fragmentShader2, vertexShader);
  fragmentShader = fragmentShader.slice(0, index) + fragmentShader2 + '{' + fragmentShader3;
  const fn = (e) =>
    s && !/enable f16;/.test(e)
      ? `enable f16;
` + e
      : e;
  return [fn(vertexShader), fn(fragmentShader)];
}
export function doPixel(e) {
  if (!pixelFlag) {
    return;
  }
  pixelFlag = false;
  const prototype = VaryingNode.prototype;
  const build = prototype.build;
  prototype.build = function (mesh, ...t) {
    const egg =
      mesh.shaderStage === 'fragment' && this.name && Object.hasOwn(pixelTable, this.name) && pixelOf(mesh)
        ? pixelTable[this.name](mesh)
        : null;
    return egg ? egg.build(mesh, ...t) : build.call(this, mesh, ...t);
  };
  const prototype2 = WGSLNodeBuilder.prototype;
  const buildCode = prototype2.buildCode;
  prototype2.buildCode = function () {
    buildCode.call(this);
    if (!this.material || !this.vertexShader || !this.fragmentShader) {
      return;
    }
    const t = byKey.get(this);
    if (t) {
      const e =
        this.fragmentShader.indexOf('{', this.fragmentShader.indexOf('->', this.fragmentShader.indexOf('@fragment'))) +
        1;
      this.fragmentShader =
        this.fragmentShader.slice(0, e) +
        [...t]
          .map(
            ([e, t]) =>
              `
	let ` +
              e +
              ' = ' +
              t +
              ';',
          )
          .join('') +
        this.fragmentShader.slice(e);
    }
    [this.vertexShader, this.fragmentShader] = listPixel2(
      this.vertexShader,
      this.fragmentShader,
      e && this.renderer.hasFeature('shader-f16'),
    );
  };
}
