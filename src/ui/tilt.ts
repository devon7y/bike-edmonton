// @ts-nocheck
import { store, stored } from './elements.ts';

const tiltNumber = Math.PI / 180;
const tiltNumber2 = 2.2 * tiltNumber;
const tiltNumber3 = 24 * tiltNumber;
export const tiltTable = {
  on: false,
  steer: 0,
};
export const tiltOf = () => typeof DeviceOrientationEvent !== 'undefined' && matchMedia('(pointer: coarse)').matches;
function tiltOf2(beta, gamma, angle) {
  const r = -Math.cos(beta * tiltNumber) * Math.sin(gamma * tiltNumber);
  const sin = Math.sin(beta * tiltNumber);
  const angle2 = angle * tiltNumber;
  return Math.asin(Math.max(-1, Math.min(1, sin * Math.sin(angle2) - r * Math.cos(angle2))));
}
function doTilt(e) {
  if (e.beta === null || e.gamma === null) {
    return;
  }
  const t = tiltOf2(e.beta, e.gamma, screen.orientation?.angle ?? 0);
  const n = Math.min(1, Math.max(0, Math.abs(t) - tiltNumber2) / (tiltNumber3 - tiltNumber2));
  tiltTable.steer = Math.sign(t) * n * (0.5 + 0.5 * n);
}
export async function tiltOf3(on) {
  tiltTable.on = on;
  tiltTable.steer = 0;
  window.removeEventListener('deviceorientation', doTilt);
  if (on) {
    try {
      const requestPermission = DeviceOrientationEvent.requestPermission;
      if (requestPermission && (await requestPermission.call(DeviceOrientationEvent)) !== 'granted') {
        tiltTable.on = false;
      }
    } catch {
      tiltTable.on = false;
    }
    if (tiltTable.on) {
      window.addEventListener('deviceorientation', doTilt);
    }
  }
  store('tilt', tiltTable.on);
  return tiltTable.on;
}
export function doTilt2() {
  if (!tiltOf() || !stored('tilt', false)) {
    return;
  }
  const e = () => {
    window.removeEventListener('click', e);
    window.removeEventListener('pointerup', e);
    tiltOf3(true);
  };
  window.addEventListener('click', e);
  window.addEventListener('pointerup', e);
}
