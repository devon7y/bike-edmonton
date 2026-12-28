// @ts-nocheck
const detail = {
  pictures: 0.1,
  tiles: 0.1,
  shaders: 0.7,
};
const progressOf = (detail2) =>
  detail2.pictures * detail.pictures + detail2.tiles * detail.tiles + detail2.shaders * detail.shaders;
const progressNumber = 5;
const progressNumber2 = 1.7;
export function makeProgress(fn, fn2, fn3) {
  let r = null;
  return {
    seconds(i) {
      const a = (i - fn3()) / 1000;
      if (a < 0) {
        return Infinity;
      }
      const o = progressOf(fn2());
      r ??= o;
      const s = progressOf(fn());
      if (!s) {
        return 0;
      }
      const c = (fn3() / 1000) * progressNumber2;
      const l = (o - r) / Math.max(a, 0.1);
      const u = l > 0 ? s / l : Infinity;
      return a < progressNumber || u === Infinity ? Math.max(0, c - a) : u;
    },
    share() {
      const n = progressOf(fn());
      const r = progressOf(fn2());
      return n + r ? r / (n + r) : 0;
    },
  };
}
