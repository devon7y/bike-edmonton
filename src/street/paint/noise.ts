// @ts-nocheck
const noiseOf = (e, t, n) => {
  let r = Math.imul(e, 668265263) ^ Math.imul(t, 374761393) ^ Math.imul(n, 2654435761);
  r = Math.imul(r ^ (r >>> 15), 2246822507);
  return ((r ^ (r >>> 13)) >>> 0) / 4294967296;
};
export const noiseOf2 = (x, z, n, r = 1) => noiseOf(Math.round(x / r), Math.round(z / r), n);
export const clamp = (value, low = 0, high = 1) => (value < low ? low : value > high ? high : value);
export const smoothstep = (from, to, value) => {
  const share = clamp((value - from) / (to - from));
  return share * share * (3 - 2 * share);
};
export const noiseOf3 = (e, t) => clamp(0.08 + 0.48 * noiseOf4(e, t, 140, 1) + 0.26 * noiseOf4(e, t, 34, 2));
export function noiseOf4(e, t, n, r) {
  const i = e / n;
  const a = t / n;
  const o = Math.floor(i);
  const s = Math.floor(a);
  const c = i - o;
  const l = a - s;
  const u = c * c * (3 - 2 * c);
  const d = l * l * (3 - 2 * l);
  return (
    (noiseOf(o, s, r) * (1 - u) + noiseOf(o + 1, s, r) * u) * (1 - d) +
    (noiseOf(o, s + 1, r) * (1 - u) + noiseOf(o + 1, s + 1, r) * u) * d
  );
}
