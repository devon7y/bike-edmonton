// @ts-nocheck
import { doGroceries, draw, draw2, drawGroceries, drawGroceries2, drawGroceries4, keys } from './groceries.ts';
import {
  draw as draw4,
  draw2 as draw2_2,
  draw3,
  drawMannequins,
  drawMannequins2,
  mannequinsList,
} from './mannequins.ts';
import { doPictures, picturesList } from './pictures.ts';
import {
  doFlowers,
  doFlowers2,
  doFlowers3,
  doFlowers4,
  doFlowers5,
  draw as draw5,
  draw2 as draw2_3,
  draw3 as draw3_2,
  draw4 as draw4_2,
  draw5 as draw5_2,
  draw6,
  draw7,
  draw8,
  drawFlowers10,
  drawFlowers11,
  drawFlowers12,
  drawFlowers13,
  drawFlowers3,
  drawFlowers4,
  drawFlowers5,
  drawFlowers6,
  drawFlowers7,
  drawFlowers8,
  drawFlowers9,
  flowersValue,
} from './flowers.ts';
import { drawEaselParts4, drawEaselParts5, easelPartsTable } from '../../props/clutter/easel-parts.ts';
import { ironworkTable } from '../../props/clutter/ironwork.ts';

const allList = [13, 42];
const to = [16, 55];
const to2 = [22, 80];
const makeDucks = (draw, to = allList) => ({
  draw,
  to,
});
const makeStand = (draw, to = to2) => ({
  draw,
  to,
  outside: true,
});
const allTable = {
  jewels: [30, 32, 44],
  sweets: [96, 60, 44],
  cakes: [244, 240, 232],
  pastries: [236, 226, 206],
  polish: [250, 236, 238],
  china: [90, 110, 120],
};
const allTable2 = {
  grocer: ['packets', 'tins', 'packets', 'drinks', 'jars'],
  chemist: ['boxes', 'pots', 'boxes', 'pots', 'boxes'],
  books: ['books'],
  wine: ['bottles', 'spirits'],
  jars: ['jars'],
  shoes: ['shoes'],
  bags: ['bags', 'shoes', 'bags', 'hats'],
  iron: ['tins', 'boxes', 'paint', 'packets', 'boxes'],
  gifts: ['souvenirs', 'toys', 'china', 'souvenirs', 'boxes'],
  pans: ['pans', 'china'],
  paint: ['paint'],
  records: ['records'],
};
export const allTable3 = {};
for (const key of Object.keys(easelPartsTable)) {
  for (let i = 0; i < 2; i++) {
    allTable3['steps.' + key + '.' + i] = makeDucks((out, random) =>
      drawEaselParts4(
        out,
        key,
        random,
        allTable[key]
          ? {
              surface: 'cloth',
              tint: allTable[key],
            }
          : {
              surface: 'paint.matt',
              tint: [228, 224, 214],
              wear: 0.1,
            },
      ),
    );
  }
}
for (const [key, value] of Object.entries(allTable2)) {
  for (let i = 0; i < 3; i++) {
    allTable3['case.' + key + '.' + i] = makeDucks(
      (out, random) =>
        drawEaselParts5(
          out,
          [...value.slice(i % value.length), ...value.slice(0, i % value.length)],
          random,
          key === 'books' || key === 'wine' || key === 'jars'
            ? {
                surface: 'wood.varnished',
                wear: 0.2,
              }
            : {
                surface: 'paint.matt',
                tint: [226, 224, 216],
                wear: 0.2,
              },
          1,
          2.05,
          value.includes('records') || value.includes('bags') ? 4 : 5,
        ),
      to,
    );
  }
}
mannequinsList.forEach((e, index) => {
  allTable3['figure.' + index] = makeDucks((out, random) => drawMannequins(out, e, random), to);
});
for (const key of keys) {
  allTable3['crate.' + key] = makeStand((out, random) => drawGroceries(out, key, random), [12, 70]);
  allTable3['in.crate.' + key] = makeDucks((out, random) => drawGroceries(out, key, random));
}
for (const e of ['pizza', 'meat', 'fish', 'ices', 'bread', 'deli']) {
  allTable3['counter.' + e] = makeDucks((out, random) => drawGroceries2(out, e, random));
}
for (let i = 0; i < 4; i++) {
  allTable3['plant.' + i] = makeDucks((out, random) => drawFlowers3(out, i, random), [16, 60]);
}
flowersValue.forEach((e, index) => {
  allTable3['bucket.' + index] = makeStand((out, random) => drawFlowers4(out, e, random), [15, 70]);
  allTable3['in.bucket.' + index] = makeDucks((out, random) => drawFlowers4(out, e, random));
});
for (let i = 0; i < 5; i++) {
  allTable3['picture.' + i] = makeDucks(
    (out, random) => doFlowers5(out, [0.9, 1.3, 0.7, 1, 1.5][i], [1.2, 0.95, 0.9, 1.5, 1.1][i], random),
    to,
  );
}
for (const e of picturesList) {
  for (let i = 0; i < 3; i++) {
    allTable3['art.' + e.name + '.' + i] = makeDucks((edge, random) => doPictures(edge, e.name, i, random), [16, 60]);
  }
}
const allList2 = [
  [130, 28, 30],
  [34, 70, 54],
  [30, 32, 34],
  [196, 196, 190],
];
[
  [150, 60, 44],
  [60, 84, 80],
  [196, 180, 150],
  [70, 74, 90],
].forEach((tint, index) => {
  allTable3['chair.' + index] = makeDucks((out) => drawFlowers5(out, 1, tint));
  allTable3['bistro.' + index] = makeStand((out) => drawFlowers5(out, 0, allList2[index]), to2);
});
Object.assign(allTable3, {
  stand: makeStand((out) => doGroceries(out)),
  ice: makeStand((out) => drawGroceries4(out), [30, 80]),
  'out.rail': makeStand((out, random) => drawMannequins2(out, random), [16, 60]),
  'out.shirts': makeStand(draw3, [18, 60]),
  'out.tools': makeStand(draw7, [16, 60]),
  ducks: makeDucks(draw),
  hams: makeDucks(draw2),
  rail: makeDucks((out, random) => drawMannequins2(out, random), [16, 60]),
  bagged: makeDucks((out, random) => drawMannequins2(out, random, true)),
  piles: makeDucks(draw4),
  bolts: makeDucks(draw2_2),
  shirts: makeDucks(draw3, [18, 60]),
  vase: makeDucks(draw5),
  sofa: makeDucks((out) => drawFlowers5(out, 2, [110, 116, 112])),
  table: makeStand((out, random) => drawFlowers6(out, random), [18, 70]),
  laid: makeDucks((out, random) => drawFlowers6(out, random, true)),
  'lamp.floor': makeDucks((out, random) => drawFlowers7(out, 0, random)),
  'lamp.table': makeDucks((out, random) => drawFlowers7(out, 1, random)),
  'lamp.hang': makeDucks((out, random) => drawFlowers7(out, 2, random)),
  lantern: makeDucks((out) => drawFlowers8(out)),
  cat: makeDucks((out) => drawFlowers9(out)),
  washers: makeDucks((out) => drawFlowers10(out)),
  machine: makeDucks((out) => drawFlowers11(out)),
  stools: makeDucks((out) => doFlowers(out)),
  barber: makeDucks((out) => doFlowers2(out)),
  screens: makeDucks((out) => drawFlowers12(out)),
  weights: makeDucks((out) => doFlowers3(out)),
  guitars: makeDucks(draw2_3),
  luggage: makeDucks(draw3_2, [16, 60]),
  balls: makeDucks(draw4_2),
  rugs: makeDucks(draw5_2),
  bed: makeDucks((out) => doFlowers4(out)),
  sculpture: makeDucks(draw6),
  tools: makeDucks(draw7, [16, 60]),
  tiles: makeDucks(draw8),
  teller: makeDucks((out) => drawFlowers13(out)),
  ...Object.fromEntries(
    Object.entries(ironworkTable).map(([e, t]) => [
      e,
      {
        ...t,
        outside: true,
      },
    ]),
  ),
});
