// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { listLatLon2 } from '../map/lat-lon.ts';

const looksTable = {
  wcoat: 'black',
  whood: 'black',
  msuit: 'black',
  mpuff: 'black',
  wpuff: 'latin',
  mwork: 'latin',
  wskirt: 'asian',
  mkhaki: 'asian',
  wzip: 'middle',
};
const looksTable2 = edmonton.looks;
const looksValue = [].map(([lat, lon, n, r]) => [...listLatLon2(lat, lon), n, r]);
function looksOf(x, z) {
  let n = looksTable2;
  let distance = 1;
  for (const [i, a, o, s] of looksValue) {
    const distance2 = Math.hypot(x - i, z - a) / o;
    if (distance2 < distance) {
      distance = distance2;
      n = s;
    }
  }
  return n;
}
export function doLooks(members, x, z, list) {
  const list2 = looksOf(x, z);
  let a = 0;
  members.forEach((member, index) => {
    const o = looksTable[member.name] ?? 'white';
    const s = members.reduce((sum, t) => sum + +((looksTable[t.name] ?? 'white') === o), 0);
    list[index] = list2[o] / s;
    a = Math.max(a, list[index]);
  });
  for (let i = 0; i < members.length; i++) {
    list[i] /= a;
  }
}
