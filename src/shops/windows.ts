// @ts-nocheck
import { listPaneCodes2 } from '../surfaces/glass/pane-codes.ts';
import { windowRoomsOf } from './window-rooms.ts';
import { drawLedge, drawQuad, wallQuad } from '../buildings/quads.ts';

const windowsOf = (edge, flag) => drawWindows(edge, flag, flag.clear ? 'clear' : 'glass');
const penOf = (edge, frame) =>
  edge.use(frame).pen('solid', {
    shadow: 'near',
  });
const z = -0.045;
export function drawWindows(out, flag, n, r = flag.look.room) {
  const pen = out.pen(n, {
    shadow: 'none',
  });
  pen
    .surface('glass.dark', 0.25 + flag.look.wear * 0.4, 0)
    .tint(255, 255, 255)
    .shade(1)
    .data(flag.seed, windowRoomsOf(r), 0, flag.lit);
  return pen;
}
function doWindows(pen, x0, x1, bulk, head, z, z2, s, c) {
  wallQuad(pen, x0, x1, bulk, head, z2);
  if (s) {
    drawQuad(pen, [x0, bulk, z], [x0, bulk, z2], [x0, head, z2], [x0, head, z]);
  }
  if (c) {
    drawQuad(pen, [x1, bulk, z2], [x1, bulk, z], [x1, head, z], [x1, head, z2]);
  }
}
export function doWindows2(edge, walker, x1, to) {
  const { look, heights } = walker;
  const o = look.body === 'wood' || look.body === 'iron';
  const s = look.body === 'frameless';
  const c = s ? 0.03 : o ? 0.07 : 0.05;
  const pen = penOf(edge, look.frame);
  const bulk = heights.bulk;
  if (heights.bulk > heights.foot + 0.02) {
    doWindows3(edge, walker, x1);
  }
  const d = Math.max(1, Math.round(x1 / look.light));
  const [f, p] = listPaneCodes2(x1 / d, heights.head - bulk);
  wallQuad(windowsOf(edge, walker), 0, x1, bulk, heights.head, z, to + f, bulk + p);
  drawLedge(pen, 0, x1, bulk, bulk + c, z, 0, {
    ends: false,
    under: false,
  });
  drawLedge(pen, 0, x1, heights.head - c, heights.head, z, 0, {
    ends: false,
    over: false,
  });
  if (o && heights.bulk > 0.15) {
    drawLedge(pen, 0, x1, bulk - 0.045, bulk + 0.008, z, 0.045, {
      ends: false,
    });
  }
  const m = look.transom > 0 && heights.head - heights.bar > 0.25;
  const foot = bulk + c;
  const head = heights.head - c;
  for (let i = 0; i <= d; i++) {
    const t = i === 0 || i === d;
    const r = t ? c : s ? 0.012 : c * 0.9;
    const i2 = (x1 * i) / d;
    const x0 = i === 0 ? 0 : i === d ? x1 - c : i2 - r / 2;
    if (s && !t) {
      wallQuad(pen, x0, x0 + r, foot, head, -0.040999999999999995);
    } else {
      doWindows(pen, x0, x0 + r, foot, head, z, o && !t ? 0.014 : 0, i > 0, i < d);
    }
  }
  if (m) {
    for (let i = 0; i < d; i++) {
      const x0 = (x1 * i) / d + (i ? c * 0.45 : c);
      const x1_2 = (x1 * (i + 1)) / d - (i === d - 1 ? c : c * 0.45);
      drawLedge(pen, x0, x1_2, heights.bar - c / 2, heights.bar + c / 2, z, o ? 0.01 : -0.004, {
        ends: false,
      });
      for (let i = 1; i < look.transom; i++) {
        const x0_2 = x0 + ((x1_2 - x0) * i) / look.transom;
        drawLedge(pen, x0_2 - 0.013, x0_2 + 0.013, heights.bar + c / 2, head, z, -0.019999999999999997, {
          over: false,
          under: false,
        });
      }
    }
  }
}
function doWindows3(edge, flag, x1) {
  const { look, heights } = flag;
  const pen = penOf(edge, look.bulkFinish);
  const bulk = heights.bulk - 0.045;
  pen.data(0.2, 0.45, 0.2, flag.seed);
  if (look.bulkhead !== 'panels') {
    wallQuad(pen, 0, x1, heights.foot, heights.bulk, -0.012);
    if (look.bulkhead === 'grille' && heights.bulk > 0.3) {
      const pen = edge
        .use({
          surface: 'panel.metal',
          tint: [150, 152, 150],
          wear: 0.6,
        })
        .pen('solid', {
          shadow: 'none',
        });
      const x1_2 = x1 * 0.5;
      const a = Math.min(0.7, x1 * 0.6) / 2;
      for (let bulk = heights.bulk - 0.3; bulk < heights.bulk - 0.08; bulk += 0.045) {
        pen.shade(0.9);
        drawQuad(
          pen,
          [x1_2 - a, bulk, -0.004],
          [x1_2 + a, bulk, -0.004],
          [x1_2 + a, bulk + 0.03, -0.011],
          [x1_2 - a, bulk + 0.03, -0.011],
        );
      }
    }
    if (heights.bulk > 0.25) {
      const pen = penOf(edge, {
        surface: 'stone.granite',
        wear: 0.6,
      });
      drawLedge(pen, 0, x1, heights.foot, 0.1, -0.02, 0.012, {
        ends: false,
      });
    }
    return;
  }
  const s = Math.max(1, Math.round(x1 / 0.85));
  const x1_2 = x1 / s;
  const l = 0.075;
  const head = Math.min(0.14, heights.bulk * 0.3);
  pen.shade(0.9);
  wallQuad(pen, 0, x1, heights.foot, heights.bulk, -0.03);
  pen.shade(1);
  drawLedge(pen, 0, x1, heights.foot, head, -0.03, 0.006, {
    ends: false,
    under: false,
  });
  drawLedge(pen, 0, x1, bulk - l, bulk, -0.03, 0, {
    ends: false,
    over: false,
  });
  for (let i = 0; i <= s; i++) {
    doWindows(
      pen,
      Math.max(0, i * x1_2 - l / 2),
      Math.min(x1, i * x1_2 + l / 2),
      head,
      bulk - l,
      -0.03,
      0,
      i > 0,
      i < s,
    );
  }
  for (let i = 0; i < s; i++) {
    const x0 = i * x1_2 + l / 2 + 0.05;
    const x1 = (i + 1) * x1_2 - l / 2 - 0.05;
    const foot = head + 0.05;
    const head2 = bulk - l - 0.05;
    if (x1 - x0 > 0.15 && head2 - foot > 0.08) {
      drawLedge(pen, x0, x1, foot, head2, -0.03, -0.014);
    }
  }
}
export function doWindows4(edge, walker, x1, from, leaves) {
  const { look, heights } = walker;
  const s = look.body === 'wood' || look.body === 'iron' || look.body === 'wall';
  const c = look.body === 'frameless';
  const pen = penOf(edge, look.frame);
  const x0 = s ? 0.07 : 0.05;
  const bar = Math.min(heights.bar, heights.head);
  const pen2 = windowsOf(edge, walker);
  doWindows(pen, 0, x0, 0, heights.head, -0.075, 0, false, true);
  doWindows(pen, x1 - x0, x1, 0, heights.head, -0.075, 0, true, false);
  if (heights.head - bar > 0.2) {
    const [e, t] = listPaneCodes2(x1 - 2 * x0, heights.head - bar);
    wallQuad(pen2, x0, x1 - x0, bar, heights.head, z, from + x0 + e, bar + t);
    drawLedge(pen, x0, x1 - x0, bar - 0.03, bar + 0.04, -0.065, -0.004, {
      ends: false,
    });
    drawLedge(pen, x0, x1 - x0, heights.head - x0, heights.head, z, -0.004, {
      ends: false,
      over: false,
    });
  } else {
    drawLedge(pen, x0, x1 - x0, heights.head - x0, heights.head, -0.075, -0.004, {
      ends: false,
      over: false,
    });
  }
  const head = heights.head - bar > 0.2 ? bar - 0.035 : heights.head - x0 - 0.005;
  const depth = -0.03;
  const h = (x1 - 2 * x0) / leaves;
  const pen3 = edge
    .use({
      surface: s ? 'bronze' : 'steel.brushed',
      wear: 0.7,
    })
    .pen('solid', {
      shadow: 'none',
    });
  drawLedge(pen3, 0, x1, heights.foot, 0.018, -0.1, 0.02);
  const _ = c ? 0.012 : s ? 0.11 : 0.055;
  const v = c ? 0.09 : s ? 0.3 : 0.14;
  const y = c ? 0.08 : s ? 0.12 : 0.07;
  for (let i = 0; i < leaves; i++) {
    const a = x0 + i * h + 0.004;
    const o = a + h - 0.008;
    const z = -0.048;
    const [g, b] = listPaneCodes2(o - a - 2 * _, head - y - v);
    wallQuad(pen2, a + _, o - _, 0.02 + v, head - y, z, from + a + _ + g, 0.02 + v + b);
    for (const x0 of [a, o - _]) {
      drawLedge(pen, x0, x0 + _, 0.02, head, z, depth, {
        over: false,
        under: false,
      });
    }
    drawLedge(pen, a + _, o - _, 0.02, 0.02 + v, z, depth, {
      ends: false,
      under: false,
    });
    drawLedge(pen, a + _, o - _, head - y, head, z, depth, {
      ends: false,
      over: false,
    });
    if (s) {
      const pen = edge
        .use({
          surface: 'bronze',
          wear: 0.35,
        })
        .pen('solid', {
          shadow: 'none',
        });
      drawLedge(pen, a + _ * 0.6, o - _ * 0.6, 0.05, 0.05 + v * 0.62, depth, -0.026, {
        under: false,
      });
    }
    const x = (leaves === 2 ? i === 1 : walker.seed > 0.5) ? a + _ * 0.5 : o - _ * 0.5;
    const pen3 = edge
      .use({
        surface: s ? 'bronze' : 'steel.brushed',
        wear: 0.25,
      })
      .pen('solid', {
        shadow: 'none',
      });
    if (!s && !c && (walker.seed * 7) % 1 > 0.45) {
      drawLedge(pen3, a + _ * 0.5, o - _ * 0.5, 0.98, 1.015, 0.0050000000000000044, 0.025);
      for (const x0 of [a + _ * 0.5, o - _ * 0.5 - 0.025]) {
        drawLedge(pen3, x0, x0 + 0.025, 0.985, 1.01, depth, 0.005999999999999998, {});
      }
    } else {
      const e = c ? 0.55 : s ? 0.13 : 0.2;
      const foot = c ? 0.75 : 0.93;
      drawLedge(pen3, x - 0.012, x + 0.012, foot, foot + e, 0.0050000000000000044, 0.028000000000000004);
      for (const foot2 of [foot + 0.012, foot + e - 0.032]) {
        drawLedge(pen3, x - 0.008, x + 0.008, foot2, foot2 + 0.02, depth, 0.005999999999999998, {});
      }
    }
    if (!c) {
      drawLedge(pen3, x - 0.018, x + 0.018, 1.2, 1.236, depth, -0.018);
    }
  }
}
