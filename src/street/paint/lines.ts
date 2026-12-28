// @ts-nocheck

function cutAtStartOf(e, t) {
  const fn = (e) => Math.abs(e - Math.round(e / 128) * 128);
  return fn(e) < 0.021 || fn(t) < 0.021;
}
export function linesOf(tile) {
  const { lines, linePoints } = tile.data.t;
  const list = [];
  for (let i = 0; i < lines.rows; i++) {
    const xz = [];
    const at = [];
    let length = 0;
    for (let point = lines.point[i]; point < lines.point[i + 1]; point++) {
      const e = linePoints.xz[2 * point] / 100;
      const t = linePoints.xz[2 * point + 1] / 100;
      const count = xz.length;
      if (count) {
        const distance = Math.hypot(e - xz[count - 2], t - xz[count - 1]);
        if (distance < 0.02) {
          continue;
        }
        length += distance;
      }
      xz.push(e, t);
      at.push(length);
    }
    const count = xz.length;
    if (!(count < 4)) {
      list.push({
        kind: lines.kind[i],
        sub: lines.sub[i],
        width: lines.width[i] / 100,
        a: lines.a[i],
        xz,
        at,
        length,
        cutAtStart: cutAtStartOf(xz[0], xz[1]),
        cutAtEnd: cutAtStartOf(xz[count - 2], xz[count - 1]),
      });
    }
  }
  return list;
}
export function makeLine(x, z, x2, z2) {
  const distance = Math.hypot(x2 - x, z2 - z);
  return {
    xz: [x, z, x2, z2],
    at: [0, distance],
    length: distance,
    cutAtStart: false,
    cutAtEnd: false,
  };
}
export function pointAlong(line, count) {
  const { xz, at } = line;
  const count2 = at.length - 1;
  let a = 0;
  while (a < count2 - 1 && at[a + 1] < count - 0.000001) {
    a++;
  }
  const [ux, uz] = listLines(line, a);
  const count3 = count - at[a];
  let rx = -uz;
  let ux2 = ux;
  const d = Math.abs(count - at[a + 1]) < 0.00001 && a + 1 < count2 ? a + 1 : 0;
  if (d) {
    const [t, n] = listLines(line, d);
    const uz2 = -uz - n;
    const ux3 = ux + t;
    const a = uz2 * uz2 + ux3 * ux3;
    if (a > 0.5) {
      rx = (2 * uz2) / a;
      ux2 = (2 * ux3) / a;
    }
  }
  return {
    x: xz[2 * a] + ux * count3,
    z: xz[2 * a + 1] + uz * count3,
    ux,
    uz,
    rx,
    rz: ux2,
  };
}
function listLines(line, t) {
  const { xz, at } = line;
  const i = at[t + 1] - at[t];
  return [(xz[2 * t + 2] - xz[2 * t]) / i, (xz[2 * t + 3] - xz[2 * t + 1]) / i];
}
export function linesOf2(line, t, n) {
  const r = line.cutAtStart ? 0 : n;
  const count = line.length - (line.cutAtEnd ? 0 : n);
  const a = Math.max(0, Math.round((count - r) / t));
  const list = [];
  for (let i = 0; i < a; i++) {
    list.push(r + ((i + 0.5) * (count - r)) / a);
  }
  return list;
}
