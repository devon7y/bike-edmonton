// @ts-nocheck
import { brighten, fromOf, mix, surfaceSpec } from './trims.ts';
import { doLooks2 } from '../looks.ts';
import { brightnessOf, makeGlass2 } from './glass.ts';
import { baysNumber, baysOf, drawBays, makeBays } from './bays.ts';
import {
  castIronOf,
  drawCastIron,
  drawCastIron2,
  drawCastIron5,
  makeCastIron,
  makeCastIron2,
  makeCastIron3,
  makeCastIron4,
} from './cast-iron.ts';

const loftsOf = (override) => (override.tile.data.t.buildings.known[override.i] >> 12) & 3;
const loftsOf2 = (override) => /^(stone|terracotta|concrete|stucco)/.test(override.wall.surface ?? '');
const loftsOf3 = (override) => Math.max(1, override.levels.length - 1);
const randomOf = (override) => (override.parts > 1 ? override.whole0('design') : override.together('design'));
const loftsOf4 = (override) =>
  override.sides.reduce((sum, side) => (side.main ? side.length : sum), Math.min(override.width, override.depth));
const loftsList = [
  [72, 66, 58],
  [58, 62, 58],
  [96, 70, 54],
  [44, 44, 44],
];
const frontCastiron = (tier, side, out) => {
  const side2 = makeGlass2(tier, side);
  const made = tier.own.made;
  const look =
    made.kind !== 'iron' && made.kind !== 'palace' && made.d.pier > side2.w * 0.16 && side2.w >= 1.9
      ? {
          ...made,
          d: {
            ...made.d,
            pier: side2.w * 0.16,
          },
        }
      : made;
  if (tier.roof - side.start < 0.4) {
    out.wall(0, side.length, side.start, tier.roof, []);
  } else {
    switch (look.kind) {
      case 'iron':
        return drawBays(out, side2, look.d);
      case 'palace':
        return drawCastIron(out, side2, look.d);
      case 'brick':
        return drawCastIron2(out, side2, look.d);
      case 'tall':
        return drawCastIron5(out, side2, look.d);
      default:
        return castIronOf(out, side2, look.d);
    }
  }
};
export const styles = [
  {
    name: 'CastIron',
    also: ['iron'],
    plan: planCastiron,
    front: frontCastiron,
  },
  {
    name: 'Loft',
    plan: planLoft,
    front: frontCastiron,
  },
  {
    name: 'Warehouse',
    plan: planLoft,
    front: frontCastiron,
  },
  {
    name: 'PrewarOffice',
    also: ['office'],
    plan: planPrewaroffice,
    front: frontCastiron,
  },
  {
    name: 'Infill',
    also: ['Commercial', 'taxpayer', 'Unknown'],
    plan: planInfill,
    front: frontCastiron,
  },
];
function loftsOf5(override, t) {
  const front = {
    ...t,
  };
  const r = {
    ...override.settings,
  };
  if ('heads' in front && r.head) {
    r.heads = r.head;
  }
  if ('frame' in front && r.order) {
    r.frame ??= 'order';
  }
  if (typeof front.crown == 'string' && r.deco === true) {
    r.crown ??= 'deco';
    r.ribs ??= true;
  }
  if (front.top && r.crown) {
    r.top ??= r.crown === 'cornice' ? 'metal' : 'corbel';
  }
  for (const [key, value] of Object.entries(r)) {
    if (Array.isArray(front[key])) {
      if (typeof value == 'string') {
        front[key] = value.split(' ').map((e) => (isNaN(Number(e)) ? e : Number(e)));
      }
    } else if (key in front && typeof value == typeof front[key]) {
      front[key] = value;
    }
  }
  return front;
}
function doLofts(override, made, glazed, high) {
  override.own.made = made;
  override.own.glazed = glazed;
  override.cornice = true;
  doLooks2(override, loftsOf3(override), override.notes.groundFloor ?? override.levels[1] ?? 4.5, high);
}
function planCastiron(override) {
  const random = randomOf(override);
  const tint = override.notes.tint
    ? [...override.notes.tint]
    : loftsOf(override) > 1
      ? fromOf(override.wall)
      : baysOf(random);
  if (override.settings.kind === 'palace') {
    override.wall = {
      surface: 'iron.painted',
      tint,
      wear: 0.35,
    };
    override.trim = {
      surface: 'iron.painted',
      tint: mix(tint, [236, 232, 222], 0.2),
      wear: 0.35,
    };
    const d = loftsOf5(override, {
      ...makeCastIron(random, loftsOf4(override), loftsOf3(override), override.wall, override.trim, tint),
      frame: 'order',
    });
    doLofts(
      override,
      {
        kind: 'palace',
        d,
      },
      0.4,
      Math.max(0.35, d.crown - 0.3),
    );
    return;
  }
  const d = loftsOf5(override, makeBays(random, loftsOf4(override), loftsOf3(override), override.year, tint));
  override.wall = {
    surface: 'iron.painted',
    tint: d.colour,
    wear: d.wear,
  };
  override.trim = override.wall;
  override.frame = {
    surface: 'wood.painted',
    tint: d.sash,
    wear: d.wear,
  };
  override.back = surfaceSpec('brick.old', mix([128, 82, 66], [112, 92, 78], random()), 0.65);
  doLofts(
    override,
    {
      kind: 'iron',
      d,
    },
    0.5,
    Math.max(0.3, d.crown - baysNumber),
  );
}
function planLoft(override) {
  const random = randomOf(override);
  const n = loftsOf3(override);
  const r = loftsOf4(override);
  const from = fromOf(override.wall);
  const settings = override.settings;
  const kind =
    settings.kind ??
    (settings.arcade !== undefined || settings.top || settings.attic
      ? 'brick'
      : settings.crown || settings.lights || settings.baseRows || settings.deco === true
        ? 'tall'
        : '');
  if (kind === 'tall' || (!kind && (n > 7 || (override.year > 1903 && n > 5)))) {
    doLofts2(override, false);
    return;
  }
  if (kind === 'palace' || (!kind && override.style.toLowerCase() !== 'warehouse' && loftsOf2(override))) {
    const surface =
      override.notes.surface ??
      (random.chance(0.45) ? 'stone.marble' : random.chance(0.8) ? 'stone.limestone' : 'stone.sandstone');
    override.wall = surfaceSpec(
      /brownstone|granite|terracotta|stucco/.test(override.wall.surface ?? '') ? override.wall.surface : surface,
      mix(from, [206, 200, 188], 0.25),
      override.wall.wear,
    );
    override.trim = surfaceSpec(
      'stone.limestone',
      mix(fromOf(override.wall), [222, 214, 198], random.between(0.1, 0.5)),
      (override.wall.wear ?? 0.4) + 0.05,
    );
    const d = loftsOf5(
      override,
      makeCastIron(
        random,
        r,
        n,
        override.wall,
        override.trim,
        random.chance(0.75) ? brighten(fromOf(override.wall), random.between(0.86, 1.04)) : random.choose(loftsList),
      ),
    );
    doLofts(
      override,
      {
        kind: 'palace',
        d,
      },
      0.34,
      Math.max(0.35, d.crown - 0.3),
    );
    return;
  }
  const trim = random.chance(0.3)
    ? surfaceSpec('stone.brownstone', [124, 90, 72], 0.5)
    : random.chance(0.3)
      ? surfaceSpec('terracotta', mix(from, [150, 84, 60], 0.5), 0.4)
      : surfaceSpec('stone.limestone', mix(fromOf(override.trim), [184, 176, 160], 0.5), 0.5);
  override.trim = trim;
  const d = loftsOf5(
    override,
    makeCastIron2(
      random,
      r,
      n,
      override.year,
      override.wall,
      trim,
      random.chance(0.3) ? brighten(from, 0.9) : random.choose(loftsList),
      override.style.toLowerCase() === 'warehouse',
    ),
  );
  doLofts(
    override,
    {
      kind: 'brick',
      d,
    },
    0.34,
    Math.max(0.35, d.crown - 0.15),
  );
}
function doLofts2(override, t) {
  const random = randomOf(override);
  const r = loftsOf3(override);
  const from = fromOf(override.wall);
  const a = brightnessOf(from) > 0.62;
  const surfaceSpec2 = surfaceSpec(
    random.chance(0.7) ? 'stone.ashlar' : random.chance(0.6) ? 'stone.limestone' : 'terracotta',
    a ? mix(from, [206, 198, 180], 0.5) : mix([200, 183, 167], from, 0.15),
    0.4,
  );
  const settings = override.settings;
  const fn = (text) => (typeof text == 'string' && text.includes(',') ? text.split(',').map(Number) : undefined);
  const trim =
    settings.foot === 'wall'
      ? override.wall
      : override.notes.trim || settings.foot
        ? surfaceSpec(
            settings.foot ?? surfaceSpec2.surface,
            override.notes.trim ? [...override.notes.trim] : fromOf(surfaceSpec2),
            surfaceSpec2.wear,
          )
        : surfaceSpec2;
  override.trim = trim;
  const d = loftsOf5(override, makeCastIron3(random, loftsOf4(override), r, override.year, override.wall, trim, t));
  const tint = fn(settings.spandrel);
  const frame = fn(settings.sash);
  if (tint) {
    d.spandrel = {
      surface: 'steel.painted',
      tint,
      wear: 0.45,
    };
  } else if (settings.spandrel === 'wall') {
    d.spandrel = override.wall;
  } else if (settings.spandrel === 'foot') {
    d.spandrel = trim;
  }
  if (frame) {
    d.frame = frame;
  }
  if (d.baseRows) {
    override.own.foot = d.base;
  }
  doLofts(
    override,
    {
      kind: 'tall',
      d,
    },
    t ? 0.32 : 0.42,
    Math.min(1, Math.max(0.5, d.high * 0.5)),
  );
}
function planPrewaroffice(override) {
  if (loftsOf3(override) < 4 && override.foot < 1 && !override.settings.crown) {
    planInfill(override);
  } else {
    doLofts2(override, true);
  }
}
function planInfill(override) {
  const random = randomOf(override);
  override.trim =
    brightnessOf(fromOf(override.wall)) > 0.6
      ? surfaceSpec('concrete.precast', brighten(fromOf(override.wall), 0.92), 0.45)
      : surfaceSpec('stone.limestone', [182, 174, 158], 0.5);
  if (/metal|stone\.ashlar/.test(override.wall.surface ?? '') && override.year < 1960) {
    override.wall = surfaceSpec('stucco', fromOf(override.wall), 0.5);
  }
  doLofts(
    override,
    {
      kind: 'plain',
      d: loftsOf5(
        override,
        makeCastIron4(
          random,
          loftsOf4(override),
          loftsOf3(override),
          override.year,
          override.wall,
          override.trim,
          override.use === 3,
        ),
      ),
    },
    0.25,
    0.7,
  );
}
