// @ts-nocheck
import { DataTexture, NearestFilter, RedFormat, UnsignedByteType } from 'three/webgpu';
import { int, ivec2, textureLoad } from 'three/tsl';

const farSpaceNumber = 256;
const across = 127;
const farSpaceArray = new Uint8Array(farSpaceNumber * farSpaceNumber);
const dataTexture = new DataTexture(farSpaceArray, farSpaceNumber, farSpaceNumber, RedFormat, UnsignedByteType);
dataTexture.minFilter = dataTexture.magFilter = NearestFilter;
dataTexture.needsUpdate = true;
let farSpaceValue = Infinity;
export const farSpaceOf = () => farSpaceValue;
export const doFarSpace = (e) => {
  farSpaceValue = e;
};
export function farSpaceOf2(vertexIndex, vertexIndex2) {
  const int2 = int(255);
  return textureLoad(dataTexture, ivec2(vertexIndex.bitAnd(int(across)), vertexIndex2.bitAnd(int2))).r;
}
export function leftOf(tx, tz, share) {
  const r = (tz & 255) * farSpaceNumber + (tx & across);
  const share2 = Math.round(share * 255);
  if (farSpaceArray[r] !== share2) {
    farSpaceArray[r] = share2;
    dataTexture.needsUpdate = true;
  }
  return share2 / 255;
}
