// @ts-nocheck
import { coreCount, isPhone } from './quality.ts';
import { makePictures, makePictures2 } from './pictures.ts';

let resolve;
let turnsFlag = false;
let now = Infinity;
export const streetsTurn = new Promise((resolve2) => {
  resolve = resolve2;
});
export const isStreetsTurn = () => turnsFlag;
export const mayWorkAhead = () => turnsFlag || (coreCount() > 5 && !isPhone());
export const streetsTurnAt = () => now;
export const decodePicture = async (bytes, turned = false) => {
  await streetsTurn;
  return makePictures(bytes, turned);
};
export const decodeBarePicture = async (bytes, turned = false, grey = false) => {
  await streetsTurn;
  return makePictures2(bytes, turned, grey);
};
let promise = null;
let nothing = () => {};
const HOLD_MS = 20000;
export const buildersHold = () => promise;
export function startStreetsTurn() {
  turnsFlag = true;
  now = performance.now();
  performance.mark("the streets' turn");
  resolve();
}
export function holdBuilders() {
  promise = new Promise((resolve) => {
    nothing = () => {
      promise = null;
      resolve();
    };
  });
  setTimeout(releaseBuilders, HOLD_MS);
}
export function releaseBuilders() {
  nothing();
}
