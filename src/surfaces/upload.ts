// @ts-nocheck
import { blocksOf } from '../core/gpu-blocks.ts';
import { solidNamesTable } from './solid-names.ts';
import { names } from './walls.ts';

const uploadNumber = 64;
let uploadFlag = false;
function doUpload(list, t, [n, r, i, a]) {
  const o = (Math.round((n * 31) / 255) << 11) | (Math.round((r * 63) / 255) << 5) | Math.round((i * 31) / 255);
  list[t] = list[t + 1] = a;
  list[t + 8] = list[t + 10] = o & 255;
  list[t + 9] = list[t + 11] = o >> 8;
}
export function doUpload2(ctx, colour, colour2) {
  if (
    !colour.card ||
    !colour2.card ||
    colour.form !== 'bc3' ||
    colour2.form !== 'bc3' ||
    blocksOf(ctx.renderer) !== 'bc'
  ) {
    return;
  }
  const { queue } = ctx.renderer.backend.device;
  const list = solidNamesTable;
  for (const [{ card, size }, o] of [
    [colour, 0],
    [colour2, 4],
  ]) {
    for (let mipLevel = Math.log2(size / uploadNumber); size >> mipLevel >= 1; mipLevel++) {
      const n = Math.max(4, size >> mipLevel);
      const rowsPerImage = n >> 2;
      const c = rowsPerImage * rowsPerImage * 16;
      const l = new Uint8Array(c * names.length);
      names.forEach((name, index) => {
        const n = list[name]?.slice(o, o + 4);
        if (n) {
          for (let i = 0; i < c; i += 16) {
            doUpload(l, index * c + i, n);
          }
        }
      });
      queue.writeTexture(
        {
          texture: card,
          mipLevel,
        },
        l,
        {
          bytesPerRow: rowsPerImage * 16,
          rowsPerImage,
        },
        [n, n, names.length],
      );
    }
  }
  uploadFlag = names.every((name) => name in list);
}
