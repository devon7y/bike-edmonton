// @ts-nocheck
import { GLSLNodeBuilder, NodeBuilder, TextureNode } from 'three/webgpu';
import { isPhone } from './quality.ts';

const bufferNodeNumber = 8;
let bufferNodeFlag = false;
export function doBufferNode() {
  if (bufferNodeFlag) {
    return;
  }
  bufferNodeFlag = true;
  const prototype = GLSLNodeBuilder.prototype;
  const getUniformFromNode = prototype.getUniformFromNode;
  const byKey = new WeakMap();
  prototype.getUniformFromNode = function (e, r, i, ...a) {
    if (r !== 'buffer') {
      return getUniformFromNode.call(this, e, r, i, ...a);
    }
    const o = getUniformFromNode.call(this, e, r, i);
    let s = byKey.get(this);
    if (!s) {
      byKey.set(this, (s = new Map()));
    }
    let size = s.get(e);
    if (size === undefined) {
      s.set(e, (size = s.size));
    }
    o.name = 'buffer' + size;
    e.name = this.getDataFromNode(e, i, this.globalCache).uniformGPU.name = 'NodeBuffer_' + size;
    return o;
  };
  const prototype2 = TextureNode.prototype;
  const generateNodeType = prototype2.generateNodeType;
  if (isPhone()) {
    prototype2.generateNodeType = function (...e) {
      const t = generateNodeType.apply(this, e);
      return this.value?.isDepthTexture !== true && /^(float|vec[23])$/.test(t) ? 'vec4' : t;
    };
  }
  const prototype3 = NodeBuilder.prototype;
  const generateConst = prototype3.generateConst;
  const fn = (e) => (typeof e == 'number' && !Number.isInteger(e) ? Number(e.toPrecision(bufferNodeNumber)) : e);
  prototype3.generateConst = function (e, t = null) {
    return generateConst.call(
      this,
      e,
      e === 'color' && t
        ? {
            r: fn(t.r),
            g: fn(t.g),
            b: fn(t.b),
          }
        : fn(t),
    );
  };
}
