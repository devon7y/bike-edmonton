// @ts-nocheck
import { Line } from './schema.ts';

const cos = Math.cos(0.045);
const facesNumber = 0.3;
const facesNumber2 = 5;
const facesNumber3 = 0.022;
const facesNumber4 = 0.165;
const facesNumber5 = 14;
export const facesOf = (faces, x0, z0, r) =>
  faces.filter(
    (face) =>
      Math.max(face.ax, face.bx) > x0 - facesNumber5 &&
      Math.min(face.ax, face.bx) < x0 + r + facesNumber5 &&
      Math.max(face.az, face.bz) > z0 - facesNumber5 &&
      Math.min(face.az, face.bz) < z0 + r + facesNumber5,
  );
export function facesOf2(t) {
  const { lines, linePoints } = t;
  const fn = (e) => linePoints.xz[2 * e] * 16777216 + linePoints.xz[2 * e + 1];
  const byKey = new Map();
  const seen = new Set();
  const list = [];
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] === Line.Kerb && lines.point[i + 1] - lines.point[i] > 1) {
      list.push(i);
      const n = fn(lines.point[i]);
      const r = fn(lines.point[i + 1] - 1);
      if (n !== r) {
        byKey.set(n, i);
        seen.add(r);
      }
    }
  }
  const l = [];
  const seen2 = new Set();
  for (const e of [true, false]) {
    for (const n of list) {
      if (seen2.has(n) || (e && seen.has(fn(lines.point[n])))) {
        continue;
      }
      const list = [];
      for (let e = n; e !== undefined && !seen2.has(e); e = byKey.get(fn(lines.point[e + 1] - 1))) {
        seen2.add(e);
        for (let point = lines.point[e]; point < lines.point[e + 1]; point++) {
          const e = linePoints.xz[2 * point] / 100;
          const t = linePoints.xz[2 * point + 1] / 100;
          const count = list.length;
          if (!(count && list[count - 2] === e && list[count - 1] === t)) {
            list.push(e, t);
          }
        }
      }
      doFaces(list, l);
    }
  }
  return l;
}
function doFaces(list, list2) {
  const count = list.length / 2;
  const r = count > 3 && Math.hypot(list[0] - list[2 * count - 2], list[1] - list[2 * count - 1]) < 0.05;
  let i = 0;
  if (r) {
    let distance = 0;
    for (let i2 = 0; i2 + 1 < count; i2++) {
      const distance2 = Math.hypot(list[2 * i2 + 2] - list[2 * i2], list[2 * i2 + 3] - list[2 * i2 + 1]);
      if (distance2 > distance) {
        distance = distance2;
        i = i2;
      }
    }
  }
  const list3 = [];
  let side = null;
  const fn = () => {
    if (side && side.long >= facesNumber2) {
      list3.push(side);
    }
    side = null;
  };
  for (let i2 = 0; i2 + 1 < count; i2++) {
    const r = (i + i2) % (count - 1);
    const ax = list[2 * r];
    const az = list[2 * r + 1];
    const bx = list[2 * r + 2];
    const bz = list[2 * r + 3];
    const long = Math.hypot(bx - ax, bz - az);
    if (long < 0.000001) {
      continue;
    }
    const side2 = side;
    const dx = (bx - ax) / long;
    const dz = (bz - az) / long;
    if (side2 && (side2.dx * dx + side2.dz * dz > cos || (long < facesNumber && side2.dx * dx + side2.dz * dz > 0.7))) {
      const long = Math.hypot(bx - side2.ax, bz - side2.az);
      side = {
        ax: side2.ax,
        az: side2.az,
        bx,
        bz,
        dx: (bx - side2.ax) / long,
        dz: (bz - side2.az) / long,
        long,
      };
    } else {
      fn();
      side = {
        ax,
        az,
        bx,
        bz,
        dx,
        dz,
        long,
      };
    }
  }
  fn();
  if (!list3.length) {
    return;
  }
  const m = list3.map((e, index) => index).sort((a, b) => list3[b].long - list3[a].long || a - b);
  const list4 = [];
  const list5 = Array(list3.length);
  for (const e of m) {
    const lead = list3[e];
    let index = list4.findIndex(
      ({ lead: lead2 }) =>
        Math.min(Math.abs(lead2.dx * lead.dx + lead2.dz * lead.dz), Math.abs(lead2.dx * lead.dz - lead2.dz * lead.dx)) <
        facesNumber3,
    );
    if (index < 0) {
      index =
        list4.push({
          lead,
          p0: lead.ax * lead.dx + lead.az * lead.dz,
          q0: lead.az * lead.dx - lead.ax * lead.dz + facesNumber4,
          across: false,
        }) - 1;
    }
    const { lead: lead2 } = list4[index];
    const i = lead2.dx * lead.dz - lead2.dz * lead.dx;
    if (Math.abs(i) > 0.7 && !list4[index].across) {
      list4[index].across = true;
      list4[index].p0 =
        ((lead.ax + lead.bx) / 2) * lead2.dx + ((lead.az + lead.bz) / 2) * lead2.dz - Math.sign(i) * facesNumber4;
    }
    list5[e] = index;
  }
  const fn2 = (edge, edge2) => {
    const n = edge.dx * edge2.dz - edge.dz * edge2.dx;
    const distance = Math.hypot(edge.dx + edge2.dx, edge.dz + edge2.dz) || 1;
    let bx = (edge.bx + edge2.ax) / 2;
    let bz = (edge.bz + edge2.az) / 2;
    if (Math.abs(n) > 0.2) {
      const r = ((edge2.ax - edge.bx) * edge2.dz - (edge2.az - edge.bz) * edge2.dx) / n;
      if (Math.abs(r) < 20) {
        bx = edge.bx + edge.dx * r;
        bz = edge.bz + edge.dz * r;
      }
    }
    return [bx, bz, (edge.dx + edge2.dx) / distance, (edge.dz + edge2.dz) / distance];
  };
  list3.forEach((edge, index) => {
    const grid = list4[list5[index]];
    const a = index ? list3[index - 1] : r && list3.length > 1 ? list3[list3.length - 1] : null;
    const o = index + 1 < list3.length ? list3[index + 1] : r && list3.length > 1 ? list3[0] : null;
    let deep = facesNumber5;
    for (const edge2 of list3) {
      if (edge2 !== edge && edge.dx * edge2.dx + edge.dz * edge2.dz < -0.7) {
        const n = ((edge2.az + edge2.bz) / 2 - edge.az) * edge.dx - ((edge2.ax + edge2.bx) / 2 - edge.ax) * edge.dz;
        if (n > 0.3) {
          deep = Math.min(deep, n / 2);
        }
      }
    }
    list2.push({
      ax: edge.ax,
      az: edge.az,
      bx: edge.bx,
      bz: edge.bz,
      long: edge.long,
      cos: grid.lead.dx,
      sin: grid.lead.dz,
      p0: grid.p0,
      q0: grid.q0,
      before: a && fn2(a, edge),
      after: o && fn2(edge, o),
      deep,
    });
  });
}
