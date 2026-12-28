// @ts-nocheck
import { Material, Style, Use } from '../world/schema.ts';
import { tintFor } from '../surfaces/tint-for.ts';

const curtainLooksTable = {
  bronze: 0.25,
  lever: 0.2,
  aluminium: 0.15,
  marble: 0.2,
  strips: 0.15,
  eggcrate: 0.1,
  bands: 0.15,
  mirror: 0.75,
  stoneGrid: 0.25,
  pinstripe: 0.35,
  flush: 0.42,
  fins: 0.35,
  shades: 0.3,
  mosaic: 0.3,
  slabs: 0.3,
  frame: 0.2,
  brickGrid: 0.1,
  masonry: 0,
};
const curtainLooksNumber = 5;
const curtainLooksNumber2 = 6;
const curtainLooksOf = (known, t) => (known >>> (t * 2)) & 3;
const curtainLooksTable2 = {
  grey: [112, 124, 132],
  green: [104, 130, 120],
  blue: [88, 116, 142],
  bronze: [122, 98, 70],
  dark: [62, 68, 74],
  silver: [158, 170, 178],
  teal: [84, 122, 128],
};
const brightnessOf = (rgb) => rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
const panelMetal = (tint, wear = 0.15) => ({
  surface: 'panel.metal',
  tint,
  wear,
});
const dark = panelMetal([44, 42, 40]);
const bronze = panelMetal([66, 52, 40]);
const look = panelMetal([168, 172, 175]);
const pale = panelMetal([206, 208, 206]);
const charcoal = panelMetal([74, 78, 82]);
const curtainLooksTable3 = {
  dark,
  bronze,
  silver: look,
  pale,
  charcoal,
};
const bayOf = (fn, t, n) => t + (n - t) * fn();
const curtainLooksTable4 = {
  'panel.stone': [
    [186, 178, 164],
    [168, 160, 150],
    [150, 132, 122],
    [196, 190, 180],
    [128, 122, 118],
    [172, 148, 136],
  ],
  'panel.metal': [
    [168, 172, 175],
    [120, 126, 130],
    [84, 88, 92],
    [196, 198, 196],
    [98, 84, 70],
  ],
  terracotta: [
    [214, 200, 172],
    [204, 184, 150],
    [222, 216, 202],
  ],
  stucco: [
    [206, 198, 182],
    [190, 184, 172],
  ],
  'brick.painted': [
    [206, 200, 188],
    [176, 172, 166],
  ],
};
const curtainLooksTable5 = {
  'brick.red': [150, 84, 66],
  'brick.face': [146, 76, 58],
  'brick.brown': [112, 82, 66],
  'brick.buff': [193, 162, 127],
  'brick.white': [207, 201, 191],
  'stone.limestone': [200, 183, 167],
  'stone.brownstone': [124, 88, 70],
  'stone.granite': [158, 154, 150],
  'stone.graniteDark': [74, 72, 74],
  'stone.marble': [222, 218, 210],
  'concrete.precast': [186, 180, 168],
};
function makeCurtainLooks(id) {
  let t = (Math.imul(id ^ 2654435769, 2246822507) ^ (id >>> 13)) >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = Math.imul(t ^ (t >>> 15), t | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}
function listCurtainLooks(wallRGB) {
  const brightness = brightnessOf(wallRGB);
  const brightness2 = Math.min(165, Math.max(66, brightness));
  const brightness3 = brightness2 / Math.max(1, brightness);
  return wallRGB.map((e) => Math.round(brightness2 + (e * brightness3 - brightness2) * 0.7));
}
function makeCurtainLooks2(buildings) {
  const fn = makeCurtainLooks(buildings.id ^ 20977);
  const n = buildings.year > 0 && buildings.year < 1945;
  const wear = n ? 0.4 : 0.22;
  const surface =
    {
      [Material.RedBrick]: n ? 'brick.red' : 'brick.face',
      [Material.BrownBrick]: 'brick.brown',
      [Material.BuffBrick]: 'brick.buff',
      [Material.WhiteBrick]: 'brick.white',
      [Material.PaintedBrick]: 'brick.painted',
      [Material.Limestone]: 'stone.limestone',
      [Material.Brownstone]: 'stone.brownstone',
      [Material.Granite]: 'stone.granite',
      [Material.Marble]: 'stone.marble',
      [Material.Terracotta]: 'terracotta',
      [Material.Concrete]: 'concrete.precast',
      [Material.Stucco]: 'stucco',
      [Material.Metal]: 'panel.metal',
      [Material.Panel]: 'panel.stone',
    }[buildings.wall] ?? 'panel.stone';
  const list = curtainLooksTable4[surface];
  let wallRGB =
    curtainLooksOf(buildings.known, curtainLooksNumber2) >= 2
      ? buildings.wallRGB
      : list?.[Math.floor(fn() * list.length)];
  if (!wallRGB) {
    const bay = bayOf(fn, 0.92, 1);
    return {
      surface,
      tint: [255 * bay, 255 * bay * bayOf(fn, 0.97, 1), 255 * bay * bayOf(fn, 0.94, 1)],
      wear,
    };
  }
  const brightness = brightnessOf(wallRGB);
  const brightness2 = Math.min(214, Math.max(52, brightness));
  const brightness3 = brightness2 / Math.max(1, brightness);
  const f = /^brick/.test(surface) ? 0.85 : 0.62;
  wallRGB = wallRGB.map((e) => Math.round(brightness2 + (e * brightness3 - brightness2) * f));
  return {
    surface,
    tint: tintFor(surface, wallRGB[0], wallRGB[1], wallRGB[2]),
    wear,
  };
}
function curtainLooksOf2(buildings, fn) {
  const a =
    buildings.wall === Material.Glass || buildings.wall === Material.Metal || buildings.wall === Material.Unknown;
  const o = curtainLooksOf(buildings.known, curtainLooksNumber) >= 2;
  const s = buildings.use === Use.Homes || buildings.use === Use.HomesOverShops;
  const c = buildings.wall >= Material.RedBrick && buildings.wall <= Material.PaintedBrick;
  const fn2 = (...list) => {
    let n = fn() * list.reduce((sum, point) => sum + point[1], 0);
    for (const [t, r] of list) {
      if ((n -= r) < 0) {
        return t;
      }
    }
    return list[0][0];
  };
  const year =
    buildings.year ||
    (buildings.style === Style.MidcenturyOffice ? 1963 : buildings.style === Style.GlassTower ? 2004 : 1990);
  return buildings.style === Style.MidcenturyOffice || (year >= 1946 && year < 1976 && !s)
    ? a
      ? o && buildings.wallRGB[0] > buildings.wallRGB[2] * 1.4 && brightnessOf(buildings.wallRGB) < 130
        ? 'bronze'
        : fn2(['bronze', 2], ['lever', 2], ['aluminium', 4], ['strips', 2])
      : c
        ? buildings.wall === Material.WhiteBrick
          ? fn2(['bands', 4], ['masonry', 1])
          : fn2(['bands', 2], ['masonry', 2])
        : fn2(['marble', 3], ['strips', 2], ['eggcrate', 3], ['bands', 2])
    : c
      ? year < 1976
        ? 'masonry'
        : fn2(['brickGrid', 3], ['masonry', 1])
      : year < 1996
        ? a
          ? fn2(['mirror', 5], ['bands', 1], ['aluminium', 2])
          : fn2(['stoneGrid', 4], ['bands', 2], ['pinstripe', 2], ['strips', 1])
        : s && (buildings.wall === Material.Limestone || buildings.wall === Material.Marble)
          ? fn2(['stoneGrid', 5], ['frame', 2], ['strips', 1])
          : s
            ? a
              ? fn2(['slabs', 4], ['flush', 4.7], ['mosaic', 0.3])
              : fn2(['frame', 4.2], ['mosaic', 0.3], ['slabs', 2], ['stoneGrid', 1.5])
            : a
              ? fn2(['flush', 4], ['fins', 4], ['shades', 2.8], ['mosaic', 0.2])
              : fn2(['frame', 5], ['mosaic', 0.3], ['pinstripe', 1.5], ['fins', 1.2]);
}
export function makeLook(buildings, settings = {}, wall) {
  const look = curtainLooksOf3(buildings, settings, wall);
  const skin = {
    ...look.skin,
  };
  const { bay, band, storey, top, glass } = settings;
  const look2 = curtainLooksTable3[settings.frame];
  if (look2) {
    skin.bar &&= {
      ...skin.bar,
      look: look2,
    };
    skin.rail &&= {
      ...skin.rail,
      look: look2,
    };
  }
  if (typeof bay == 'number') {
    skin.bay = bay;
    skin.pier &&= {
      ...skin.pier,
      w: (skin.pier.w * bay) / look.skin.bay,
    };
  }
  if (typeof band == 'number' && skin.band) {
    skin.band = {
      ...skin.band,
      h: band,
      below: (skin.band.below * band) / skin.band.h,
    };
  }
  if (typeof glass == 'string') {
    const tint = curtainLooksTable2[glass] ?? glass.split(',').map(Number);
    const tint2 = look.skin.glass.tint ?? curtainLooksTable2.grey;
    skin.glass = {
      ...skin.glass,
      tint,
    };
    if (skin.band?.look === 'glass' && skin.band.tint) {
      skin.band = {
        ...skin.band,
        tint: tint.map((e) => Math.min(235, (e * brightnessOf(skin.band.tint)) / Math.max(1, brightnessOf(tint2)))),
      };
    }
  }
  return {
    ...look,
    skin,
    storey: typeof storey == 'number' ? storey : look.storey,
    top: top ?? look.top,
  };
}
function curtainLooksOf3(buildings, settings, wall) {
  const fn = makeCurtainLooks(buildings.id);
  const o = curtainLooksOf2(buildings, fn);
  const skin = settings.skin ?? o;
  const look2 = wall ?? makeCurtainLooks2(buildings);
  const l = buildings.use === Use.Homes || buildings.use === Use.HomesOverShops || buildings.use === Use.Hotel;
  const u =
    (buildings.wall === Material.Glass || buildings.wall === Material.Metal) &&
    curtainLooksOf(buildings.known, curtainLooksNumber2) >= 1
      ? listCurtainLooks(buildings.wallRGB)
      : null;
  const fn2 = (...list) => {
    const t = curtainLooksTable2[list[Math.floor(fn() * list.length)]];
    const point = u ?? t;
    const bay = bayOf(fn, 0.94, 1.06);
    return [point[0] * bay, point[1] * bay, point[2] * bay].map((e) => Math.round(Math.min(235, e)));
  };
  const room = l ? 'home' : 'office';
  const lit = l ? 0.3 : 0.4;
  const stone =
    buildings.wall === Material.Glass || buildings.wall === Material.Metal || buildings.wall === Material.Unknown
      ? {
          surface: fn() < 0.5 ? 'stone.graniteDark' : 'stone.granite',
          tint: [255, 255, 255],
          wear: 0.12,
        }
      : look2;
  const fn3 = (point, t) => [point[0] * t, point[1] * t, point[2] * t].map(Math.round);
  const g = fn();
  const _ =
    skin === 'bronze' ||
    skin === 'lever' ||
    skin === 'aluminium' ||
    skin === 'marble' ||
    skin === 'eggcrate' ||
    skin === 'strips';
  const v = skin === 'flush' || skin === 'fins' || skin === 'shades' || skin === 'mirror' || skin === 'slabs';
  const lobby =
    settings.lobby ??
    (_
      ? g < 0.25
        ? 'colonnade'
        : g < 0.65
          ? 'posts'
          : 'hall'
      : v
        ? g < 0.65
          ? 'hall'
          : 'posts'
        : g < 0.7
          ? 'cut'
          : 'posts');
  const frame =
    fn() < 0.5
      ? {
          surface: 'stone.graniteDark',
          tint: [255, 255, 255],
          wear: 0.12,
        }
      : fn() < 0.5
        ? {
            surface: 'bronze',
            wear: 0.2,
          }
        : panelMetal([150, 154, 156]);
  const bay = bayOf(fn, 0.8, 1.3);
  const fn4 = (out, storey, top, out2, a = look) => ({
    kind: skin,
    skin: {
      ...out,
      glass: {
        ...out.glass,
        gloss: Math.min(1, curtainLooksTable[skin] * bay),
      },
    },
    storey,
    top,
    lobby: {
      stone,
      metal: curtainLooksTable3[settings.frame] ?? a,
      frame,
      kind: lobby,
    },
    far: {
      wall: out2.wall,
      glass: out.glass.tint ?? curtainLooksTable2.grey,
      share: out2.share,
      upright: out2.upright ?? 0,
    },
  });
  const bay2 = l ? bayOf(fn, 2.95, 3.25) : bayOf(fn, 3.75, 4.05);
  const fn5 = (out) => {
    const tint = out.tint ?? [255, 255, 255];
    const list = curtainLooksTable5[out.surface ?? 'panel.stone'] ?? [250, 250, 250];
    return [0, 1, 2].map((e) => Math.round((tint[e] * list[e]) / 255));
  };
  switch (skin) {
    case 'bronze': {
      const bronze2 = u ?? (fn() < 0.6 ? curtainLooksTable2.bronze : curtainLooksTable2.dark);
      const look = brightnessOf(bronze2) > 80 && bronze2[0] > bronze2[2] ? bronze : dark;
      return fn4(
        {
          bay: bayOf(fn, 1.38, 1.5),
          panes: 1,
          glass: {
            at: 0.12,
            tint: fn3(bronze2, 0.8),
            blinds: 0.45,
            room,
            lit,
          },
          band: {
            h: 1.15,
            below: 0.45,
            at: 0.09,
            look,
          },
          bar: {
            w: 0.09,
            out: 0.2,
            look,
            strong: true,
          },
          rail: {
            h: 0.07,
            out: 0.06,
            look,
          },
          corner: 0.35,
          end: look,
        },
        bay2,
        'louvres',
        {
          wall: fn5(look),
          share: 0.68,
          upright: 0.5,
        },
        look,
      );
    }
    case 'lever': {
      const tint = fn2('green', 'teal', 'blue');
      return fn4(
        {
          bay: bayOf(fn, 1.35, 1.6),
          panes: 1,
          glass: {
            at: 0.06,
            tint,
            blinds: 0.4,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 1.2, 1.5),
            below: 0.5,
            at: 0.05,
            look: 'glass',
            tint: fn3(tint, bayOf(fn, 0.75, 1.15)),
          },
          bar: {
            w: 0.06,
            out: 0.09,
            look,
          },
          rail: {
            h: 0.06,
            out: 0.07,
            look,
          },
          corner: 0.12,
          end: look,
        },
        bay2,
        'louvres',
        {
          wall: fn3(tint, 0.8),
          share: 0.85,
        },
      );
    }
    case 'aluminium': {
      const look2 = fn() < 0.7 ? look : pale;
      const tint = fn2('dark', 'grey', 'green');
      return fn4(
        {
          bay: bayOf(fn, 1.4, 1.7),
          panes: 1,
          glass: {
            at: 0.16,
            tint,
            blinds: 0.5,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 1.1, 1.35),
            below: 0.4,
            at: 0.12,
            look: fn() < 0.5 ? panelMetal([96, 104, 110]) : panelMetal(fn3(tint, 0.8)),
          },
          bar: {
            w: bayOf(fn, 0.1, 0.16),
            out: 0.18,
            look: look2,
            strong: true,
          },
          corner: bayOf(fn, 0.3, 0.9),
          end: look2,
        },
        bay2,
        'louvres',
        {
          wall: [130, 134, 136],
          share: 0.64,
          upright: 0.6,
        },
        look2,
      );
    }
    case 'marble': {
      const bay = bayOf(fn, 0.7, 1.15);
      const bay3 = bayOf(fn, 2.1, 3.1);
      const look =
        buildings.wall === Material.Marble || fn() < 0.4
          ? {
              surface: 'stone.marble',
              tint: [250, 250, 248],
              wear: 0.2,
            }
          : look2;
      return fn4(
        {
          bay: bay3,
          panes: 1,
          glass: {
            at: 0.5,
            tint: fn2('dark', 'bronze'),
            blinds: 0.45,
            room,
            lit,
          },
          band: {
            h: 1.25,
            below: 0.45,
            at: 0.44,
            look: dark,
          },
          pier: {
            w: bay,
            at: 0,
            look,
          },
          corner: bay * bayOf(fn, 0.8, 1.8),
          end: look,
        },
        bay2,
        'blank',
        {
          wall: fn5(look),
          share: 0.4,
          upright: 1,
        },
        dark,
      );
    }
    case 'strips': {
      const bay = bayOf(fn, 1.5, 2.2);
      const w = bay * bayOf(fn, 0.34, 0.5);
      return fn4(
        {
          bay,
          panes: 1,
          glass: {
            at: 0.3,
            tint: fn2('dark', 'grey', 'bronze'),
            blinds: 0.5,
            room,
            lit,
          },
          band: {
            h: 1.3,
            below: 0.5,
            at: 0.26,
            look: panelMetal([88, 88, 88]),
          },
          pier: {
            w,
            at: 0,
            look: look2,
          },
          corner: bayOf(fn, 0.6, 2),
          end: look2,
        },
        bay2,
        'blank',
        {
          wall: fn5(look2),
          share: 0.42,
          upright: 1,
        },
      );
    }
    case 'eggcrate':
      return fn4(
        {
          bay: bayOf(fn, 1.5, 2.1),
          panes: 1,
          glass: {
            at: 0.42,
            tint: fn2('dark', 'grey'),
            blinds: 0.5,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 1.1, 1.4),
            below: 0.4,
            at: 0.05,
            look: look2,
          },
          pier: {
            w: bayOf(fn, 0.36, 0.5),
            at: 0,
            look: look2,
          },
          corner: 0.6,
          end: look2,
        },
        bay2,
        'blank',
        {
          wall: fn5(look2),
          share: 0.46,
          upright: 0.2,
        },
      );
    case 'bands': {
      const bay = bayOf(fn, 1.35, 1.8);
      const look3 = fn() < 0.6 ? look : dark;
      return fn4(
        {
          bay: bayOf(fn, 2.6, 3.2),
          panes: 2,
          glass: {
            at: 0.16,
            tint: fn2('dark', 'grey', 'bronze', 'green'),
            blinds: 0.55,
            room,
            lit,
          },
          band: {
            h: bay,
            below: bay * 0.45,
            at: 0,
            look: look2,
            sill: 0.04,
          },
          bar: {
            w: 0.07,
            out: 0.07,
            look: look3,
            all: true,
          },
          corner: fn() < 0.5 ? bayOf(fn, 0.5, 1.6) : 0.12,
          end: look2,
        },
        Math.max(bay2, l ? 2.9 : 3.6),
        'coping',
        {
          wall: fn5(look2),
          share: 0.52,
          upright: -1,
        },
        look3,
      );
    }
    case 'mirror': {
      const tint = fn2('silver', 'blue', 'grey', 'green', 'bronze');
      const look = fn() < 0.5 ? panelMetal(fn3(tint, 0.6)) : dark;
      return fn4(
        {
          bay: bayOf(fn, 1.45, 1.65),
          panes: 1,
          glass: {
            at: 0.05,
            tint,
            blinds: 0.15,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 1.2, 1.7),
            below: 0.6,
            at: 0.04,
            look: 'glass',
            tint: fn3(tint, bayOf(fn, 0.82, 0.98)),
          },
          bar: {
            w: 0.05,
            out: 0.05,
            look,
          },
          rail: {
            h: 0.05,
            out: 0.045,
            look,
          },
          corner: 0.08,
          end: look,
        },
        bay2,
        fn() < 0.5 ? 'screen' : 'coping',
        {
          wall: fn3(tint, 0.9),
          share: 0.96,
        },
        look,
      );
    }
    case 'stoneGrid': {
      const bay = bayOf(fn, 1.55, 3);
      const w = bay * bayOf(fn, 0.36, 0.5);
      const look = fn() < 0.5 ? dark : bronze;
      return fn4(
        {
          bay,
          panes: bay > 2.3 ? 2 : 1,
          glass: {
            at: 0.2,
            tint: fn2('dark', 'grey', 'green'),
            blinds: 0.4,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 1.45, 1.9),
            below: 0.7,
            at: 0.015,
            look: look2,
          },
          belt:
            fn() < 0.5
              ? {
                  every: Math.round(bayOf(fn, 4, 12)),
                  h: 1.7,
                  look: {
                    ...look2,
                    wear: 0.35,
                  },
                }
              : undefined,
          pier: {
            w,
            at: 0,
            look: look2,
            nth: fn() < 0.4 ? 4 : undefined,
            wide: w * 1.9,
          },
          bar: {
            w: 0.06,
            out: 0.05,
            look,
          },
          corner: w * bayOf(fn, 0.8, 2),
          end: look2,
        },
        bay2,
        'blank',
        {
          wall: fn5(look2),
          share: 0.36,
        },
        look,
      );
    }
    case 'pinstripe': {
      const bay = bayOf(fn, 2.6, 3.4);
      const tint = fn2('grey', 'blue', 'dark');
      return fn4(
        {
          bay,
          panes: 2,
          glass: {
            at: 0.1,
            tint,
            blinds: 0.3,
            room,
            lit,
          },
          band: {
            h: 1.3,
            below: 0.5,
            at: 0.07,
            look: 'glass',
            tint: fn3(tint, 0.7),
          },
          pier: {
            w: bay * bayOf(fn, 0.22, 0.36),
            at: 0,
            look: look2,
            nth: 3,
            wide: bay * 0.5,
          },
          bar: {
            w: 0.06,
            out: 0.06,
            look,
          },
          corner: 0.9,
          end: look2,
        },
        bay2,
        'screen',
        {
          wall: fn5(look2),
          share: 0.66,
          upright: 1,
        },
      );
    }
    case 'flush': {
      const tint = fn2('grey', 'blue', 'teal', 'silver', 'green');
      const look2 = fn() < 0.5 ? look : charcoal;
      return fn4(
        {
          bay: bayOf(fn, 1.45, 1.6),
          panes: 1,
          glass: {
            at: 0.05,
            tint,
            blinds: 0.3,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 0.6, 1.1),
            below: 0.55,
            at: 0.045,
            look: 'glass',
            tint: fn() < 0.5 ? fn3(tint, 0.72) : [tint[0] * 0.5 + 92, tint[1] * 0.5 + 96, tint[2] * 0.5 + 98],
          },
          bar: {
            w: 0.045,
            out: 0.035,
            look: look2,
          },
          rail: {
            h: 0.04,
            out: 0.035,
            look: look2,
          },
          corner: 0.06,
          end: look2,
        },
        bay2,
        'screen',
        {
          wall: fn3(tint, 0.85),
          share: 0.95,
        },
        look2,
      );
    }
    case 'fins': {
      const tint = fn2('grey', 'blue', 'teal', 'dark');
      const look = fn() < 0.55 ? pale : fn() < 0.5 ? bronze : charcoal;
      return fn4(
        {
          bay: bayOf(fn, 1.4, 1.6),
          panes: 1,
          glass: {
            at: 0.06,
            tint,
            blinds: 0.3,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 0.7, 1.1),
            below: 0.5,
            at: 0.05,
            look: 'glass',
            tint: fn3(tint, 0.7),
          },
          bar: {
            w: bayOf(fn, 0.05, 0.09),
            out: bayOf(fn, 0.28, 0.5),
            look,
            strong: true,
          },
          rail: {
            h: 0.05,
            out: 0.05,
            look,
          },
          corner: 0.1,
          end: look,
        },
        bay2,
        'screen',
        {
          wall: fn3(fn5(look), 0.8),
          share: 0.78,
          upright: 0.7,
        },
        look,
      );
    }
    case 'shades': {
      const tint = fn2('grey', 'green', 'blue');
      const look2 = fn() < 0.7 ? pale : look;
      return fn4(
        {
          bay: bayOf(fn, 1.45, 1.7),
          panes: 1,
          glass: {
            at: 0.06,
            tint,
            blinds: 0.3,
            room,
            lit,
          },
          band: {
            h: 0.8,
            below: 0.45,
            at: 0.05,
            look: 'glass',
            tint: fn3(tint, 0.75),
          },
          bar: {
            w: 0.05,
            out: 0.06,
            look: look2,
          },
          rail: {
            h: bayOf(fn, 0.2, 0.34),
            out: bayOf(fn, 0.25, 0.5),
            look: look2,
          },
          corner: 0.1,
          end: look2,
        },
        bay2,
        'louvres',
        {
          wall: fn5(look2),
          share: 0.8,
          upright: -1,
        },
        look2,
      );
    }
    case 'mosaic': {
      const tint = fn2('grey', 'blue', 'dark');
      const look = buildings.wall === Material.Glass ? charcoal : look2;
      return fn4(
        {
          bay: bayOf(fn, 1.1, 1.45),
          panes: 1,
          glass: {
            at: 0.08,
            tint,
            blinds: 0.35,
            room,
            lit,
          },
          band: {
            h: bayOf(fn, 0.45, 0.7),
            below: 0.3,
            at: 0.02,
            look,
          },
          patches: {
            share: bayOf(fn, 0.28, 0.46),
            look,
            group: fn() < 0.3 ? 2 : 1,
          },
          bar: {
            w: 0.05,
            out: 0.05,
            look: charcoal,
          },
          corner: bayOf(fn, 0.15, 0.7),
          end: look,
        },
        bay2,
        'coping',
        {
          wall: fn5(look),
          share: 0.55,
        },
        charcoal,
      );
    }
    case 'slabs': {
      const tint = fn2('grey', 'blue', 'teal', 'green');
      const look3 =
        buildings.wall === Material.Glass || buildings.wall === Material.Metal
          ? {
              surface: 'concrete.precast',
              tint: [236, 238, 238],
              wear: 0.25,
            }
          : look2;
      const look4 = fn() < 0.6 ? look : charcoal;
      return fn4(
        {
          bay: bayOf(fn, 3.4, 5.2),
          panes: 4,
          glass: {
            at: 0.1,
            tint,
            blinds: 0.5,
            room,
            lit,
            rooms: 4,
          },
          band: {
            h: bayOf(fn, 0.24, 0.4),
            below: 0.22,
            at: 0,
            look: look3,
          },
          pier:
            fn() < 0.6
              ? {
                  w: bayOf(fn, 0.4, 0.9),
                  at: 0.03,
                  look: look3,
                }
              : undefined,
          bar: {
            w: 0.05,
            out: 0.05,
            look: look4,
            all: true,
          },
          corner: 0.1,
          end: look4,
          balcony:
            l || fn() < 0.6
              ? {
                  every: fn() < 0.5 ? 2 : 3,
                  w: bayOf(fn, 3, 4.4),
                  out: bayOf(fn, 1.3, 1.7),
                  kind: fn() < 0.65 ? 'glass' : 'bars',
                  look: look3,
                }
              : undefined,
        },
        Math.min(bay2, 3.3),
        'louvres',
        {
          wall: fn5(look3),
          share: 0.76,
          upright: -0.4,
        },
        look4,
      );
    }
    case 'frame': {
      const bay = bayOf(fn, 2.9, 4.2);
      const bay3 = bayOf(fn, 0.45, 0.9);
      const look = fn() < 0.65 ? charcoal : bronze;
      const bay4 = bayOf(fn, 0.22, 0.4);
      return fn4(
        {
          bay,
          panes: fn() < 0.5 ? 2 : 3,
          glass: {
            at: bay4,
            tint: fn2('grey', 'dark', 'grey'),
            blinds: 0.4,
            room,
            lit,
            rooms: bay,
          },
          band: {
            h: bayOf(fn, 0.5, 0.8),
            below: 0.45,
            at: 0.015,
            look: look2,
          },
          pier: {
            w: bay3,
            at: 0,
            look: look2,
          },
          bar: {
            w: 0.07,
            out: 0.05,
            look,
            all: true,
          },
          corner: bay3,
          end: look2,
        },
        bay2,
        'coping',
        {
          wall: fn5(look2),
          share: 0.66,
        },
        look,
      );
    }
    case 'brickGrid': {
      const bay = bayOf(fn, 2.8, 3.8);
      const w = bay * bayOf(fn, 0.36, 0.5);
      const look = fn() < 0.5 ? charcoal : pale;
      return fn4(
        {
          bay,
          panes: 2,
          glass: {
            at: 0.14,
            tint: fn2('grey', 'dark'),
            blinds: 0.5,
            room,
            lit,
            rooms: bay,
          },
          band: {
            h: bayOf(fn, 1, 1.35),
            below: 0.45,
            at: 0.012,
            look: look2,
          },
          belt:
            fn() < 0.6
              ? {
                  every: Math.round(bayOf(fn, 3, 8)),
                  h: 1.2,
                  look: {
                    surface: 'concrete.precast',
                    tint: [246, 240, 228],
                    wear: 0.3,
                  },
                }
              : undefined,
          pier: {
            w,
            at: 0,
            look: look2,
          },
          bar: {
            w: 0.07,
            out: 0.05,
            look,
            all: true,
          },
          corner: w * bayOf(fn, 0.7, 1.4),
          end: look2,
        },
        l ? bay2 : 3.3,
        'coping',
        {
          wall: fn5(look2),
          share: 0.38,
        },
        look,
      );
    }
    default: {
      const bay = bayOf(fn, 3, 4.2);
      const w = bay * bayOf(fn, 0.42, 0.55);
      const look3 = fn() < 0.7 ? look : pale;
      return fn4(
        {
          bay,
          panes: fn() < 0.5 ? 2 : 3,
          glass: {
            at: 0.12,
            tint: [150, 158, 160],
            blinds: 0.6,
            room,
            lit,
            rooms: bay,
          },
          band: {
            h: bayOf(fn, 1.25, 1.5),
            below: 0.5,
            at: 0.01,
            look: look2,
            sill: 0.03,
          },
          pier: {
            w,
            at: 0,
            look: look2,
          },
          bar: {
            w: 0.07,
            out: 0.05,
            look: look3,
            all: true,
          },
          corner: w * 0.8,
          end: look2,
          balcony:
            l && fn() < 0.45
              ? {
                  every: 4,
                  w: 3.6,
                  out: 1.4,
                  kind: fn() < 0.6 ? 'bars' : 'solid',
                  look: look2,
                }
              : undefined,
        },
        l ? 2.9 : 3.5,
        'coping',
        {
          wall: fn5(look2),
          share: 0.33,
        },
        look3,
      );
    }
  }
}
