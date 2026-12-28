// @ts-nocheck
import { makePictures2 } from './pictures.ts';
import { isStreetsTurn, streetsTurn } from './turns.ts';
import { isPhone } from './quality.ts';
import { releaseOwned } from './let-go.ts';
import { astcShaderText } from './press/astc-shader.ts';
import { astcTablesText } from './press/astc-tables.ts';
import {
  pressShaderNumber,
  pressShaderNumber10,
  pressShaderNumber11,
  pressShaderNumber2,
  pressShaderNumber3,
  pressShaderNumber4,
  pressShaderNumber7,
  pressShaderNumber8,
  pressShaderNumber9,
  pressShaderText,
  pressShaderText2,
  pressShaderText4,
  pressShaderText5,
} from './press/press-shader.ts';

let gpuBlocksValue2;
const gpuBlocksOf = (sum) =>
  !!sum.bytes && sum.bytes.every((byte) => !(byte instanceof ArrayBuffer) && !gpuBlocksOf2(byte));
const gpuBlocksOf2 = (byte) => 'sealed' in byte;
const gpuBlocksOf3 = () => (isPhone() ? 6 : 32);
const gpuBlocksOf4 = () => (isPhone() ? 2 : Math.min(12, (navigator.hardwareConcurrency || 4) + 1));
const colour = {
  ms: 12,
  card: 14,
};
const gpuBlocksTable = {
  ms: 2,
  card: 2.5,
};
const gpuBlocksNumber = 4;
const gpuBlocksNumber2 = 0.12;
const gpuBlocksValue = isPhone()
  ? {
      ms: 3,
      card: 4,
    }
  : {
      ms: 8,
      card: 13,
    };
const gpuBlocksNumber3 = 11000;
const gpuBlocksNumber4 = 500000;
const gpuBlocksTable2 = {
  flight: 4000000,
  ride: 800000,
};
const gpuBlocksNumber5 = 500000;
const gpuBlocksNumber6 = 1000000;
const gpuBlocksNumber7 = 45;
const gpuBlocksNumber8 = 0.2;
const scratchLimit = isPhone() ? 24000000 : 96 * 1024 * 1024;
const gpuBlocksNumber10 = 256;
const gpuBlocksNumber11 = 1 << 20;
const shadowNode = {
  seen: 6 * gpuBlocksNumber11,
  covered: 16 * gpuBlocksNumber11,
};
const gpuBlocksNumber12 = 256;
const gpuBlocksNumber13 = 262144;
const length = 3;
const gpuBlocksOf5 = () => /^Apple/.test(navigator.vendor);
export const gpuBlocksOf6 = (renderer, form) =>
  gpuBlocksTable3[form][1] > 1 && blocksOf(renderer) === 'astc' ? [16, 4] : gpuBlocksTable3[form];
