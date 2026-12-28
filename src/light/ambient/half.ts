// @ts-nocheck
const halfArray = new Float32Array(1);
const halfArray2 = new Uint32Array(halfArray.buffer);
export function halfOf(roof) {
  const t = roof < 0 ? 32768 : 0;
  halfArray[0] = Math.min(65000, Math.abs(roof));
  const i = (halfArray2[0] >>> 23) - 112;
  return i <= 0 ? t | Math.round(halfArray[0] * 16777216) : t | ((i << 10) + ((halfArray2[0] >>> 13) & 1023));
}
