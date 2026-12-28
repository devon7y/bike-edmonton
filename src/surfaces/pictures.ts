// @ts-nocheck
import workerUrl from './pictures-worker.ts?worker&url';
import {
  CompressedArrayTexture,
  CompressedTexture,
  DataArrayTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  RGBA_S3TC_DXT5_Format,
  RGB_S3TC_DXT1_Format,
  RGFormat,
  SRGBColorSpace,
  UnsignedByteType,
} from 'three/webgpu';
import { workerOf } from '../core/worker-of.ts';
import { doTextures, textureOf } from '../core/textures.ts';
import { makePictureForms, pictureFormsOf2, pictureFormsTable2 } from '../core/picture-forms.ts';
import { packerOf } from './packer.ts';
import { blocksOf, gpuBlocksOf6, gpuBlocksOf9 } from '../core/gpu-blocks.ts';
import { isPhone, workerCount, workerName } from '../core/quality.ts';
import { listSheets, makeSheets, pathOf, sheetsOf } from './sheets.ts';
import { streetsTurn } from '../core/turns.ts';
import { blocksOf as blocksOf2 } from './blocks.ts';

const picturesNumber = 150;
export const isPictures = (ctx) => blocksOf(ctx.renderer) !== null;
export const formOf = (ctx) => (isPictures(ctx) ? 'bc3' : 'rgba8');
const makePictures = (channel) => ({
  of: 0,
  x: 0,
  y: 0,
  w: 1,
  h: 1,
  channel,
});
const makePictures2 = (e, of2, n) => ({
  of: of2,
  x: (e % 2) / 2,
  y: (e >> 1) / n,
  w: 0.5,
  h: 1 / n,
  channel: 0,
});
const picturesList = [];
let picturesNumber2 = 0;
let picturesNumber3 = 0;
export const picturesOf = (ctx, t) =>
  ctx.files.json(t + '/index.json').then(
    (json) => new Set(json.layers ?? json.marks?.map((mark) => mark.name)),
    (e) => {
      if (!String(e).includes('missing file')) {
        console.error(t + "/index.json can't be read: " + String(e));
      }
      return new Set();
    },
  );
