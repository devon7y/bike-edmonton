// @ts-nocheck
import { defineProp } from '../core/props/levels-of-detail.ts';
import { Sward } from './sward.ts';
import { doShrubs2 } from './shrubs.ts';
import { out } from './railings.ts';

const tint = [30, 33, 32];
const tint2 = [62, 66, 68];
let systemValue = null;
export const system = {
  name: 'green',
  start(ctx) {
    doSystem(ctx);
    doSystem2(ctx);
    doShrubs2(ctx);
    if (ctx.options.get('sward') !== '0') {
      systemValue = new Sward(ctx);
    }
    ctx.bus.on('jump', () => {
      systemFlag = true;
    });
    ctx.bus.on('shown', () => {
      systemFlag2 = false;
    });
  },
  tile(tile, t) {
    const n = t === 'out' ? undefined : tile.kept.green?.find((out) => out.green === true);
    systemValue?.tile(tile.tx, tile.tz, n);
  },
  frame(e, t) {
    systemValue?.frame(t, systemFlag || systemFlag2);
    if (systemValue?.whole) {
      systemFlag = false;
    }
  },
};
let systemFlag = true;
let systemFlag2 = true;
function doSystem(ctx) {
  const fn = (out, t, n, r, radius) => {
    out.tube(
      [
        [t, r, 0],
        [n, r, 0],
      ],
      radius,
      out.lod ? 3 : 6,
    );
  };
  const fn2 = (out, x, n, width) => {
    out.box(x, -0.25, 0, width, n + 0.25, width, ['bottom']);
  };
  const iron = out.iron / 2;
  defineProp(
    ctx,
    'green.iron',
    (out2, t) => {
      const out3 = out2.use({
        surface: 'iron.painted',
        tint,
        wear: 0.35,
      });
      fn2(out3, -iron, 1.2, 0.06);
      if (t < 2) {
        out3.box(-iron, 1.2, 0, 0.085, 0.05, 0.085, ['bottom']);
      }
      for (const y of [0.16, 1.02]) {
        out3.box(0, y, 0, out.iron, 0.035, 0.03, ['left', 'right']);
      }
      const iron2 = out.iron / 18;
      for (let i = 1; i < 18; i++) {
        const x = -iron + i * iron2;
        if (t === 0) {
          out3.box(x, 0.08, 0, 0.017, 1.08, 0.017, ['bottom', 'top']);
          out3.spire(x, 1.16, 0, 0.03, 0.03, 0.07, 4);
        } else if (i % 2) {
          out3.box(x, 0.08, 0, 0.034, 1.1, 0.004, ['bottom', 'top', 'left', 'right']);
        }
      }
    },
    [22, 70, 150],
    [0, 1, 2],
  );
  const river = out.river / 2;
  defineProp(
    ctx,
    'green.river',
    (out, n) => {
      const out2 = out.use({
        surface: 'steel.painted',
        tint: tint2,
        wear: 0.4,
      });
      out2.box(-river, 0, 0, 0.05, 1.02, 0.11, ['bottom']);
      if (!n) {
        out2.box(-river, 0, 0, 0.16, 0.02, 0.2, ['bottom']);
        out2.box(-river, 1.02, -0.02, 0.05, 0.06, 0.07, ['bottom']);
      }
      out2
        .use({
          surface: 'steel.brushed',
        })
        .tube(
          [
            [-river, 1.08, -0.03],
            [river, 1.08, -0.03],
          ],
          0.032,
          n ? 4 : 8,
        );
      for (const e of n > 1 ? [0.25, 0.6] : [0.14, 0.3, 0.46, 0.62, 0.78, 0.92]) {
        fn(out2, -river, river, e, n > 1 ? 0.02 : n ? 0.013 : 0.009);
      }
    },
    [24, 80, 200],
    [0, 1, 2],
  );
  const low = out.low / 2;
  defineProp(
    ctx,
    'green.low',
    (out, r) => {
      const i = out.use({
        surface: 'iron.painted',
        tint,
        wear: 0.45,
      });
      fn2(i, -low, 0.44, 0.045);
      fn(i, -low, low, 0.42, 0.021);
      if (r < 2) {
        fn(i, -low, low, 0.2, 0.016);
      }
    },
    [16, 45, 85],
    [0, 1, 2],
  );
  for (const [thing, r] of [
    ['green.chain', 2.4],
    ['green.chainTall', 3.7],
  ]) {
    const chain = out.chain / 2;
    defineProp(
      ctx,
      thing,
      (out, n) => {
        const out2 = out.use({
          surface: 'steel.galvanised',
          wear: 0.4,
        });
        out2.tube(
          [
            [-chain, -0.2, 0],
            [-chain, r + 0.04, 0],
          ],
          0.032,
          n ? 4 : 7,
        );
        fn(out2, -chain, chain, r, 0.021);
        if (r > 3) {
          fn(out2, -chain, chain, r / 2, 0.018);
        }
        out2.railing(
          [
            [-chain, 0.04, 0],
            [chain, 0.04, 0],
          ],
          r - 0.06,
          'mesh',
        );
      },
      [24, 80, 190],
      [0, 1, 1],
    );
  }
}
function doSystem2(ctx) {
  defineProp(
    ctx,
    'green.hoop',
    (out, t) => {
      const out2 = out.use({
        surface: 'steel.galvanised',
        wear: 0.4,
      });
      const sides = t ? 4 : 8;
      out2.tube(
        [
          [0, -0.2, 0],
          [0, 2.6, 0],
          [0, 3.25, 0.45],
          [0, 3.3, 1.15],
        ],
        0.07,
        sides,
      );
      if (!t) {
        out2.tube(
          [
            [0, 2.3, 0],
            [0, 2.95, 1.15],
          ],
          0.03,
          5,
        );
      }
      out2
        .use({
          surface: 'paint.gloss',
          tint: [222, 224, 220],
          wear: 0.4,
        })
        .box(0, 2.9, 1.2, 1.4, 0.95, 0.04);
      if (!(t > 1)) {
        out2
          .use({
            surface: 'paint.gloss',
            tint: [196, 74, 34],
          })
          .tube(
            Array.from(
              {
                length: 13,
              },
              (_, index) => {
                const n = (index / 12) * Math.PI * 2;
                return [Math.cos(n) * 0.23, 3.05, 1.5 + Math.sin(n) * 0.23];
              },
            ),
            0.012,
            t ? 3 : 5,
          );
        out2
          .use({
            surface: 'paint.matt',
            tint: [60, 62, 62],
          })
          .box(0, 3.05, 1.225, 0.6, 0.03, 0.01);
      }
    },
    [26, 80, 180],
    [0, 1, 2],
  );
  defineProp(
    ctx,
    'green.net',
    (out, t) => {
      const out2 = out.use({
        surface: 'iron.painted',
        tint: [38, 62, 48],
      });
      for (const e of [-6.4, 6.4]) {
        out2.tube(
          [
            [e, -0.1, 0],
            [e, 1.08, 0],
          ],
          0.04,
          t ? 4 : 7,
        );
      }
      out2
        .use({
          surface: 'canvas',
          tint: [226, 226, 220],
        })
        .box(0, 0.94, 0, 12.8, 0.06, 0.012);
      out2
        .use({
          surface: 'plastic',
          tint: [72, 78, 76],
        })
        .box(0, 0.06, 0, 12.8, 0.88, 0.006, ['top', 'bottom', 'left', 'right']);
    },
    [30, 120],
    [0, 1],
  );
  defineProp(
    ctx,
    'green.court',
    (out, t) => {
      out
        .use({
          surface: 'concrete',
          tint: [236, 234, 226],
          wear: 0.35,
        })
        .box(0, -0.2, 0, 6.1, 5.08, 0.28, ['bottom']);
      if (t > 1) {
        return;
      }
      const out2 = out.use({
        surface: 'paint.matt',
        tint: [224, 224, 216],
        wear: 0.6,
      });
      for (const z of [0.145, -0.145]) {
        for (const x of [-3, 3]) {
          out2.box(x, 0, z, 0.05, 4.86, 0.006, ['bottom']);
        }
      }
    },
    [40, 140, 420],
    [0, 1, 2],
  );
  defineProp(
    ctx,
    'green.goal',
    (out, t) => {
      const out2 = out.use({
        surface: 'paint.gloss',
        tint: [230, 232, 230],
        wear: 0.3,
      });
      const sides = t ? 4 : 8;
      out2.tube(
        [
          [-3.66, 0, 0],
          [-3.66, 2.44, 0],
          [3.66, 2.44, 0],
          [3.66, 0, 0],
        ],
        0.06,
        sides,
      );
      if (!(t > 1)) {
        for (const e of [-3.66, 3.66]) {
          out2.tube(
            [
              [e, 2.44, 0],
              [e, 2.3, -0.9],
              [e, 0.03, -2],
              [e, 0.03, 0],
            ],
            0.025,
            t ? 3 : 5,
          );
        }
        out2.tube(
          [
            [-3.66, 0.03, -2],
            [3.66, 0.03, -2],
          ],
          0.025,
          t ? 3 : 5,
        );
      }
    },
    [30, 110, 260],
    [0, 1, 2],
  );
}
