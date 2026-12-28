// @ts-nocheck
export const who = {
  off: 0.86,
  wide: 0.46,
  deep: 0.15,
};
export const dimensionsTable = {
  x: 0.86,
  y: 1.21,
  wide: 0.7,
  high: 1.36,
};
export function doDimensions(e, station, n) {
  const side = station.side * ((e.count(station) / 2) * e.apart(station) + 0.75);
  const yaw = e.outward(station);
  n.x = station.x + Math.sin(station.yaw) * side - Math.sin(yaw) * 0.85;
  n.z = station.z - Math.cos(station.yaw) * side + Math.cos(yaw) * 0.85;
  n.yaw = yaw;
}
