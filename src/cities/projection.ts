// @ts-nocheck
const RAD = Math.PI / 180;
const A = 6378137;
const F = 1 / 298.257222101;
const N = F / (2 - F);
const E = Math.sqrt(F * (2 - F));
const R = (A / (1 + N)) * (1 + N ** 2 / 4 + N ** 4 / 64);
const ALPHA = [
  N / 2 - (2 / 3) * N ** 2 + (5 / 16) * N ** 3,
  (13 / 48) * N ** 2 - (3 / 5) * N ** 3,
  (61 / 240) * N ** 3,
];

export function projectionOf({ lat: lat0, lon: lon0, meridian, scale }) {
  const grid = (lat, lon) => {
    const sin = Math.sin(lat * RAD);
    const east = (lon - meridian) * RAD;
    const t = Math.sinh(Math.atanh(sin) - E * Math.atanh(E * sin));
    const xi = Math.atan2(t, Math.cos(east));
    const eta = Math.asinh(Math.sin(east) / Math.hypot(t, Math.cos(east)));
    let x = eta;
    let y = xi;
    ALPHA.forEach((a, i) => {
      const k = 2 * i + 2;
      x += a * Math.cos(k * xi) * Math.sinh(k * eta);
      y += a * Math.sin(k * xi) * Math.cosh(k * eta);
    });
    return [R * scale * x, R * scale * y];
  };
  const [e0, n0] = grid(lat0, lon0);
  return (lat, lon) => {
    const [e, n] = grid(lat, lon);
    return [e - e0, n0 - n];
  };
}
