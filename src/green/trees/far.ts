// @ts-nocheck
const side = 192;
const across = 2;
const farNumber = 20;
export const FAR = {
  side,
  across,
  down: Math.ceil(farNumber / across),
  W: 1536 * across,
  H: side * 1.5 * Math.ceil(farNumber / across),
};
export const farSize = (head) => Math.max(head.high * 1.02, head.wide * 2.04, Math.hypot(head.high, head.wide) * 1.1);
