// @ts-nocheck
import { Bar, Formats, formatsNumber2, formatsOf, formatsOf2, promise2 } from './formats.ts';
import { letGo } from '../let-go.ts';

const makePieceGeometry = () => ({
  position: new Float32Array(),
  normal: new Int8Array(),
  uv: new Float32Array(),
  look: new Uint32Array(),
});
export function makePieceGeometry2(run) {
  const { position, uv, look, box } = run;
  const list = new Uint32Array(run.normal.buffer, run.normal.byteOffset, position.length / 3);
  const count = list.length;
  const h = promise2.has(run.channel);
  const place = new Uint32Array(count * 2);
  const spot = new Uint32Array(count);
  const key = new Uint32Array(count);
  const bar = new Bar();
  const b = new Formats();
  let scale = 1;
  while (
    Math.min(box[0], box[2]) < -64 * scale ||
    Math.max(box[3], box[5]) >= ((1 << 20) * 0.000244140625 - 64) * scale ||
    box[1] < -256 * scale
  ) {
    scale *= 2;
  }
  const S = 1 / (formatsNumber2 * scale);
  const C = 64 / formatsNumber2;
  const w = 256 / formatsNumber2;
  for (let e = 0, n = 0; e < count; e++, n += 3) {
    const s = Math.round(position[n] * S + C);
    const c = Math.round(position[n + 1] * S + w);
    const l = Math.round(position[n + 2] * S + C);
    const array = uv[e * 2];
    const array2 = uv[e * 2 + 1];
    const p = h ? 192 : formatsOf(array, array2);
    place[e * 2] = s | ((c & 4095) << 20);
    place[e * 2 + 1] = l | ((c >> 12) << 20);
    spot[e] = p >> 6 == 3 ? b.of(array, array2) : formatsOf2(array, array2, p);
    key[e] = bar.of(list[e] & 16777215, look[n], look[n + 1], look[n + 2]) | (p << 24);
  }
  const T = Math.ceil(b.list.length / 4);
  const rows = bar.all(T);
  const D = (rows.length / 4 - T) * 2;
  new Float32Array(rows.buffer).set(b.list, D * 2);
  if (T) {
    for (let i = 0; i < count; i++) {
      if (key[i] >>> 30 == 3) {
        spot[i] += D;
      }
    }
  }
  letGo(position, run.normal, uv, look);
  return {
    ...run,
    ...makePieceGeometry(),
    packed: {
      place,
      spot,
      key,
      rows,
      scale,
    },
  };
}
export function makePiece(piece) {
  const { place, spot, key, rows, scale } = piece.packed;
  const count = key.length;
  const c = (1 << 20) - 1;
  const list = new Float32Array(rows.buffer);
  const position = new Float32Array(count * 3);
  const d = new Uint32Array(count);
  const uv = new Float32Array(count * 2);
  const look = new Uint32Array(count * 3);
  for (let e = 0, m = 0; e < count; e++, m += 3) {
    const place2 = place[e * 2];
    const place3 = place[e * 2 + 1];
    const g = (key[e] & 16777215) * 4;
    const _ = key[e] >>> 24;
    const v = _ >> 6 ? 64 : 8;
    const fn = (e, t) => (e / 65536 - 4.5 + ((t + 4) & 7)) * v;
    position[m] = ((place2 & c) * formatsNumber2 - 64) * scale;
    position[m + 1] = (((place2 >>> 20) | ((place3 >>> 20) << 12)) * formatsNumber2 - 256) * scale;
    position[m + 2] = ((place3 & c) * formatsNumber2 - 64) * scale;
    d[e] = rows[g];
    look[m] = rows[g + 1];
    look[m + 1] = rows[g + 2];
    look[m + 2] = rows[g + 3];
    if (_ >> 6 == 3) {
      uv[e * 2] = list[spot[e] * 2];
      uv[e * 2 + 1] = list[spot[e] * 2 + 1];
    } else {
      uv[e * 2] = fn(spot[e] & 65535, _ >> 3);
      uv[e * 2 + 1] = fn(spot[e] >>> 16, _);
    }
  }
  return {
    ...piece,
    position,
    normal: new Int8Array(d.buffer),
    uv,
    look,
    packed: undefined,
  };
}
