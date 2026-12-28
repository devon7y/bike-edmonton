// @ts-nocheck
import { letGo } from './let-go.ts';

const videoColourTable = {
  smpte170m: [0.299, 0.114],
  bt470bg: [0.299, 0.114],
  bt709: [0.2126, 0.0722],
};
function videoColourOf(matrix, t) {
  const n = videoColourTable[matrix ?? ''];
  if (!n) {
    return null;
  }
  const [r, i] = n;
  const a = 1 - r - i;
  const o = t ? 1 : 255 / 219;
  const s = t ? 1 : 255 / 224;
  const l = t ? 0 : -16 / 219;
  const u = 128 / 255;
  const d = 2 * (1 - i) * s;
  const f = 2 * (1 - r) * s;
  const p = (-i * d) / a;
  const m = (-r * f) / a;
  return [o, 0, f, l - u * f, o, p, m, l - u * (p + m), o, d, 0, l - u * d];
}
function doVideoColour(bus) {
  const { bytes, high } = bus;
  const wide = bus.wide * bus.each;
  const table = new Uint8Array(wide);
  for (let e = 0, high2 = high - 1; e < high2; e++, high2--) {
    table.set(bytes.subarray(e * wide, (e + 1) * wide));
    bytes.copyWithin(e * wide, high2 * wide, (high2 + 1) * wide);
    bytes.set(table, high2 * wide);
  }
}
export async function videoColourOf2(data, turned, r) {
  const type = 'image/avif';
  if (typeof ImageDecoder === 'undefined' || !(await ImageDecoder.isTypeSupported(type))) {
    return null;
  }
  const imageDecoder = new ImageDecoder({
    data,
    type,
    colorSpaceConversion: 'none',
    preferAnimation: false,
  });
  let image;
  try {
    ({ image } = await imageDecoder.decode());
  } finally {
    imageDecoder.close();
  }
  try {
    const { format, visibleRect, colorSpace } = image;
    const point = /^I4(20|22|44)(A?)$/.exec(format ?? '');
    const point2 = /^(RGB|BGR)([AX])$/.exec(format ?? '');
    if (!visibleRect || (!point && !point2)) {
      return null;
    }
    const { width, height } = visibleRect;
    const p = new Uint8Array(image.allocationSize());
    const copyTo = await image.copyTo(p);
    const planes = [];
    const fn = (e, wide, high, each) => {
      const { offset, stride } = copyTo[e];
      const wide2 = wide * each;
      const bytes = stride === wide2 ? p.subarray(offset, offset + wide2 * high) : new Uint8Array(wide2 * high);
      if (stride !== wide2) {
        for (let i = 0; i < high; i++) {
          bytes.set(p.subarray(offset + i * stride, offset + i * stride + wide2), i * wide2);
        }
      }
      planes.push({
        bytes,
        wide,
        high,
        each,
      });
    };
    let mix = null;
    if (point) {
      const width2 = point[1] === '44' ? width : Math.ceil(width / 2);
      const height2 = point[1] === '20' ? Math.ceil(height / 2) : height;
      mix = r ? null : videoColourOf(colorSpace.matrix, colorSpace.fullRange !== false);
      if (!r && !mix) {
        return null;
      }
      fn(0, width, height, 1);
      if (!r) {
        fn(1, width2, height2, 1);
        fn(2, width2, height2, 1);
        if (point[2]) {
          fn(3, width, height, 1);
        }
      }
    } else if (r) {
      fn(0, width, height, 4);
      const bytes = planes[0].bytes;
      const t = point2[1] === 'RGB' ? 0 : 2;
      const bytes2 = new Uint8Array(width * height);
      for (let r = 0, i = t; r < bytes2.length; r++, i += 4) {
        bytes2[r] = bytes[i];
      }
      planes[0] = {
        bytes: bytes2,
        wide: width,
        high: height,
        each: 1,
      };
    } else {
      fn(0, width, height, 4);
    }
    if (planes.every((plane) => plane.bytes.buffer !== p.buffer)) {
      letGo(p);
    }
    if (turned) {
      planes.forEach(doVideoColour);
    }
    return {
      width,
      height,
      planes,
      mix,
      blue: point2?.[1] === 'BGR',
      cover: point ? point[2] === 'A' : point2[2] === 'A',
    };
  } finally {
    image.close();
  }
}
