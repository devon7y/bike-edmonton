// @ts-nocheck
const size = 1 << 18;
const bufferRoomNumber = 256;
const bufferRoomNumber2 = 4096;
const bufferRoomNumber3 = 1024;
class BufferRoom {
  slab;
  at;
  bytes;
  room;
  changed = false;
  view = null;
  constructor(slab, at, bytes, room) {
    this.slab = slab;
    this.at = at;
    this.bytes = bytes;
    this.room = room;
  }
  destroy() {
    const { free } = this.slab;
    const list = free.get(this.room);
    if (list) {
      list.push(this.at);
    } else {
      free.set(this.room, [this.at]);
    }
  }
}
export function doBufferRoom(webGPURenderer) {
  const backend = webGPURenderer.backend;
  const device = backend.device;
  if (!device) {
    return;
  }
  const { queue } = device;
  const list = [];
  function fn(bytes) {
    const room = Math.ceil(bytes / bufferRoomNumber) * bufferRoomNumber;
    for (const slab of list) {
      const at = slab.free.get(room)?.pop();
      if (at !== undefined) {
        return new BufferRoom(slab, at, bytes, room);
      }
      if (slab.used + room <= size) {
        const used = slab.used;
        slab.used += room;
        return new BufferRoom(slab, used, bytes, room);
      }
    }
    list.push({
      gpu: device.createBuffer({
        label: 'values ' + list.length,
        size,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      }),
      page: new Uint8Array(size),
      used: 0,
      free: new Map(),
      changed: [],
    });
    return fn(bytes);
  }
  const fn2 = backend.createUniformBuffer.bind(backend);
  const fn3 = backend.updateBinding.bind(backend);
  backend.createUniformBuffer = (e) => {
    const n = backend.get(e);
    const byteLength = e.byteLength;
    if (n.buffer !== undefined || byteLength > bufferRoomNumber2) {
      fn2(e);
    } else {
      n.buffer = fn(byteLength);
    }
  };
  backend.updateBinding = (e) => {
    const buffer = backend.get(e).buffer;
    if (!(buffer instanceof BufferRoom)) {
      fn3(e);
      return;
    }
    const buffer2 = e.buffer;
    if (!(buffer.view && buffer.view.buffer === buffer2.buffer)) {
      buffer.view = new Uint8Array(buffer2.buffer, buffer2.byteOffset, Math.min(buffer2.byteLength, buffer.room));
    }
    buffer.slab.page.set(buffer.view, buffer.at);
    if (!buffer.changed) {
      buffer.changed = true;
      buffer.slab.changed.push(buffer);
    }
  };
  const c = (out, out2) => out.at - out2.at;
  function fn4() {
    for (const { gpu, page, changed } of list) {
      if (!changed.length) {
        continue;
      }
      if (changed.length > 1) {
        changed.sort(c);
      }
      let at = changed[0].at;
      let at2 = at;
      for (const o of changed) {
        o.changed = false;
        if (o.at - at2 > bufferRoomNumber3) {
          queue.writeBuffer(gpu, at, page, at, at2 - at);
          at = o.at;
        }
        at2 = Math.max(at2, o.at + o.room);
      }
      queue.writeBuffer(gpu, at, page, at, at2 - at);
      changed.length = 0;
    }
  }
  const fn5 = queue.submit.bind(queue);
  queue.submit = (e) => {
    fn4();
    return fn5(e);
  };
  const fn6 = device.createBindGroup.bind(device);
  device.createBindGroup = (middles) => {
    for (const entry of middles.entries) {
      const { buffer } = entry.resource;
      if (buffer instanceof BufferRoom) {
        entry.resource = {
          buffer: buffer.slab.gpu,
          offset: buffer.at,
          size: buffer.bytes,
        };
      }
    }
    return fn6(middles);
  };
}
