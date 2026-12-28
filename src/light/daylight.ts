// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { Color, Vector3 } from 'three/webgpu';
import { uniform } from 'three/tsl';

const daylightNumber = (Math.PI / 180) * edmonton.daylight.latitude;
export function daylightOf(hour, sunDir) {
  const n = ((hour - edmonton.daylight.noon) / 24) * 2 * Math.PI;
  const r = (Math.PI / 180) * edmonton.daylight.declination;
  const i = Math.sin(daylightNumber) * Math.sin(r) + Math.cos(daylightNumber) * Math.cos(r) * Math.cos(n);
  const a = -Math.cos(r) * Math.sin(n);
  const o = Math.cos(daylightNumber) * Math.sin(r) - Math.sin(daylightNumber) * Math.cos(r) * Math.cos(n);
  return sunDir.set(a, i, -o).normalize();
}
export function makeDaylight(hour) {
  const sunDir = daylightOf(hour, new Vector3());
  const wind = new Vector3(1.6, 0, 0.9);
  const time = uniform(0);
  const night = uniform(0);
  const wet = uniform(0);
  const sunDir2 = uniform(new Vector3());
  const wind2 = uniform(new Vector3());
  return {
    hour,
    sunDir,
    wind,
    night: 0,
    wet: 0,
    surroundings: null,
    sunColour: new Color(1, 0.93, 0.82).multiplyScalar(3.2),
    skyColour: new Color(0.52, 0.66, 0.9),
    nodes: {
      time,
      night,
      wet,
      sunDir: sunDir2,
      wind: wind2,
    },
    send(value) {
      time.value = value;
      night.value = this.night;
      wet.value = this.wet;
      sunDir2.value.copy(this.sunDir);
      wind2.value.copy(this.wind);
    },
  };
}
