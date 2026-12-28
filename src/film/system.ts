// @ts-nocheck
export const system = {
  name: 'film',
  eyes: true,
  start() {},
  step(e) {
    window.__director?.step?.(e);
  },
  frame(e, t) {
    window.__director?.frame?.(e, t);
  },
};
