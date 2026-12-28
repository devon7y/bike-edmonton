// @ts-nocheck
export const wheel = 0.34;
export const partsList = [0, wheel, -0.56];
export const partsList2 = [0, wheel, 0.56];
const partsNumber = (69 * Math.PI) / 180;
export const partsList3 = [0, Math.sin(partsNumber), Math.cos(partsNumber)];
export const partsList4 = [0, wheel, -0.507];
export const partsList5 = [0, 0.295, 0.12];
const partsNumber2 = 0.17;
export const partsTable = {
  x: 0.166,
  up: 0.013,
  long: 0.046,
  wide: 0.05,
};
export const crank = -0.42;
export const partsTable2 = {
  from: [0.0735, 0.231, 0.175],
  to: [0.0735, 0.304, 0.53],
  link: 0.0127,
};
export const partsNumber3 = 0.42;
export const partsTable3 = {
  at: [0.272, 1.126, -0.118],
  out: [0.929, -0.03, 0.369],
  r: 0.0165,
  long: 0.125,
};
export const made = {
  at: [0, 1.146, -0.222],
  normal: [0, 0.94, 0.342],
};
export const partsList6 = [0, 0.985, 0.365];
export function tipOf(e, crank, effort) {
  const r = crank + Math.PI / 2 + (e > 0 ? 0 : Math.PI);
  return 0.16 + 0.05 * effort - (0.06 + 0.1 * effort) * Math.cos(r - 1.35);
}
export function partsOf(vector3, steer) {
  const [, n, r] = partsList3;
  const x = vector3.x;
  const y = vector3.y - partsList4[1];
  const z = vector3.z - partsList4[2];
  const cos = Math.cos(-steer);
  const sin = Math.sin(-steer);
  const l = (n * y + r * z) * (1 - cos);
  return vector3.set(
    x * cos + (n * z - r * y) * sin,
    y * cos + r * x * sin + n * l + partsList4[1],
    z * cos - n * x * sin + r * l + partsList4[2],
  );
}
export function partsOf2(e, crank, vector3) {
  return vector3.set(
    e * partsTable.x,
    partsList5[1] - e * Math.sin(crank) * partsNumber2,
    partsList5[2] - e * Math.cos(crank) * partsNumber2,
  );
}
