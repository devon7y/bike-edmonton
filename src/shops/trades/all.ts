// @ts-nocheck
import { Trade } from '../../world/schema.ts';
import { foodTable } from './food.ts';
import { goodsTable } from './goods.ts';
import { neighbourhoodSharesTable } from '../neighbourhood-shares.ts';

export const allTable = {
  ...foodTable,
  ...goodsTable,
};
const keys = Object.keys(allTable);
const byKey = new Map();
for (const key of keys) {
  const { kind } = allTable[key];
  const list = byKey.get(kind);
  if (list) {
    list.push(key);
  } else {
    byKey.set(kind, [key]);
  }
}
export const allOf = (trade) => Object.hasOwn(allTable, trade);
function allOf2(list, fn, draw) {
  let r = 0;
  for (const n of list) {
    r += fn(n);
  }
  let i = draw * r;
  for (const n of list) {
    if ((i -= fn(n)) < 0) {
      return n;
    }
  }
  return list[list.length - 1];
}
export function allOf3(kind, place, random) {
  const r = byKey.get(kind) ?? byKey.get(Trade.Other);
  const list = neighbourhoodSharesTable[place] ?? {};
  const city = neighbourhoodSharesTable.city;
  return allOf2(r, (e) => (list[e] ?? 0) + 0.1 * (city[e] ?? 0) + 0.02, random());
}
export function allOf4(place, random) {
  const city = neighbourhoodSharesTable[place] ?? neighbourhoodSharesTable.city;
  return allOf2(keys, (e) => city[e] ?? 0, random());
}
