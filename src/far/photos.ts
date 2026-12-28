// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import {
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  RedFormat,
  Texture,
} from 'three/webgpu';
import {
  Fn,
  If,
  dFdx,
  dFdy,
  float,
  floor,
  fract,
  mix,
  positionWorld,
  select,
  sin,
  smoothstep,
  texture,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { isPhone } from '../core/quality.ts';
import { pictureSizeOf } from '../core/picture-size.ts';
import { movers, numbersNumber5, numbersNumber6 } from './numbers.ts';
import { makePictures, makePictures2 } from '../core/pictures.ts';
import { pictureFormsOf4, pictureFormsOf6 } from '../core/picture-forms.ts';

export const photosValue = ['photo-near', 'hue-near', 'photo-west', 'hue-west'].map((e) => `far/${e}.avif`);
const photosOf = (...e) => {
  const dataTexture = new DataTexture(Uint8Array.from(e), 1, 1);
  dataTexture.magFilter = LinearFilter;
  dataTexture.minFilter = LinearMipmapLinearFilter;
  dataTexture.needsUpdate = true;
  return dataTexture;
};
const photosTable = {
  'photo-near': photosOf(100, 100, 100, 255),
  'hue-near': photosOf(102, 102, 102, 255),
  'photo-west': photosOf(100, 100, 100, 255),
  'hue-west': photosOf(102, 102, 102, 255),
};
const photosTable2 = {
  'photo-near': [],
  'hue-near': [],
  'photo-west': [],
  'hue-west': [],
};
const photosList = edmonton.far.pattern;
const photosOf2 = (e, xz) => {
  const [n, r, i, a] = movers[e];
  return xz.sub(vec2(n, r)).div(vec2(i - n, a - r));
};
const fn = Fn(() => {
  const xz = positionWorld.xz;
  const [t, n, r, i] = movers.near;
  const west = movers.west[0];
  const dFdx2 = dFdx(xz).toVar();
  const dFdy2 = dFdy(xz).toVar();
  const floor2 = floor(xz.div(46));
  const fract2 = fract(sin(floor2.dot(vec2(12.9898, 78.233))).mul(43758.5453)).mul(320);
  const maskShadowNode = xz.y
    .greaterThan(fract2.oneMinus().add(i - 20))
    .or(xz.y.lessThan(fract2.add(n + 20)))
    .or(xz.x.greaterThan(fract2.oneMinus().add(r - 20)))
    .or(xz.x.lessThan(fract2.add(west + 20)));
  const float2 = float(0).toVar();
  const vec3_2 = vec3(0).toVar();
  const fn = (e, t) => {
    const [n, r, i, a] = movers[e];
    const vec2_2 = vec2(i - n, a - r);
    const l = dFdx2.div(vec2_2);
    const u = dFdy2.div(vec2_2);
    const grad = texture(photosTable[`photo-${e}`], t).grad(l, u);
    const grad2 = texture(photosTable[`hue-${e}`], t).grad(l, u);
    photosTable2[`photo-${e}`].push(grad);
    photosTable2[`hue-${e}`].push(grad2);
    float2.assign(grad.r);
    vec3_2.assign(grad2.rgb);
  };
  If(xz.x.lessThan(t + 20).and(maskShadowNode.not()), () => {
    fn('west', photosOf2('west', xz));
  }).Else(() => {
    const [t, n, r, i] = photosList;
    const a = vec2(xz.x.mul(0.94).add(xz.y.mul(0.34)), xz.y.mul(0.94).sub(xz.x.mul(0.34)))
      .div(vec2(r, i).mul(2))
      .fract()
      .mul(2)
      .sub(1)
      .abs()
      .mul(vec2(r, i))
      .add(vec2(t, n));
    fn('near', photosOf2('near', select(maskShadowNode, a, xz)));
  });
  const float3 = float2.mul(float2).mul(numbersNumber5);
  const x = vec3_2.x.mul(numbersNumber6);
  const z = vec3_2.z.mul(numbersNumber6);
  const _ = float(1).sub(x.mul(0.2126)).sub(z.mul(0.0722)).div(0.7152);
  return vec4(vec3(x, _, z).mul(float3).max(0.01), float2.div(vec3_2.y.max(0.05)).clamp(0.6, 1.5));
});
export const photosOf3 = () => fn();
export const fn2 = Fn(() => {
  const xz = positionWorld.xz;
  const [t, n, r, i] = photosList;
  const dFdx2 = dFdx(xz).toVar();
  const dFdy2 = dFdy(xz).toVar();
  const s = dFdx2.length().max(dFdy2.length()).toVar();
  const float2 = float(1).toVar();
  If(s.lessThan(1.4), () => {
    const l = xz
      .div(vec2(r / 4, i / 4))
      .fract()
      .mul(2)
      .sub(1)
      .abs();
    const u = vec2(movers.near[2] - movers.near[0], movers.near[3] - movers.near[1]).div(8);
    const grad = texture(photosTable['photo-near'], photosOf2('near', l.mul(vec2(r, i)).add(vec2(t, n)))).grad(
      dFdx2.div(u),
      dFdy2.div(u),
    );
    photosTable2['photo-near'].push(grad);
    float2.assign(mix(float(1), grad.r.mul(1.1).add(0.5), smoothstep(1.4, 0.35, s)));
  });
  return float2;
});
function photosOf4(name, t) {
  const texture = new Texture(t);
  texture.format = name.startsWith('photo') ? RedFormat : RGBAFormat;
  texture.colorSpace = '';
  texture.flipY = false;
  texture.name = name;
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
export async function doPhotos(files) {
  await Promise.all(
    Object.keys(photosTable).map(async (key) => {
      const name = key;
      const bytes = await files.bytes(`far/${name}.avif`);
      const grey = name.startsWith('photo');
      const a = isPhone()
        ? await pictureFormsOf6(bytes, {
            name,
            sort: grey ? 'grey' : 'fine',
          })
        : null;
      const send = a
        ? await files.send(a)
        : ((await pictureFormsOf4(
            (isPhone() && pictureSizeOf(bytes, false)) || (await makePictures2(bytes, false, grey)),
            {
              name,
              sort: grey ? 'grey' : 'fine',
            },
          )) ?? photosOf4(name, await makePictures(bytes)));
      for (const e of photosTable2[name]) {
        e.value = send;
      }
      photosTable[name].dispose();
      photosTable[name] = send;
    }),
  );
}
