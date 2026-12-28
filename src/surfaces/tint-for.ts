// @ts-nocheck
import { namesValue } from './names.ts';
import { wallsTable } from './walls.ts';

const byKey = new Map(namesValue.map((text, index) => [text.replace('*', ''), index]));
export function tintForOf(e) {
  const t = byKey.get(e);
  if (t === undefined) {
    throw Error('No surface is called ' + e);
  }
  return t;
}
export function tintFor(surface, list, list2, list3) {
  const [a, o, s] = wallsTable[surface].rgb;
  const list4 = list / a;
  const list5 = list2 / o;
  const list6 = list3 / s;
  const d = 255 / Math.max(1, list4, list5, list6);
  return [Math.round(list4 * d), Math.round(list5 * d), Math.round(list6 * d)];
}
