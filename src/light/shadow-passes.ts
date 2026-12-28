// @ts-nocheck
import { isPhone } from '../core/quality.ts';

let shadowPassesValue = null;
export function doShadowPasses(renderer, target) {
  const backend = renderer.backend;
  if (backend.isWebGPUBackend) {
    if (!shadowPassesValue) {
      doShadowPasses3(backend, renderer._textures, (shadowPassesValue = new WeakSet()));
    }
    shadowPassesValue.add(target);
  } else if (isPhone()) {
    doShadowPasses2(backend, target);
  }
}
function doShadowPasses2(backend, target) {
  const { gl } = backend;
  const { texture } = target;
  const fn = backend.createTexture.bind(backend);
  const fn2 = gl.framebufferTextureLayer.bind(gl);
  backend.createTexture = (e, t) => {
    fn(
      e,
      e === texture
        ? {
            ...t,
            depth: 1,
          }
        : t,
    );
  };
  gl.framebufferTextureLayer = (t, n, i, o, s) => {
    fn2(t, n, i, o, i !== null && i === backend.get(texture).textureGPU ? 0 : s);
  };
}
function doShadowPasses3(backend, backend2, promise) {
  const fn = backend2.updateRenderTarget.bind(backend2);
  const { pipelineUtils, device } = backend;
  const fn2 = pipelineUtils.createRenderPipeline.bind(pipelineUtils);
  backend2.updateRenderTarget = (renderTarget, i) => {
    if (!promise.has(renderTarget)) {
      fn(renderTarget, i);
      return;
    }
    const depthTexture = renderTarget.depthTexture;
    const renderTarget2 = backend2.get(renderTarget);
    if (!renderTarget2.textures) {
      Object.assign(renderTarget2, {
        width: renderTarget.width,
        height: renderTarget.height,
        textures: [],
        depthTexture,
        depth: true,
        stencil: false,
        renderTarget,
        sampleCount: 1,
        initialized: true,
      });
    }
    depthTexture.isArrayTexture = renderTarget.depth > 1;
    backend2.updateTexture(depthTexture, {
      sampleCount: 1,
    });
  };
  for (const t of ['getCurrentColorFormat', 'getCurrentColorSpace']) {
    const fn = backend.utils[t].bind(backend.utils);
    backend.utils[t] = (renderTarget) => (renderTarget.textures?.length === 0 ? '' : fn(renderTarget));
  }
  let s = false;
  for (const e of ['createRenderPipeline', 'createRenderPipelineAsync']) {
    const fn = device[e].bind(device);
    device[e] = (e) => {
      if (s) {
        e.fragment = undefined;
      }
      return fn(e);
    };
  }
  pipelineUtils.createRenderPipeline = (e, t) => {
    const renderTarget = e.context.renderTarget;
    s = !!renderTarget && promise.has(renderTarget) && !/\bdiscard\b|frag_depth/.test(e.pipeline.fragmentProgram.code);
    try {
      fn2(e, t);
    } finally {
      s = false;
    }
  };
}
