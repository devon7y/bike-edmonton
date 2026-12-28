// @ts-nocheck
import {
  ClampToEdgeWrapping,
  CompressedArrayTexture,
  CompressedTexture,
  DataArrayTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RED_RGTC1_Format,
  RGBAFormat,
  RGBA_ASTC_4x4_Format,
  RGBA_ASTC_6x6_Format,
  RGBA_BPTC_Format,
  RGBA_S3TC_DXT5_Format,
  RGB_S3TC_DXT1_Format,
  RGFormat,
  RepeatWrapping,
  SRGBColorSpace,
  UnsignedByteType,
} from 'three/webgpu';
import { blocksOf, getCtx, gpuBlocksOf6 } from './gpu-blocks.ts';
import { makePictures } from './pictures.ts';
import { doPacker, packerOf2 } from '../surfaces/packer.ts';
import { isStreetsTurn } from './turns.ts';
import { isPhone } from './quality.ts';

const pictureFormsOf = (wide) => Math.ceil(wide / 6) * 6;
const pictureFormsTable = {
  bc7: RGBA_BPTC_Format,
  bc3: RGBA_S3TC_DXT5_Format,
  bc1: RGB_S3TC_DXT1_Format,
  bc4: RED_RGTC1_Format,
  rg8: RGFormat,
  rgba8: RGBAFormat,
};
export const pictureFormsOf2 = (coarse) => (coarse === true && !/[?&]blocks=four/.test(location.search) ? 6 : 4);
export const pictureFormsTable2 = {
  4: RGBA_ASTC_4x4_Format,
  6: RGBA_ASTC_6x6_Format,
};
export const listPictureForms = (layer, layers) =>
  [0, 1, 2, 3].map((channel) => ({
    of: 0,
    x: 0,
    y: layer / layers,
    w: 1,
    h: 1 / layers,
    channel,
  }));
const pictureFormsTable3 = {
  fine: 'bc7',
  cover: 'bc3',
  grey: 'bc4',
};
let renderer = null;
export const doPictureForms = (renderer2) => {
  renderer = renderer2;
  if (pictureFormsOf3()) {
    doPacker();
  }
};
const pictureFormsOf3 = () =>
  renderer !== null && isPhone() && !renderer.backend.device && blocksOf(renderer) === 'astc';
