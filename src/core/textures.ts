// @ts-nocheck
import { letGo } from './let-go.ts';
import { inSlices } from './work.ts';

const makeTextures = (array) => new array.constructor(0);
const texturesNumber = 1 << 20;
export function doTextures(texture) {
  const image = texture.image;
  const { width, height } = image;
  if (image instanceof ImageBitmap) {
    texture.source.data = {
      width,
      height,
    };
    image.close();
  } else {
    for (const mipmap of texture.mipmaps ?? []) {
      if (mipmap.data) {
        const data = mipmap.data;
        mipmap.data = makeTextures(data);
        letGo(data);
      }
    }
    if (image.data) {
      const data = image.data;
      image.data = makeTextures(data);
      letGo(data);
    }
  }
}
export function textureOf(texture) {
  texture.onUpdate = () => {
    doTextures(texture);
  };
  return texture;
}
export function texturesOf(renderer, texture) {
  return inSlices('addLayerUpdate' in texture ? doTextures3(renderer, texture) : doTextures2(renderer, texture));
}
function* doTextures2(renderer, wide) {
  textureOf(wide).needsUpdate = true;
  renderer.initTexture(wide);
  yield;
}
function* doTextures3(renderer, texture) {
  const image = texture.image;
  const depth = image.depth;
  const i =
    (texture.mipmaps?.length ? texture.mipmaps : [image]).reduce((sum, pen) => sum + pen.data.byteLength, 0) / depth;
  const { generateMipmaps } = texture;
  for (let n = 0; n < depth;) {
    for (let i2 = 0; n < depth && i2 < texturesNumber; i2 += i) {
      texture.addLayerUpdate(n++);
    }
    texture.generateMipmaps = generateMipmaps && (!texture.version || n === depth);
    texture.needsUpdate = true;
    renderer.initTexture(texture);
    yield;
  }
  texture.generateMipmaps = generateMipmaps;
  doTextures(texture);
}
