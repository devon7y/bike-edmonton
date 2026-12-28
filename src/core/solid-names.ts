// @ts-nocheck
const seen = new Set();
let solidNamesFlag = false;
export const solidNamesOf = (name) => solidNamesFlag || seen.has(name);
export const doSolidNames = (name) => {
  seen.add(name);
};
export const doSolidNames2 = () => {
  solidNamesFlag = true;
};
export const solidNamesText = 'whole.';
export const name = 'solid.whole';
