// @ts-nocheck
import { data } from './all-data.ts';
import { doGaps } from './gaps.ts';
import { edmontonPlots } from './edmonton.ts';

let lookupValue;
const lookupOf = (rock, x0, z0, x0_2, z0_2) => rock.x0 < x0_2 && rock.x1 > x0 && rock.z0 < z0_2 && rock.z1 > z0;
const lookupOf2 = () => (lookupValue ??= makeLookup2());
export const lookupOf3 = (tx, tz) => lookupOf2().stays.get(tx + ',' + tz) ?? lookupList;
const lookupList = [];
export const lookupOf4 = (x, z) => lookupOf2().pits.some((pit) => lookupOf7(pit, x, z));
export const lookupOf5 = (e) => lookupOf2().plots.get(e);
export const lookupOf6 = (x, z, n) =>
  lookupOf2().paved.find((pit) => n <= (pit.share ?? 1) && lookupOf7(pit, x, z))?.surface;
export const listLookup = (x0, z0, x0_2, z0_2) =>
  lookupOf2().rocks.filter((rock) => lookupOf(rock, x0, z0, x0_2, z0_2));
doGaps(() => ({
  without: data.flatMap((e) => e.without ?? []),
  rocks: data.flatMap((e) => e.rocks ?? []),
}));
function makeLookup(outline) {
  let x0 = Infinity;
  let z0 = Infinity;
  let x1 = -1 / 0;
  let z1 = -1 / 0;
  for (const [a, o] of outline) {
    x0 = Math.min(x0, a);
    x1 = Math.max(x1, a);
    z0 = Math.min(z0, o);
    z1 = Math.max(z1, o);
  }
  return {
    outline,
    x0,
    x1,
    z0,
    z1,
  };
}
export function lookupOf7(pit, x, z) {
  if (!(x > pit.x0 && x < pit.x1 && z > pit.z0 && z < pit.z1)) {
    return false;
  }
  const { outline } = pit;
  let i = false;
  for (let e = 0, count = outline.length - 1; e < outline.length; count = e++) {
    const [o, s] = outline[e];
    const [c, l] = outline[count];
    if (s > z != l > z && x < ((c - o) * (z - s)) / (l - s) + o) {
      i = !i;
    }
  }
  return i;
}
function makeLookup2() {
  const stays = new Map();
  for (const t of data) {
    for (const stay of t.stays ?? []) {
      const t = Math.floor(stay.x / 128) + ',' + Math.floor(stay.z / 128);
      const stay2 = stays.get(t);
      if (stay2) {
        stay2.push(stay);
      } else {
        stays.set(t, [stay]);
      }
    }
  }
  return {
    stays,
    grounds: data.map((inlay) => makeLookup(inlay.outline)),
    plots: new Map(Object.entries(edmontonPlots).map(([e, t]) => [Number(e), t.flat()])),
    pits: data.flatMap((e) => e.pits ?? []).map((inlay) => makeLookup(inlay.outline)),
    paved: data
      .flatMap((e) => e.paving ?? [])
      .map((inlay) => ({
        ...inlay,
        ...makeLookup(inlay.outline),
      })),
    woods: data.flatMap((e) => e.woods ?? []).map(makeLookup),
    rocks: data.flatMap((e) => e.rocks ?? []).map(makeLookup),
  };
}
export function lookupOf8(x, z) {
  const index = lookupOf2().grounds.findIndex((ground) => lookupOf7(ground, x, z));
  return index < 0 ? undefined : data[index];
}
export function lookupOf9(x0, z0, x0_2, z0_2) {
  const woods = lookupOf2().woods.filter((wood) => lookupOf(wood, x0, z0, x0_2, z0_2));
  return woods.length ? (x, z) => woods.some((wood) => lookupOf7(wood, x, z)) : null;
}
export { data as places } from './all-data.ts';
