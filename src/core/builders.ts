// @ts-nocheck
import * as buildings from '../buildings/builder.ts';
import * as cars from '../cars/builder.ts';
import * as sight from './sight/builder.ts';
import * as green from '../green/builder.ts';
import * as trees from '../green/trees/builder.ts';
import * as lines from '../people/lines/builder.ts';
import * as places from '../places/builder.ts';
import * as props from '../props/builder.ts';
import * as clutter from '../props/clutter/builder.ts';
import * as shops from '../shops/builder.ts';
import * as sound from '../sound/builder.ts';
import * as bridges from '../spans/elsewhere/builder.ts';
import * as street from '../street/builder.ts';
import * as detail from '../street/detail/builder.ts';
import * as paint from '../street/paint/builder.ts';

let assign = {};
try {
  assign = Object.assign({
    '../buildings/builder.ts': buildings,
    '../cars/builder.ts': cars,
    './sight/builder.ts': sight,
    '../green/builder.ts': green,
    '../green/trees/builder.ts': trees,
    '../people/lines/builder.ts': lines,
    '../places/builder.ts': places,
    '../props/builder.ts': props,
    '../props/clutter/builder.ts': clutter,
    '../shops/builder.ts': shops,
    '../sound/builder.ts': sound,
    '../spans/elsewhere/builder.ts': bridges,
    '../street/builder.ts': street,
    '../street/detail/builder.ts': detail,
    '../street/paint/builder.ts': paint,
  });
} catch {}
const buildersList = [
  'street',
  'ground-under',
  'paint',
  'ground-detail',
  'green',
  'water',
  'buildings',
  'shops',
  'signs',
];
const buildersOf = (b) => {
  const index = buildersList.indexOf(b.owner);
  return index < 0 ? buildersList.length : index;
};
export const buildersValue = Object.keys(assign)
  .sort()
  .flatMap((e) => assign[e].builders ?? assign[e].builder ?? [])
  .map((b, index) => ({
    b,
    i: index,
  }))
  .sort((a, b) => buildersOf(a.b) - buildersOf(b.b) || a.i - b.i)
  .map(({ b }) => b);
