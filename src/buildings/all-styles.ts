// @ts-nocheck
import * as church from './styles/church.ts';
import * as civic from './styles/civic.ts';
import * as flats from './styles/flats.ts';
import * as house from './styles/house.ts';
import * as lofts from './styles/lofts.ts';
import * as rowhouse from './styles/rowhouse.ts';
import * as tenement from './styles/tenement.ts';
import * as towers from './styles/towers.ts';

let assign = {};
try {
  assign = Object.assign({
    './styles/church.ts': church,
    './styles/civic.ts': civic,
    './styles/flats.ts': flats,
    './styles/house.ts': house,
    './styles/lofts.ts': lofts,
    './styles/rowhouse.ts': rowhouse,
    './styles/tenement.ts': tenement,
    './styles/towers.ts': towers,
  });
} catch {}
const byKey = new Map();
for (const e of Object.keys(assign).sort()) {
  for (const style of assign[e].styles ?? (assign[e].style ? [assign[e].style] : [])) {
    doAllStyles(style);
  }
}
const allStylesTable = {
  castiron: 'loft',
  loft: 'tenement',
  warehouse: 'loft',
  prewaroffice: 'prewarflats',
  midcenturyoffice: 'postwarflats',
  glasstower: 'midcenturyoffice',
  civic: 'prewarflats',
  church: 'civic',
  modern: 'postwarflats',
  infill: 'postwarflats',
  unknown: 'tenement',
  brownstone: 'rowhouse',
  mansion: 'rowhouse',
  rowhouse: 'tenement',
  projects: 'postwarflats',
  postwarflats: 'prewarflats',
  prewarflats: 'tenement',
};
const plain = {
  name: 'plain',
  front: (out, t, out2) => out2.wall(0, t.length, t.start, out.roof, []),
};
function doAllStyles(style) {
  for (const text of [...(style.also ?? []), style.name]) {
    byKey.set(text.toLowerCase(), style);
  }
}
export function allStylesOf(style) {
  for (let t = style.toLowerCase(), n = 0; n < 6; n++) {
    const e = byKey.get(t);
    if (e) {
      return e;
    }
    t = allStylesTable[t] ?? 'tenement';
  }
  return plain;
}
