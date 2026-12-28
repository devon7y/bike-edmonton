// @ts-nocheck
export const hexToRgb = (hex) => {
  const number2 = parseInt(hex, 16);
  return [number2 >> 16, (number2 >> 8) & 255, number2 & 255];
};
const tradeStylesTable = {
  plain: ['f2f0ea/1d1d1f 1d1d1f/f1efe8 2b2d30/e9e6de e7e3d9/2a2a2c', '1c1c1e 2d3033 8d9093 e6e3da'],
  fine: ['16181b/d9c79a f4f1ea/24211d 20303a/e8e2d2 3a2024/e9dcc4 ece5d6/3b2f26', '17191c 23303a 3b2327 2f3a30 4a3a2c'],
  warm: [
    '6e2420/f0dfbd 2f3b2c/ecdcb6 4a2f22/f0e0c0 1f2d3b/ecd9ac 8a3b22/f6e6c9 f0e4ca/6b2a22',
    '4b2a20 2c382b 6a2a24 1f2b37 7a5a3c',
  ],
  bright: [
    'c9302b/fff4dc f4c430/b3241f 1f6b3a/fff3d0 1e4f9c/ffffff e9622a/fff6e2 ffffff/c22a25',
    '2a2a2c 9b9ea1 7c1f1c 1d4f30',
  ],
  corner: [
    'b8261f/ffe98a f2c12e/b01f1b 1d7a3e/fff7c9 ffffff/1e6a37 173f8a/ffe14d 20603a/ffffff',
    '9a9da0 2b2b2d 6d7073 1e5a33',
  ],
  fresh: ['f5f3ec/2f6b46 2f6b46/f5f3ec e9efe2/3b5a3c d9e7df/20463c f7e9d7/c0562e', 'e9e7df 2f5a41 c9c4b4 24302a'],
  soft: [
    'f6e7e8/8a3f5c e8d7e6/5a3563 b9447a/fff4f4 3c2b45/f3dbe8 f3efe8/9c7a4a d7e6e4/2f5d63',
    'ecebe6 2a2628 b89a6a a9acb0',
  ],
  trade: [
    '1f3f78/ffffff ffffff/1f3f78 c0392b/ffffff f1c232/1d1d1d 2b2b2d/f1c232 e6e6e2/9c2a22',
    '7d8083 2b2b2d 32507a 8a2c24',
  ],
  lucky: [
    'a81e1c/f3cf5b f3cf5b/a81e1c 7a1a1c/f0d28a ffffff/b1201d 0f5b3c/f3d774 1d1b1a/e8bf52',
    '7a1c1a 9a9da0 2a2a2c b08a3c',
  ],
  night: ['17181b/e2c27a 2a1518/e6b9a0 14241f/d9d2b4 0f1720/c8d3d9 2b2320/e9cfa0', '141416 2a1a18 16261f 2a2f38'],
};
const splitWords = (outside) => (outside ? outside.split(' ') : []);
const tradeStylesTable2 = {
  plain: 'grotesk geometric grotesk.light plain geometric.thin',
  fine: 'serif.book roman serif.fine geometric.thin serif.sharp roman.fine',
  warm: 'serif.warm serif.display script.bold serif.soft slab serif.didone',
  bright: 'grotesk.wide tall.heavy geometric.heavy script.bold rounded block',
  corner: 'grotesk grotesk.condensed grotesk.wide tall.heavy slab street',
  fresh: 'geometric rounded serif.soft geometric.round condensed',
  soft: 'script.soft geometric.thin script.fine serif.display geometric.round',
  trade: 'grotesk.condensed grotesk din tall.heavy slab street.old',
  lucky: 'grotesk grotesk.condensed serif.warm tall.heavy',
  night: 'serif.didone deco tall condensed serif.old script.brush',
};
export function tradeSigns(restaurant, what, text, inside, text2, options = {}) {
  const [outside, outside2] = tradeStylesTable[text2];
  return {
    kind: restaurant,
    what,
    inside,
    goods: splitWords(text),
    words: options.words ? options.words.split('|') : [],
    outside: splitWords(options.outside),
    awning: options.awning ?? 0.35,
    neon: options.neon ?? 0.1,
    late: options.late ?? false,
    styles: splitWords(options.styles ?? 'board cut box awning'),
    signs: [...splitWords(options.signs), ...splitWords(outside)].map((text) => {
      const [hex, hex2] = text.split('/');
      return [hexToRgb(hex), hexToRgb(hex2)];
    }),
    frames: [...splitWords(options.frames), ...splitWords(outside2)].map(hexToRgb),
    letters: [...splitWords(options.letters), ...splitWords(tradeStylesTable2[text2])],
  };
}
