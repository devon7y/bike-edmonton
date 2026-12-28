// @ts-nocheck
import { isPhone, isSmallPhone } from './quality.ts';

const tileShapesTable = {
  vertices: 12600000,
  triangles: 10000000,
  shapes: 3400000,
  words: 18000000,
  standing: 340000,
  view: 2200000,
  shadow: 3000000,
  blocks: 16384,
  shown: 1 << 18,
  shaded: 1 << 18,
  kept: 400000,
};
const tileShapesTable2 = {
  vertices: 3300000,
  triangles: 1650000,
  shapes: 950000,
  words: 3900000,
  standing: 240000,
  view: 560000,
  shadow: 650000,
  blocks: 8192,
  shown: 190000,
  shaded: 56000,
  kept: 180000,
};
const tileShapesTable3 = {
  ...tileShapesTable2,
  vertices: 2400000,
  triangles: 1450000,
  shapes: 850000,
  words: 3400000,
  view: 500000,
  shadow: 450000,
};
const tileShapesTable4 = {
  vertices: 32000000,
  triangles: 26000000,
  shapes: 4000000,
  words: 24000000,
  standing: 900000,
  view: 9000000,
  shadow: 9000000,
  blocks: 49152,
  shown: 1 << 18,
  shaded: 1 << 18,
  kept: 600000,
};
export const tileShapesOf = () => typeof location !== 'undefined' && new URLSearchParams(location.search).has('path');
export const getRoom = () =>
  tileShapesOf()
    ? tileShapesTable4
    : isSmallPhone()
      ? tileShapesTable3
      : isPhone()
        ? tileShapesTable2
        : tileShapesTable;
