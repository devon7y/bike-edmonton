// @ts-nocheck
import { finally2 } from './letters-file.ts';

const fonts = finally2.fonts;
if (finally2.side !== 2048 || finally2.pages !== 8) {
  throw Error('src/signs/size.ts does not say what letters.gen.json does');
}
const facesTable = {
  'street.old': {
    face: 'street',
    caps: true,
    track: 0.02,
  },
  'grotesk.caps': {
    face: 'grotesk',
    caps: true,
    track: 0.06,
  },
  'grotesk.spaced': {
    face: 'grotesk.light',
    caps: true,
    track: 0.22,
  },
  'geometric.spaced': {
    face: 'geometric',
    caps: true,
    track: 0.24,
  },
  'roman.spaced': {
    face: 'roman',
    track: 0.14,
  },
  'serif.spaced': {
    face: 'serif.old',
    caps: true,
    track: 0.14,
  },
  'plain.spaced': {
    face: 'plain',
    caps: true,
    track: 0.16,
  },
  'tall.spaced': {
    face: 'tall',
    track: 0.08,
  },
  'slab.caps': {
    face: 'slab',
    caps: true,
    track: 0.06,
  },
  'condensed.caps': {
    face: 'condensed',
    caps: true,
    track: 0.04,
  },
  'grotesk.slant': {
    face: 'grotesk',
    lean: 0.2,
  },
  'serif.slant': {
    face: 'serif.book',
    lean: 0.18,
  },
  gilt: {
    face: 'roman',
  },
  neon: {
    face: 'script.soft',
  },
  subway: {
    face: 'grotesk',
  },
  chalk: {
    face: 'hand',
  },
  ghost: {
    face: 'grotesk.condensed',
    caps: true,
    track: 0.05,
  },
  comic: {
    face: 'comic',
  },
  serif: {
    face: 'serif.old',
  },
  sans: {
    face: 'grotesk',
  },
  grotesque: {
    face: 'grotesk',
  },
  trajan: {
    face: 'roman',
  },
  carved: {
    face: 'roman.fine',
    track: 0.08,
  },
  marquee: {
    face: 'tall.heavy',
    caps: true,
    track: 0.08,
  },
  poster: {
    face: 'tall.heavy',
    caps: true,
  },
  script: {
    face: 'script.bold',
  },
  brush: {
    face: 'script.brush',
  },
  wood: {
    face: 'slab.fat',
  },
  highway: {
    face: 'street',
  },
  painted: {
    face: 'slab',
    caps: true,
    track: 0.06,
  },
  casual: {
    face: 'script.brush',
  },
  saloon: {
    face: 'slab.fat',
  },
  dot: {
    face: 'condensed',
    caps: true,
    track: 0.1,
  },
  bold: {
    face: 'grotesk',
  },
  'sans-bold': {
    face: 'grotesk',
  },
  chinese: {
    face: 'han.serif',
  },
  hanzi: {
    face: 'han.serif',
  },
  caps: {
    face: 'grotesk',
    caps: true,
    track: 0.06,
  },
  theatre: {
    face: 'tall.heavy',
    caps: true,
    track: 0.1,
  },
  western: {
    face: 'slab.fat',
    caps: true,
    track: 0.04,
  },
  stencil: {
    face: 'grotesk.condensed',
    caps: true,
    track: 0.08,
  },
};
[...Object.keys(fonts).filter((key) => key !== 'icon'), ...Object.keys(facesTable).filter((key) => !(key in fonts))];
const promise = new Set(
  Object.keys(fonts).filter(
    (key) => key !== 'icon' && !/^(han|hebrew)/.test(key) && !/[a\u0430]/.test(fonts[key].chars),
  ),
);
const byKey = new Map();
export const facesOf = (mark) => facesOf7('icon').get(mark);
fonts.icon.chars;
const pattern = /[\uac00-\ud7a3]/;
const pattern2 = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3]/;
const pattern3 = /[\u0370-\u05ff]/;
const facesTable2 = {
  '‘': '’',
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '·': '•',
  '…': '.',
  '｜': '/',
  '`': '’',
};
export const facesOf2 = (e, letters) =>
  [...e].every((upperCase) => /\s/.test(upperCase) || facesOf8(facesOf6(letters).face, upperCase) !== undefined);
