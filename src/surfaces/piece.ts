// @ts-nocheck
import { out } from './piece-names.ts';
import { names as names2 } from '../street/marks.ts';
import '../core/gpu-blocks.ts';
import { names, wallsTable, wallsValue } from './walls.ts';

const makePiece = (names, solid) => ({
  names,
  there: names.map(() => false),
  asked: names.map(() => false),
  wishes: names.map((name) => ({
    rank: solid.includes(name) ? 1 : 10,
  })),
});
export const piece = makePiece(names, out.solid);
export const piece2 = makePiece(names2, out.marks);
piece2.there[0] = true;
let nothing = () => {};
export const doPiece = (hurry) => {
  nothing = hurry;
};
const pieceValue = wallsValue.map((areas) => names.indexOf(areas.layer));
const index = names.indexOf(wallsTable['ground.asphalt'].layer);
function isPiece(piece, t, n) {
  if (n) {
    piece.asked[t] = true;
  }
  if (piece.there[t]) {
    return true;
  }
  if (n && piece.wishes[t].rank > 0) {
    piece.wishes[t].rank = 0;
    queueMicrotask(nothing);
  }
  return false;
}
export function pieceOf(channel, worn, n = true) {
  let r = true;
  if (channel === 'solid') {
    for (const e of worn) {
      r = isPiece(piece, pieceValue[e], n) && r;
    }
  }
  if (channel === 'decal') {
    r = isPiece(piece, index, n);
    for (const e of worn) {
      r = isPiece(piece2, e, n) && r;
    }
  }
  return r;
}
