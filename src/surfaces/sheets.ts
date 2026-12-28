// @ts-nocheck
import { isPhone } from '../core/quality.ts';

const sheetsText = 'tex/sheets/';
let sheetsValue = null;
export const sheetsOf = (files) =>
  (sheetsValue ??= isPhone() ? files.json(sheetsText + 'index.json').catch(() => ({})) : Promise.resolve({}));
export const pathOf = (e, index, n) => sheetsText + e + '-' + index + n + '.avif';
export const listSheets = ({ across, rim }, [n, r], count) => [
  across * (n + 2 * rim),
  Math.ceil(count / across) * (r + 2 * rim),
];
export function makeSheets({ across, rim }, [w, h], index) {
  return {
    x: (index % across) * (w + 2 * rim) + rim,
    y: Math.floor(index / across) * (h + 2 * rim) + rim,
    w,
    h,
  };
}