const gpuBlocksOf7 = (to) => to.format.startsWith('astc-6x6');
const gpuBlocksTable3 = {
  bc7: [16, 4],
  bc3: [16, 4],
  bc1: [8, 4],
  bc4: [8, 4],
  rg8: [2, 1],
  rgba8: [4, 1],
};
const byKey = new WeakMap();
let press = null;
export const getCtx = () => press;
function gpuBlocksOf8() {
  if (gpuBlocksValue2 === undefined) {
    try {
      const context = new OffscreenCanvas(1, 1).getContext('webgl2');
      gpuBlocksValue2 = context !== null;
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      gpuBlocksValue2 = false;
    }
  }
  return gpuBlocksValue2;
}
export function blocksOf(renderer) {
  const { device } = renderer.backend;
  const hasFeature =
    renderer.hasFeature('texture-compression-astc') &&
    (device !== undefined || (isPhone() && !gpuBlocksOf5() && gpuBlocksOf8()));
  const r = typeof location === 'undefined' ? undefined : /[?&]blocks=(\w+)/.exec(location.search)?.[1];
  return r === 'none'
    ? null
    : hasFeature && r === 'astc'
      ? 'astc'
      : renderer.hasFeature('texture-compression-bc')
        ? 'bc'
        : hasFeature
          ? 'astc'
          : null;
}
export function gpuBlocksOf9({ renderer, options }) {
  let press2 = byKey.get(renderer);
  if (press2 === undefined) {
    const { device } = renderer.backend;
    const option = options?.get('press');
    const a = option ? option === '1' : device?.adapterInfo?.architecture !== 'swiftshader';
    byKey.set(
      renderer,
      (press2 = device && (a || blocksOf(renderer) === 'astc') ? makeGpuBlocks(device, renderer) : null),
    );
    press = press2 && {
      press: press2,
      renderer,
    };
  }
  return press2;
}
function makeGpuBlocks(device, renderer) {
  const n = blocksOf(renderer) === 'astc';
  const fn = (form) => gpuBlocksOf6(renderer, form);
  const { queue } = device;
  const span = {};
  const fn2 = (t) =>
    device.createPipelineLayout({
      bindGroupLayouts: [
        device.createBindGroupLayout({
          entries: [
            {
              binding: 0,
              visibility: GPUShaderStage.COMPUTE,
              buffer: {
                hasDynamicOffset: true,
              },
            },
            {
              binding: 1,
              visibility: GPUShaderStage.COMPUTE,
              texture: {},
            },
            ...t,
          ],
        }),
      ],
    });
  const fn3 = (binding, type) => ({
    binding,
    visibility: GPUShaderStage.COMPUTE,
    buffer: {
      type,
    },
  });
  const l = fn2([fn3(2, 'storage'), fn3(3, 'read-only-storage')]);
  const u = fn2([fn3(2, 'storage')]);
  const pipelineLayout = device.createPipelineLayout({
    bindGroupLayouts: [
      device.createBindGroupLayout({
        entries: [
          {
            binding: 0,
            visibility: GPUShaderStage.COMPUTE,
            buffer: {
              hasDynamicOffset: true,
            },
          },
          {
            binding: 1,
            visibility: GPUShaderStage.COMPUTE,
            texture: {},
          },
          {
            binding: 2,
            visibility: GPUShaderStage.COMPUTE,
            texture: {},
          },
          {
            binding: 3,
            visibility: GPUShaderStage.COMPUTE,
            storageTexture: {
              format: 'rgba8unorm',
            },
          },
        ],
      }),
    ],
  });
  const fn4 = async (t, code, layout = 'auto') => {
    span[t] = await device.createComputePipelineAsync({
      label: 'press.' + t,
      layout,
      compute: {
        module: device.createShaderModule({
          label: 'press.' + t,
          code,
        }),
      },
    });
  };
  const all = Promise.all([
    fn4('mix', pressShaderText5),
    fn4('halve', pressShaderNumber),
    ...(n ? [] : [fn4('bc7', pressShaderNumber10, l), fn4('bc4', pressShaderNumber9, l)]),
  ]);
  const h = (async () => {
    if (!n) {
      await streetsTurn;
    }
    await Promise.all([
      all,
      fn4('place', pressShaderText, pipelineLayout),
      ...(n
        ? [
            fn4('six', astcTablesText, l),
            fn4('bc7', astcShaderText, l).then(() => {
              span.bc3 = span.bc1 = span.bc4 = span.bc7;
            }),
          ]
        : [fn4('bc3', pressShaderNumber7, l)]),
    ]);
  })();
  let resolve = () => {};
  const y = (async () => {
    if (!n) {
      await new Promise((resolve2) => {
        resolve = resolve2;
      });
    }
    await Promise.all([
      h,
      fn4('rg8', pressShaderNumber11, l),
      ...(n ? [] : [fn4('bc1', pressShaderNumber8, l)]),
      fn4('gather', pressShaderNumber2),
      fn4('spread', pressShaderNumber3),
      fn4('fill', pressShaderText2),
      fn4('count', pressShaderNumber4, u),
      fn4('weigh', pressShaderText4),
    ]);
  })();
  const fn5 = (e) => {
    if (n || e.plates.some((plate) => plate.bleed || plate.keep || plate.form === 'rg8' || plate.form === 'bc1')) {
      if (isStreetsTurn()) {
        resolve();
      }
      return y;
    }
    return e.plates.every((plate) => (plate.form === 'bc4' || plate.form === 'bc7') && !Array.isArray(plate.spots))
      ? all
      : h;
  };
  const sampler = device.createSampler({
    magFilter: 'linear',
    minFilter: 'linear',
  });
  const buffer = device.createBuffer({
    size: 256 * gpuBlocksNumber12,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const buffer2 = device.createBuffer({
    size: 64,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  queue.writeBuffer(buffer2, 0, new Float32Array(16).fill(1));
  let he = 0;
  const [ge, _e] = [0, 1].map((t) => {
    const buffer = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    queue.writeBuffer(buffer, 0, new Uint32Array([t, 0, 0, 0]));
    return {
      buffer,
    };
  });
  const fn6 = (list) => {
    const n = new Uint32Array(list.length * 64);
    list.forEach((e, index) => n.set(e, index * 64));
    const buffer = device.createBuffer({
      size: n.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    queue.writeBuffer(buffer, 0, n);
    return buffer;
  };
  const byKey = new Map();
  const byKey2 = new Map();
  let C = 0;
  const fn7 = (t, ...list) =>
    device.createBindGroup({
      layout: t.getBindGroupLayout(0),
      entries: list.map((resource, binding) => ({
        binding,
        resource,
      })),
    });
  const fn8 = (houses, baseMipLevel = 0) =>
    houses.createView({
      baseMipLevel,
      mipLevelCount: 1,
    });
  const { TEXTURE_BINDING, STORAGE_BINDING, COPY_DST, COPY_SRC, RENDER_ATTACHMENT } = GPUTextureUsage;
  const fn9 = (t, n, mipLevelCount, format) => {
    C += t * n * (format === 'rgba16float' ? 8 : 4) * (mipLevelCount > 1 ? 1.33 : 1);
    return device.createTexture({
      label: 'press',
      size: [t, n],
      mipLevelCount,
      format,
      usage: TEXTURE_BINDING | STORAGE_BINDING | COPY_SRC,
    });
  };
  const fn10 = (e, t = 1) => Math.max(1, e >> t);
  const fn11 = (e) => Math.ceil(e / 8);
  function fn12(wide, high, dataArrayTexture) {
    const r = wide + 'x' + high + (dataArrayTexture ? dataArrayTexture.format : '');
    let i = byKey.get(r);
    if (i) {
      return i;
    }
    const levels = Math.floor(Math.log2(Math.max(wide, high))) + 1;
    const dataArrayTexture2 = dataArrayTexture ?? fn9(wide, high, 1, 'rgba8unorm');
    const rest = fn9(fn10(wide), fn10(high), levels - 1, 'rgba8unorm');
    byKey.set(
      r,
      (i = {
        wide,
        high,
        levels,
        top: dataArrayTexture2,
        rest,
        view: (e) => (e ? fn8(rest, e - 1) : fn8(dataArrayTexture2)),
        halve: new Map(),
        pack: new Map(),
        all: dataArrayTexture ? [rest] : [dataArrayTexture2, rest],
      }),
    );
    return i;
  }
  function fn13(e, t) {
    let from = e.halve.get(t);
    if (!from) {
      e.halve.set(
        t,
        (from = Array.from(
          {
            length: e.levels - 1,
          },
          (_, index) => fn7(span.halve, e.view(index), e.view(index + 1), t === 'halveLight' ? _e : ge),
        )),
      );
    }
    return from;
  }
  function fn14(bar) {
    if (bar.bleed) {
      return bar.bleed;
    }
    const raw = bar.raw;
    const size = raw.width >> 1;
    const levels = bar.levels - 1;
    const [i, a] = [0, 1].map(() => fn9(size, size, levels, 'rgba16float'));
    bar.all.push(i, a);
    const bleed = [
      {
        pipe: span.gather,
        group: fn7(span.gather, fn8(raw), fn8(i), _e),
        size,
      },
    ];
    for (let i2 = 1; i2 < levels; i2++) {
      bleed.push({
        pipe: span.gather,
        group: fn7(span.gather, fn8(i, i2 - 1), fn8(i, i2), ge),
        size: size >> i2,
      });
    }
    bleed.push({
      pipe: span.spread,
      group: fn7(span.spread, fn8(i, levels - 1), fn8(i), sampler, fn8(a, levels - 1), _e),
      size: 1,
    });
    for (let levels2 = levels - 2; levels2 >= 0; levels2--) {
      bleed.push({
        pipe: span.spread,
        group: fn7(span.spread, fn8(i, levels2), fn8(a, levels2 + 1), sampler, fn8(a, levels2), ge),
        size: size >> levels2,
      });
    }
    bleed.push({
      pipe: span.fill,
      group: fn7(span.fill, fn8(raw), fn8(a), sampler, fn8(bar.top)),
      size: raw.width,
    });
    return (bar.bleed = bleed);
  }
  const fn15 = (bar) => {
    if (!bar.grow) {
      bar.all.push(
        (bar.grow = device.createBuffer({
          size: 64,
          usage: GPUBufferUsage.STORAGE,
        })),
      );
    }
    return bar.grow;
  };
  function fn16(bar, n, i, a) {
    const s = (i ? 'six' : n) + (a ? '+' : '');
    const c = bar.pack.get(s);
    if (c) {
      return c;
    }
    const copies = [];
    const [u, d] = i ? [16, 6] : fn(n);
    const bindGroupLayout = span[i ? 'six' : n].getBindGroupLayout(0);
    let at = 0;
    for (let i = 0; i < bar.levels; i++) {
      const wide = fn10(bar.wide, i);
      const high = fn10(bar.high, i);
      const row = Math.ceil((Math.ceil(wide / d) * u) / 256) * 64;
      copies.push({
        at,
        row,
        wide,
        high,
      });
      at += row * Math.ceil(high / d);
    }
    const buffer = device.createBuffer({
      size: at * 4,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
    });
    bar.all.push(buffer);
    C += at * 4;
    const list = [];
    const list2 = copies.flatMap(({ at, row, wide, high }, level) => {
      const high2 = Math.ceil(high / d);
      const wide2 = Math.ceil(n === 'rg8' ? wide / 2 : wide / d);
      const c = Math.max(1, Math.floor(gpuBlocksNumber13 / wide / d / 4)) * 4;
      return Array.from(
        {
          length: Math.ceil(high2 / c),
        },
        (_, index) => ({
          level,
          texels: Math.min(c, high2 - index * c) * d * wide,
          across: Math.ceil(wide2 / 4),
          rows: Math.ceil(Math.min(c, high2 - index * c) / 4),
          at: 256 * (list.push([wide, high, row, at, level, index * c]) - 1),
        }),
      );
    });
    const buffer3 = fn6(list);
    const buffer4 = a ? fn15(bar) : buffer2;
    bar.all.push(buffer3);
    const list3 = copies.map((copy, index) =>
      device.createBindGroup({
        layout: bindGroupLayout,
        entries: [
          {
            binding: 0,
            resource: {
              buffer: buffer3,
              size: 32,
            },
          },
          {
            binding: 1,
            resource: bar.view(index),
          },
          {
            binding: 2,
            resource: {
              buffer,
            },
          },
          {
            binding: 3,
            resource: {
              buffer: buffer4,
            },
          },
        ],
      }),
    );
    const ee = {
      steps: list2.map((voice) => ({
        ...voice,
        group: list3[voice.level],
      })),
      copies,
      out: buffer,
    };
    bar.pack.set(s, ee);
    return ee;
  }
  function fn17(bar) {
    if (bar.keep) {
      return bar.keep;
    }
    const buffer = device.createBuffer({
      size: 16384,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    const buffer2 = fn6(
      Array.from(
        {
          length: bar.levels,
        },
        (_, index) => [fn10(bar.wide, index), fn10(bar.high, index), 0, 0, index, 0],
      ),
    );
    bar.all.push(buffer, buffer2);
    return (bar.keep = {
      counts: buffer,
      weigh: fn7(
        span.weigh,
        {
          buffer,
        },
        {
          buffer: fn15(bar),
        },
      ),
      count: Array.from(
        {
          length: bar.levels,
        },
        (_, index) =>
          device.createBindGroup({
            layout: span.count.getBindGroupLayout(0),
            entries: [
              {
                binding: 0,
                resource: {
                  buffer: buffer2,
                  size: 32,
                },
              },
              {
                binding: 1,
                resource: bar.view(index),
              },
              {
                binding: 2,
                resource: {
                  buffer,
                },
              },
            ],
          }),
      ),
    });
  }
  function fn18(t, n, r, i) {
    const format = i ? 'r8unorm' : 'rgba8unorm';
    const o = t + 'x' + n + '.' + r + format;
    let texture = byKey2.get(o);
    if (!texture) {
      C += t * n * (i ? 1 : 4);
    }
    if (!texture) {
      byKey2.set(
        o,
        (texture = device.createTexture({
          label: 'press',
          size: [t, n],
          format,
          usage: TEXTURE_BINDING | COPY_DST | COPY_SRC | RENDER_ATTACHMENT | (i ? 0 : STORAGE_BINDING),
        })),
      );
    }
    return texture;
  }
  function fn19(t) {
    const n = [];
    const maps = t.maps;
    const seen = new Set();
    const fn2 = (source, t, r, texture) => {
      if (!(source instanceof ImageBitmap)) {
        fn3(source, t, r, texture);
      } else {
        for (let i = 0; i < texture.height; i += gpuBlocksNumber10) {
          n.push({
            kind: 'copy',
            texels: 0,
            alone: true,
            bytes: i || seen.has(source) ? texture.width * gpuBlocksNumber10 * 4 : source.width * source.height * 4,
            run() {
              queue.copyExternalImageToTexture(
                {
                  source,
                  origin: [t, r + i],
                },
                {
                  texture,
                  origin: [0, i],
                },
                [texture.width, Math.min(gpuBlocksNumber10, texture.height - i)],
              );
            },
          });
        }
        seen.add(source);
      }
    };
    const fn3 = (picture, t, r, a) => {
      const s = a.format === 'r8unorm';
      const c = picture.planes.map(({ bytes, wide, high, each }, index) => {
        const width = picture.width / wide;
        const height = picture.height / high;
        const width2 = Math.ceil(a.width / width);
        const height2 = Math.ceil(a.height / height);
        const g = ((r / height) * wide + t / width) * each;
        const texture = s ? a : fn18(width2, height2, 20 + index, each === 1);
        const v = Math.max(1, Math.floor(gpuBlocksNumber11 / (width2 * each)));
        for (let i = 0; i < height2; i += v) {
          n.push({
            kind: 'copy',
            texels: 0,
            alone: true,
            bytes: width2 * each * v,
            run() {
              queue.writeTexture(
                {
                  texture,
                  origin: [0, i],
                },
                bytes,
                {
                  offset: g + i * wide * each,
                  bytesPerRow: wide * each,
                },
                [width2, Math.min(v, height2 - i)],
              );
            },
          });
        }
        return fn8(texture);
      });
      if (s) {
        return;
      }
      const arrayBuffer = new ArrayBuffer(80);
      const table = new Uint32Array(arrayBuffer);
      new Float32Array(arrayBuffer).set(picture.mix ?? []);
      table.set([a.width, a.height, +!picture.mix, +picture.blue, +picture.cover], 12);
      n.push({
        kind: 'lay',
        texels: (a.width * a.height) / 8,
        run(cull) {
          const offset = 256 * (he++ % gpuBlocksNumber12);
          const [n, r = n, s = n, u = n] = c;
          queue.writeBuffer(buffer, offset, arrayBuffer);
          cull.setPipeline(span.mix);
          cull.setBindGroup(
            0,
            fn7(
              span.mix,
              {
                buffer,
                offset,
                size: 80,
              },
              n,
              r,
              s,
              u,
              sampler,
              fn8(a),
            ),
          );
          cull.dispatchWorkgroups(fn11(a.width), fn11(a.height));
        },
      });
    };
    const byKey = new Map();
    const f = (e) => {
      let n = byKey.get(e);
      if (!n) {
        const map = maps[e];
        byKey.set(e, (n = fn18(map.width, map.height, e, t.grey)));
        fn2(map, 0, 0, n);
      }
      return n;
    };
    for (const plate of t.plates) {
      const { wide, high, spots } = plate;
      const spots2 = Array.isArray(spots) ? spots : null;
      let bar;
      let h = null;
      if (spots2) {
        bar = fn12(wide, high);
        if (plate.bleed && !bar.raw) {
          bar.all.push((bar.raw = fn9(wide, high, 1, 'rgba8unorm')));
        }
        const arrayBuffer = new ArrayBuffer(144);
        const table = new Float32Array(arrayBuffer);
        const table2 = new Uint32Array(arrayBuffer);
        const c = [];
        let d = '';
        spots2.forEach((spot, index) => {
          if (!spot) {
            table2[index * 8 + 4] = 2;
            return;
          }
          if (!c.includes(spot.of)) {
            c.push(spot.of);
          }
          const map = maps[spot.of];
          const o = [spot.of, spot.x, spot.y, spot.w, spot.h].join();
          table.set(
            [
              Math.round(spot.x * map.width),
              Math.round(spot.y * map.height),
              Math.round(spot.w * map.width),
              Math.round(spot.h * map.height),
            ],
            index * 8,
          );
          table2.set([c.indexOf(spot.of), spot.channel, o === d ? 0 : 1], index * 8 + 4);
          d = o;
        });
        table2.set(
          [
            +!!plate.flip,
            +!!plate.light,
            plate.light && spots2.every((spot) => spot?.of === spots2[0]?.of) ? 1 : 0,
            +!!plate.tiles,
          ],
          32,
        );
        const point = c.map(f);
        const bindGroup = device.createBindGroup({
          layout: span.place.getBindGroupLayout(0),
          entries: [
            {
              binding: 0,
              resource: {
                buffer,
                size: 144,
              },
            },
            {
              binding: 1,
              resource: point[0].createView(),
            },
            {
              binding: 2,
              resource: (point[1] ?? point[0]).createView(),
            },
            {
              binding: 3,
              resource: fn8(plate.bleed ? bar.raw : bar.top),
            },
          ],
        });
        h = (cull) => {
          const n = 256 * (he++ % gpuBlocksNumber12);
          queue.writeBuffer(buffer, n, arrayBuffer);
          cull.setPipeline(span.place);
          cull.setBindGroup(0, bindGroup, [n]);
          cull.dispatchWorkgroups(fn11(wide), fn11(high));
          if (plate.bleed) {
            for (const t of fn14(bar)) {
              cull.setPipeline(t.pipe);
              cull.setBindGroup(0, t.group);
              cull.dispatchWorkgroups(fn11(t.size), fn11(t.size));
            }
          }
        };
      } else {
        const { of: of2, x, y } = spots;
        const i = fn18(wide, high, 9, t.grey);
        fn2(maps[of2], x, y, i);
        bar = fn12(wide, high, i);
      }
      n.push({
        kind: 'lay',
        texels: (wide * high) / 4,
        run(cull) {
          h?.(cull);
          const t = plate.light ? 'halveLight' : 'halve';
          cull.setPipeline(span.halve);
          fn13(bar, t).forEach((t, index) => {
            cull.setBindGroup(0, t);
            cull.dispatchWorkgroups(fn11(fn10(wide, index + 1)), fn11(fn10(high, index + 1)));
          });
        },
      });
      const form = plate.form;
      if (form === 'rgba8') {
        n.push({
          kind: 'send',
          texels: 0,
          alone: true,
          run() {
            const commandEncoder = device.createCommandEncoder();
            for (let mipLevel = 0; mipLevel < bar.levels; mipLevel++) {
              commandEncoder.copyTextureToTexture(
                {
                  texture: mipLevel ? bar.rest : bar.top,
                  mipLevel: Math.max(0, mipLevel - 1),
                },
                {
                  texture: plate.to,
                  mipLevel,
                  origin: [0, 0, plate.layer],
                },
                [fn10(wide, mipLevel), fn10(high, mipLevel)],
              );
            }
            queue.submit([commandEncoder.finish()]);
          },
        });
        continue;
      }
      if (plate.keep) {
        const entry = fn17(bar);
        n.push({
          kind: 'send',
          texels: 0,
          alone: true,
          run() {
            const commandEncoder = device.createCommandEncoder();
            commandEncoder.clearBuffer(entry.counts);
            queue.submit([commandEncoder.finish()]);
          },
        });
        n.push({
          kind: 'lay',
          texels: (wide * high) / 4,
          run(cull) {
            cull.setPipeline(span.count);
            for (let i = 0; i < bar.levels; i++) {
              cull.setBindGroup(0, entry.count[i], [256 * i]);
              cull.dispatchWorkgroups(fn11(fn10(wide, i)), fn11(fn10(high, i)));
            }
            cull.setPipeline(span.weigh);
            cull.setBindGroup(0, entry.weigh);
            cull.dispatchWorkgroups(Math.min(16, bar.levels));
          },
        });
      }
      const _ = gpuBlocksOf7(plate.to);
      const prop = fn16(bar, form, _, plate.keep === true);
      const y = _ ? 6 : fn(form)[1];
      const span2 = span[_ ? 'six' : form];
      for (const step of prop.steps) {
        n.push({
          kind: 'pack',
          texels: step.texels,
          run(cull) {
            cull.setPipeline(span2);
            cull.setBindGroup(0, step.group, [step.at]);
            cull.dispatchWorkgroups(step.across, step.rows);
          },
        });
      }
      n.push({
        kind: 'send',
        texels: 0,
        alone: true,
        run() {
          const commandEncoder = device.createCommandEncoder();
          prop.copies.slice(0, plate.to.mipLevelCount).forEach((copy, mipLevel) => {
            const rowsPerImage = Math.ceil(copy.high / y);
            commandEncoder.copyBufferToTexture(
              {
                buffer: prop.out,
                offset: copy.at * 4,
                bytesPerRow: copy.row * 4,
                rowsPerImage,
              },
              {
                texture: plate.to,
                mipLevel,
                origin: [0, 0, plate.layer],
              },
              [Math.ceil(copy.wide / y) * y, rowsPerImage * y],
            );
          });
          queue.submit([commandEncoder.finish()]);
        },
      });
    }
    const lastIndex = n.findLastIndex((e) => e.kind === 'copy');
    const { run } = n[lastIndex];
    n[lastIndex] = {
      ...n[lastIndex],
      run(e) {
        run(e);
        for (const map of maps) {
          if (map instanceof ImageBitmap) {
            map.close();
          } else {
            releaseOwned(...map.planes.map((plane) => plane.bytes));
          }
        }
      },
    };
    return n;
  }
  const list = [];
  let P = null;
  let voice = [];
  let I = false;
  let flying = 0;
  let now = 0;
  let z = false;
  let now2 = 0;
  let B = true;
  let V;
  const detail = {
    pictures: 0,
    page: 0,
    longest: 0,
    by: {},
    log: [],
  };
  globalThis.__fwPress = detail;
  const fn20 = (e) => {
    e.times.push(Math.round(performance.now()));
  };
  const W = device.features.has('timestamp-query') ? makeGpuBlocks2(device) : null;
  let G = W ? gpuBlocksNumber4 : gpuBlocksNumber5;
  let K = 16.7;
  let q = 1;
  let J = false;
  const fn21 = (e, t) => {
    const point = (detail.by[e] ??= [0, 0, 0]);
    const now = performance.now() - t;
    point[0]++;
    point[1] += now;
    point[2] = Math.max(point[2], now);
  };
  const fn22 = (e, t = false) =>
    list.reduce(
      (sum, sum2) =>
        sum2.state === e &&
        (!t || gpuBlocksOf(sum2)) &&
        (e === 'new' || sum2.wish.opened || sum2.wish.rank === 0 || isStreetsTurn()) &&
        (!B || sum2.wish.rank < 10) &&
        (!sum || sum2.wish.rank < sum.wish.rank)
          ? sum2
          : sum,
      null,
    );
  const fn23 = (...e) => list.reduce((sum, rider) => sum + +!!e.includes(rider.state), 0);
  function fn24() {
    const fn = (e) => (t) => {
      list.splice(list.indexOf(e), 1);
      e.bad(t);
      fn24();
    };
    for (let t; fn23('asked') < gpuBlocksOf3() && (t = fn22('new'));) {
      const ctx = t;
      ctx.state = 'asked';
      fn20(ctx);
      Promise.all(ctx.files.map((file) => file())).then((bytes) => {
        ctx.bytes = bytes;
        ctx.state = 'here';
        fn20(ctx);
        fn24();
      }, fn(ctx));
    }
    for (let t; (t = fn22('here', fn23('unpacking', 'unpacked') >= gpuBlocksOf4()));) {
      const rider = t;
      const now = performance.now();
      rider.state = 'unpacking';
      fn20(rider);
      Promise.all([
        fn5(rider),
        ...rider.bytes.map((byte) =>
          byte instanceof ArrayBuffer
            ? makePictures2(byte, false, rider.grey)
            : gpuBlocksOf2(byte)
              ? makePictures2(byte.sealed, byte.turned, rider.grey)
              : byte,
        ),
      ]).then(([, ...maps]) => {
        rider.maps = maps;
        rider.bytes = undefined;
        rider.state = 'unpacked';
        fn20(rider);
        fn21('unpack', now);
        fn25();
      }, fn(rider));
    }
  }
  streetsTurn.then(fn24);
  function fn25() {
    if (I || flying >= length || (!P && !fn22('unpacked'))) {
      return;
    }
    I = true;
    let e = false;
    const t = () => {
      if (!e) {
        e = true;
        I = false;
        fn26();
        fn25();
      }
    };
    if (z) {
      requestAnimationFrame(t);
    }
    setTimeout(t, z ? 100 : 0);
  }
  function fn26() {
    const now3 = performance.now();
    const now4 = Math.min(600, now3 - now);
    const now5 = now4 > gpuBlocksNumber7 ? now4 * gpuBlocksNumber8 : 0;
    if (z && now4 < 600) {
      const e = now4 > Math.max(22, K * 1.35);
      if (!W) {
        if (e && J) {
          G = Math.max(B ? gpuBlocksNumber5 : gpuBlocksNumber4 / 4, G * 0.7);
        } else if (J) {
          G = Math.min(gpuBlocksNumber6, G * 1.05);
        }
      }
      q = e ? Math.max(0.7, q / 2) : Math.min(K > 24 ? 1.5 : gpuBlocksNumber, q + gpuBlocksNumber2);
      K += (now4 - K) * 0.1;
    }
    now = now3;
    const o = z && !(B && now3 - now2 > gpuBlocksNumber3);
    const s = Math.min(5, Math.max(1, K / 16.7)) * q;
    const colour2 = B ? gpuBlocksValue : gpuBlocksTable;
    const now6 = Math.max(now5, o ? Math.min(8, colour2.ms * s) : colour.ms * Math.min(4, Math.max(1, now4 / 34)));
    const flight = Math.min(
      z ? (B ? gpuBlocksTable2.flight : gpuBlocksTable2.ride) : Infinity,
      G * Math.max(now5, o ? Math.min(Math.max(9, colour2.card), colour2.card * s) : colour.card),
    );
    const start = W?.start() ?? null;
    let commandEncoder = null;
    let beginComputePass = null;
    let m = 0;
    let h = 0;
    const fn = () => {
      commandEncoder &&= (beginComputePass.end(), queue.submit([commandEncoder.finish()]), (beginComputePass = null));
    };
    do {
      if (!voice.length) {
        const now = performance.now();
        P = fn22('unpacked');
        if (!P) {
          break;
        }
        list.splice(list.indexOf(P), 1);
        voice = fn19(P);
        fn21('plan', now);
      }
      const church = voice.shift();
      if (church.alone) {
        fn();
      } else if (!commandEncoder) {
        commandEncoder = device.createCommandEncoder();
        beginComputePass = commandEncoder.beginComputePass(start?.pass());
      }
      const now = performance.now();
      church.run(beginComputePass);
      fn21(church.kind, now);
      m += church.texels;
      h += church.bytes ?? 0;
      if (!voice.length) {
        fn();
        if (isStreetsTurn() && P.plates.some((plate) => Array.isArray(plate.spots))) {
          resolve();
        }
        if (++detail.pictures % 50 == 0) {
          performance.mark('pictures.' + detail.pictures);
        }
        fn20(P);
        detail.log.push(P.times);
        P.ok();
        P = null;
        if (C > scratchLimit) {
          fn27();
        }
        fn24();
      }
    } while (
      performance.now() - now3 < now6 &&
      m < flight &&
      h < (o ? shadowNode.seen * Math.max(1, now4 / 34) : shadowNode.covered)
    );
    fn();
    const v = m;
    J = m > flight * 0.6;
    start?.read((e) => {
      const card = (detail.by.card ??= [0, 0, 0]);
      card[0]++;
      card[1] += e;
      card[2] = Math.max(card[2], e);
      if (v > 200000 && e > 0.3) {
        G += (Math.min(10000000, Math.max(50000, v / e)) - G) * 0.25;
      }
    });
    flying++;
    queue.onSubmittedWorkDone().then(() => {
      flying--;
      detail.pace = Math.round(G);
      fn25();
    });
    const now7 = performance.now() - now3;
    detail.page += now7;
    if (z) {
      detail.longest = Math.max(detail.longest, now7);
    }
    clearTimeout(V);
    if (!P && !fn23('asked', 'here', 'unpacking', 'unpacked')) {
      performance.mark('press', {
        detail,
      });
      V = setTimeout(fn27, 800);
    }
  }
  function fn27() {
    for (const bar of byKey.values()) {
      for (const buffer of bar.all) {
        buffer.destroy();
      }
    }
    for (const value of byKey2.values()) {
      value.destroy();
    }
    byKey.clear();
    byKey2.clear();
    C = 0;
  }
  return {
    done: detail,
    line: () => {
      const list2 = {
        flying,
        ticking: +I,
        now: +!!P,
      };
      for (const sum of list) {
        list2[sum.state + (sum.wish.rank === 0 ? ' 0' : '')] =
          (list2[sum.state + (sum.wish.rank === 0 ? ' 0' : '')] ?? 0) + 1;
      }
      return list2;
    },
    left: () => list.reduce((sum, sum2) => sum + +(sum2.wish.rank < 10), +!!P),
    seen() {
      z = true;
      now2 = performance.now();
    },
    hurry: () => {
      fn24();
      fn25();
    },
    rest() {
      B = false;
      fn24();
    },
    make: (
      files,
      plates,
      {
        wish = {
          rank: 2,
        },
        grey = false,
      } = {},
    ) =>
      new Promise((resolve, reject) => {
        list.push({
          files,
          plates,
          wish,
          grey,
          times: [plates[0].to.label + ' ' + plates[0].layer],
          state: 'new',
          ok: resolve,
          bad: reject,
        });
        clearTimeout(V);
        queueMicrotask(fn24);
      }),
  };
}
function makeGpuBlocks2(device) {
  const from = Array.from(
    {
      length,
    },
    () => ({
      set: device.createQuerySet({
        type: 'timestamp',
        count: 256,
      }),
      sums: device.createBuffer({
        size: 2048,
        usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
      }),
      out: device.createBuffer({
        size: 2048,
        usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
      }),
    }),
  );
  return {
    start() {
      const n = from.pop();
      if (!n) {
        return null;
      }
      let r = 0;
      let i = true;
      return {
        pass() {
          if (r + 2 > 256) {
            i = false;
            return {};
          }
          r += 2;
          return {
            timestampWrites: {
              querySet: n.set,
              beginningOfPassWriteIndex: r - 2,
              endOfPassWriteIndex: r - 1,
            },
          };
        },
        read(fn) {
          if (!r) {
            from.push(n);
            return;
          }
          const commandEncoder = device.createCommandEncoder();
          commandEncoder.resolveQuerySet(n.set, 0, r, n.sums, 0);
          commandEncoder.copyBufferToBuffer(n.sums, 0, n.out, 0, r * 8);
          device.queue.submit([commandEncoder.finish()]);
          n.out.mapAsync(GPUMapMode.READ, 0, r * 8).then(
            () => {
              const list = new BigUint64Array(n.out.getMappedRange(0, r * 8));
              const o =
                Array.from(
                  {
                    length: r / 2,
                  },
                  (_, index) => Number(list[2 * index + 1] - list[2 * index]),
                ).reduce((sum, t) => sum + Math.max(0, t), 0) / 1000000;
              n.out.unmap();
              from.push(n);
              if (i && o > 0 && o < 1000) {
                fn(o);
              }
            },
            () => {},
          );
        },
      };
    },
  };
}
