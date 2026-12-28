// @ts-nocheck
import { doSolids2, drawSolids2 } from './solids.ts';
import { rectangle } from '../../buildings/outlines.ts';
import { doWindows6 } from './windows.ts';
import { drawOpenings } from '../../buildings/openings.ts';
import { drawLedge, drawQuad } from '../../buildings/quads.ts';

export function drawRoofs(out, t, n, r, i, a, slate = {}) {
  const over = slate.over ?? (t === 'mansard' || t === 'barrel' ? 0 : 0.25);
  const c = n / 2;
  const l = r / 2;
  const out2 = out.solid();
  const pen = slate.ends === false ? null : slate.ends ? out.solid(slate.ends) : out.solid();
  const f = (a / (t === 'shed' ? r : l)) * over;
  const p = out.lod === 0 ? 0.14 : 0;
  const fn = (list, list2, list3, list4) => {
    drawQuad(out2, list, list2, list3, list4);
    if (over <= 0 || out.lod === 2) {
      return;
    }
    if (!p) {
      out2.shade(0.6);
      drawQuad(out2, list4, list3, list2, list);
      out2.shade(1);
      return;
    }
    const fn = (point) => [point[0], point[1] - p, point[2]];
    drawQuad(out2, fn(list), fn(list2), list2, list);
    drawQuad(out2, fn(list2), fn(list3), list3, list2);
    drawQuad(out2, fn(list4), fn(list), list, list4);
    out2.shade(0.6);
    drawQuad(out2, fn(list4), fn(list3), fn(list2), fn(list));
    out2.shade(1);
  };
  if (t === 'gable') {
    const e = -c - over;
    const t = c + over;
    const n = l + over;
    const r = i - f;
    const o = i + a;
    fn([e, r, n], [t, r, n], [t, o, 0], [e, o, 0]);
    fn([t, r, -n], [e, r, -n], [e, o, 0], [t, o, 0]);
    if (pen) {
      drawQuad(pen, [c, i, l], [c, i, -l], [c, o, 0], [c, o, 0]);
      drawQuad(pen, [-c, i, -l], [-c, i, l], [-c, o, 0], [-c, o, 0]);
    }
  } else if (t === 'hip') {
    const t = c + over;
    const n = l + over;
    const r = i - f;
    const o = i + a;
    const d = Math.max(0, c - l);
    const p = Math.max(0, l - c);
    drawQuad(out2, [-t, r, n], [t, r, n], [d, o, p], [-d, o, p]);
    drawQuad(out2, [t, r, n], [t, r, -n], [d, o, -p], [d, o, p]);
    drawQuad(out2, [t, r, -n], [-t, r, -n], [-d, o, -p], [d, o, -p]);
    drawQuad(out2, [-t, r, -n], [-t, r, n], [-d, o, p], [-d, o, -p]);
    if (over > 0 && out.lod === 0) {
      out2.shade(0.55);
      drawSolids2(out2, [
        [-t, r - 0.01, -n],
        [t, r - 0.01, -n],
        [t, r - 0.01, n],
        [-t, r - 0.01, n],
      ]);
      out2.shade(1);
    }
  } else if (t === 'shed') {
    const e = c + over;
    const t = i - f;
    const n = i + a + f;
    fn([-e, t, l + over], [e, t, l + over], [e, n, -l - over], [-e, n, -l - over]);
    if (pen) {
      drawQuad(pen, [c, i, l], [c, i, -l], [c, i + a, -l], [c, i + a, -l]);
      drawQuad(pen, [-c, i, -l], [-c, i, l], [-c, i + a, -l], [-c, i + a, -l]);
      drawQuad(pen, [c, i, -l], [-c, i, -l], [-c, i + a, -l], [c, i + a, -l]);
    }
  } else if (t === 'barrel') {
    const t = out.lod === 0 ? 14 : out.lod === 1 ? 8 : 4;
    const x = c + over;
    const list = [];
    for (let i2 = 0; i2 <= t; i2++) {
      const n = (i2 / t) * Math.PI;
      const cos = Math.cos(n) / l;
      const sin = Math.sin(n) / a;
      const distance = Math.hypot(cos, sin);
      list.push({
        z: Math.cos(n) * l,
        y: i + Math.sin(n) * a,
        nz: cos / distance,
        ny: sin / distance,
      });
    }
    let v = 0;
    for (let i = 0; i < t; i++) {
      const footing = list[i];
      const footing2 = list[i + 1];
      const distance = Math.hypot(footing2.z - footing.z, footing2.y - footing.y);
      out2.quad(
        out2.vertex(-x, footing.y, footing.z, 0, footing.ny, footing.nz, -x, v),
        out2.vertex(x, footing.y, footing.z, 0, footing.ny, footing.nz, x, v),
        out2.vertex(x, footing2.y, footing2.z, 0, footing2.ny, footing2.nz, x, v + distance),
        out2.vertex(-x, footing2.y, footing2.z, 0, footing2.ny, footing2.nz, -x, v + distance),
      );
      v += distance;
    }
    if (pen) {
      drawSolids2(pen, list.map((e) => [x, e.y, e.z]).reverse());
      drawSolids2(
        pen,
        list.map((e) => [-x, e.y, e.z]),
      );
    }
  } else {
    const t = Math.min(a * 0.3, c * 0.5, l * 0.5);
    const wide = n - t * 2;
    const wide2 = r - t * 2;
    for (const [list, list2, list3, list4] of listRoofs(c, l, wide / 2, wide2 / 2, i, i + a)) {
      drawQuad(out2, list, list2, list3, list4);
    }
    const with2 = out.with('roof.tar');
    if (out.lod === 0) {
      doSolids2(
        out.with({
          surface: 'copper.green',
        }),
        rectangle(wide + 0.16, wide2 + 0.16),
        i + a - 0.1,
        i + a + 0.08,
        {
          top: {
            surface: 'roof.tar',
          },
        },
      );
    } else {
      doSolids2(with2, rectangle(wide, wide2), i + a - 0.02, i + a, {});
    }
  }
  if (slate.dormers && out.lod < 2) {
    for (const yaw of [0, Math.PI]) {
      const dormers = slate.dormers;
      const u = n / dormers;
      const d = Math.min(1.5, u * 0.6);
      const y1 = Math.min(1.9, a * 0.72);
      const p = t === 'mansard' ? Math.min(a * 0.3, c * 0.5, l * 0.5) : l;
      const m = t === 'mansard' ? 0.12 * a : 0.16 * a;
      const z = l - (m / a) * p + 0.12;
      const g = z - ((y1 + 0.4) / a) * p - 0.2;
      for (let i2 = 0; i2 < dormers; i2++) {
        drawRoofs2(out.at(0, i + m, 0, yaw).at((i2 + 0.5) * u - c, 0, z), d, y1, z - Math.max(0, g));
      }
    }
  }
}
function listRoofs(e, t, n, r, i, a) {
  const list = [
    [-e, t],
    [e, t],
    [e, -t],
    [-e, -t],
  ];
  const list2 = [
    [-n, r],
    [n, r],
    [n, -r],
    [-n, -r],
  ];
  return list.map((point, index) => {
    const point2 = list[(index + 1) % 4];
    const point3 = list2[(index + 1) % 4];
    const point4 = list2[index];
    return [
      [point[0], i, point[1]],
      [point2[0], i, point2[1]],
      [point3[0], a, point3[1]],
      [point4[0], a, point4[1]],
    ];
  });
}
function drawRoofs2(out, t, y1, r) {
  const x1 = t / 2;
  const with2 = out.with({
    surface: 'paint.matt',
    tint: [214, 208, 194],
    wear: 0.5,
  });
  const o = t * 0.32;
  drawOpenings(with2, -x1, x1, 0, y1, [
    {
      x: -x1 + 0.18,
      y: 0.16,
      w: t - 0.36,
      h: y1 - 0.3,
      fill: 'sash',
      depth: 0.1,
      sill: false,
    },
  ]);
  const solid = out.solid();
  const solid2 = out.solid();
  drawQuad(solid, [x1, 0, 0], [x1, 0, -r], [x1, y1, -r], [x1, y1, 0]);
  drawQuad(solid, [-x1, 0, -r], [-x1, 0, 0], [-x1, y1, 0], [-x1, y1, -r]);
  const x1_2 = x1 + 0.1;
  const y1_2 = y1 - 0.03;
  const d = 0.12;
  drawQuad(solid2, [-x1_2, y1_2, d], [0, y1 + o, d], [0, y1 + o, -r], [-x1_2, y1_2, -r]);
  drawQuad(solid2, [0, y1 + o, d], [x1_2, y1_2, d], [x1_2, y1_2, -r], [0, y1 + o, -r]);
  if (out.lod === 0) {
    doWindows6(with2.at(0, 0, 0.001).solid(), 0, y1, t + 0.18, o - 0.1, 0.11);
  } else {
    drawQuad(with2.solid(), [-x1_2, y1_2, d], [x1_2, y1_2, d], [0, y1 + o, d], [0, y1 + o, d]);
  }
  if (out.lod === 0) {
    drawLedge(with2.solid(), -x1 - 0.06, x1 + 0.06, -0.06, 0.05, 0, 0.08);
  }
}