export function makeColour(ctx, name, wide, count, form, dataArrayTexture = {}) {
  const o = form === 'bc3' || form === 'bc1';
  const s = gpuBlocksOf9(ctx);
  const l = gpuBlocksOf6(ctx.renderer, form)[0];
  const aside = o && !s && blocksOf(ctx.renderer) === 'astc' ? pictureFormsOf2(dataArrayTexture.coarse) : undefined;
  const fn = (e) => (o ? Math.ceil(e / (aside ?? 4)) ** 2 : e * e) * l;
  if (s) {
    const {
      texture,
      card,
      sizes,
      wide: wide2,
    } = makePictureForms(ctx.renderer, {
      name,
      wide,
      high: wide,
      layers: count > 1 ? count : undefined,
      form,
      srgb: dataArrayTexture.srgb,
      wrap: dataArrayTexture.wrap ?? 1000,
      anisotropy: dataArrayTexture.anisotropy,
      coarse: dataArrayTexture.coarse,
    });
    const { device } = ctx.renderer.backend;
    return {
      texture,
      size: wide2,
      form,
      card,
      send() {},
      put(e, list) {
        const list2 = list.length < sizes.length ? blocksOf2(list[0], wide, !dataArrayTexture.srgb) : list;
        sizes.forEach(({ width }, mipLevel) => {
          const width2 = o ? Math.max(4, width) : width;
          const rowsPerImage = o ? width2 >> 2 : width2;
          device.queue.writeTexture(
            {
              texture: card,
              mipLevel,
              origin: [0, 0, e],
            },
            list2[mipLevel],
            {
              bytesPerRow: rowsPerImage * l,
              rowsPerImage,
            },
            [width2, width2],
          );
        });
      },
    };
  }
  const list = [];
  for (
    let wide2 = wide;
    wide2 >= 1 &&
    (list.push({
      data: new Uint8Array(fn(wide2) * count),
      width: wide2,
      height: wide2,
    }),
    o);
    wide2 >>= 1
  ) {}
  const data = list[0].data;
  const format = aside
    ? pictureFormsTable2[aside]
    : form === 'bc3'
      ? RGBA_S3TC_DXT5_Format
      : form === 'bc1'
        ? RGB_S3TC_DXT1_Format
        : form === 'rg8'
          ? RGFormat
          : RGBAFormat;
  const texture = o
    ? count > 1
      ? new CompressedArrayTexture(list, wide, wide, count, format, UnsignedByteType)
      : new CompressedTexture(list, wide, wide, format, UnsignedByteType)
    : count > 1
      ? new DataArrayTexture(data, wide, wide, count)
      : new DataTexture(data, wide, wide);
  texture.name = name;
  if (!o) {
    texture.format = format;
    texture.unpackAlignment = 1;
  }
  texture.colorSpace = dataArrayTexture.srgb ? SRGBColorSpace : '';
  texture.wrapS = texture.wrapT = dataArrayTexture.wrap ?? 1000;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = !o;
  texture.anisotropy = dataArrayTexture.anisotropy ?? 8;
  texture.flipY = false;
  if (isPhone() && o) {
    texture.onUpdate = () => {
      doTextures(texture);
    };
  }
  let list2 = [];
  let v = false;
  const y = () => {
    const t = list2;
    list2 = [];
    v = true;
    for (const areas of t) {
      texture.addLayerUpdate(areas.layer);
    }
    texture.needsUpdate = true;
    ctx.renderer.initTexture(texture);
    for (const shaders of t) {
      shaders.done();
    }
  };
  return {
    texture,
    size: wide,
    form,
    aside,
    card: null,
    put(e, list2) {
      texture.onUpdate = null;
      list.forEach((n, index) => {
        if (!n.data.length) {
          n.data = new Uint8Array(fn(n.width) * count);
        }
        n.data.set(list2[index], e * list2[index].length);
      });
    },
    ...(count > 1 && {
      show: (layer) =>
        new Promise((resolve) => {
          if (
            list2.push({
              layer,
              done: resolve,
            }) === 1
          ) {
            setTimeout(y, picturesNumber);
          }
        }),
    }),
    send() {
      if (v) {
        doTextures(texture);
      } else {
        texture.needsUpdate = true;
        textureOf(texture);
      }
      if (!o) {
        list.length = 0;
      }
    },
  };
}
function picturesOf2(areas, { colour, relief }, layer, of2, a = (e) => e) {
  const o = areas.kind === 'solid' ? 3 : 2;
  const list = [];
  const fn = (list) => list.map(a);
  if (colour) {
    list.push({
      to: colour.card,
      layer,
      wide: colour.size,
      high: colour.size,
      form: colour.form,
      tiles: areas.kind === 'solid',
      flip: true,
      light: true,
      bleed: areas.kind === 'cutout',
      keep: areas.sharp && colour.form === 'bc3',
      spots: fn([
        makePictures(0),
        makePictures(1),
        makePictures(2),
        areas.kind === 'solid' ? makePictures2(4, of2, o) : makePictures(3),
      ]),
    });
  }
  const list2 = areas.kind === 'wear' ? [0, 1, 2, 3] : [2, 1, 3, 0];
  if (relief) {
    list.push({
      to: relief.card,
      layer,
      wide: relief.size,
      high: relief.size,
      form: relief.form,
      tiles: areas.kind !== 'cutout',
      flip: true,
      light: false,
      spots: fn(list2.map((e) => makePictures2(e, of2, o))),
    });
  }
  return list;
}
export async function doPictures(ctx, t, kind, list, fn, glow) {
  const rooms = (await sheetsOf(ctx.files))[t];
  const s = gpuBlocksOf9(ctx);
  const seen = new Set();
  const list2 = [];
  rooms?.names.forEach((name, index) => {
    const list3 = name.flatMap((e, index) => {
      const l = list.find((t) => t.name === e);
      return l
        ? [
            {
              l,
              i: index,
            },
          ]
        : [];
    });
    if (!list3.length) {
      return;
    }
    for (const { l } of list3) {
      seen.add(l);
    }
    const wish = {
      get rank() {
        return list3.reduce((sum, { l }) => Math.min(sum, l.wish.rank), Infinity);
      },
    };
    const list4 = ['.c', '.d'].map((e) => pathOf(t, index, e));
    list2.push(
      (async () => {
        if (s) {
          const list = [rooms.c, rooms.d].map((e) => listSheets(rooms, e, name.length));
          const r = list3.flatMap(({ l, i }) =>
            picturesOf2(
              {
                kind,
                layer: l.name,
              },
              glow,
              l.layer,
              1,
              (e) => {
                if (!e) {
                  return e;
                }
                const n = makeSheets(rooms, e.of ? rooms.d : rooms.c, i);
                const [i2, a] = list[e.of];
                return {
                  ...e,
                  x: (n.x + e.x * n.w) / i2,
                  y: (n.y + e.y * n.h) / a,
                  w: (e.w * n.w) / i2,
                  h: (e.h * n.h) / a,
                };
              },
            ),
          );
          await s.make(
            list4.map((t) => () => ctx.files.bytes(t)),
            r,
            {
              wish,
            },
          );
        } else {
          const ahead = wish.rank < 10 ? list4.map((t) => ctx.files.bytes(t)) : undefined;
          await Promise.all(ahead ?? []);
          const bar = await makePictures3(
            ctx,
            {
              kind,
              layer: list3[0].l.name,
              size: glow.colour.size,
              reliefSize: glow.relief.size,
              blocks: glow.colour.form === 'bc3',
              cells: list3.map(({ i }) => [makeSheets(rooms, rooms.c, i), makeSheets(rooms, rooms.d, i)]),
            },
            {
              colour: list4[0],
              detail: list4[1],
            },
            glow,
            wish,
            ahead,
          );
          list3.forEach(({ l }, index) => {
            glow.colour.put(l.layer, bar.all[index].colour);
            glow.relief.put(l.layer, bar.all[index].relief);
          });
          await Promise.all(list3.flatMap(({ l }) => [glow.colour.show?.(l.layer), glow.relief.show?.(l.layer)]));
        }
        if (s || glow.colour.show) {
          for (const { l } of list3) {
            l.there();
          }
        }
      })().catch((error) => {
        console.error('the sheet ' + t + ' ' + index + " can't be used: " + String(error));
        return Promise.all(list3.map(({ l }) => fn2(l))).then(() => {});
      }),
    );
  });
  const fn2 = (sum) =>
    picturesOf3(
      ctx,
      {
        kind,
        layer: sum.name,
      },
      fn(sum.name),
      glow,
      sum.layer,
      sum.wish,
    ).then(() => {
      if (s || glow.colour.show) {
        sum.there();
      }
    });
  await Promise.all([...list2, ...list.filter((e) => !seen.has(e)).map(fn2)]);
}
export async function picturesOf3(
  ctx,
  areas,
  sheet,
  glow,
  layer,
  wish = {
    rank: 2,
  },
) {
  const { colour, relief } = glow;
  const c = gpuBlocksOf9(ctx);
  const list = [sheet.colour, sheet.detail].filter((e) => e !== undefined);
  if (c && !list.length && areas.kind === 'cutout' && areas.layer !== 'leaves') {
    return;
  }
  if (c && (!colour || sheet.colour) && (!relief || sheet.detail)) {
    const o = picturesOf2(areas, glow, layer, +!!sheet.colour);
    try {
      return await c.make(
        list.map((t) => () => ctx.files.bytes(t)),
        o,
        {
          wish,
        },
      );
    } catch (error) {
      console.error(`the picture ${areas.kind} ${areas.layer} can't be made: ${String(error)}`);
      if (String(error).includes('missing file')) {
        sheet = {};
      }
    }
  }
  if (c && blocksOf(ctx.renderer) === 'astc') {
    return;
  }
  const glow2 = await makePictures3(
    ctx,
    {
      ...areas,
      size: colour?.size ?? 4,
      reliefSize: relief?.size ?? 4,
      blocks: (colour ?? relief).form === 'bc3',
    },
    sheet,
    glow,
    wish,
  );
  colour?.put(layer, glow2.colour);
  relief?.put(layer, glow2.relief);
  await Promise.all([colour?.show?.(layer), relief?.show?.(layer)]);
}
function picturesOf4() {
  let e = 0;
  for (let i = 1; i < picturesList.length; i++) {
    if (picturesList[i].wish.rank < picturesList[e].wish.rank) {
      e = i;
    }
  }
  return picturesList.splice(e, 1)[0];
}
function makePictures3(ctx, t, sheet, glow, wish, ahead) {
  const bare = (glow.colour?.aside ?? glow.relief?.aside) !== undefined;
  return new Promise((resolve) => {
    picturesList.push({
      job: {
        ...t,
        bare,
      },
      to: bare ? glow : undefined,
      ...sheet,
      ahead,
      wish,
      done: resolve,
    });
    if (picturesNumber2 < Math.max(2, workerCount(6, 2, 3))) {
      picturesNumber2++;
      doPictures2(ctx);
    }
  });
}
async function doPictures2(ctx) {
  await null;
  await streetsTurn;
  const worker = workerOf(workerUrl, {
    type: 'module',
    name: workerName('pictures of surfaces'),
  });
  let all = Promise.resolve();
  for (let r = picturesOf4(); r; r = picturesOf4()) {
    const { job, to, done } = r;
    const fn = (t) =>
      t
        ? ctx.files.bytes(t).catch((error) => {
            console.error(String(error));
          })
        : undefined;
    const [colour, detail] = await (r.ahead ? Promise.all(r.ahead) : Promise.all([fn(r.colour), fn(r.detail)]));
    const now = performance.now();
    const promise = await new Promise((resolve, reject) => {
      worker.onmessage = (pen) => resolve(pen.data);
      worker.onerror = (error) => reject(Error(job.kind + ' ' + job.layer + ': ' + error.message));
      worker.postMessage(
        {
          ...job,
          id: picturesNumber3++,
          colour,
          detail,
        },
        [colour, detail].filter((e) => e !== undefined),
      );
    });
    await all;
    if (to) {
      all = picturesOf5(promise, to).then(done);
    } else {
      done(promise);
    }
    performance.measure('pictures.worked', {
      start: now,
    });
  }
  worker.terminate();
  await all;
  picturesNumber2--;
}
async function picturesOf5(bar, { colour, relief }) {
  const squares = [];
  const list = [];
  for (const list2 of bar.all ?? [bar]) {
    for (const [e, tile] of [
      ['colour', colour],
      ['relief', relief],
    ]) {
      if (tile?.aside && list2[e].length) {
        squares.push({
          levels: list2[e],
          size: tile.size,
          side: tile.aside,
          light: e === 'colour',
        });
        list.push((t) => {
          list2[e] = t;
        });
      }
    }
  }
  (await packerOf(squares)).forEach((e, index) => list[index](e));
  return bar;
}
