// @ts-nocheck
import { finally2 } from './art-file.ts';

const side = finally2.side;
const at = finally2.at;
const byKey = new Map();
export const pages = finally2.pages;
export const keys = Object.keys(at);
const artPiecesTable = {
  map: 'shelter.map',
  screen: 'board',
  billboard: 'board',
  advert: 'shelter.ad',
  ad: 'shelter.ad',
  playbill: 'poster.theatre',
  'poster.dance': 'poster.ballet',
  rider: 'panel.rider',
  menu: 'menu',
  flyer: 'flyer',
  graffiti: 'throw',
  tag: 'tag',
  sale: 'window.sale',
  lotto: 'window.lotto',
  newspaper: 'paper.front',
  banner: 'flag.cloth',
  mural: 'mural',
};
export function artPiecesOf(choose) {
  let t = byKey.get(choose);
  const n = at[choose];
  if (!t && n) {
    t = {
      page: n[0],
      u0: (n[1] + 0.5) / side,
      v0: 1 - (n[2] + 0.5) / side,
      u1: (n[1] + n[3] - 0.5) / side,
      v1: 1 - (n[2] + n[4] - 0.5) / side,
      aspect: n[3] / n[4],
    };
    byKey.set(choose, t);
  }
  return t;
}
export function artPiecesOf2(art, random) {
  if (art in at) {
    return art;
  }
  for (let art2 = art; art2; art2 = art2.slice(0, Math.max(0, art2.lastIndexOf('.')))) {
    const art = artPiecesTable[art2] ?? art2;
    if (art in at) {
      return art;
    }
    const keys2 = keys.filter((key) => key.startsWith(art + '.'));
    if (keys2.length) {
      return keys2[Math.floor(random * keys2.length) % keys2.length];
    }
  }
}
