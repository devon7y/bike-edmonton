// @ts-nocheck
import workerUrl from './pictures-worker.ts?worker&url';
import {
  ClampToEdgeWrapping,
  CompressedArrayTexture,
  DataArrayTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGB_S3TC_DXT1_Format,
  RGFormat,
  SRGBColorSpace,
  UnsignedByteType,
  Vector4,
} from 'three/webgpu';
import { buffer, renderGroup } from 'three/tsl';
import { workerOf } from '../../core/worker-of.ts';
import { textureOf } from '../../core/textures.ts';
import { isPhone, workerCount, workerName } from '../../core/quality.ts';
import { isPictures, makeColour } from '../pictures.ts';
import { blocksOf, gpuBlocksOf9 } from '../../core/gpu-blocks.ts';
import { pictureFormsOf2, pictureFormsTable2 } from '../../core/picture-forms.ts';
import { packerOf } from '../packer.ts';
import { namesValue } from './names.ts';
import { backsList } from './backs.ts';
import { streetsTurn } from '../../core/turns.ts';
import { listSheets, makeSheets, pathOf as pathOf2, sheetsOf } from '../sheets.ts';

let high = 256;
const pathOf = (e) => 'tex/rooms/' + e.name + '.avif';
export const picturesValue = backsList.map(pathOf);
const picturesTable = {
  shop: [
    'clothes',
    'boutique',
    'gallery',
    'electronics',
    'salon',
    'flowers',
    'books',
    'clothes_street',
    'clothes_shoes',
    'gallery_photographs',
  ],
  dark: ['loft_store', 'empty', 'home_old'],
  none: ['empty'],
};
const picturesOf = (e) => {
  const t = picturesTable[e];
  const list = [];
  backsList.forEach((r, index) => {
    if (t ? t.includes(r.name) : r.name === e || r.name.startsWith(e + '_')) {
      list.push(index);
    }
  });
  return list.length ? list : [0];
};
const picturesList = [];
const picturesValue2 = namesValue.map((e) => {
  const list = picturesOf(e);
  const count = picturesList.length;
  picturesList.push(...list);
  return [count, list.length];
});
export const picturesValue3 = makePictures(
  namesValue.map(
    (e, index) =>
      new Vector4(
        picturesValue2[index][0],
        picturesValue2[index][1],
        e === 'home' || e === 'stair' || e === 'dark' ? 0.75 : e === 'office' || e === 'loft' ? 0.4 : 0,
        +(e === 'home' || e === 'loft' || e === 'dark' || e === 'office'),
      ),
  ),
);
export const picturesValue4 = makePictures(
  Array.from(
    {
      length: Math.ceil(picturesList.length / 4),
    },
    (_, index) =>
      new Vector4(
        picturesList[index * 4],
        picturesList[index * 4 + 1] ?? 0,
        picturesList[index * 4 + 2] ?? 0,
        picturesList[index * 4 + 3] ?? 0,
      ),
  ),
);
export const picturesValue5 = makePictures(backsList.map((e) => new Vector4(e.w, e.h, e.d, e.back)));
export const picturesValue6 = makePictures(backsList.map((e) => new Vector4(e.x, e.y, 0, 0)));
let picturesValue7 = null;
const picturesOf2 = (e) => backsList.findIndex((t) => t.name === e);
function makePictures(from) {
  const t = new Float32Array(from.length * 4);
  from.forEach((sunDir, index) => sunDir.toArray(t, index * 4));
  const buffer2 = buffer(t, 'vec4', from.length);
  buffer2.setGroup(renderGroup);
  return (e) => buffer2.element(e);
}
export function picturesOf3(ctx) {
  if (picturesValue7) {
    return picturesValue7;
  }
  const t = gpuBlocksOf9(ctx);
  if (ctx.quality.tier === 'phone') {
    high = 128;
  }
  if (t) {
    return (picturesValue7 = picturesOf4(ctx, t));
  }
  const count = backsList.length;
  const blocks = blocksOf(ctx.renderer);
  const side = blocks === 'astc' ? pictureFormsOf2(true) : undefined;
  const blocks2 = blocks !== null;
  const size =
    ctx.quality.tier === 'phone' ? (blocks2 ? 256 : 128) : blocks2 && ctx.quality.tier !== 'low' ? 1024 : 512;
  const from = Array.from(
    {
      length: Math.log2(size) + 1,
    },
    (_, index) => {
      const width = size >> index;
      return {
        data: new Uint8Array(
          count *
            (side ? Math.ceil(width / side) ** 2 * 16 : blocks2 ? Math.max(1, width >> 2) ** 2 * 8 : width * width * 4),
        ),
        width,
        height: width,
      };
    },
  );
  const colour = blocks2
    ? new CompressedArrayTexture(
        from,
        size,
        size,
        count,
        side ? pictureFormsTable2[side] : RGB_S3TC_DXT1_Format,
        UnsignedByteType,
      )
    : new DataArrayTexture(from[0].data, size, size, count);
  const dataArrayTexture = new DataArrayTexture(new Uint8Array(high * high * 2 * count), high, high, count);
  dataArrayTexture.format = RGFormat;
  dataArrayTexture.unpackAlignment = 1;
  dataArrayTexture.name = 'rooms.aux';
  dataArrayTexture.colorSpace = '';
  colour.name = 'rooms.colour';
  colour.colorSpace = SRGBColorSpace;
  colour.anisotropy = 4;
  for (const texture of [colour, dataArrayTexture]) {
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = texture === dataArrayTexture || !blocks2;
    texture.flipY = false;
  }
  const hooks = (picturesValue7 = {
    colour,
    aux: dataArrayTexture,
    size,
    ready: false,
  });
  doPictures(ctx, size, blocks2, side, (e) => {
    e.levels.forEach((level, index) => {
      if (blocks2 || !index) {
        from[index].data.set(level, e.at * level.length);
      }
    });
    dataArrayTexture.image.data.set(e.aux, e.at * e.aux.length);
  })
    .catch((error) => console.error('the rooms behind glass are missing', error))
    .then(() => {
      if (isPhone()) {
        ctx.files.send(colour);
        ctx.files.send(dataArrayTexture);
      } else {
        textureOf(colour).needsUpdate = textureOf(dataArrayTexture).needsUpdate = true;
      }
      hooks.ready = true;
      performance.mark('pictures.rooms');
    });
  return hooks;
}
function picturesOf4(ctx, t) {
  const count = backsList.length;
  const r = isPictures(ctx);
  const size = ctx.quality.tier === 'phone' ? 256 : r && ctx.quality.tier !== 'low' ? 1024 : 512;
  const colour = makeColour(ctx, 'rooms.colour', size, count, r ? 'bc1' : 'rgba8', {
    srgb: true,
    wrap: ClampToEdgeWrapping,
    anisotropy: 4,
    coarse: true,
  });
  const colour2 = makeColour(ctx, 'rooms.aux', high, count, 'rg8', {
    wrap: ClampToEdgeWrapping,
    anisotropy: 1,
  });
  const hooks = {
    colour: colour.texture,
    aux: colour2.texture,
    size,
    ready: false,
  };
  const fn = (channel) => ({
    of: 0,
    x: 0,
    y: 0,
    w: 1,
    h: 2 / 3,
    channel,
  });
  const fn2 = (x) => ({
    of: 0,
    x,
    y: 2 / 3,
    w: 0.5,
    h: 1 / 3,
    channel: 0,
  });
  const fn3 = (layer, fn3 = (e) => e) => [
    {
      to: colour.card,
      layer,
      wide: colour.size,
      high: colour.size,
      form: colour.form,
      flip: true,
      light: true,
      spots: [fn3(fn(0)), fn3(fn(1)), fn3(fn(2)), null],
    },
    {
      to: colour2.card,
      layer,
      wide: high,
      high,
      form: 'rg8',
      flip: true,
      light: false,
      spots: [fn3(fn2(0)), fn3(fn2(0.5)), null, null],
    },
  ];
  sheetsOf(ctx.files)
    .then(({ rooms }) =>
      Promise.all(
        rooms
          ? rooms.names.map((name, index) => {
              const [a, o] = listSheets(rooms, rooms.c, name.length);
              return t.make(
                [() => ctx.files.bytes(pathOf2('rooms', index, ''))],
                name.flatMap((e, index) => {
                  const r = makeSheets(rooms, rooms.c, index);
                  return fn3(
                    picturesOf2(e),
                    (e) =>
                      e && {
                        ...e,
                        x: (r.x + e.x * r.w) / a,
                        y: (r.y + e.y * r.h) / o,
                        w: (e.w * r.w) / a,
                        h: (e.h * r.h) / o,
                      },
                  );
                }),
                {
                  wish: {
                    rank: 3,
                  },
                },
              );
            })
          : backsList.map((n, index) =>
              t.make([() => ctx.files.bytes(pathOf(n))], fn3(index), {
                wish: {
                  rank: 3,
                },
              }),
            ),
      ),
    )
    .catch((error) => console.error('the rooms behind glass are missing', error))
    .then(() => {
      hooks.ready = true;
      performance.mark('pictures.rooms');
    });
  return hooks;
}
async function doPictures(ctx, size, blocks, side, fn) {
  let a = 0;
  const { rooms } = await sheetsOf(ctx.files);
  const list = rooms
    ? rooms.names.map((name, index) => ({
        path: pathOf2('rooms', index, ''),
        at: name.map(picturesOf2),
        cells: name.map((e, index) => makeSheets(rooms, rooms.c, index)),
      }))
    : backsList.map((e, index) => ({
        path: pathOf(e),
        at: [index],
        cells: undefined,
      }));
  const rooms2 = rooms && list.map((t) => ctx.files.bytes(t.path));
  await Promise.all(rooms2 ?? []);
  await streetsTurn;
  await Promise.all(
    Array.from(
      {
        length: Math.min(list.length, workerCount(4)),
      },
      async () => {
        const worker = workerOf(workerUrl, {
          type: 'module',
          name: workerName('rooms'),
        });
        while (a < list.length) {
          const l = a++;
          const { path, at, cells } = list[l];
          const room = await (rooms2?.[l] ?? ctx.files.bytes(path));
          const now = performance.now();
          await new Promise((resolve, reject) => {
            const list = [];
            worker.onmessage = (pen) => {
              if (!side) {
                fn(pen.data);
              }
              if (!(list.push(pen.data) < at.length)) {
                if (side) {
                  packerOf(
                    list.map(({ levels }) => ({
                      levels,
                      size,
                      side,
                      light: true,
                    })),
                  ).then((list2) => {
                    list.forEach((e, index) =>
                      fn({
                        ...e,
                        levels: list2[index],
                      }),
                    );
                    resolve();
                  }, reject);
                } else {
                  resolve();
                }
              }
            };
            worker.onerror = (error) => reject(Error(path + ': ' + error.message));
            worker.postMessage(
              {
                at,
                bytes: room,
                size,
                deep: high,
                blocks,
                bare: side !== undefined,
                cells,
              },
              [room],
            );
          });
          performance.measure('pictures.worked', {
            start: now,
          });
        }
        worker.terminate();
      },
    ),
  );
}
