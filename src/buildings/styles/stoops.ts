// @ts-nocheck
import { drawIronwork6 } from './ironwork.ts';
import './kit.ts';
import { drawLedge, drawQuad, wallQuad } from '../quads.ts';

export function drawStoops(out, t) {
  const out2 = out.upTo(0);
  const random = out.random;
  if (!out2) {
    return;
  }
  const i = random.chance(0.5) ? 1 : -1;
  const a = t.w / 2 + (t.fancy ? 0.52 : 0.3);
  if (t.houseNo) {
    const text = String(t.houseNo);
    const letters = random.choose(['roman', 'serif', 'grotesk', 'slab.caps']);
    if (random.chance(0.4)) {
      out2
        .use({
          surface: 'paint.gloss',
          tint: [26, 30, 36],
          wear: 0.2,
        })
        .box(t.x + i * a, t.y + 1.62, 0.012, 0.13 + text.length * 0.1, 0.24, 0.024, ['back']);
      out2.sign(t.x + i * a, t.y + 1.74, 0.028, 0.09 + text.length * 0.095, 0.15, {
        text,
        letters,
        ink: [232, 228, 214],
        board: null,
        raised: 0.002,
      });
    } else {
      out2.sign(t.x + i * a, t.y + 1.74, 0.006, 0.1 + text.length * 0.1, 0.17, {
        text,
        letters,
        ink: t.ink,
        board: null,
        raised: 0.012,
      });
    }
  }
  if (t.many) {
    out2
      .use({
        surface: 'steel.brushed',
        wear: 0.4,
      })
      .box(t.x - i * (a - 0.08), t.y + 1.25, 0.012, 0.16, 0.3, 0.024, ['back']);
    for (let i2 = 0; i2 < 4; i2++) {
      out2
        .use({
          surface: 'plastic',
          tint: [30, 30, 32],
        })
        .box(t.x - i * (a - 0.08), t.y + 1.29 + i2 * 0.06, 0.026, 0.1, 0.028, 0.008, ['back']);
    }
  }
  const o = t.fancy ? [-1, 1] : random.chance(0.6) ? [i] : [];
  const whole = random.whole(3);
  const out3 = out2.use(
    whole === 1
      ? 'bronze'
      : {
          surface: 'iron.painted',
          tint: [24, 25, 26],
          wear: 0.3,
        },
  );
  for (const e of o) {
    const x = t.x + e * a;
    const y = t.y + (t.fancy ? 2.15 : 2.05);
    if (whole === 2) {
      out3.box(x, y - 0.08, 0.03, 0.1, 0.16, 0.06, ['back']);
      out2.lamp(x, y, 0.1, 0.075, [255, 226, 176], 0.5);
    } else {
      out3.box(x, y + 0.1, 0.05, 0.04, 0.04, 0.1, ['back']);
      out3.box(x, y - 0.13, 0.11, 0.11, 0.025, 0.11);
      out3.box(x, y + 0.12, 0.11, 0.15, 0.03, 0.15);
      out3.box(x, y + 0.15, 0.11, 0.08, 0.04, 0.08, ['bottom']);
      for (const [e, z] of [
        [-0.045, 0.065],
        [0.045, 0.065],
        [-0.045, 0.155],
        [0.045, 0.155],
      ]) {
        out3.box(x + e, y - 0.11, z, 0.012, 0.23, 0.012, ['top', 'bottom']);
      }
      out2.lamp(x, y, 0.11, 0.04, [255, 214, 150], 0.5);
    }
  }
}
export function drawStoops2(out, x, pave) {
  const out2 = out.upTo(0);
  if (!out2) {
    return;
  }
  const chance = out2.random.chance(0.55);
  const out3 = out2.use(
    chance
      ? {
          surface: 'paint.gloss',
          tint: [168, 30, 26],
          wear: 0.4,
        }
      : {
          surface: 'bronze',
          wear: 0.4,
        },
  );
  out3.box(x, pave + 0.62, 0.01, 0.4, 0.24, 0.02, ['back']);
  for (const e of [-1, 1]) {
    out3.tube(
      [
        [x + e * 0.09, pave + 0.74, 0.01],
        [x + e * 0.1, pave + 0.73, 0.1],
        [x + e * 0.12, pave + 0.7, 0.17],
      ],
      0.045,
      8,
    );
    out3.tube(
      [
        [x + e * 0.12, pave + 0.7, 0.165],
        [x + e * 0.126, pave + 0.692, 0.19],
      ],
      0.056,
      8,
    );
  }
}
export function drawStoops3(out, t, random) {
  const out2 = out.upTo(0);
  if (!out2) {
    return;
  }
  const i = 0.66;
  const x0 = t.x + (random < 0.7 ? t.w / 2 - i / 2 : 0.05);
  const foot = t.y - 0.62;
  const pen = out2
    .use({
      surface: 'panel.metal',
      tint: random < 0.5 ? [150, 146, 136] : [96, 94, 90],
      wear: 0.6,
    })
    .pen('solid', {
      shadow: 'none',
    });
  if (t.y < 22) {
    drawLedge(pen, x0, x0 + i, foot, foot + 0.42, 0, 0.04, {
      under: false,
      over: t.y < 7,
      ends: t.y < 14,
    });
  }
  pen.surface('mesh.dark', 0.5).tint(190, 190, 186).shade(0.8);
  wallQuad(pen, x0 + 0.04, x0 + i - 0.04, foot + 0.04, foot + 0.38, 0.044);
}
export function drawStoops4(out, flats, rail, tint, wall, a = 9) {
  const depth = 1.35;
  const width = Math.min(a, Math.max(2.7, flats.w + 0.7));
  const x0 = flats.x + flats.w / 2 - width / 2;
  const x1 = x0 + width;
  const head = flats.y - 0.1;
  const d = 1.05;
  const out2 = out.use({
    surface: 'concrete',
    wear: 0.55,
  });
  if (out.lod) {
    drawLedge(out2.pen('solid'), x0, x1, head - 0.17, head, 0, depth, {
      ends: false,
    });
  } else {
    out2.box((x0 + x1) / 2, head - 0.17, depth / 2, width, 0.17, depth, ['back']);
  }
  if (rail === 'panel') {
    const pen = out.use(wall.surface === 'panel.metal' ? 'concrete.precast' : wall).pen('solid');
    for (const [z, r] of out.lod
      ? [[depth, 1]]
      : [
          [depth, 1],
          [1.25, -1],
        ]) {
      if (r > 0) {
        wallQuad(pen, x0, x1, head, head + d, z);
      } else {
        pen.shade(0.7);
        drawQuad(pen, [x1, head, z], [x0, head, z], [x0, head + d, z], [x1, head + d, z]);
        pen.shade(1);
      }
    }
    if (out.lod === 0) {
      drawQuad(pen, [x0, head + d, depth], [x1, head + d, depth], [x1, head + d, 1.25], [x0, head + d, 1.25]);
    }
    drawQuad(pen, [x0, head, 0], [x0, head, depth], [x0, head + d, depth], [x0, head + d, 0]);
    drawQuad(pen, [x1, head, depth], [x1, head, 0], [x1, head + d, 0], [x1, head + d, depth]);
    return;
  }
  const pen = out
    .use({
      surface: 'steel.painted',
      tint,
      wear: 0.4,
    })
    .pen('solid', {
      shadow: 'near',
    });
  const m = out.lod === 0;
  const h = m ? 0.045 : 0.09;
  const g = [
    [x0, 0, x0, depth],
    [x0, depth, x1, depth],
    [x1, depth, x1, 0],
  ];
  if (!(
    rail === 'bars' &&
    m &&
    flats.y < 30 &&
    drawIronwork6(
      out,
      [
        [x0, head, 0],
        [x0, head, depth],
        [x1, head, depth],
        [x1, head, 0],
      ],
      tint,
      d,
    )
  )) {
    for (const [r, i, a, o] of g) {
      if (!m && rail === 'bars' && a === r) {
        continue;
      }
      const distance = Math.hypot(a - r, o - i);
      const c = (a - r) / distance;
      const l = (o - i) / distance;
      const fn = (e, t, n, a, o = true) => {
        const point = [r + c * e, i + l * e];
        const point2 = [r + c * t, i + l * t];
        drawQuad(
          pen,
          [point[0], n, point[1]],
          [point2[0], n, point2[1]],
          [point2[0], a, point2[1]],
          [point[0], a, point[1]],
        );
        if (o) {
          drawQuad(
            pen,
            [point2[0], n, point2[1]],
            [point[0], n, point[1]],
            [point[0], a, point[1]],
            [point2[0], a, point2[1]],
          );
        }
      };
      fn(0, distance, head + d - h, head + d, m && flats.y < 22);
      if (rail === 'bars' && m) {
        const e = flats.y > 12;
        const [n, i] = flats.y > 20 ? [0.42, 0.034] : e ? [0.24, 0.022] : [0.16, 0.016];
        fn(0, distance, head + 0.1, head + 0.13, !e);
        if (flats.y > 30) {
          fn(0, distance, head + 0.55, head + 0.6, false);
          if (a > r) {
            fn(0, 0.06, head, head + d - h, false);
            fn(distance - 0.06, distance, head, head + d - h, false);
          }
        } else {
          const distance2 = Math.round(distance / n);
          for (let i2 = 0; i2 <= distance2; i2++) {
            const distance3 = Math.min(distance - i, (distance * i2) / distance2);
            fn(distance3, distance3 + i, head, head + d - h, !e);
          }
        }
      } else {
        const pen =
          rail === 'glass'
            ? out
                .pen('glass', {
                  shadow: 'none',
                })
                .tint(170, 190, 186)
                .data(0.5, 7 / 255, 0, 0)
            : null;
        if (pen) {
          drawQuad(pen, [r, head + 0.05, i], [a, head + 0.05, o], [a, head + d - h, o], [r, head + d - h, i]);
        }
      }
    }
  }
}
