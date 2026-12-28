// @ts-nocheck
export const slowCalls = [];
const slowCallsNumber = 15;
function doSlowCalls(queue, t, n) {
  const queue2 = queue;
  const queue3 = queue2[t];
  if (typeof queue3 == 'function') {
    queue2[t] = function (...e) {
      const now = performance.now();
      try {
        return queue3.apply(this, e);
      } finally {
        const now2 = performance.now() - now;
        if (now2 > slowCallsNumber) {
          slowCalls.push([n + t, String(e[0]?.label ?? ''), Math.round(now), Math.round(now2)]);
        }
      }
    };
  }
}
export function doSlowCalls2(device) {
  for (const t of [
    'createBuffer',
    'createTexture',
    'createBindGroup',
    'createBindGroupLayout',
    'createPipelineLayout',
    'createShaderModule',
    'createRenderPipeline',
    'createComputePipeline',
    'createSampler',
    'createCommandEncoder',
  ]) {
    doSlowCalls(device, t, 'device.');
  }
  for (const t of ['submit', 'writeBuffer', 'writeTexture', 'copyExternalImageToTexture']) {
    doSlowCalls(device.queue, t, 'queue.');
  }
  const prototype = GPUCanvasContext.prototype;
  for (const e of ['getCurrentTexture', 'configure']) {
    doSlowCalls(prototype, e, 'canvas.');
  }
  for (const e of ['getMappedRange', 'unmap', 'mapAsync']) {
    doSlowCalls(GPUBuffer.prototype, e, 'buffer.');
  }
  doSlowCalls(GPURenderPipeline.prototype, 'getBindGroupLayout', 'pipeline.');
  doSlowCalls(GPUComputePipeline.prototype, 'getBindGroupLayout', 'pipeline.');
}