export function makePictureForms(renderer, { name, wide, high, layers, form, srgb, wrap, anisotropy, coarse, single }) {
  const f = blocksOf(renderer) === 'astc';
  const p = f && pictureFormsOf2(coarse) === 6;
  const wide2 = p ? pictureFormsOf(wide) : wide;
  const high2 = p ? pictureFormsOf(high) : high;
  const mipmaps = Array.from(
    {
      length: single ? 1 : Math.floor(Math.log2(Math.max(wide2, high2))) + 1,
    },
    (_, index) => ({
      data: null,
      width: Math.max(1, wide2 >> index),
      height: Math.max(1, high2 >> index),
    }),
  );
  const v = gpuBlocksOf6(renderer, form)[1] > 1;
  const format = v && f ? pictureFormsTable2[p ? 6 : 4] : pictureFormsTable[form];
  const texture = v
    ? layers
      ? new CompressedArrayTexture(mipmaps, wide2, high2, layers, format, UnsignedByteType)
      : new CompressedTexture(mipmaps, wide2, high2, format, UnsignedByteType)
    : layers
      ? new DataArrayTexture(null, wide2, high2, layers)
      : new DataTexture(null, wide2, high2);
  if (!v) {
    texture.format = format;
    texture.mipmaps = mipmaps;
  }
  texture.name = name;
  texture.colorSpace = srgb ? SRGBColorSpace : '';
  texture.wrapS = texture.wrapT = wrap ?? 1001;
  texture.magFilter = LinearFilter;
  texture.minFilter = single ? LinearFilter : LinearMipmapLinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = single ? 1 : (anisotropy ?? 8);
  texture.flipY = false;
  texture.source.dataReady = false;
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  const card = renderer.backend.get(texture).texture;
  texture.userData.card = card;
  (globalThis.__fwArrays ??= []).push(texture);
  return {
    texture,
    card,
    wide: wide2,
    high: high2,
    sizes: mipmaps,
  };
}
export async function pictureFormsOf4(image, event) {
  const ctx = getCtx();
  const { width } = image;
  const high = image.height / (event.layers ?? 1);
  const ctx2 = ctx && blocksOf(ctx.renderer);
  const s = ctx2 === 'astc' && event.sort !== 'cover' && pictureFormsOf2(true) === 6;
  if (!ctx || !ctx2 || (!s && (width % 4 || high % 4))) {
    if (image instanceof ImageBitmap) {
      image.close();
    }
    return null;
  }
  const sort = event.sort ?? 'fine';
  const form = pictureFormsTable3[sort];
  const layers = event.layers ?? 1;
  const {
    texture,
    card,
    wide,
    high: high2,
  } = makePictureForms(ctx.renderer, {
    name: event.name,
    wide: width,
    high,
    layers: event.layers,
    form,
    srgb: event.srgb,
    wrap: event.repeat ? RepeatWrapping : ClampToEdgeWrapping,
    coarse: sort !== 'cover',
    single: event.single,
  });
  const from = Array.from(
    {
      length: layers,
    },
    (_, layer) => ({
      to: card,
      layer,
      wide,
      high: high2,
      form,
      spots:
        wide === width && high2 === high
          ? {
              of: 0,
              x: 0,
              y: layer * high,
            }
          : listPictureForms(layer, layers),
      tiles: event.repeat,
      flip: false,
      light: event.srgb === true,
    }),
  );
  await ctx.press.make([() => Promise.resolve(image)], from, {
    grey: event.sort === 'grey',
    wish: {
      rank: isStreetsTurn() ? 0.5 : -1,
      opened: true,
    },
  });
  return texture;
}
export async function pictureFormsOf5(name, wide, high, list, now) {
  const ctx = getCtx();
  if (!ctx || !blocksOf(ctx.renderer)) {
    return null;
  }
  const { texture, card, ...c } = makePictureForms(ctx.renderer, {
    name,
    wide,
    high,
    layers: now.array ? list.reduce((sum, t) => sum + t.greys.length, 0) : undefined,
    form: 'bc3',
    coarse: true,
  });
  texture.userData.apart = true;
  let l = 0;
  await Promise.all(
    list.map(({ picture, greys }) =>
      ctx.press.make(
        [picture],
        greys.map(([e, t, n, r]) => ({
          to: card,
          layer: l++,
          wide: c.wide,
          high: c.high,
          form: 'bc3',
          spots: [n, t, r, e],
          flip: now.flip,
          light: false,
        })),
        {
          grey: true,
          wish: {
            rank: 1,
          },
        },
      ),
    ),
  );
  return texture;
}
export async function pictureFormsOf6(bytes, t) {
  if (!pictureFormsOf3()) {
    return null;
  }
  const side = pictureFormsOf2(t.sort !== 'cover');
  const list = await (bytes instanceof ArrayBuffer ? makePictures(bytes, t.turned) : Promise.resolve(bytes))
    .then((picture) =>
      packerOf2(picture, {
        side,
        layers: t.layers ?? 1,
        light: t.srgb === true,
      }),
    )
    .catch((error) => {
      console.error(String(error));
      return null;
    });
  if (!list) {
    return null;
  }
  const { width, height } = list[0];
  if (t.single) {
    list.length = 1;
  }
  const compressedArrayTexture = t.layers
    ? new CompressedArrayTexture(list, width, height, t.layers, pictureFormsTable2[side], UnsignedByteType)
    : new CompressedTexture(list, width, height, pictureFormsTable2[side], UnsignedByteType);
  compressedArrayTexture.name = t.name;
  compressedArrayTexture.colorSpace = t.srgb ? SRGBColorSpace : '';
  compressedArrayTexture.wrapS = compressedArrayTexture.wrapT = t.repeat ? RepeatWrapping : ClampToEdgeWrapping;
  compressedArrayTexture.magFilter = LinearFilter;
  compressedArrayTexture.minFilter = t.single ? LinearFilter : LinearMipmapLinearFilter;
  compressedArrayTexture.generateMipmaps = false;
  compressedArrayTexture.anisotropy = t.single ? 1 : 8;
  compressedArrayTexture.flipY = false;
  return compressedArrayTexture;
}
