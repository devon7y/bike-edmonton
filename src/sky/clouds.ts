// @ts-nocheck
import { ClampToEdgeWrapping, LinearFilter, RedFormat, RepeatWrapping, Texture, UnsignedByteType } from 'three/webgpu';
import { makePictures } from '../core/pictures.ts';
import { isPhone } from '../core/quality.ts';
import { getCtx } from '../core/gpu-blocks.ts';
import { pictureFormsOf4, pictureFormsOf6 } from '../core/picture-forms.ts';

export const needs = ['look/fair.cover.avif', 'look/fair.shade.avif', 'look/veil.cover.avif'];
export const small = {
  fair: 0.5947,
  veil: 0.6162,
};
export const cloudsNumber = 255 / 128;
export async function makeClouds(files, w, h) {
  const [city, city2, city3] = await Promise.all(
    needs.map(async (need) => {
      const bytes = await files.bytes(need);
      const image = await makePictures(bytes, true);
      const small = makeClouds2(image, w, h);
      const event = {
        name: need,
        repeat: true,
        sort: 'grey',
        single: true,
      };
      const u = isPhone()
        ? await pictureFormsOf6(bytes, {
            ...event,
            turned: true,
          })
        : null;
      const send = u ? await files.send(u) : isPhone() && getCtx() ? await pictureFormsOf4(image, event) : null;
      if (send) {
        send.wrapT = ClampToEdgeWrapping;
        image.close();
        return {
          t: send,
          small,
        };
      }
      const texture = new Texture(isPhone() && getCtx() ? await makePictures(bytes, true) : image);
      texture.name = need;
      texture.flipY = false;
      texture.format = RedFormat;
      texture.type = UnsignedByteType;
      texture.colorSpace = '';
      texture.wrapS = RepeatWrapping;
      texture.wrapT = ClampToEdgeWrapping;
      texture.magFilter = texture.minFilter = LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
      return {
        t: texture,
        small,
      };
    }),
  );
  return {
    cover: city.t,
    shade: city2.t,
    veil: city3.t,
    small: {
      cover: city.small,
      shade: city2.small,
      veil: city3.small,
    },
  };
}
function makeClouds2(image, w, h) {
  const context = new OffscreenCanvas(w, h).getContext('2d', {
    willReadFrequently: true,
  });
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, w, h);
  const data = context.getImageData(0, 0, w, h).data;
  const at = new Float32Array(w * h);
  for (let i = 0; i < at.length; i++) {
    at[i] = data[i * 4] / 255;
  }
  return {
    w,
    h,
    at,
  };
}
export function cloudsOf(veil, t, n) {
  const r = Math.floor((t - Math.floor(t)) * veil.w) % veil.w;
  return veil.at[Math.min(veil.h - 1, n) * veil.w + r];
}
