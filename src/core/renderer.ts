// @ts-nocheck
import { WebGPURenderer } from 'three/webgpu';
import { doCompile2 } from './compile.ts';
import { stopWith } from '../ui/cover-screen.ts';
import { doSwizzle } from './swizzle.ts';
import { doBufferNode } from './buffer-node.ts';
import { doPipelineKeys, doPipelineKeys2, doPipelineKeys3, doPipelineKeys4 } from './cull/pipeline-keys.ts';
import { doPixel } from '../post/pixel.ts';
import { doBufferRoom } from './buffer-room.ts';
import { doSlowCalls2 } from './slow-calls.ts';
import { doTroubles, doTroubles2, houses } from './troubles.ts';
import { tileShapesOf } from './tile-shapes.ts';
import { isPhone } from './quality.ts';
import { doDrawList } from './draw-list.ts';
import { isTouch } from './touch.ts';

const rendererTable = {
  maxColorAttachmentBytesPerSample: 64,
  maxSampledTexturesPerShaderStage: 32,
  maxInterStageShaderVariables: 28,
  maxStorageBuffersPerShaderStage: 10,
  maxStorageBufferBindingSize: 1 << 29,
  maxBufferSize: 1 << 29,
};
const rendererList = ['timestamp-query', 'bgra8unorm-storage', 'texture-formats-tier1', 'depth32float-stencil8'];
const promise = new Set([
  'core-features-and-limits',
  'shader-f16',
  'indirect-first-instance',
  'texture-compression-bc',
  'texture-compression-etc2',
  'texture-compression-astc',
  'rg11b10ufloat-renderable',
  'float32-blendable',
  'float32-filterable',
  'depth-clip-control',
]);
const rendererText = 'neither WebGPU nor WebGL2';
function doRenderer(webGPURenderer) {
  const backend = webGPURenderer.backend;
  if (!backend.gl) {
    return;
  }
  const fn = backend.updateAttribute.bind(backend);
  backend.updateAttribute = (attribute) => {
    const data = attribute.isInterleavedBufferAttribute ? attribute.data : null;
    if (!(data && backend.get(data).version === data.version)) {
      fn(attribute);
    }
  };
}
async function rendererOf() {
  if (!navigator.gpu) {
    houses.why = 'no WebGPU in this browser';
    return null;
  }
  for (const e of [false, true]) {
    const device = await navigator.gpu
      .requestAdapter(
        e
          ? undefined
          : {
              powerPreference: 'high-performance',
            },
      )
      .catch(() => null);
    if (!device) {
      houses.why ||= 'no adapter';
      if (isTouch()) {
        break;
      }
      continue;
    }
    const requiredLimits = {};
    const requiredFeatures = [...promise, ...rendererList].filter((e) => device.features.has(e));
    if (new URLSearchParams(location.search).get('card') !== 'least') {
      for (const [key, value] of Object.entries(rendererTable)) {
        const limit = device.limits[key];
        if (limit !== undefined) {
          requiredLimits[key] = Math.min(tileShapesOf() && value === 1 << 29 ? 2 ** 31 - 4 : value, limit);
        }
      }
    }
    const list = [
      {
        requiredFeatures,
        requiredLimits,
      },
      {
        requiredFeatures: requiredFeatures.filter((requiredFeature) => promise.has(requiredFeature)),
        requiredLimits,
      },
      {
        requiredFeatures: requiredFeatures.filter((requiredFeature) => promise.has(requiredFeature)),
      },
      {},
    ];
    for (const n of e ? list.slice(2) : list) {
      try {
        const requestDevice = await device.requestDevice(n);
        houses.why = '';
        doTroubles2(requestDevice, device);
        return requestDevice;
      } catch (error) {
        houses.why = String(error.message ?? error).slice(0, 120);
        doTroubles(houses.why);
      }
    }
  }
  return null;
}
async function hasWebGL2() {
  for (let i = 0; i < 12; i++) {
    if (i) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    const context = document.createElement('canvas').getContext('webgl2');
    if (context && !context.isContextLost()) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
  }
  return false;
}
export async function makeRenderer(canvas, t, n = true, option = 'yes') {
  const device = t ? null : await rendererOf();
  if (t) {
    houses.why = 'asked for';
  }
  if (!device && !(await hasWebGL2())) {
    throw Error(rendererText);
  }
  if (n) {
    doPipelineKeys();
    doPipelineKeys2();
  }
  doBufferNode();
  if (option !== '0') {
    doPixel(option !== 'whole');
  }
  const webGPURenderer = new WebGPURenderer({
    canvas,
    antialias: false,
    forceWebGL: !device,
    powerPreference: 'high-performance',
    ...(device && {
      device,
    }),
    reversedDepthBuffer: !!device,
  });
  await webGPURenderer.init();
  if (device) {
    webGPURenderer.backend.compatibilityMode = false;
  }
  if (n) {
    doPipelineKeys3(webGPURenderer);
    doPipelineKeys4(webGPURenderer);
    doBufferRoom(webGPURenderer);
  }
  webGPURenderer.highPrecision = true;
  if (device && new URLSearchParams(location.search).get('prof') === '1') {
    doSlowCalls2(device);
  }
  if (device) {
    doSwizzle(device);
    doCompile2(device);
    doRenderer4(webGPURenderer);
    if (!isPhone()) {
      doRenderer3(webGPURenderer);
    }
  }
  const { gl } = webGPURenderer.backend;
  const extension = isPhone() ? gl?.getExtension('WEBGL_provoking_vertex') : null;
  extension?.provokingVertexWEBGL(extension.FIRST_VERTEX_CONVENTION_WEBGL);
  if (isPhone()) {
    doRenderer(webGPURenderer);
  }
  doDrawList(webGPURenderer);
  doRenderer2(webGPURenderer);
  webGPURenderer.info.autoReset = false;
  const fn = webGPURenderer.onDeviceLost.bind(webGPURenderer);
  webGPURenderer.onDeviceLost = (e) => {
    fn(e);
    webGPURenderer.setAnimationLoop(null);
    onGraphicsLost();
  };
  return {
    renderer: webGPURenderer,
    webgpu: webGPURenderer.backend.isWebGPUBackend === true,
  };
}
function doRenderer2(webGPURenderer) {
  const backend = webGPURenderer.backend;
  const fn = backend.draw.bind(backend);
  const seen = new Set();
  backend.draw = (mesh, t) => {
    const drawParameters = mesh.getDrawParameters();
    if (
      drawParameters &&
      !Number.isFinite(drawParameters.vertexCount + drawParameters.instanceCount + drawParameters.firstVertex)
    ) {
      const t =
        (mesh.object.parent?.name ?? '') + '/' + (mesh.object.name || mesh.object.type) + ' in ' + mesh.material.name;
      if (!seen.has(t)) {
        seen.add(t);
        console.warn(
          'drawn before it had a size: ' + t,
          drawParameters.vertexCount,
          drawParameters.instanceCount,
          drawParameters.firstVertex,
        );
      }
    } else {
      fn(mesh, t);
    }
  };
}
function doRenderer3(webGPURenderer) {
  const { textureUtils } = webGPURenderer.backend;
  for (const e of ['r8unorm', 'rg8unorm', 'rgba8unorm', 'rgba8unorm-srgb', 'r16float']) {
    textureUtils._getPassUtils().getTransferPipeline(e, '2d-array');
  }
}
function doRenderer4(webGPURenderer) {
  const { textureUtils } = webGPURenderer.backend;
  const fn = textureUtils._getDefaultTextureGPU.bind(textureUtils);
  textureUtils._getDefaultTextureGPU = (e) => fn(/^(bc|etc|eac|astc)/.test(e) ? 'rgba8unorm' : e);
}
export async function gpuDone(renderer) {
  const { device, gl } = renderer.backend;
  if (device) {
    await device.queue.onSubmittedWorkDone();
  } else {
    gl?.finish();
  }
}
function onGraphicsLost() {
  const e = 'ride.lost';
  let t = false;
  try {
    t = Date.now() - Number(sessionStorage.getItem(e) ?? 0) > 120000;
    if (t) {
      sessionStorage.setItem(e, String(Date.now()));
    }
  } catch {}
  if (!t) {
    return stopWith('The browser lost its graphics. Start again to ride on.');
  }
  stopWith('The browser lost its graphics. One moment, the page starts again.', false);
  const fn = () => {
    if (!document.hidden) {
      setTimeout(() => location.reload(), 1200);
    }
  };
  if (document.hidden) {
    document.addEventListener('visibilitychange', fn);
  } else {
    fn();
  }
}
