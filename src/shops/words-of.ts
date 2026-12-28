// @ts-nocheck
import { allOf, allTable } from './trades/all.ts';
import { neighbourhoodSharesTable2 } from './neighbourhood-shares.ts';
import { namesTable } from './names.ts';
import { windowWordsTable } from './window-words.ts';
import { hexToRgb } from './trade-styles.ts';

const wordsOfTable = {
  c: 'cut',
  b: 'board',
  l: 'box',
  g: 'glass',
  a: 'awning',
  n: 'neon',
};
const wordsOfOf = (names, draw) => names[Math.min(names.length - 1, Math.floor(draw() * names.length))];
const styleOf = (signs, draw) => signs[Math.min(signs.length - 1, Math.floor(draw() ** 1.9 * signs.length))];
const names = [
  'RETAIL FOR LEASE',
  'STORE FOR RENT',
  'SPACE AVAILABLE',
  'FOR LEASE',
  'RETAIL SPACE AVAILABLE',
  'STORE FOR LEASE',
];
const names2 = [
  'Varga',
  'Petrakis',
  'Ammirato',
  'Hollander',
  'Saldano',
  'Dunmore',
  'Kestner',
  'Orsolini',
  'Pruett',
  'Zeller',
  'Malek',
  'Quiroga',
];
export function wordsOfOf2(name) {
  if (!name) {
    return null;
  }
  const [name2 = '', n = '', r = '', list = '', trade = '', line = '', chinese = ''] = name.split('\t');
  const trade2 = allOf(trade) ? trade : 'studio';
  const [board, ink] =
    list.length === 12 ? [hexToRgb(list.slice(0, 6)), hexToRgb(list.slice(6))] : allTable[trade2].signs[0];
  return {
    name: name2,
    line,
    chinese,
    trade: trade2,
    style: wordsOfTable[n] ?? 'board',
    lettering: r || 'grotesk',
    board,
    ink,
  };
}
function wordsOfOf3(list, place, draw) {
  const list2 = neighbourhoodSharesTable2[place] ?? {};
  const keys = Object.keys(list);
  const fn = (fn) => {
    let t = 0;
    for (const key of keys) {
      t += fn(key);
    }
    let r = draw() * t;
    for (const key of keys) {
      if ((r -= fn(key)) < 0) {
        return key;
      }
    }
    return t > 0 ? keys[0] : '-';
  };
  const o = fn((t) => list[t].share * (list2[t] ?? 1));
  return o === '-' ? fn((t) => list[t].share) : o;
}
export function makeWordsOf(trade, place, random, names3) {
  const inlay = allTable[trade];
  const list = namesTable[trade];
  let text = '';
  let s = '';
  for (
    let i = 0;
    i < 6 &&
    ((text =
      list && trade !== 'vacant'
        ? wordsOfOf(list[(s = wordsOfOf3(list, place, random))].names, random)
        : trade === 'vacant'
          ? wordsOfOf(names, random)
          : `${wordsOfOf(names2, random)} ${inlay.what}`.replace(/\b[a-z]/g, (text) => text.toUpperCase())),
    names3?.has(text));
    i++
  ) {}
  names3?.add(text);
  const [name = '', l = ''] = text.split('/');
  const chinese = s === 'zh' && neighbourhoodSharesTable2[place]?.zh === 0 ? '' : l;
  const line = s === 'es' && windowWordsTable[trade] ? wordsOfOf(windowWordsTable[trade], random) : '';
  const [board, ink] = styleOf(inlay.signs, random);
  return {
    name,
    chinese,
    line,
    trade,
    style: styleOf(inlay.styles, random),
    lettering: styleOf(inlay.letters, random),
    board,
    ink,
  };
}
export function wordsOf(trade, t, random, place = '') {
  const i = windowWordsTable[trade];
  const a = Math.min(0.6, ((neighbourhoodSharesTable2[place]?.es ?? 1) - 1) * 0.1);
  const list = [...(i && a > 0 && random() < a ? i : allTable[trade].words)];
  const list2 = [];
  while (list2.length < t && list.length) {
    list2.push(list.splice(Math.floor(random() * list.length), 1)[0]);
  }
  return list2;
}
