// @ts-nocheck
import '../places/lookup.ts';
import { nearestDock } from '../places/start-places.ts';
import { Carried, Pose } from './pose.ts';
import { data } from '../places/all-data.ts';

const heroPlacesText = 'west-village';
const r = 62;
const heroPlacesNumber = 30;
const heroPlacesNumber2 = 79;
const heroPlacesNumber3 = 42;
const heroPlacesNumber4 = 220;
const heroPlacesNumber5 = 260;
const heroPlacesList = [
  {
    who: 'sveta',
    at: [12.75, 8.9],
    yaw: -138,
    watch: [-6, 4.6],
    with: Carried.Cup,
  },
  {
    who: 'eric',
    at: [13.65, 9.15],
    yaw: -122,
    watch: [-4, 3],
  },
  {
    who: 'luis',
    at: [7, -1.2],
    yaw: 78,
    doing: Pose.Look,
  },
  {
    who: 'michal',
    at: [15.5, -2.3],
    yaw: 110,
    doing: Pose.Phone,
    with: Carried.Phone,
  },
  {
    who: 'miriba',
    at: [36, -1.8],
    way: [[16.8, -1.9]],
    pace: 1.15,
    yaw: -165,
    to: 'michal',
    stays: true,
  },
  {
    who: 'jan',
    at: [14, -1.4],
    way: [[-40, -1.7]],
    pace: 1.25,
  },
  {
    who: 'artessa',
    at: [24, 9.4],
    way: [[-40, 9.3]],
    pace: 1.35,
    with: Carried.Tote,
  },
];
export function heroPlacesOf(ctx, crowd, n) {
  const spot = data.find((buildings) => buildings.id === heroPlacesText)?.spots?.find((spot) => spot.start);
  if (!spot) {
    return null;
  }
  const i = nearestDock(ctx.world.stations, spot.x, spot.z);
  if (!i) {
    return null;
  }
  const list = ctx.options.get('opening')?.split(',');
  const [o, s] = list?.map(Number) ?? [heroPlacesNumber5, heroPlacesNumber4];
  const c = list?.[2]?.split('+') ?? n;
  const l = (heroPlacesNumber2 * Math.PI) / 180;
  const sin = Math.sin(l);
  const cos = -Math.cos(l);
  const fn = (e = 0) => l + (e * Math.PI) / 180;
  const fn2 = ([e, t]) => ({
    x: i.x + sin * e - cos * t,
    z: i.z + cos * e + sin * t,
  });
  const m = (s) => {
    const r = fn2(s.at);
    const i = s.way ? fn2(s.way[0]) : null;
    const body = n.indexOf(s.who);
    const out = heroPlacesList.find((walker) => walker.who === s.to);
    const out2 = s.watch ? fn2(s.watch) : out && fn2(out.at);
    const c = {
      ...r,
      yaw: i ? Math.atan2(i.x - r.x, r.z - i.z) : fn(s.yaw),
      how: 'bring',
      whole: true,
      body,
      seed: 7 + body * 101,
      reach: 0,
      doing: s.doing ?? Pose.Stand,
      pace: s.pace,
      ...(out2
        ? {
            lookX: out2.x,
            lookZ: out2.z,
            gesture: 0.4,
          }
        : {}),
    };
    return {
      s,
      part: crowd.cast(c),
      next: 0,
    };
  };
  let list2 = [];
  let g = true;
  return () => {
    const position = ctx.camera.position;
    const y = position.y - i.y;
    if (y > s || (!list2.length && Math.hypot(position.x - i.x, position.z - i.z) > o)) {
      if (list2.length) {
        for (const walker of list2) {
          walker.part.done = true;
        }
        list2 = [];
        crowd.quiet = null;
      }
    } else {
      if (!list2.length) {
        list2 = heroPlacesList.filter((walker) => n.includes(walker.who) && c.includes(walker.who)).map(m);
        g = false;
        crowd.quiet = {
          x: i.x,
          z: i.z,
          r,
        };
      }
      for (const walker of list2) {
        const { way, stays } = walker.s;
        const walker2 = walker.part.walker;
        if (
          !walker2 ||
          (walker.s.with && (walker2.with |= walker.s.with), !way || y > heroPlacesNumber3 || walker.next >= way.length)
        ) {
          continue;
        }
        const i = fn2(way[walker.next]);
        if (Math.hypot(i.x - walker2.x, i.z - walker2.z) > 1) {
          walker.part.x = i.x;
          walker.part.z = i.z;
        } else if (++walker.next >= way.length) {
          if (stays) {
            walker.part.yaw = fn(walker.s.yaw);
          } else {
            walker.part.done = true;
          }
        }
      }
      if (
        !g &&
        ctx.rider.state === 'riding' &&
        Math.hypot(ctx.rider.at.x - i.x, ctx.rider.at.z - i.z) > heroPlacesNumber
      ) {
        g = true;
        crowd.quiet = null;
      }
    }
  };
}
