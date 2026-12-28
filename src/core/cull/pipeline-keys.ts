// @ts-nocheck
import { Fn, objectGroup, uniformGroup, vec4 } from 'three/tsl';
import { GLSLNodeBuilder, Node, NodeBuilder, NodeUpdateType, WGSLNodeBuilder } from 'three/webgpu';

let pipelineKeysFlag = false;
const everydraw = uniformGroup('everyDraw', 0.5, NodeUpdateType.RENDER);
export const byKey = new WeakMap();
export function doPipelineKeys() {
  if (pipelineKeysFlag) {
    return;
  }
  pipelineKeysFlag = true;
  let e = false;
  Object.defineProperty(everydraw, 'shared', {
    get: () => !e,
    set() {},
  });
  const fn = (updateNode) => updateNode.updateType === NodeUpdateType.OBJECT;
  const seen = new WeakSet();
  function fn2(e, r) {
    if (!(
      e.groupNode !== objectGroup ||
      seen.has(e) ||
      fn(e) ||
      e.isBufferNode ||
      e.isStorageBufferNode ||
      e.isStorageTextureNode
    )) {
      for (const i of r.chaining) {
        if (i !== e && fn(i) && !i.isMaterial) {
          seen.add(e);
          return;
        }
      }
      if (!(e.referenceNode && seen.has(e.referenceNode))) {
        e.groupNode = everydraw;
      }
    }
  }
  for (const t of [WGSLNodeBuilder, GLSLNodeBuilder]) {
    const prototype = t.prototype;
    const getUniformFromNode = prototype.getUniformFromNode;
    const a = prototype._getBindGroup;
    prototype.getUniformFromNode = function (e, ...t) {
      fn2(e, this);
      if (e.groupNode === everydraw) {
        this.addNode(everydraw);
      }
      return getUniformFromNode.call(this, e, ...t);
    };
    prototype._getBindGroup = function (t, n) {
      if (n[0].groupNode !== everydraw) {
        return a.call(this, t, n);
      }
      e = true;
      try {
        return a.call(this, t, n);
      } finally {
        e = false;
      }
    };
  }
}
export function doPipelineKeys2() {
  const prototype = Node.prototype;
  const prototype2 = NodeBuilder.prototype;
  prototype._getChildren = function (promise = null) {
    const list = [];
    promise?.add(this);
    for (const property of Object.getOwnPropertyNames(this)) {
      const childNode = this[property];
      if (!(
        !childNode ||
        (typeof childNode != 'object' && typeof childNode != 'function') ||
        property.charCodeAt(0) === 95 ||
        childNode === this ||
        promise?.has(childNode)
      )) {
        if (childNode.isNode === true) {
          list.push({
            property,
            childNode,
          });
        } else if (Array.isArray(childNode)) {
          for (let i = 0; i < childNode.length; i++) {
            if (childNode[i]?.isNode === true) {
              list.push({
                property,
                index: i,
                childNode: childNode[i],
              });
            }
          }
        } else if (Object.getPrototypeOf(childNode) === Object.prototype) {
          for (const property2 in childNode) {
            if (property2.charCodeAt(0) !== 95 && childNode[property2]?.isNode === true) {
              list.push({
                property,
                index: property2,
                childNode: childNode[property2],
              });
            }
          }
        }
      }
    }
    return list;
  };
  prototype.getChildren = function () {
    return this._getChildren().map((e) => e.childNode);
  };
  prototype2.removeChain = function () {
    this.chaining.length--;
  };
  const getDataFromNode = prototype2.getDataFromNode;
  prototype2.getDataFromNode = function (...e) {
    prototype2.getDataFromNode = getDataFromNode;
    const prototypeOf = Object.getPrototypeOf(this.globalCache);
    prototypeOf.getData = function (e) {
      for (let parent = this; parent; parent = parent.parent) {
        const n = parent.noted?.get(e);
        if (n !== undefined) {
          return n;
        }
      }
    };
    prototypeOf.setData = function (e, t) {
      (this.noted ??= new Map()).set(e, t);
    };
    return getDataFromNode.apply(this, e);
  };
}
export function doPipelineKeys3(webGPURenderer) {
  const { _nodes: t, _bindings: n, _geometries: r, _objects: i } = webGPURenderer;
  const fn = () => t.nodeFrame.renderId;
  const byKey = new WeakMap();
  t.updateForRender = function (e) {
    const nodeFrameForRender = this.getNodeFrameForRender(e);
    const nodeBuilderState = e.getNodeBuilderState();
    let bus = byKey.get(nodeBuilderState);
    if (!bus) {
      bus = {
        each: [],
        once: [],
        at: -1,
      };
      for (const updateNode of nodeBuilderState.updateNodes) {
        (updateNode.updateType === NodeUpdateType.RENDER || updateNode.updateType === NodeUpdateType.FRAME
          ? bus.once
          : bus.each
        ).push(updateNode);
      }
      byKey.set(nodeBuilderState, bus);
    }
    if (bus.at !== nodeFrameForRender.renderId) {
      bus.at = nodeFrameForRender.renderId;
      for (const e of bus.once) {
        nodeFrameForRender.updateNode(e);
      }
    }
    for (const e of bus.each) {
      nodeFrameForRender.updateNode(e);
    }
  };
  const fn2 = n._update.bind(n);
  const byKey2 = new WeakMap();
  n._update = (e, t) => {
    if (e.bindings[0]?.groupNode?.shared === true) {
      if (byKey2.get(e) === fn()) {
        return;
      }
      byKey2.set(e, fn());
    }
    fn2(e, t);
  };
  const byKey3 = new WeakMap();
  const fn3 = r.updateAttributes.bind(r);
  r.updateAttributes = (e) => {
    if (e.object.static === true) {
      const attributes = e.getAttributes();
      if (byKey3.get(e) === attributes) {
        return;
      }
      byKey3.set(e, attributes);
    }
    fn3(e);
  };
  const fn4 = i.createRenderObject.bind(i);
  const seen = new WeakSet();
  let p = false;
  i.createRenderObject = (...e) => {
    const mesh = fn4(...e);
    const material = mesh.material;
    if (material.isShadowPassMaterial && !seen.has(material)) {
      seen.add(material);
      Object.defineProperty(material, 'alphaTest', {
        value: material.alphaTest,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }
    if (!p) {
      p = true;
      doPipelineKeys5(Object.getPrototypeOf(mesh), fn);
    }
    return mesh;
  };
}
export function doPipelineKeys4(webGPURenderer) {
  const webGPURenderer2 = webGPURenderer;
  const fn = webGPURenderer2._getShadowNodes.bind(webGPURenderer2);
  const seen = new WeakSet();
  webGPURenderer2._getShadowNodes = (e) => {
    const meshStandardMaterial = fn(e);
    if (
      seen.has(meshStandardMaterial) ||
      (seen.add(meshStandardMaterial), e.alphaTest > 0 || e.castShadowNode || (e.map && !byKey.has(e)))
    ) {
      return meshStandardMaterial;
    }
    const maskShadowNode = byKey.has(e) ? byKey.get(e) : (e.maskShadowNode ?? e.maskNode);
    meshStandardMaterial.colorNode = maskShadowNode
      ? Fn(() => {
          maskShadowNode.not().discard();
          return vec4(0, 0, 0, 1);
        })()
      : null;
    return meshStandardMaterial;
  };
}
function doPipelineKeys5(prototypeOf, fn) {
  const getDynamicCacheKey = prototypeOf.getDynamicCacheKey;
  const ctx = {
    object: {
      receiveShadow: false,
    },
    material: {
      isShadowPassMaterial: false,
    },
  };
  const from = Array.from(
    {
      length: 12,
    },
    () => ({
      at: -1,
      scene: null,
      lights: null,
      keys: [0, 0, 0, 0],
    }),
  );
  let a = 0;
  let ctx2 = from[0];
  function fn2(e) {
    const at = fn();
    const { scene, lightsNode } = e;
    if (ctx2.at === at && ctx2.scene === scene && ctx2.lights === lightsNode) {
      return ctx2;
    }
    for (const ctx of from) {
      if (ctx.at === at && ctx.scene === scene && ctx.lights === lightsNode) {
        return (ctx2 = ctx);
      }
    }
    ctx2 = from[(a = (a + 1) % from.length)];
    ctx2.at = at;
    ctx2.scene = scene;
    ctx2.lights = lightsNode;
    ctx2.keys = fn3(e, scene, lightsNode);
    return ctx2;
  }
  const list = [];
  const list2 = [];
  function fn3(renderer, scene, lightsNode) {
    const { renderer: renderer2 } = renderer;
    const { lighting, shadowMap, contextNode } = renderer2;
    list2.length = 0;
    list2.push(
      scene.fogNode,
      scene.fog,
      scene.environmentNode,
      scene.environment,
      lighting.enabled,
      shadowMap.enabled,
      shadowMap.type,
      contextNode.id,
      contextNode.version,
      renderer2.getOutputRenderTarget()?.multiview,
      lightsNode.version,
    );
    for (const light of lightsNode.getLights()) {
      list2.push(light, light.castShadow, light.map, light.colorNode);
    }
    for (const cache of list) {
      if (
        cache.scene === scene &&
        cache.lights === lightsNode &&
        cache.by.length === list2.length &&
        cache.by.every(d)
      ) {
        return cache.keys;
      }
    }
    renderer._nodes.callHashCache.delete([scene, lightsNode]);
    ctx.camera = renderer.camera;
    ctx.scene = scene;
    ctx.lightsNode = lightsNode;
    ctx.renderer = renderer2;
    ctx._nodes = renderer._nodes;
    const keys = [0, 1, 2, 3].map((e) => {
      ctx.object.receiveShadow = (e & 1) > 0;
      ctx.material.isShadowPassMaterial = e > 1;
      return getDynamicCacheKey.call(ctx);
    });
    if (list.length > 40) {
      list.length = 0;
    }
    list.push({
      scene,
      lights: lightsNode,
      by: list2.slice(),
      keys,
    });
    return keys;
  }
  const d = (e, t) => e === list2[t];
  prototypeOf.getDynamicCacheKey = function () {
    return this.camera.isArrayCamera
      ? getDynamicCacheKey.call(this)
      : fn2(this).keys[+!!this.object.receiveShadow + (this.material.isShadowPassMaterial ? 2 : 0)];
  };
}
