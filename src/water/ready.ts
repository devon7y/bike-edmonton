// @ts-nocheck
import workerUrl from './waves-worker.ts?worker&url';
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three/webgpu';
import { workerOf } from '../core/worker-of.ts';
import { textureOf } from '../core/textures.ts';
import { sumOf } from './sum.ts';

let readyFlag = false;
export const readyWater = () => readyFlag;
export function readyOf(anisotropy) {
  const dataArrayTexture = new DataArrayTexture(null, 128, 128, 64);
  dataArrayTexture.name = 'water.waves';
  dataArrayTexture.colorSpace = '';
  dataArrayTexture.wrapS = dataArrayTexture.wrapT = RepeatWrapping;
  dataArrayTexture.magFilter = LinearFilter;
  dataArrayTexture.minFilter = LinearMipmapLinearFilter;
  dataArrayTexture.generateMipmaps = true;
  dataArrayTexture.anisotropy = anisotropy;
  const fn = (data) => {
    dataArrayTexture.image.data = data;
    dataArrayTexture.needsUpdate = true;
    textureOf(dataArrayTexture);
    readyFlag = true;
  };
  const worker = workerOf(workerUrl, {
    type: 'module',
    name: 'waves',
  });
  worker.onmessage = ({ data }) => {
    worker.terminate();
    fn(data);
  };
  worker.onerror = (event) => {
    event.preventDefault();
    worker.terminate();
    fn(sumOf());
  };
  return dataArrayTexture;
}
