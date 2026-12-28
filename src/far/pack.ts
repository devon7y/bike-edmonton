// @ts-nocheck
import { letGo } from '../core/let-go.ts';
import { isPhone } from '../core/quality.ts';
import { castOf, listWallLists, wallListsOf4 } from './wall-lists.ts';
import { rowTypesOf } from './row-types.ts';

const packOf = (e) => new Response(new Response(e).body.pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
export async function doPack(postMessage, done, errors, r = 0, file) {
  if (!isPhone()) {
    const squares = [...done];
    postMessage(
      {
        squares,
        errors,
      },
      listWallLists(squares),
    );
    return;
  }
  const packed = file ? [file] : [];
  for (const n of done) {
    const t = r ? wallListsOf4(n, r) : n;
    const cast = castOf(t);
    const s = file || !cast.length ? null : rowTypesOf(cast);
    if (cast[0] !== t) {
      letGo(...listWallLists([t]));
    }
    if (t !== n) {
      letGo(...listWallLists([n]));
    }
    postMessage(
      {
        squares: cast,
        errors: [],
        more: true,
      },
      listWallLists(cast),
    );
    if (s) {
      packed.push(await packOf(s));
      letGo(s);
    }
  }
  postMessage({
    squares: [],
    errors,
  });
  postMessage(
    {
      packed,
    },
    packed,
  );
}
