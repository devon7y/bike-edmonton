// @ts-nocheck
import '../../places/nothing.ts';
import { drawGhostSigns } from '../../signs/ghost-signs.ts';

const bulkheadsTable = {
  surface: 'roof.tar',
  wear: 0.5,
};
const bulkheadsTable2 = {
  surface: 'steel.galvanised',
  wear: 0.55,
};
const bulkheadsList = [
  [92, 92, 90],
  [98, 58, 48],
  [58, 66, 72],
  [140, 136, 126],
  [64, 84, 74],
  [112, 108, 100],
  [70, 66, 62],
];
export function drawBulkheads(out, house) {
  const { w, d, h, fall } = house;
  const z = w / 2;
  const z2 = d / 2;
  const out2 = out.use(house.wall);
  const l = out.lod > 0;
  if (fall) {
    const h2 = h - Math.min(fall, h - 1.2) * 1.6;
    out2.face([
      [-z, 0, z2],
      [z, 0, z2],
      [z, h, z2],
      [-z, h, z2],
    ]);
    out2.face([
      [z, 0, -z2],
      [-z, 0, -z2],
      [-z, h2, -z2],
      [z, h2, -z2],
    ]);
    out2.face([
      [z, 0, z2],
      [z, 0, -z2],
      [z, h2, -z2],
      [z, h, z2],
    ]);
    out2.face([
      [-z, 0, -z2],
      [-z, 0, z2],
      [-z, h, z2],
      [-z, h2, -z2],
    ]);
    const n = 0.1;
    const u = (h - h2) / d;
    const fn = (e) => h2 + (e + z2) * u;
    const f = [-z - n, fn(z2 + n), z2 + n];
    const p = [z + n, fn(z2 + n), z2 + n];
    const m = [z + n, fn(-z2 - n), -z2 - n];
    const h3 = [-z - n, fn(-z2 - n), -z2 - n];
    const fn2 = (point) => [point[0], point[1] + 0.1, point[2]];
    const out3 = out.use(bulkheadsTable);
    out3.face([fn2(f), fn2(p), fn2(m), fn2(h3)]);
    if (!l) {
      out3.face([f, p, fn2(p), fn2(f)]);
      out3.face([p, m, fn2(m), fn2(p)]);
      out3.face([m, h3, fn2(h3), fn2(m)]);
      out3.face([h3, f, fn2(f), fn2(h3)]);
      out3.face([h3, m, p, f]);
    }
  } else {
    out2.box(0, 0, 0, w, h, d, ['top', 'bottom']);
    if (house.kind === 'plant') {
      out
        .use({
          ...house.wall,
          wear: 0.6,
        })
        .box(0, h, 0, w + 0.1, 0.1, d + 0.1, ['bottom']);
    } else {
      out.use(bulkheadsTable).box(0, h, 0, w + 0.16, 0.13, d + 0.16, ['bottom']);
      if (!l && house.kind === 'lift') {
        const out2 = out.use(bulkheadsTable2);
        out2.box(z * 0.3, h + 0.13, 0, 0.5, 0.35, 0.5, ['bottom']);
        out2.lathe(
          -z * 0.5,
          h + 0.13,
          z2 * 0.3,
          [
            [0.16, 0],
            [0.16, 0.4],
            [0.3, 0.48],
            [0.01, 0.64],
          ],
          7,
        );
      }
    }
  }
  if (l) {
    return;
  }
  out.use(bulkheadsTable).box(0, 0, 0, w + 0.05, 0.22, d + 0.05, ['bottom']);
  const x = (house.flip ? -1 : 1) * Math.max(0, z - 0.85);
  const tint = bulkheadsList[Math.floor(out.random() * bulkheadsList.length)];
  const out3 = out.use({
    surface: 'steel.painted',
    tint,
    wear: 0.7,
  });
  out3.box(x, 0.24, z2, 1.06, 2.02, 0.05, ['back', 'bottom']);
  out3
    .use({
      tint: tint.map((e) => e * 0.82),
    })
    .face([
      [x - 0.45, 0.28, z2 + 0.031],
      [x + 0.45, 0.28, z2 + 0.031],
      [x + 0.45, 2.18, z2 + 0.031],
      [x - 0.45, 2.18, z2 + 0.031],
    ]);
  out.use('steel.brushed').box(x + 0.34, 1.2, z2 + 0.05, 0.05, 0.14, 0.06, ['back']);
  out
    .use({
      surface: 'concrete',
      wear: 0.6,
    })
    .box(x, 0, z2 + 0.3, 1.3, 0.24, 0.6, ['bottom', 'back']);
  out
    .use({
      surface: 'plastic',
      tint: [214, 208, 190],
    })
    .box(x, 2.38, z2, 0.16, 0.1, 0.16, ['back', 'top']);
  if (house.kind !== 'stair') {
    const out2 = out.use({
      surface: 'panel.metal',
      tint: [120, 122, 120],
      wear: 0.7,
    });
    for (const e of house.kind === 'plant' ? [0, 1, 2, 3] : [1, 2]) {
      const out = out2.turn((e * Math.PI) / 2);
      const z3 = e % 2 ? z : z2;
      const d2 = e % 2 ? d : w;
      const d3 = house.kind === 'plant' ? d2 * 0.36 : Math.min(0.8, d2 * 0.3);
      if (house.kind === 'plant' && e === 0) {
        drawBulkheads2(out, house.flip ? -z + 2 : -z + 0.4, house.flip ? z - 0.4 : z - 2, h * 0.35, h * 0.85, z3);
      } else {
        drawBulkheads2(out, -d3, d3, h * 0.4, h * 0.78, z3);
      }
    }
  } else if (!fall && out.random() < 0.5) {
    const out2 = out.turn(house.flip ? Math.PI / 2 : -Math.PI / 2);
    out2
      .use({
        surface: 'paint.matt',
        tint: [120, 116, 106],
      })
      .box(0, 1.2, z, 0.9, 0.85, 0.05, ['back']);
    out2
      .use({
        surface: 'glass.block',
        wear: 0.7,
      })
      .face([
        [-0.38, 1.26, z + 0.031],
        [0.38, 1.26, z + 0.031],
        [0.38, 1.99, z + 0.031],
        [-0.38, 1.99, z + 0.031],
      ]);
  }
  if (out.random() < 0.3) {
    const out2 = out.turn(Math.PI);
    const count = Math.min(w - 0.5, 2.6);
    drawGhostSigns(out2, -count / 2, 0.3, count, Math.min(1.7, (fall ? h * 0.5 : h) - 0.6), z2 + 0.006, 0.6);
  }
  if (house.kind === 'lift' && h > 3.6) {
    for (const t of [-0.2, 0.2]) {
      out
        .use({
          surface: 'iron.painted',
          tint: [70, 66, 62],
          wear: 0.7,
        })
        .box(-x * 0.6 + t, 0, z2 + 0.14, 0.03, h + 0.9, 0.03, ['bottom']);
      if (t > 0) {
        for (let i = 0.35; i < h + 0.6; i += 0.32) {
          out
            .use({
              surface: 'iron.painted',
              tint: [70, 66, 62],
              wear: 0.7,
            })
            .face([
              [-x * 0.6 - 0.2, i, z2 + 0.15],
              [-x * 0.6 + 0.2, i, z2 + 0.15],
              [-x * 0.6 + 0.2, i + 0.025, z2 + 0.14],
              [-x * 0.6 - 0.2, i + 0.025, z2 + 0.14],
            ]);
        }
      }
    }
  }
}
function drawBulkheads2(out, t, d, r, i, z) {
  out.use('mesh.dark').face([
    [t, r, z + 0.012],
    [d, r, z + 0.012],
    [d, i, z + 0.012],
    [t, i, z + 0.012],
  ]);
  const o = Math.max(3, Math.min(9, Math.round((i - r) / 0.24)));
  const s = (i - r) / o;
  for (let i = 0; i < o; i++) {
    const o = r + i * s;
    out.face([
      [t, o, z + 0.06],
      [d, o, z + 0.06],
      [d, o + s * 0.6, z + 0.02],
      [t, o + s * 0.6, z + 0.02],
    ]);
  }
}
export function drawBulkheads3(out, stack) {
  const y = -0.4;
  if (out.lod > 0) {
    out.use(stack.wall).box(0, y, 0, stack.w, stack.h + 0.09 - y, stack.d, ['bottom']);
    return;
  }
  out.use(stack.wall).box(0, y, 0, stack.w, stack.h - y, stack.d, ['bottom', 'top']);
  out
    .use({
      surface: 'stone.bluestone',
      wear: 0.7,
    })
    .box(0, stack.h, 0, stack.w + 0.12, 0.09, stack.d + 0.12, ['bottom']);
  if (!stack.pots) {
    out.use(bulkheadsTable).box(0, stack.h + 0.09, 0, stack.w * 0.5, 0.06, stack.d * 0.5, ['bottom']);
    return;
  }
  const r =
    out.random() < 0.65
      ? {
          surface: 'terracotta',
          tint: [166, 98, 70],
          wear: 0.7,
        }
      : bulkheadsTable2;
  for (let i = 0; i < stack.pots; i++) {
    const x = ((i + 0.5) / stack.pots - 0.5) * (stack.w - 0.15);
    const a = 0.35 + out.random() * 0.35;
    if (r === bulkheadsTable2) {
      out.use(bulkheadsTable2).lathe(
        x,
        stack.h + 0.09,
        0,
        [
          [0.1, 0],
          [0.1, a],
          [0.19, a + 0.05],
          [0.01, a + 0.18],
        ],
        5,
      );
    } else {
      out.use(r).lathe(
        x,
        stack.h + 0.09,
        0,
        [
          [0.13, 0],
          [0.145, a + 0.07],
          [0.07, a + 0.05],
        ],
        5,
      );
    }
  }
}
export function drawBulkheads4(out, duct) {
  const out2 = out.use(bulkheadsTable2);
  for (let i = 0; i + 1 < duct.path.length; i++) {
    const path = duct.path[i];
    const path2 = duct.path[i + 1];
    const distance = Math.hypot(path2[0] - path[0], path2[1] - path[1]);
    if (distance < 0.3) {
      continue;
    }
    const out3 = out2.at(
      (path[0] + path2[0]) / 2,
      duct.up,
      (path[1] + path2[1]) / 2,
      Math.atan2(path2[1] - path[1], path2[0] - path[0]),
    );
    const width = distance + (i ? duct.w * 0.9 : duct.w);
    out3.box(0, 0, 0, width, duct.h + i * 0.012, duct.w, out.lod ? ['bottom', 'left', 'right'] : []);
    if (!out.lod) {
      for (let x = -distance / 2 + 1.2; x < distance / 2 - 0.5; x += 1.5) {
        out3.box(x, -0.02, 0, 0.05, duct.h + 0.06, duct.w + 0.06);
      }
      for (let x = -distance / 2 + 0.8; x < distance / 2; x += 3) {
        for (const n of [-1, 1]) {
          out3
            .use({
              surface: 'iron.painted',
              tint: [80, 78, 74],
              wear: 0.6,
            })
            .box(x, -duct.up, n * duct.w * 0.4, 0.05, duct.up, 0.05, ['top', 'bottom']);
        }
      }
    }
  }
}
export function drawBulkheads5(out, terrace) {
  const { w, d } = terrace;
  const out2 = out.use({
    surface: terrace.grey ? 'wood.weathered' : 'ground.timber',
    tint: terrace.grey ? [255, 255, 255] : [255, 238, 220],
    wear: 0.35,
  });
  out2.box(0, -0.14, 0, w, 0.14, d, ['bottom', 'top']);
  const out3 = out2.pen('solid');
  out3.quad(
    out3.vertex(-w / 2, 0, d / 2, 0, 1, 0, 0, 0),
    out3.vertex(w / 2, 0, d / 2, 0, 1, 0, w, 0),
    out3.vertex(w / 2, 0, -d / 2, 0, 1, 0, w, d),
    out3.vertex(-w / 2, 0, -d / 2, 0, 1, 0, 0, d),
  );
  if (!terrace.rail) {
    return;
  }
  const o = [-w / 2 + 0.05, d / 2 - 0.05];
  const s = [w / 2 - 0.05, d / 2 - 0.05];
  const c = [w / 2 - 0.05, -d / 2 + 0.05];
  const l = [-w / 2 + 0.05, -d / 2 + 0.05];
  const out4 = out.use(
    terrace.grey
      ? {
          surface: 'iron.painted',
          tint: [44, 44, 44],
          wear: 0.4,
        }
      : {
          surface: 'wood.weathered',
          wear: 0.3,
        },
  );
  for (const [point, point2] of [
    [o, s],
    [s, c],
    [l, o],
  ]) {
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    const out2 = out4.at(
      (point[0] + point2[0]) / 2,
      0,
      (point[1] + point2[1]) / 2,
      Math.atan2(point2[1] - point[1], point2[0] - point[0]),
    );
    out2.box(0, 1, 0, distance, 0.06, 0.08, out.lod ? ['bottom', 'left', 'right'] : ['left', 'right']);
    if (!out.lod) {
      for (const y of [0.25, 0.5, 0.75]) {
        out2.box(0, y, 0, distance, 0.025, 0.025, ['left', 'right']);
      }
      for (let i = 0, t = Math.max(1, Math.round(distance / 1.6)); i <= t; i++) {
        out2.box(-distance / 2 + (distance * i) / t, 0, 0, 0.07, 1, 0.07, ['top', 'bottom']);
      }
    }
  }
}
