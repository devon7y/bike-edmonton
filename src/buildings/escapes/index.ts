// @ts-nocheck
import { Side } from '../../world/schema.ts';
import { partsList, partsList2, partsList4, partsNumber, partsOf } from './parts.ts';

const escapesList = [
  [[44, 44, 45], 0.5],
  [[40, 56, 48], 0.14],
  [[88, 52, 42], 0.12],
  [[104, 104, 102], 0.12],
  [[156, 146, 126], 0.07],
  [[116, 44, 38], 0.05],
];
const escapesOf = (list, t) =>
  list.reduce((sum, r, i) => (Math.abs(Math.log(r / t)) < Math.abs(Math.log(list[sum] / t)) ? i : sum), 0);
export function drawEscape(tier, side, out, r) {
  if (out.lod === 2) {
    return;
  }
  const random = tier.random('escape' + side.ring + '.' + side.index);
  const together = tier.together('escape');
  const levels = tier.levels;
  if (
    levels.length < 4 ||
    levels.length > 14 ||
    side.length < 3 ||
    tier.foot > 1 ||
    (!side.main &&
      !(side.kind === Side.Rear
        ? random.chance(0.6)
        : side.seen && side.length > 9 && random.chance(tier.sides.some((side) => side.main) ? 0.45 : 1)))
  ) {
    return;
  }
  const whole = together.whole(6);
  const together2 = together();
  const zigzag = together.chance(0.5);
  const swing = together.chance(0.18);
  let f = 0;
  let paint = escapesList[0][0];
  for (const [e, t] of escapesList) {
    f += t;
    if (together2 < f) {
      paint = e;
      break;
    }
  }
  if (tier.own.iron) {
    paint = tier.own.iron;
  }
  const style = whole < 3 ? 0 : whole < 5 ? 1 : 2;
  const list = [];
  for (const e of r) {
    if (e.w < 0.5 || e.w > 4 || e.fill === 'brick') {
      continue;
    }
    const x = e.x + e.w / 2;
    let n = 0;
    while (n + 2 < levels.length && levels[n + 1] <= e.y + 0.35) {
      n++;
    }
    if (n < 1) {
      continue;
    }
    let ledge = list.find((ledge) => x > ledge.x0 && x < ledge.x1);
    if (!ledge) {
      list.push(
        (ledge = {
          x0: e.x,
          x1: e.x + e.w,
          at: new Map(),
        }),
      );
    }
    ledge.x0 = Math.min(ledge.x0, e.x);
    ledge.x1 = Math.max(ledge.x1, e.x + e.w);
    ledge.at.set(n, Math.min(ledge.at.get(n) ?? Infinity, e.y));
  }
  const list2 = list.filter((out) => out.at.size >= Math.max(2, (levels.length - 2) * 0.6)).sort((a, b) => a.x0 - b.x0);
  const count = list2.length;
  if (!count) {
    return;
  }
  const list3 = [];
  const y = Math.max(1, Math.min(3, Math.round(side.length / 15)));
  for (let i = 0; i < y; i++) {
    let n =
      count === 1
        ? 0
        : y > 1
          ? Math.round(((i + 0.5) / y) * count - 1)
          : count === 2
            ? 0
            : count === 3
              ? together.whole(2)
              : count % 2
                ? Math.floor(count / 2) - together.whole(2)
                : count / 2 - 1;
    n = Math.max(0, Math.min(count - 1, n));
    let x0 = list2[n].x0 - 0.32;
    let x1 = list2[n].x1 + 0.32;
    if (n + 1 < count && list2[n + 1].x1 + 0.32 - x0 <= partsList[partsList.length - 1] * 1.03) {
      x1 = list2[n + 1].x1 + 0.32;
    }
    if (x1 - x0 < 2) {
      const e = (x0 + x1) / 2;
      x0 = e - 1.05;
      x1 = e + 1.05;
    }
    x0 = Math.max(0.06, x0);
    x1 = Math.min(side.length - 0.06, x1);
    if (x1 - x0 > 1.95 && !list3.some((point) => point[0] < x1 + 0.5 && point[1] > x0 - 0.5)) {
      list3.push([x0, x1]);
    }
  }
  for (const [r, i] of list3) {
    drawEscapes(tier, side, out, list2, r, i, {
      style,
      paint,
      zigzag,
      swing,
      flip: together.chance(0.5),
    });
  }
}
function drawEscapes(tier, side, out, list, i, a, now) {
  const random = tier.random('stack' + side.index + '.' + Math.round(i * 10));
  const levels = tier.levels;
  const list2 = [];
  const u = (i + a) / 2;
  const list3 = list.filter((ledge) => ledge.x1 > i && ledge.x0 < a);
  for (let i = 1; i + 1 < levels.length; i++) {
    const n = Math.min(...list3.map((out) => out.at.get(i) ?? Infinity));
    const r = (Number.isFinite(n) && n < levels[i] + 1.3 ? n : levels[i] + 0.75) - 0.16;
    if (!(r - side.pave(u) < 2.9 || (list2.length && r - list2[list2.length - 1] < 2.3))) {
      list2.push(r);
    }
  }
  if (list2.length < 1) {
    return;
  }
  const f = a - i;
  const p = escapesOf(partsList, f);
  const m = Math.max(0.92, Math.min(1.08, f / partsList[p]));
  const h = (partsList[p] * m) / 2;
  const fn = (e) => Math.max(0, Math.min(255, Math.round(e)));
  const fn2 = (e) => (fn(now.paint[0] * e) << 16) | (fn(now.paint[1] * e) << 8) | fn(now.paint[2] * e);
  const yaw = side.yaw + Math.PI;
  const y = random.between(0.85, 1.12);
  const fn3 = (thing, x, y, z, a, o, s) => {
    const point = out.where(x, y, z);
    out.sheet.stand(thing, point[0], point[1], point[2], yaw + a, o, s);
  };
  list2.forEach((e, index) => {
    const n = now.flip !== (now.zigzag && index % 2 == 1);
    const r = y * random.between(0.9, 1.1);
    const i = index ? (now.zigzag ? !n : n) : null;
    const zigzag = now.zigzag && index % 2 == 0;
    fn3('escape.landing.' + p + '.' + (i === null || zigzag ? 0 : i ? 1 : -1), u, e, 0.004, 0, m, fn2(r));
    fn3('escape.rails.' + p + '.' + now.style, u, e, 0.004, 0, m, fn2(r));
    if (index + 1 < list2.length) {
      const i = list2[index + 1] - e;
      const a = escapesOf(partsList2, i);
      const s = Math.max(0.94, Math.min(1.06, i / partsList2[a]));
      const c = partsList4[now.zigzag && index % 2 ? 1 : 0] * m;
      if (partsOf(i) + 0.7 < h * 2) {
        fn3('escape.flight.' + a, u, e, c, n ? 0 : Math.PI, s, fn2(r));
      } else {
        fn3('escape.ladder.' + a, n ? u + h - 0.45 : u - h + 0.45, e, partsNumber - 0.3, 0, s, fn2(r));
      }
    }
    const random2 = random();
    if (random2 < 0.4) {
      const t = u + random.between(-h + 0.6, h - 0.6);
      fn3(
        random2 < 0.2 ? 'escape.pots' : random2 < 0.3 ? 'escape.cooler' : 'escape.boxes',
        t,
        e,
        random2 < 0.2 ? partsNumber - 0.2 : 0.26,
        0,
        random.between(0.85, 1.1),
        16777215,
      );
    }
  });
  const x = list2[0];
  const S = now.flip ? -1 : 1;
  const C = x - side.pave(u);
  if (C > 3.3) {
    if (now.swing && C > 3.6 && (S > 0 ? side.length - (u + h) : u - h) > 2.4) {
      fn3('escape.swing', u + S * (h - 0.2), x, partsNumber - 0.36, S > 0 ? 0 : Math.PI, 1, fn2(y));
    } else {
      fn3('escape.drop', u - S * (h - 0.4), x, partsNumber, 0, 1, fn2(y));
    }
  }
  drawEscapes2(tier, side, out, list2[list2.length - 1], u + S * (h - 0.42), now, y);
}
function drawEscapes2(out, side, out2, r, i, walls, o) {
  const roof = out.roof + 0.85;
  const z = side.seen && out.cornice ? 1.02 : 0.5;
  if (out2.lod > 0 || roof - r > 7.5 || roof - r < 1.6) {
    return;
  }
  const out3 = out2.use({
    surface: 'iron.painted',
    tint: walls.paint.map((e) => e * o),
    wear: 0.55,
  });
  for (const t of [-0.21, 0.21]) {
    out3.tube(
      [
        [i + t, r, z],
        [i + t, roof - 0.24, z],
        [i + t, roof, z - 0.3],
        [i + t, roof - 0.14, -0.2],
        [i + t, out.roof, -0.3],
      ],
      0.018,
      3,
    );
  }
  const out4 = out3.pen('solid', {
    shadow: 'near',
  });
  for (let e = r + 0.3; e < roof - 0.35; e += 0.31) {
    const t = [
      [-0.21, -0.011],
      [0.21, -0.011],
      [0.21, 0.011],
      [-0.21, 0.011],
    ].map(([u, v]) => out4.vertex(i + u, e + v, z, 0, 0, 1, u, v));
    out4.quad(t[0], t[1], t[2], t[3]);
  }
}
