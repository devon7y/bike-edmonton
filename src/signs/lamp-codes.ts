// @ts-nocheck
export const lampCodesNumber = 20 / 255;
export const lampCodesNumber2 = 40 / 255;
export const lampCodesNumber3 = 50 / 255;
export const lampCodesNumber4 = 90 / 255;
export const lampCodesOf = (e) => (255 - Math.round(Math.min(1, Math.max(0, e)) * 100)) / 255;
