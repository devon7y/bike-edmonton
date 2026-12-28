// @ts-nocheck
import { gunzipOf2 } from '../core/gunzip.ts';
import { isPhone } from '../core/quality.ts';
import { bodyFileOf } from './body-file.ts';

export const castTable = {
  Hips: 0,
  Spine: 1,
  Chest: 2,
  Neck: 3,
  Head: 4,
  CollarL: 5,
  ArmL: 6,
  ForeL: 7,
  HandL: 8,
  CollarR: 9,
  ArmR: 10,
  ForeR: 11,
  HandR: 12,
  ThighL: 13,
  ShinL: 14,
  FootL: 15,
  ToeL: 16,
  ThighR: 17,
  ShinR: 18,
  FootR: 19,
  ToeR: 20,
};
export const castList = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 15, 0, 17, 18, 19];
export async function castOf(files) {
  const t = await gunzipOf2(await files.bytes('people/motion.bin'));
  const value = new Uint32Array(t, 0, 1)[0];
  const r = 4 + value;
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(t, 4, value)));
  const a = {
    clips: parse.clips,
    rows: parse.rows,
    turns: new Int16Array(t, r + parse.turns[0], parse.turns[1]),
    hips: new Int16Array(t, r + parse.hips[0], parse.hips[1]),
  };
  return isPhone() ? makeCast(a) : a;
}
function makeCast({ clips, rows, turns, hips }) {
  const list = [];
  const clips2 = {};
  const count = turns.length / rows;
  const count2 = hips.length / rows;
  for (const [t, n] of Object.entries(clips).sort(([, e], [, t]) => e.row - t.row)) {
    const e = n.rows >= 80 && n.rows % 2 == 0 ? 2 : 1;
    const row = list.length;
    for (let i = 0; i <= n.rows; i += e) {
      list.push(n.row + i);
    }
    clips2[t] = {
      ...n,
      row,
      rows: n.rows / e,
    };
  }
  const fn = (e, t) => {
    const table = new Int16Array(list.length * t);
    list.forEach((r, index) => table.set(e.subarray(r * t, (r + 1) * t), index * t));
    return table;
  };
  return {
    clips: clips2,
    rows: list.length,
    turns: fn(turns, count),
    hips: fn(hips, count2),
  };
}
export async function makeCast2(files, t) {
  return {
    ...t,
    members: await bodyFileOf(await files.bytes('people/cast.bin')),
  };
}
