// @ts-nocheck
import { isPhone } from '../../core/quality.ts';

export const TILE_CELLS = 64;
export const TILES_ACROSS = isPhone() ? 2 : 4;
export const cellsNumber = TILE_CELLS * TILES_ACROSS;
export const cellsNumber2 = 128 * TILES_ACROSS;
export const cellsNumber3 = 0.7;
export const cellsOf = (e) => cellsNumber3 * (1 + e * e);
export const cellsOf2 = (tz, t) => ((tz % t) + t) % t;
