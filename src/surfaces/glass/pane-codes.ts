// @ts-nocheck
const paneCodesNumber = 32;
const paneCodesNumber2 = 0.05;
const paneCodesTable = {
  fixed: 0,
  sash: 1,
  casement: 2,
  steel: 3,
};
export const listPaneCodes = (e) => ['sash', 4 + Math.max(2, Math.min(4, e)), 1];
export const paneCodesOf = ([e, t, n], r = false) =>
  (paneCodesTable[e] + 4 * (Math.max(1, Math.min(8, t)) - 1) + 32 * (Math.max(1, Math.min(4, n)) - 1) + (r ? 128 : 0)) /
  255;
export function listPaneCodes2(bay, head) {
  const fn = (e) => 1 + paneCodesNumber * Math.max(1, Math.min(400, Math.round(e / paneCodesNumber2)));
  return [fn(bay), fn(head)];
}
export function listPaneCodes3(w, h, n = false) {
  const [r, i] = listPaneCodes2(Math.max(0.1, w), Math.max(0.1, h));
  return [n ? 2 - r : r, 2 - i];
}
export function paneCodesOf2(e, t, n) {
  const fn = (e, t) => Math.max(0, Math.min(3, Math.round(e / t) + 1));
  const i = Math.max(4, (e + 2 * t + n) / 4);
  return (
    ((Math.min(15, Math.floor(i / 16)) * 16 + fn((t - (e + n) / 2) / i, 0.14) * 4 + fn((e - n) / 2 / i, 0.2)) / 255) *
      2 -
    1
  );
}
