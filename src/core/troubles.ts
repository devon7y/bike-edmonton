// @ts-nocheck
export const houses = {
  why: '',
  name: '',
  bytes: 0,
  troubles: [],
  gap: 0,
};
export function noteTrouble(e) {
  if (e > 0 && e < 1000) {
    houses.gap += (e - houses.gap) * (houses.gap ? 0.02 : 1);
  }
}
export function doTroubles(message) {
  if (houses.troubles.length < 3) {
    houses.troubles.push(message.replace(/\s+/g, ' ').slice(0, 240));
  }
}
function troublesOf(format) {
  const t = /^(bc[14]|etc2-rgb8|eac-r11)/.test(format) ? 4 : /^(bc|etc2|eac)/.test(format) ? 8 : 0;
  if (t) {
    return t;
  }
  const point = /^astc-(\d+)x(\d+)/.exec(format);
  if (point) {
    return 128 / (Number(point[1]) * Number(point[2]));
  }
  if (/^(rgb10|rg11|rgb9|depth24|depth32)/.test(format)) {
    return 32;
  }
  const [, list = 'rgba', i = '8'] = /^([rgba]+)(\d+)/.exec(format) ?? [];
  return format.startsWith('depth') ? 16 : list.length * Number(i);
}
function troublesOf2(e) {
  let t = 0;
  for (let i = 0; i < e.mipLevelCount; i++) {
    t +=
      Math.max(1, e.width >> i) *
      Math.max(1, e.height >> i) *
      (e.dimension === '3d' ? Math.max(1, e.depthOrArrayLayers >> i) : e.depthOrArrayLayers);
  }
  return (t * e.sampleCount * troublesOf(e.format)) / 8;
}
export function doTroubles2(device, requestAdapter) {
  const { info } = requestAdapter;
  houses.name = info ? [info.vendor, info.architecture].filter(Boolean).join(' ') : '';
  function fn(buffer, t) {
    let n = true;
    const fn = buffer.destroy.bind(buffer);
    houses.bytes += t;
    buffer.destroy = () => {
      if (n) {
        n = false;
        houses.bytes -= t;
      }
      fn();
    };
    return buffer;
  }
  const fn2 = device.createBuffer.bind(device);
  const fn3 = device.createTexture.bind(device);
  device.createBuffer = (e) => fn(fn2(e), e.size);
  device.createTexture = (e) => {
    const t = fn3(e);
    return fn(t, troublesOf2(t));
  };
  device.addEventListener('uncapturederror', (event) => {
    doTroubles(event.error.message);
  });
}
