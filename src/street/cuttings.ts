// @ts-nocheck
import '../places/lookup.ts';
import { parkWallsOf } from './park-walls.ts';
import { groundHeight } from './ground-height.ts';
import { groundOf3 } from './ground.ts';
import { inGap } from '../places/gaps.ts';

const cuttingsNumber = 1;
const cuttingsNumber2 = 0.4;
const cuttingsNumber3 = 0.12;
const cuttingsNumber4 = -0.3;
export function drawCuttings(ground, out) {
  const { tile } = ground;
  const t = tile.data.t;
  const list = groundOf3(t);
  if (!list.length) {
    return;
  }
  const out2 = out.pen('solid');
  const out3 = out.pen('solid', {
    shadow: 'none',
  });
  const bare = ground.open.bare;
  const fn = (e, t) => e >= tile.x0 && t >= tile.z0 && e < tile.x0 + tile.size && t < tile.z0 + tile.size;
  const fn2 = (e, t, took) =>
    list.some((edge) => {
      if (edge.cut === took.cut && Math.abs(edge.k - took.k) < 4) {
        return false;
      }
      const bx = edge.bx - edge.ax;
      const bz = edge.bz - edge.az;
      const o = ((e - edge.ax) * bx + (t - edge.az) * bz) / (bx * bx + bz * bz);
      return (
        o >= 0 && o <= 1 && Math.abs((e - edge.ax) * bz - (t - edge.az) * bx) / Math.hypot(bx, bz) < edge.half - 0.2
      );
    });
  const byKey = new Map();
  for (const e of list) {
    for (const t of [0, 1]) {
      const r = e.cut + '/' + t;
      const list = byKey.get(r) ?? [];
      const a = t ? 1 : -1;
      const [o, s] = e.na;
      const half = e.half + 0.1;
      byKey.set(r, list);
      const fn2 = (t) => groundHeight(tile.data, e.ax + o * t * a, e.az + s * t * a) < 0;
      if (!fn(e.ax + o * (half + 4) * a, e.az + s * (half + 4) * a) || !fn(e.ax, e.az)) {
        continue;
      }
      let half2 = half;
      if (fn2(half + 2) && fn2(half + 4)) {
        while (half2 > 1 && fn2(half2)) {
          half2 -= 0.3;
        }
      }
      list.push([e.k, half2 > 1 ? half2 : half]);
    }
  }
  for (const edge of list) {
    const bx = edge.bx - edge.ax;
    const bz = edge.bz - edge.az;
    const distance = Math.hypot(bx, bz);
    const f = Math.max(
      1,
      Math.round(
        distance / (out.lod && parkWallsOf((edge.ax + edge.bx) / 2, (edge.az + edge.bz) / 2) === undefined ? 4 : 1.3),
      ),
    );
    out3.surface('ground.asphaltOld', 0.6).tint(200, 199, 197);
    const fn3 = (e, t, n, [r, i], a) => out3.vertex(e + r * a, t - 0.04, n + i * a, 0, 1, 0, 0, 0);
    if (fn((edge.ax + edge.bx) / 2, (edge.az + edge.bz) / 2)) {
      const [point, point2] = [0, 1].map((t) =>
        [edge.k, edge.k + 1].map(
          (n) =>
            (t ? 1 : -1) *
            (byKey.get(edge.cut + '/' + t).find((e) => e[0] >= n) ??
              byKey.get(edge.cut + '/' + t).at(-1) ?? [0, edge.half + 0.1])[1],
        ),
      );
      out3.quad(
        fn3(edge.ax, edge.ay, edge.az, edge.na, point[0]),
        fn3(edge.ax, edge.ay, edge.az, edge.na, point2[0]),
        fn3(edge.bx, edge.by, edge.bz, edge.nb, point2[1]),
        fn3(edge.bx, edge.by, edge.bz, edge.nb, point[1]),
      );
    }
    for (const t of [-1, 1]) {
      const o = (-bz / distance) * t;
      const u = (bx / distance) * t;
      for (let i = 0; i < f; i++) {
        const point = [i / f, (i + 1) / f].map((n) => {
          const x = edge.ax + bx * n;
          const z = edge.az + bz * n;
          const ox = (edge.na[0] + (edge.nb[0] - edge.na[0]) * n) * t;
          const oz = (edge.na[1] + (edge.nb[1] - edge.na[1]) * n) * t;
          const high = bare(x + o * (edge.half + 0.6), z + u * (edge.half + 0.6));
          return {
            x,
            z,
            ox,
            oz,
            floor: edge.ay + (edge.by - edge.ay) * n,
            high,
            s: n * distance,
          };
        });
        const [stage, stage2] = t > 0 ? point : [point[1], point[0]];
        const x = (stage2.x + stage.x) / 2;
        const z = (stage2.z + stage.z) / 2;
        if (
          !fn(x, z) ||
          (stage2.high + stage.high - stage2.floor - stage.floor) / 2 < 0.45 ||
          fn2(x + o * edge.half, z + u * edge.half, edge) ||
          inGap(x, z, 'CutWall')
        ) {
          continue;
        }
        const y = parkWallsOf(x + o * edge.half, z + u * edge.half);
        if (
          y !== undefined &&
          ((stage2.high = Math.min(stage2.high, y - 1.8)),
          (stage.high = Math.min(stage.high, y - 1.8)),
          stage2.high + cuttingsNumber < stage2.floor + 0.1)
        ) {
          continue;
        }
        const b = z < -9500 || tile.placeAt(x, z)?.startsWith('park-') ? 'stone.schist' : 'stone.ashlar';
        const fn3 = (t, fn, r, fn2, nx, ny, nz, l) => {
          const fn3 = (t, n, y, v) =>
            out2.vertex(t.x + t.ox * (edge.half + n), y, t.z + t.oz * (edge.half + n), nx, ny, nz, t.s, v);
          const a = fn3(stage2, t, fn(stage2), l + (ny ? 0 : fn(stage2) - stage2.floor));
          const b = fn3(stage, t, fn(stage), l + (ny ? 0 : fn(stage) - stage.floor));
          const c = fn3(stage, r, fn2(stage), l + (ny ? r - t : fn2(stage) - stage.floor));
          const d = fn3(stage2, r, fn2(stage2), l + (ny ? r - t : fn2(stage2) - stage2.floor));
          out2.quad(a, b, c, d);
        };
        const fn4 = (e) => e.high + cuttingsNumber - cuttingsNumber3;
        out2.surface(b, 0.55).tint(240, 238, 234).shade(1).data(0.5, 0.1, 0, 0.5);
        fn3(cuttingsNumber4, (stage) => stage.floor - 0.1, cuttingsNumber4, fn4, -o, 0, -u, 0);
        fn3(cuttingsNumber2, fn4, cuttingsNumber2, (e) => e.high - 0.3, o, 0, u, 0);
        out2.surface('stone.granite', 0.5).tint(232, 230, 226).data(0, 0, 0, 0.5);
        fn3(-0.35, fn4, -0.35, (e) => fn4(e) + cuttingsNumber3, -o, 0, -u, 0);
        fn3(
          -0.35,
          (e) => fn4(e) + cuttingsNumber3,
          0.45,
          (e) => fn4(e) + cuttingsNumber3,
          0,
          1,
          0,
          0,
        );
        fn3(0.45, (e) => fn4(e) + cuttingsNumber3, 0.45, fn4, o, 0, u, 0);
      }
    }
  }
}
