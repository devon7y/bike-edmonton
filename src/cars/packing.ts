// @ts-nocheck
import { out } from '../core/shader-text.ts';

const packingNumber = Math.PI * 2;
export function yawOf(e, angle, random) {
  const r = out.steps / 2 - 1;
  const i = (Math.max(-r, Math.min(r, Math.round(angle / out.step))) + out.steps) % out.steps;
  return (
    (((e % packingNumber) + packingNumber) % packingNumber) + packingNumber * (i + out.steps * Math.round(random * 15))
  );
}
export function packingOf(braking, signal, siren, steer, i) {
  const a = signal === -1 || signal === 2 ? 2 : 0;
  const o = signal > 0 ? 4 : 0;
  return (
    +!!braking +
    a +
    o +
    (siren ? 8 : 0) +
    16 * Math.max(0, Math.min(63, Math.round(steer * 40) + 32)) +
    1024 * Math.round(i * 15)
  );
}
