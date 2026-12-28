// @ts-nocheck
const lookTable = {
  'brick.painted': [206, 200, 188],
  'brick.glazed': [226, 224, 214],
  terracotta: [214, 198, 170],
  stucco: [208, 200, 184],
  'iron.painted': [38, 40, 40],
  'steel.painted': [92, 98, 100],
  'panel.metal': [142, 146, 148],
  'panel.stone': [178, 172, 160],
  'paint.gloss': [32, 34, 34],
  'paint.matt': [196, 192, 182],
  plastic: [120, 122, 124],
  'wood.painted': [44, 40, 36],
  canvas: [54, 74, 58],
  'tile.subway': [232, 230, 220],
  'tile.mosaic': [196, 186, 160],
  cloth: [120, 120, 126],
};
const tint = [255, 255, 255];
export const look = {
  surface: 'stone.limestone',
  tint,
  wear: 0.35,
  gloss: 0,
};
export function makeLook(look, surface) {
  if (typeof surface == 'string') {
    return {
      surface,
      tint: lookTable[surface] ?? tint,
      wear: look.wear,
      gloss: 0,
    };
  }
  const surface2 = surface.surface;
  return {
    surface: surface2 ?? look.surface,
    tint: surface.tint ?? (surface2 ? (lookTable[surface2] ?? tint) : look.tint),
    wear: surface.wear ?? look.wear,
    gloss: surface.gloss ?? (surface2 ? 0 : look.gloss),
  };
}
