// @ts-nocheck
export const headingOf = (dx, dz) => Math.atan2(dx, -dz);
export const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
export const easeShare = (lever, t) => 1 - Math.exp(-t / lever);
export function wrapAngle(yaw) {
  if (yaw > Math.PI) {
    yaw -= 2 * Math.PI * Math.ceil((yaw - Math.PI) / (2 * Math.PI));
  } else if (yaw < -Math.PI) {
    yaw += 2 * Math.PI * Math.ceil((-Math.PI - yaw) / (2 * Math.PI));
  }
  return yaw;
}
export function smoothstep(from, to, value) {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
}
