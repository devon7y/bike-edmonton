// @ts-nocheck
import { Material } from '../../world/schema.ts';
import { tintFor } from '../../surfaces/tint-for.ts';
import { wallsTable } from '../../surfaces/walls.ts';

export const mix = (from, to, share) => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
  from[2] + (to[2] - from[2]) * share,
];
export const brighten = (rgb, by) => [
  Math.min(255, rgb[0] * by),
  Math.min(255, rgb[1] * by),
  Math.min(255, rgb[2] * by),
];
export function surfaceSpec(surface, roofColour, wear = 0.35, gloss = 0) {
  return {
    surface,
    tint: tintFor(surface, roofColour[0], roofColour[1], roofColour[2]),
    wear,
    gloss,
  };
}
export function fromOf(wall) {
  const rgb = wallsTable[wall.surface ?? 'stone.limestone'].rgb;
  const tint = wall.tint ?? [255, 255, 255];
  return [(rgb[0] * tint[0]) / 255, (rgb[1] * tint[1]) / 255, (rgb[2] * tint[2]) / 255];
}
export function trimsOf(wall, year, n) {
  switch (wall) {
    case Material.RedBrick:
      return year < 1875
        ? n < 0.3
          ? 'brick.flemish'
          : 'brick.old'
        : year < 1900
          ? n < 0.55
            ? 'brick.red'
            : n < 0.8
              ? 'brick.old'
              : 'brick.face'
          : year < 1945 && n < 0.5
            ? 'brick.red'
            : 'brick.face';
    case Material.BrownBrick:
      return year > 1900 && year < 1945 && n < 0.3 ? 'brick.iron' : 'brick.brown';
    case Material.BuffBrick:
      return 'brick.buff';
    case Material.WhiteBrick:
      return 'brick.white';
    case Material.PaintedBrick:
      return 'brick.painted';
    case Material.CastIron:
      return 'iron.painted';
    case Material.Limestone:
      return 'stone.ashlar';
    case Material.Brownstone:
      return 'stone.brownstone';
    case Material.Granite:
      return 'stone.granite';
    case Material.Marble:
      return 'stone.marble';
    case Material.Terracotta:
      return 'terracotta';
    case Material.Concrete:
      return year > 1980 ? 'concrete.precast' : 'concrete';
    case Material.Stucco:
      return 'stucco';
    case Material.Glass:
    case Material.Metal:
      return 'panel.metal';
    case Material.Panel:
      return 'panel.stone';
    default:
      return 'brick.red';
  }
}
