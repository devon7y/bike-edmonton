// @ts-nocheck
import workerUrl from './pages-worker.ts?worker&url';
import { ClampToEdgeWrapping, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat } from 'three/webgpu';
import { workerOf } from '../core/worker-of.ts';
import { isPictures, makeColour, picturesOf3 } from '../surfaces/pictures.ts';
import { side } from './size.ts';
import { pages } from './art-pieces.ts';
import { streetsTurn } from '../core/turns.ts';

const artNumber = 4;
const from = Array.from(
  {
    length: Math.ceil(8 / artNumber),
  },
  (_, index) => `signs/letters${index}.avif`,
);
const from2 = Array.from(
  {
    length: pages,
  },
  (_, index) => `signs/page/pictures${index}.avif`,
);
export const needs = [...from, ...from2];
let artValue = null;
function fieldOf(side, generateMipmaps, name) {
  const dataArrayTexture = new DataArrayTexture(new Uint8Array(side * side * 8), side, side, 8);
  dataArrayTexture.format = RedFormat;
  dataArrayTexture.colorSpace = '';
  dataArrayTexture.name = name;
  dataArrayTexture.wrapS = dataArrayTexture.wrapT = ClampToEdgeWrapping;
  dataArrayTexture.magFilter = LinearFilter;
  dataArrayTexture.minFilter = generateMipmaps ? LinearMipmapLinearFilter : LinearFilter;
  dataArrayTexture.generateMipmaps = generateMipmaps;
  dataArrayTexture.anisotropy = generateMipmaps ? 8 : 1;
  dataArrayTexture.unpackAlignment = 1;
  return dataArrayTexture;
}
export function artOf(ctx) {
  if (artValue) {
    return artValue;
  }
  const wide =
    from2.length === 0
      ? 4
      : ctx.quality.tier === 'phone' && !isPictures(ctx)
        ? 512
        : ctx.quality.tier === 'low' || ctx.quality.tier === 'phone'
          ? 1024
          : 2048;
  const n = isPictures(ctx) && wide > 4;
  const colour = makeColour(ctx, 'signs.art', wide, Math.max(2, from2.length), n ? 'bc3' : 'rgba8', {
    srgb: true,
    wrap: ClampToEdgeWrapping,
    coarse: true,
  });
  const small = ctx.quality.tier === 'phone';
  const side2 = small ? side / 2 : side;
  const o = (artValue = {
    field: fieldOf(side2, false, 'signs.field'),
    cover: fieldOf(side2 / 2, true, 'signs.cover'),
    art: colour.texture,
    ready: false,
  });
  const fn = (e, t, list) => {
    e.image.data.set(list, t * list.length);
  };
  let promise = streetsTurn;
  const l = from.map(async (t, index) => {
    const promise2 = promise;
    let resolve;
    if (small) {
      promise = new Promise((resolve2) => {
        resolve = resolve2;
      });
    }
    await promise2;
    const finally2 = await artOf2(await ctx.files.bytes(t), side, small).finally(() => {
      resolve?.();
    });
    finally2.pages.forEach((page, index2) => fn(o.field, index * artNumber + index2, page));
    finally2.cover.forEach((e, index2) => fn(o.cover, index * artNumber + index2, e));
  });
  const u = from2.map((layer, index) =>
    picturesOf3(
      ctx,
      {
        kind: 'cutout',
        layer,
      },
      {
        colour: layer,
      },
      {
        colour,
      },
      index,
    ),
  );
  Promise.all([...l, ...u])
    .then(() => {
      colour.send();
      return Promise.all([ctx.files.send(o.field), ctx.files.send(o.cover)]);
    })
    .catch((error) => console.error('the signs have no letters', error))
    .then(() => {
      o.ready = true;
      performance.mark('pictures.signs');
    });
  return o;
}
function artOf2(bytes, side, small) {
  const worker = workerOf(workerUrl, {
    type: 'module',
  });
  return new Promise((resolve, reject) => {
    worker.onmessage = (pen) => resolve(pen.data);
    worker.onerror = (error) => reject(Error(error.message));
    worker.postMessage(
      {
        bytes,
        side,
        small,
      },
      [bytes],
    );
  }).finally(() => worker.terminate());
}
