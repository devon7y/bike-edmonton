// @ts-nocheck
import { BufferAttribute, InstancedBufferAttribute } from 'three/webgpu';
import { isPhone } from '../core/quality.ts';

const buffersNumber = 1 << 20;
const buffersNumber2 = 500000;
const buffersOf = (ends) => ends.constructor;
export function* doBuffers(renderer, geometry, n, ends, i = false) {
  const backend = renderer.backend;
  const { device } = backend;
  const s = n ? 4 : 1;
  const attribute = n ? geometry.getAttribute(n) : geometry.getIndex();
  const l = !(ends instanceof Float32Array || ends instanceof Uint32Array);
  const fn = (e) => {
    const instancedBufferAttribute = i ? new InstancedBufferAttribute(e, s, l) : new BufferAttribute(e, s, l);
    if (n) {
      geometry.setAttribute(n, instancedBufferAttribute);
    } else {
      geometry.setIndex(instancedBufferAttribute);
    }
    return instancedBufferAttribute;
  };
  if (!device) {
    let attribute2 = attribute;
    if (!attribute2 || attribute2.array.length < ends.length) {
      attribute2 = fn(new (buffersOf(ends))(Math.max(4096, Math.ceil((ends.length * 1.5) / 4) * 4)));
    }
    attribute2.array.set(ends);
    attribute2.clearUpdateRanges();
    attribute2.addUpdateRange(0, ends.length);
    attribute2.needsUpdate = true;
    yield;
    return;
  }
  let attribute2 = attribute;
  let attribute3 = attribute2 && backend.get(attribute2).buffer;
  const p = isPhone() && !!attribute3 && attribute3.size > buffersNumber2 && attribute3.size > ends.byteLength * 3;
  if (!attribute2 || !attribute3 || attribute3.size < ends.byteLength || p) {
    attribute3?.destroy();
    attribute2 = fn(new (buffersOf(ends))(0));
    attribute3 = backend.get(attribute2).buffer = device.createBuffer({
      label: 'far ' + (n ?? 'index'),
      size: Math.max(65536, Math.ceil((ends.byteLength * (isPhone() ? 1.2 : 1.5)) / 4) * 4),
      usage: (n ? GPUBufferUsage.VERTEX : GPUBufferUsage.INDEX) | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
    });
    yield;
  }
  attribute2.count = ends.length / s;
  const m = buffersNumber / ends.BYTES_PER_ELEMENT;
  for (let i = 0; i < ends.length; i += m) {
    const t = Math.min(m, ends.length - i);
    if ((t * ends.BYTES_PER_ELEMENT) % 4 == 0) {
      device.queue.writeBuffer(attribute3, i * ends.BYTES_PER_ELEMENT, ends, i, t);
    }
    yield;
  }
}
