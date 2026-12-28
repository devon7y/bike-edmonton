// @ts-nocheck
const reliefsOf = (relief, t, n) =>
  t >= relief.x &&
  n >= relief.z &&
  t <= relief.x + (relief.cols - 1) * relief.step &&
  n <= relief.z + (relief.rows - 1) * relief.step;
export function reliefsOf2(relief, y) {
  const changed = [];
  for (let i = 0; i < relief.cols.length; i++) {
    const col = relief.cols[i];
    const y2 = y.slice(relief.y[i], relief.y[i + 1]);
    changed.push({
      x: relief.origin[i * 2] / 100,
      z: relief.origin[i * 2 + 1] / 100,
      step: relief.step[i] / 100,
      cols: col,
      rows: y2.length / col,
      y: y2,
    });
  }
  return changed.sort((a, b) => a.step - b.step);
}
function reliefsOf3(relief, t, n) {
  const cols = Math.min(relief.cols - 1.001, Math.max(0, (t - relief.x) / relief.step));
  const rows = Math.min(relief.rows - 1.001, Math.max(0, (n - relief.z) / relief.step));
  const cols2 = Math.floor(cols);
  const rows2 = Math.floor(rows);
  const cols3 = cols - cols2;
  const rows3 = rows - rows2;
  const l = rows2 * relief.cols + cols2;
  const y = relief.y;
  return (
    ((y[l] * (1 - cols3) + y[l + 1] * cols3) * (1 - rows3) +
      (y[l + relief.cols] * (1 - cols3) + y[l + relief.cols + 1] * cols3) * rows3) /
    100
  );
}
export function makeReliefs(reliefs) {
  return (t, n) => {
    for (const relief of reliefs) {
      if (reliefsOf(relief, t, n)) {
        return reliefsOf3(relief, t, n);
      }
    }
    return reliefs.length ? reliefsOf3(reliefs[reliefs.length - 1], t, n) : 0;
  };
}
