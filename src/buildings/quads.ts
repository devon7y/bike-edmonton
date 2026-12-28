// @ts-nocheck
function listQuads(nx, ny, nz, r, i, a) {
  const distance = Math.hypot(nx, nz);
  if (Math.abs(ny) > 0.85 || distance < 0.000001) {
    return [r, -a];
  }
  const nz2 = nz / distance;
  const nx2 = -nx / distance;
  return [r * nz2 + a * nx2, r * ny * nx2 + i * (nz * nz2 - nx * nx2) - a * ny * nz2];
}
export function drawQuad(pen, list, list2, list3, list4) {
  const a = list3[0] - list[0];
  const o = list3[1] - list[1];
  const s = list3[2] - list[2];
  const c = list4[0] - list2[0];
  const l = list4[1] - list2[1];
  const u = list4[2] - list2[2];
  let nx = o * u - s * l;
  let ny = s * c - a * u;
  let nz = a * l - o * c;
  const distance = Math.hypot(nx, ny, nz);
  if (distance < 1e-9) {
    return;
  }
  nx /= distance;
  ny /= distance;
  nz /= distance;
  const fn = (point) => {
    const point2 = listQuads(nx, ny, nz, point[0], point[1], point[2]);
    return pen.vertex(point[0], point[1], point[2], nx, ny, nz, point2[0], point2[1]);
  };
  const fn2 = (point, point2) =>
    Math.abs(point[0] - point2[0]) + Math.abs(point[1] - point2[1]) + Math.abs(point[2] - point2[2]) < 0.000001;
  if (fn2(list3, list4) || fn2(list4, list)) {
    pen.triangle(fn(list), fn(list2), fn(list3));
  } else if (fn2(list, list2) || fn2(list2, list3)) {
    pen.triangle(fn(list), fn(list3), fn(list4));
  } else {
    pen.quad(fn(list), fn(list2), fn(list3), fn(list4));
  }
}
export function wallQuad(pen, x0, x1, foot, head, z, u = x0, low = foot) {
  if (x1 - x0 < 0.0001 || head - foot < 0.0001) {
    return;
  }
  const vertex = pen.vertex(x0, foot, z, 0, 0, 1, u, low);
  const vertex2 = pen.vertex(x1, foot, z, 0, 0, 1, u + x1 - x0, low);
  const vertex3 = pen.vertex(x1, head, z, 0, 0, 1, u + x1 - x0, low + head - foot);
  const vertex4 = pen.vertex(x0, head, z, 0, 0, 1, u, low + head - foot);
  pen.quad(vertex, vertex2, vertex3, vertex4);
}
export function drawLedge(pen, x0, distance, foot, head, depth, depth2, options = {}) {
  wallQuad(pen, x0, distance, foot, head, depth2);
  if (options.over !== false) {
    drawQuad(pen, [x0, head, depth2], [distance, head, depth2], [distance, head, depth], [x0, head, depth]);
  }
  if (options.ends !== false) {
    drawQuad(pen, [x0, foot, depth], [x0, foot, depth2], [x0, head, depth2], [x0, head, depth]);
    drawQuad(pen, [distance, foot, depth2], [distance, foot, depth], [distance, head, depth], [distance, head, depth2]);
  }
  if (options.under !== false) {
    pen.shade(0.7);
    drawQuad(pen, [x0, foot, depth], [distance, foot, depth], [distance, foot, depth2], [x0, foot, depth2]);
    pen.shade(1);
  }
}
export function listQuads2(list, t = 0.75) {
  const list2 = list.slice(1).map((point, index) => {
    const point2 = list[index];
    const distance = Math.hypot(point[0] - point2[0], point[1] - point2[1]) || 1;
    return [(point[1] - point2[1]) / distance, -(point[0] - point2[0]) / distance];
  });
  const fn = (point, point2) => {
    if (!point2 || point[0] * point2[0] + point[1] * point2[1] < t) {
      return point;
    }
    const r = point[0] + point2[0];
    const i = point[1] + point2[1];
    const distance = Math.hypot(r, i) || 1;
    return [r / distance, i / distance];
  };
  return list2.map((e, index) => ({
    start: fn(e, list2[index - 1]),
    end: fn(e, list2[index + 1]),
  }));
}
export function doQuads(pen, t, n, proud, list) {
  const point = list[0];
  const point2 = list[list.length - 1];
  const count = list.length;
  for (let i = 0; i + 1 < count; i++) {
    const [o, s] = list[i];
    const [c, l] = list[i + 1];
    pen.shade(c > o + 0.02 ? 0.8 : 1);
    drawQuad(pen, [t - n, s, proud + o], [t + n, s, proud + o], [t + n, l, proud + c], [t - n, l, proud + c]);
  }
  pen.shade(0.88);
  for (const nx of [1, -1]) {
    const fn = (i, y) => pen.vertex(t + nx * n, y, proud + i, nx, 0, 0, -nx * i, y);
    const l = fn(0, point2[1]);
    let u = fn(0, point[1]);
    for (const [t, n] of list) {
      const r = fn(t, n);
      if (nx > 0) {
        pen.triangle(l, r, u);
      } else {
        pen.triangle(l, u, r);
      }
      u = r;
    }
  }
  pen.shade(1);
}
