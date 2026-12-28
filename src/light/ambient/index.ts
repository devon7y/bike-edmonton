// @ts-nocheck
import { Fn, float } from 'three/tsl';
import { skyLightOf } from './sky-light.ts';
import './field-node.ts';
import './occlusion.ts';

export const glows = [];
let reader = null;
export const use = (reader2) => {
  reader = reader2;
};
export const ambientAt = (e, t) => (reader ? Fn(() => reader.at(e, t).on(t))() : skyLightOf(t));
export const farSun = (e) => (reader ? Fn(() => reader.sun(e))() : float(1));
export function shine(e) {
  glows.push(...e);
}
export { fieldNodeValue as ambientShare } from './field-node.ts';
export { occlusionOf as screenOcclusion } from './occlusion.ts';
