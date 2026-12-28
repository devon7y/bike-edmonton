// @ts-nocheck
import {
  GLSLNodeBuilder,
  LinearMipmapLinearFilter,
  LinearMipmapNearestFilter,
  MathNode,
  NearestMipmapLinearFilter,
  NearestMipmapNearestFilter,
  WGSLNodeBuilder,
} from 'three/webgpu';

let derivativesNumber = 1;
export const derivativesOf = () => derivativesNumber;
let derivativesFlag = false;
const promise = new Set(['dFdx', 'dFdy', 'fwidth']);
const derivativesOf2 = (dataTexture) => dataTexture.isDepthTexture !== true && promise2.has(dataTexture.minFilter);
const promise2 = new Set([
  NearestMipmapNearestFilter,
  NearestMipmapLinearFilter,
  LinearMipmapNearestFilter,
  LinearMipmapLinearFilter,
]);
export function doDerivatives(share) {
  derivativesNumber = Math.min(1, Math.max(0.25, share));
  doDerivatives2();
}
function doDerivatives2() {
  if (derivativesFlag) {
    return;
  }
  derivativesFlag = true;
  for (const e of [WGSLNodeBuilder, GLSLNodeBuilder]) {
    const prototype = e.prototype;
    const generateTexture = prototype.generateTexture;
    prototype.generateTexture = function (dataTexture, t, r, i, a, o = this.shaderStage) {
      return derivativesNumber === 1 ||
        o !== 'fragment' ||
        this.isUnfilterable?.(dataTexture) ||
        !derivativesOf2(dataTexture)
        ? generateTexture.call(this, dataTexture, t, r, i, a, o)
        : this.generateTextureBias(dataTexture, t, r, Math.log2(derivativesNumber).toFixed(4), i, a, o);
    };
  }
  const prototype = MathNode.prototype;
  const generate = prototype.generate;
  prototype.generate = function (e, n) {
    const r = generate.call(this, e, n);
    return derivativesNumber === 1 || e.shaderStage !== 'fragment' || typeof r != 'string' || !promise.has(this.method)
      ? r
      : `( ${r} * ${derivativesNumber.toFixed(4)} )`;
  };
}
