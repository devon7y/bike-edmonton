// @ts-nocheck
import { listLatLon2 } from '../map/lat-lon.ts';
import './preload.ts';

export const EYE_HEIGHT = 1.6;
const RADIANS = Math.PI / 180;
export async function spotOf(shot) {
  const t = shot.startsWith('ll:');
  const list = (t ? shot.slice(3) : shot).split(',').map(Number);
  if (list.length >= 3 && list.every(Number.isFinite)) {
    let [x, z] = list;
    if (t) {
      [x, z] = listLatLon2(x, z);
    }
    return {
      x,
      z,
      yaw: list[2] * RADIANS,
      pitch: (list[3] ?? 0) * RADIANS,
      eye: list[4] ?? 1.6,
      fov: list[5] ?? 58,
    };
  }
  const [r, i] = shot.split('.');
  const { places } = await import('../places/lookup.ts');
  const spot = places.find((place) => place.id === r)?.spots?.find((spot) => spot.id === i);
  if (!spot) {
    throw Error('no spot called ' + shot);
  }
  return {
    x: spot.x,
    z: spot.z,
    yaw: spot.yaw * RADIANS,
    pitch: (spot.pitch ?? 0) * RADIANS,
    eye: spot.eye ?? 1.6,
    fov: spot.fov ?? 58,
  };
}
