// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { isPhone } from '../core/quality.ts';

const numbersValue = isPhone() ? 2 : 1;
export const numbersNumber = 4096;
export const numbersNumber2 = 0.1;
export const numbersNumber3 = 32767 * numbersNumber2;
export const numbersNumber4 = -100;
const far = edmonton.far;
export const tile = far?.tile ?? {
  tx: -48,
  tz: -144,
  w: 128,
  h: 256,
};
export const sight = far?.sight ?? tile;
export const stand = tile.w * tile.h - 1;
const shade = far?.shade ?? { x: -5120, z: -17920, step: 5, w: 2688, h: 4800 };
export const numbersTable = {
  x: shade.x,
  z: shade.z,
  step: shade.step * numbersValue,
  w: shade.w / numbersValue,
  h: shade.h / numbersValue,
  soft: 4 / numbersValue,
};
export const numbersValue2 = isPhone()
  ? {
      low: -60,
      step: 2.45,
    }
  : null;
const area = far?.area ?? { x: -9728, z: -17920, step: 6, w: 3008, h: 4736 };
export const FAR_AREA = {
  x: area.x,
  z: area.z,
  step: area.step * numbersValue,
  w: area.w / numbersValue,
  h: area.h / numbersValue,
};
export const numbersTable2 = far?.wide ?? {
  x: -25600,
  z: -28800,
  step: 64,
  w: 800,
  h: 850,
};
export const movers = far?.photos ?? {
  near: [-2400, -17557.97, 8100, 2922.03],
  west: [-10900, -17557.97, -2400, 2922.03],
};
export const numbersNumber5 = 0.8;
export const numbersNumber6 = 2.5;
export const numbersNumber7 = 0.0022;
export const numbersList = [0, 4, 6, 8, 10, 12, 15, 18, 22, 27, 33, 40, 50, 65, 85, 110];
export const index = numbersList.indexOf(33);
export const index2 = numbersList.indexOf(15);
export const index3 = numbersList.indexOf(10);
export const numbersValue3 = isPhone() ? 0.05 : 1;
export const numbersValue4 = isPhone() ? 32 : 1;
export const numbersValue5 = isPhone() ? 0.01 : 1;
const roads = far?.roads ?? [2048, 4096];
export const numbersTable3 = {
  x: movers.near[0],
  z: movers.near[1],
  w: roads[0] / numbersValue,
  h: roads[1] / numbersValue,
  stepX: ((movers.near[2] - movers.near[0]) / roads[0]) * numbersValue,
  stepZ: ((movers.near[3] - movers.near[1]) / roads[1]) * numbersValue,
};
export function numbersOf(e, tile2) {
  const n = e - tile.tx;
  const tile3 = tile2 - tile.tz;
  if (far) {
    return (tile3 & (tile.h - 1)) * tile.w + (n & (tile.w - 1));
  }
  return n < 0 || tile3 < 0 || n >= tile.w || tile3 >= tile.h ? stand : tile3 * tile.w + n;
}
