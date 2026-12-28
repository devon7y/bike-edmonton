// @ts-nocheck
export const changed = [];
let landmarksNumber = 0;
export const landmarksOf = () => landmarksNumber;
const byKey = new Map();
export function doLandmarks(e) {
  for (const [t, n] of e) {
    byKey.set(n, t);
    changed.push(n);
  }
  changed.sort((a, b) => (byKey.get(a) < byKey.get(b) ? -1 : 1));
  landmarksNumber++;
}
