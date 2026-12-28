// @ts-nocheck
import { defineProp } from '../core/props/levels-of-detail.ts';
import { lookupOf9 } from '../places/lookup.ts';
import { groundHeight } from '../street/ground-height.ts';
import { hashCell, smoothNoise } from './kit.ts';
import { doRocks3 } from './rocks.ts';
import { makePromise } from './promise.ts';
import { inGap } from '../places/gaps.ts';
import { y } from '../street/kerb-height.ts';

const shrubsNumber = 4.2;
const shrubsNumber2 = 1.3;
export function doShrubs(tile, sheet) {
  if (sheet.lod === 2) {
    return;
  }
  const { x0, z0, size } = tile;
  const fn = lookupOf9(x0, z0, x0 + size, z0 + size);
  const { areas } = tile.data.t;
  if (!fn) {
    return;
  }
  const fn2 = (ax, az) => {
    const r = groundHeight(tile.data, ax, az);
    return r >= 0 && makePromise(areas.kind[r], areas.surface[r]).turf;
  };
  const pen = sheet.pen('solid');
  for (let x0_2 = Math.floor(x0 / shrubsNumber); x0_2 * shrubsNumber < x0 + size; x0_2++) {
    for (let z0_2 = Math.floor(z0 / shrubsNumber); z0_2 * shrubsNumber < z0 + size; z0_2++) {
      const d = hashCell(x0_2, z0_2, 81);
      const x = (x0_2 + 0.1 + 0.8 * hashCell(x0_2, z0_2, 82)) * shrubsNumber;
      const y2 = (z0_2 + 0.1 + 0.8 * hashCell(x0_2, z0_2, 83)) * shrubsNumber;
      if (
        d > 0.64 ||
        x < x0 ||
        y2 < z0 ||
        x >= x0 + size ||
        y2 >= z0 + size ||
        !fn(x, y2) ||
        inGap(x, y2, 'shrub') ||
        ![
          [0, 0],
          [shrubsNumber2, 0],
          [-1.3, 0],
          [0, shrubsNumber2],
          [0, -1.3],
        ].every(
          ([e, t]) => fn2(x + e, y2 + t) || x + e < x0 || y2 + t < z0 || x + e >= x0 + size || y2 + t >= z0 + size,
        )
      ) {
        continue;
      }
      const z = tile.ground(x, y2) + y;
      const yaw = hashCell(x0_2, z0_2, 84) * 6.283;
      const _ = hashCell(x0_2, z0_2, 85);
      if (d < 0.24) {
        if (smoothNoise(x, y2, 15, 87) > 0.42) {
          for (let i = 0; i < 2 + 3 * _; i++) {
            const r = i * 2.4 + yaw;
            const i2 = i * 0.36;
            sheet.stand(
              'green.fern',
              x + Math.cos(r) * i2,
              tile.ground(x + Math.cos(r) * i2, y2 + Math.sin(r) * i2) + y,
              y2 + Math.sin(r) * i2,
              r * 3,
              0.65 + 0.6 * hashCell(x0_2, z0_2, 90 + i),
            );
          }
        }
      } else if (d < 0.38) {
        sheet.stand('shrub.bare', x, z - 0.05, y2, yaw, 0.7 + 1.1 * _);
      } else if (d < 0.48) {
        sheet.stand('shrub.autumn', x, z - 0.05, y2, yaw, 0.5 + 0.7 * _);
      } else if (d < 0.53) {
        sheet.stand('shrub.laurel', x, z - 0.05, y2, yaw, 0.5 + 0.6 * _);
      } else if (d < 0.6) {
        doRocks3(pen, x, z + 0.04, y2, 0.22 + 0.75 * _ ** 3, x0_2 * 7 + z0_2);
        if (_ > 0.5) {
          doRocks3(pen, x + 0.8, z, y2 + 0.3, 0.2 + 0.2 * _, x0_2 + z0_2 * 5);
        }
      } else if (d < 0.64) {
        sheet.stand(_ < 0.4 ? 'green.log' : 'green.bough', x, z, y2, yaw, 0.7 + 0.6 * hashCell(x0_2, z0_2, 86));
      }
    }
  }
}
export function doShrubs2(ctx) {
  defineProp(
    ctx,
    'green.fern',
    (out, t) => {
      const pen = out.pen('solid', {
        shadow: 'near',
      });
      const r = t ? 7 : 11;
      const i = t ? 5 : 13;
      pen.surface('cloth', 0.2);
      for (let x0 = 0; x0 < r; x0++) {
        const r = x0 * 2.399 + 0.4 * hashCell(x0, 3);
        const a = 0.46 + 0.3 * hashCell(x0, 4);
        const cos = Math.cos(r);
        const sin = Math.sin(r);
        const c = hashCell(x0, 5) > 0.7;
        const l = 0.8 + 0.4 * hashCell(x0, 6);
        const fn = (e) => [a * e * (1 - 0.14 * e), a * l * (1 * e - 0.78 * e * e)];
        for (let i2 = 0; i2 < i; i2++) {
          const nz = 0.14 + (0.86 * i2) / i;
          const d = (0.72 / i) * (t ? 1.3 : 1);
          const [f, y] = fn(nz);
          const [m, y2] = fn(nz + d);
          const z = 0.17 * a * 1.5 * Math.sin(Math.min(1, (nz - 0.02) * 2.2) * 1.571) * (1 - nz) ** 0.6;
          const _ = (0.6 + 0.4 * nz) * (0.86 + 0.28 * hashCell(x0, i2));
          pen.tint((c ? 158 : 88) * _, 112 * _, (c ? 62 : 52) * _);
          for (const e of [-1, 1]) {
            const t = [cos * (m + 0.03) - sin * z * e, y2 - z * 0.3, sin * (m + 0.03) + cos * z * e];
            for (const r of [1, -1]) {
              const i = [-cos * 0.4 * r, 0.9 * r, -sin * 0.4 * r];
              const vertex = pen.shade(0.45 + 0.4 * nz).vertex(cos * f, y, sin * f, ...i, 0, nz);
              const vertex2 = pen.vertex(cos * m, y2, sin * m, ...i, 0, nz);
              const vertex3 = pen.shade(1).vertex(...t, ...i, z, nz);
              if (e > 0 == r > 0) {
                pen.triangle(vertex, vertex3, vertex2);
              } else {
                pen.triangle(vertex, vertex2, vertex3);
              }
            }
          }
        }
      }
    },
    [15, 48],
    [0, 1],
  );
  const t = {
    surface: 'bark.rough',
    tint: [206, 196, 180],
    wear: 0.5,
  };
  const n = {
    surface: 'wood.weathered',
    tint: [232, 206, 170],
  };
  defineProp(
    ctx,
    'green.log',
    (out, r) => {
      const sides = r ? 6 : 11;
      const out2 = out.use(t);
      out2.tube(
        [
          [-2.6, 0.16, 0.1],
          [-0.9, 0.2, 0],
          [0.9, 0.17, 0.05],
          [2.4, 0.12, -0.12],
        ],
        0.21,
        sides,
      );
      for (const [t, z, a] of [
        [-2.6, 0.1, -1],
        [2.4, -0.12, 1],
      ]) {
        out
          .at(t + a * 0.01, 0.15, z)
          .turn(0, 0, (-a * Math.PI) / 2)
          .use(n)
          .lathe(
            0,
            0,
            0,
            [
              [0.2, 0],
              [0, 0.02],
            ],
            sides,
          );
      }
      if (r) {
        return;
      }
      const fn = (e, t, radius) => out2.tube([e, t], radius, 6);
      fn([0.6, 0.3, 0], [1.1, 0.75, 0.25], 0.06);
      fn([-1.4, 0.25, 0.1], [-1.8, 0.42, 0.7], 0.07);
    },
    [28, 110],
    [0, 1],
  );
  defineProp(
    ctx,
    'green.bough',
    (out, n) => {
      const out2 = out.use(t);
      const sides = n ? 3 : 6;
      out2.tube(
        [
          [-1.7, 0.05, 0],
          [-0.4, 0.12, 0.12],
          [0.8, 0.1, 0.02],
          [1.9, 0.22, -0.3],
        ],
        0.055,
        sides,
      );
      out2.tube(
        [
          [-0.4, 0.12, 0.12],
          [0.3, 0.24, 0.62],
          [1.1, 0.12, 1],
        ],
        0.032,
        sides,
      );
      if (!n) {
        out2.tube(
          [
            [0.8, 0.1, 0.02],
            [1.3, 0.32, -0.5],
            [1.5, 0.2, -1],
          ],
          0.025,
          5,
        );
        out2.tube(
          [
            [0.3, 0.24, 0.62],
            [0.35, 0.4, 1],
            [0.6, 0.3, 1.3],
          ],
          0.018,
          4,
        );
      }
    },
    [20, 60],
    [0, 1],
  );
}
