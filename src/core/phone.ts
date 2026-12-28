// @ts-nocheck
const pattern = /^(people\/heroes|cars\/close)/;
const pattern2 = /^(audio\/|rooms\/(?!(stuff|print|relief)-))/;
let resolve = null;
const promise = new Promise((resolve2) => {
  resolve = resolve2;
});
export const heldBack = (e) => (resolve && pattern2.test(e) ? promise : null);
export const isForPhone = (e) => !pattern.test(e);
const phoneText = 'phone/';
export function letHeldBackGo() {
  resolve?.();
  resolve = null;
}
export function phoneFiles(e, t) {
  const entries = Object.entries(e);
  const entries2 = entries.filter(([text]) => text.startsWith(phoneText));
  return Object.fromEntries([
    ...entries.filter(([text]) => !text.startsWith(phoneText)),
    ...(t ? entries2.map(([list, t]) => [list.slice(6), t]) : []),
  ]);
}
