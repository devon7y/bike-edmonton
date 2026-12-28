// @ts-nocheck
const leafPartsList = [
  'ivy.wall',
  'ivy.edge',
  'ivy.spray',
  'creeper.wall',
  'laurel',
  'box',
  'yew',
  'privet',
  'grass',
  'oval.full',
  'oval.half',
  'needles',
  'twigs.fine',
  'twigs.forked',
  'chain',
  'wire',
];
export function listLeafParts(list) {
  const index = leafPartsList.indexOf(list);
  const n = index % 4;
  const r = Math.floor(index / 4);
  const i = 0.0008;
  return [n / 4 + i, 1 - (r + 1) / 4 + i, (n + 1) / 4 - i, 1 - r / 4 - i];
}
