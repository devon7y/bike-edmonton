// @ts-nocheck
import { changed, landmarksOf } from './landmarks.ts';

let foundValue;
const foundTable = {
  landmarks: [],
};
let foundNumber = 0;
const foundOf = () => {
  if (!(foundValue && foundNumber === landmarksOf())) {
    foundNumber = landmarksOf();
    foundValue = makeFound();
  }
  return foundValue;
};
export const override = (e) => foundOf().notes.get(e);
export const foundOf2 = (e) => foundOf().fronts.get(e) ?? foundList;
export const foundOf3 = (tx, tz) => foundOf().things.get(tx + ',' + tz) ?? foundList;
export const foundOf4 = (tx, tz) => foundOf().trees.get(tx + ',' + tz) ?? foundList;
export const foundOf5 = (tx, tz) => foundOf().paint.get(tx + ',' + tz) ?? foundList;
export const foundOf6 = (tx, tz) => foundOf().cells.get(tx + ',' + tz) ?? foundTable;
const foundList = [];
function doFound(things, x, z, thing) {
  const i = Math.floor(x / 128) + ',' + Math.floor(z / 128);
  const thing2 = things.get(i);
  if (thing2) {
    thing2.push(thing);
  } else {
    things.set(i, [thing]);
  }
}
function makeFound() {
  const notes = new Map();
  const fronts = new Map();
  const things = new Map();
  const trees = new Map();
  const paint = new Map();
  const cells = new Map();
  const fn = (e, t) => {
    const n = Math.floor(e / 128) + ',' + Math.floor(t / 128);
    let cell = cells.get(n);
    if (!cell) {
      cells.set(
        n,
        (cell = {
          landmarks: [],
        }),
      );
    }
    return cell;
  };
  for (const parse of changed) {
    for (const [key, building] of Object.entries(parse.buildings ?? {})) {
      notes.set(Number(key), {
        ...notes.get(Number(key)),
        ...building,
      });
    }
    for (const front of parse.fronts ?? []) {
      const front2 = fronts.get(front.building);
      if (front2) {
        front2.push(front);
      } else {
        fronts.set(front.building, [front]);
      }
    }
    for (const thing of parse.things ?? []) {
      doFound(things, thing.x, thing.z, thing);
    }
    for (const tree of parse.trees ?? []) {
      doFound(trees, tree[0], tree[1], tree);
    }
    for (const landmark of parse.landmarks ?? []) {
      fn(landmark.x, landmark.z).landmarks.push(landmark);
    }
    for (const thing of parse.paint ?? []) {
      doFound(paint, (thing[0] + thing[2]) / 2, (thing[1] + thing[3]) / 2, thing);
    }
  }
  for (const t of changed) {
    for (const landmark of t.landmarks ?? []) {
      for (const replace of landmark.replaces ?? []) {
        notes.set(replace, {
          ...notes.get(replace),
          gone: true,
        });
      }
    }
  }
  return {
    notes,
    fronts,
    things,
    trees,
    paint,
    cells,
  };
}