const facesOf3 = (upperCase) =>
  upperCase.replace(/[\u0590-\u05ff][\u0590-\u05ff\s\d"'\u2019.,-]*[\u0590-\u05ff]/g, (e) =>
    [...e]
      .reverse()
      .join('')
      .replace(/\d+/g, (e) => [...e].reverse().join('')),
  );
const byKey2 = new Map();
export const facesOf4 = (title, letters) =>
  Math.max(
    0,
    ...title
      .split(
        `
`,
      )
      .map((text) => facesOf9(text, letters).width),
  );
export const facesOf5 = (text) => pattern2.test(text);
function facesOf6(letters) {
  for (let letters2 = letters ?? ''; letters2; letters2 = letters2.slice(0, Math.max(0, letters2.lastIndexOf('.')))) {
    const e =
      facesTable[letters2] ??
      (letters2 in fonts && letters2 !== 'icon'
        ? {
            face: letters2,
          }
        : undefined);
    if (e) {
      return e;
    }
  }
  return {
    face: 'grotesk',
  };
}
function facesOf7(face) {
  let table = byKey.get(face);
  if (!table) {
    const font = fonts[face];
    const at = font.at;
    table = new Map();
    (typeof font.chars == 'string' ? [...font.chars] : font.chars).forEach((e, index) => {
      const a = index * 8;
      const w = at[a + 3];
      const h = at[a + 4];
      table.set(e, {
        page: at[a],
        x: at[a + 1],
        y: at[a + 2],
        w,
        h,
        left: at[a + 5] / 1000,
        top: at[a + 6] / 1000,
        wide: w / font.em,
        high: h / font.em,
        advance: at[a + 7] / 1000,
      });
    });
    byKey.set(face, table);
  }
  return table;
}
function facesOf8(face, upperCase) {
  const n = facesOf7(face).get(upperCase);
  if (n) {
    return [face, n];
  }
  if (pattern2.test(upperCase)) {
    const n = pattern.test(upperCase)
      ? ['han.sans', 'han.round']
      : face.startsWith('serif') || face.startsWith('roman')
        ? ['han.serif', 'han.sans']
        : ['han.sans', 'han.serif'];
    for (const face of n) {
      const n = facesOf7(face).get(upperCase);
      if (n) {
        return [face, n];
      }
    }
    return;
  }
  if (pattern3.test(upperCase)) {
    const face2 = /[\u0590-\u05ff]/.test(upperCase)
      ? 'hebrew'
      : /^(serif|roman|slab|script|hebrew)/.test(face)
        ? 'cyrillic.serif'
        : 'cyrillic.sans';
    const r = facesOf7(face2).get(upperCase);
    return r && [face2, r];
  }
  if (/^(cyrillic|hebrew)/.test(face)) {
    return facesOf8('serif.old', upperCase);
  }
  if (face.startsWith('han')) {
    return facesOf8(face === 'han.serif' ? 'serif.old' : face === 'han.brush' ? 'serif.book' : 'grotesk', upperCase);
  }
  const upperCase2 = facesTable2[upperCase];
  if (upperCase2) {
    return facesOf8(face, upperCase2);
  }
  const upperCase3 = upperCase.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (upperCase3 !== upperCase && upperCase3) {
    return facesOf8(face, upperCase3);
  }
  const upperCase4 = upperCase.toUpperCase();
  return upperCase4 === upperCase
    ? face === 'grotesk'
      ? undefined
      : facesOf8('grotesk', upperCase)
    : facesOf8(face, upperCase4);
}
export function facesOf9(text, letters) {
  const n =
    letters +
    `
` +
    text;
  const r = byKey2.get(n);
  if (r) {
    return r;
  }
  const i = facesOf6(letters);
  const wide = i.wide ?? 1;
  const placed = [];
  const s = facesOf3(i.caps || promise.has(i.face) ? text.toUpperCase() : text);
  const font = fonts[i.face];
  const fn = (text) => (text.startsWith('han') ? 0.84 : fonts[text].cap);
  let x = 0;
  let upperCase = '';
  let m = '';
  for (const upperCase2 of s) {
    if (/\s/.test(upperCase2)) {
      x += ((Math.min(0.34, font.space) + (i.track ?? 0)) / fn(i.face)) * wide;
      upperCase = '';
      continue;
    }
    const t = facesOf8(i.face, upperCase2);
    if (!t) {
      continue;
    }
    const [text, glyph] = t;
    const s = text.startsWith('han');
    const scale = (s ? 1.14 : 1) / fn(text);
    if (upperCase && m === text) {
      x += ((fonts[text].kern[upperCase + upperCase2] ?? 0) / 100) * scale * wide;
    }
    placed.push({
      glyph,
      x,
      y: s ? 0.02 : 0,
      scale,
      wide,
      lean: i.lean ?? 0,
    });
    x += (glyph.advance + (i.track ?? 0)) * scale * wide;
    upperCase = upperCase2;
    m = text;
  }
  const g = {
    placed,
    width: placed.length ? x - (i.track ?? 0) * placed[placed.length - 1].scale * wide : 0,
  };
  if (byKey2.size > 4000) {
    byKey2.clear();
  }
  byKey2.set(n, g);
  return g;
}
