// @ts-nocheck
import { doLandmarks } from './landmarks.ts';
import { edmontonFilesOf, edmontonPlaces } from './edmonton.ts';
import '../core/preload.ts';

const assign = Object.fromEntries(edmontonPlaces.map(({ file, fetch }) => [file, fetch]));
const seen = new Set();
export function loadOf(tile) {
  const seen2 = new Set(edmontonFilesOf(tile.tx, tile.tz).map(({ file }) => file));
  for (const e of seen) {
    seen2.delete(e);
  }
  return seen2.size
    ? Promise.all(Array.from(seen2, async (_) => [_, await assign[_]()])).then((all) => {
        doLandmarks(
          all.flatMap(([e, fetch]) => {
            const place = fetch.place ?? fetch.default;
            return place ? [[e, place]] : [];
          }),
        );
        for (const [t] of all) {
          seen.add(t);
        }
      })
    : null;
}
