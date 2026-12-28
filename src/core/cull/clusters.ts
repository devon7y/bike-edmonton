// @ts-nocheck

const clustersNumber = 0.95;
const clustersNumber2 = 0.45;
const clustersNumber3 = 0.5;
const clustersNumber4 = 0.45;
const clustersNumber5 = 4;
const clustersNumber6 = 128 / clustersNumber5;
export function drawClusters(e, backend, wallRows, deckRows, ground, x0, z0, out) {
  let deckRow = Infinity;
  let deckRow2 = -1 / 0;
  for (let i = 0; i <= 8; i++) {
    for (let i2 = 0; i2 <= 8; i2++) {
      const ground2 = ground(x0 + (i * 128) / 8, z0 + (i2 * 128) / 8);
      deckRow = Math.min(deckRow, ground2);
      deckRow2 = Math.max(deckRow2, ground2);
    }
  }
  const byKey = new Map();
  for (let i = 0; i < deckRows.length; i += 9) {
    deckRow2 = Math.max(deckRow2, deckRows[i + 1], deckRows[i + 4], deckRows[i + 7]);
    deckRow = Math.min(deckRow, deckRows[i + 1]);
    const t = Math.floor((Math.min(deckRows[i], deckRows[i + 3], deckRows[i + 6]) - x0) / clustersNumber5);
    const n = Math.floor((Math.max(deckRows[i], deckRows[i + 3], deckRows[i + 6]) - x0) / clustersNumber5);
    const i2 = Math.floor((Math.min(deckRows[i + 2], deckRows[i + 5], deckRows[i + 8]) - z0) / clustersNumber5);
    const o = Math.floor((Math.max(deckRows[i + 2], deckRows[i + 5], deckRows[i + 8]) - z0) / clustersNumber5);
    for (let r = Math.max(-clustersNumber6, t); r <= Math.min(2 * clustersNumber6, n); r++) {
      for (let t = Math.max(-clustersNumber6, i2); t <= Math.min(2 * clustersNumber6, o); t++) {
        const n = (t + clustersNumber6) * 4 * clustersNumber6 + r + clustersNumber6;
        const list = byKey.get(n);
        if (list) {
          list.push(i);
        } else {
          byKey.set(n, [i]);
        }
      }
    }
  }
  const byKey2 = new Map();
  const list = [];
  const fn = (e, t, n, r, i, o, c, l, u, f, p, m) => {
    const h = f + clustersNumber;
    list.length = 0;
    const fn = (e, t, n, r, i, a) => {
      if (t > h != i > h) {
        const o = (h - t) / (i - t);
        list.push(e + (r - e) * o, n + (a - n) * o);
      }
    };
    fn(e, t, n, r, i, o);
    fn(r, i, o, c, l, u);
    fn(c, l, u, e, t, n);
    if (list.length < 4) {
      return;
    }
    let ux = list[2] - list[0];
    let uz = list[3] - list[1];
    const x = Math.sqrt(ux * ux + uz * uz);
    if (x < 0.01) {
      return;
    }
    ux /= x;
    uz /= x;
    if (ux < -0.000001 || (ux <= 0.000001 && uz < 0)) {
      ux = -ux;
      uz = -uz;
    }
    const S = list[0] - x0;
    const C = list[1] - z0;
    const w = C * ux - S * uz;
    const T = S * ux + C * uz;
    const E = T + (list[2] - list[0]) * ux + (list[3] - list[1]) * uz;
    const D = Math.round(Math.atan2(uz, ux) * 29) + ':' + Math.round(w / 0.2) + ':' + (p ? Math.round(f) : '');
    let O = byKey2.get(D);
    if (!O) {
      byKey2.set(
        D,
        (O = {
          x: x0 - uz * w,
          z: z0 + ux * w,
          ux,
          uz,
          y: p ? f : NaN,
          spans: [],
        }),
      );
    }
    O.spans.push([Math.min(T, E), Math.max(T, E), m - f]);
  };
  for (const run of e) {
    if (run.channel !== 'solid' && run.channel !== 'glass') {
      continue;
    }
    const { position, index } = run;
    for (let p = backend.get(run) ?? 0; p < run.corners; p += 3) {
      const t = 3 * index[p];
      const n = 3 * index[p + 1];
      const m = 3 * index[p + 2];
      const position2 = position[t + 1];
      const position3 = position[n + 1];
      const position4 = position[m + 1];
      const position5 = Math.min(position2, position3, position4);
      const position6 = Math.max(position2, position3, position4);
      if (position5 > deckRow2 + clustersNumber || position6 < deckRow + clustersNumber) {
        continue;
      }
      const position7 = position[t];
      const position8 = position[t + 2];
      const position9 = position[n];
      const position10 = position[n + 2];
      const position11 = position[m];
      const position12 = position[m + 2];
      const position13 = position9 - position7;
      const position14 = position3 - position2;
      const position15 = position10 - position8;
      const position16 = position11 - position7;
      const position17 = position4 - position2;
      const position18 = position12 - position8;
      const I = position14 * position18 - position15 * position17;
      const L = position15 * position16 - position13 * position18;
      const R = position13 * position17 - position14 * position16;
      if (L * L > clustersNumber2 * clustersNumber2 * (I * I + L * L + R * R)) {
        continue;
      }
      const x0_2 = x0 + (position7 + position9 + position11) / 3;
      const z0_2 = z0 + (position8 + position10 + position12) / 3;
      const ground2 = ground(x0_2, z0_2);
      if (position5 < ground2 + clustersNumber && position6 > ground2 + clustersNumber) {
        fn(
          position7 + x0,
          position2,
          position8 + z0,
          position9 + x0,
          position3,
          position10 + z0,
          position11 + x0,
          position4,
          position12 + z0,
          ground2,
          false,
          position6,
        );
      }
      const H = byKey.size
        ? byKey.get(
            (Math.floor((z0_2 - z0) / clustersNumber5) + clustersNumber6) * 4 * clustersNumber6 +
              Math.floor((x0_2 - x0) / clustersNumber5) +
              clustersNumber6,
          )
        : undefined;
      if (H) {
        let e = NaN;
        for (const t of H) {
          const deckRow = deckRows[t];
          const deckRow2 = deckRows[t + 2];
          const deckRow3 = deckRows[t + 3] - deckRow;
          const deckRow4 = deckRows[t + 5] - deckRow2;
          const deckRow5 = deckRows[t + 6] - deckRow;
          const deckRow6 = deckRows[t + 8] - deckRow2;
          const f = deckRow3 * deckRow6 - deckRow4 * deckRow5;
          if (Math.abs(f) < 0.000001) {
            continue;
          }
          const p = ((x0_2 - deckRow) * deckRow6 - (z0_2 - deckRow2) * deckRow5) / f;
          const m = (deckRow3 * (z0_2 - deckRow2) - deckRow4 * (x0_2 - deckRow)) / f;
          if (p < -0.05 || m < -0.05 || p + m > 1.05) {
            continue;
          }
          const h = deckRows[t + 1] + p * (deckRows[t + 4] - deckRows[t + 1]) + m * (deckRows[t + 7] - deckRows[t + 1]);
          if (!(
            h < ground2 + 0.25 ||
            Math.abs(h - e) < 0.1 ||
            position5 >= h + clustersNumber ||
            position6 <= h + clustersNumber
          )) {
            e = h;
            fn(
              position7 + x0,
              position2,
              position8 + z0,
              position9 + x0,
              position3,
              position10 + z0,
              position11 + x0,
              position4,
              position12 + z0,
              h,
              true,
              position6,
            );
          }
        }
      }
    }
  }
  const fn2 = (e, t, r, i) => {
    for (let i2 = 0; i2 < wallRows.length; i2 += 7) {
      const wallRow = wallRows[i2 + 2] - wallRows[i2];
      const wallRow2 = wallRows[i2 + 3] - wallRows[i2 + 1];
      const c = wallRow * wallRow + wallRow2 * wallRow2;
      if (c < 0.01 || Math.abs(wallRow * i - wallRow2 * r) > 0.3 * Math.sqrt(c)) {
        continue;
      }
      const l = Math.min(1, Math.max(0, ((e - wallRows[i2]) * wallRow + (t - wallRows[i2 + 1]) * wallRow2) / c));
      const u = e - wallRows[i2] - wallRow * l;
      const d = t - wallRows[i2 + 1] - wallRow2 * l;
      const f = clustersNumber4 + wallRows[i2 + 4];
      if (u * u + d * d < f * f) {
        return true;
      }
    }
    return false;
  };
  let S = 0;
  const byKey3 = new Map();
  for (const value of byKey2.values()) {
    value.spans.sort((a, b) => a[0] - b[0]);
    let span = value.spans[0][0];
    let span2 = value.spans[0][1];
    let top = value.spans[0][2];
    const fn = () => {
      const x = value.x + (value.ux * (span + span2)) / 2;
      const z = value.z + (value.uz * (span + span2)) / 2;
      if (span2 - span < 0.3) {
        const t = Math.round(x / 0.7) + ':' + Math.round(z / 0.7);
        const n = byKey3.get(t);
        if (n) {
          n.x += x;
          n.z += z;
          n.n++;
          n.top = Math.max(n.top, top);
        } else {
          byKey3.set(t, {
            x,
            z,
            n: 1,
            y: value.y,
            top,
          });
        }
        return;
      }
      const o = Math.max(1, Math.round((span2 - span) / 3));
      const s = (span2 - span) / o;
      let span3 = NaN;
      for (let i = 0; i <= o; i++) {
        const span2 = span + s * (i + 0.5);
        const a = i < o && !fn2(value.x + value.ux * span2, value.z + value.uz * span2, value.ux, value.uz);
        if (a && span3 !== span3) {
          span3 = span + s * i;
        }
        if (!a && span3 === span3) {
          const span2 = span + s * i;
          const top2 = Math.min(top, 60);
          S++;
          if (value.y === value.y) {
            out.wall(
              value.x + value.ux * span3,
              value.z + value.uz * span3,
              value.x + value.ux * span2,
              value.z + value.uz * span2,
              0.03,
              top2,
              value.y,
            );
          } else {
            out.wall(
              value.x + value.ux * span3,
              value.z + value.uz * span3,
              value.x + value.ux * span2,
              value.z + value.uz * span2,
              0.03,
              top2,
            );
          }
          span3 = NaN;
        }
      }
    };
    for (const span3 of value.spans) {
      if (span3[0] > span2 + clustersNumber3) {
        fn();
        span = span3[0];
        span2 = span3[1];
        top = span3[2];
      } else {
        span2 = Math.max(span2, span3[1]);
        top = Math.max(top, span3[2]);
      }
    }
    fn();
  }
  for (const value of byKey3.values()) {
    if (value.n < 3) {
      continue;
    }
    const x = value.x / value.n;
    const z = value.z / value.n;
    S++;
    if (value.y === value.y) {
      out.wall(x, z, x + 0.01, z, 0.12, Math.min(value.top, 60), value.y);
    } else {
      out.wall(x, z, x + 0.01, z, 0.12, Math.min(value.top, 60));
    }
  }
  return S;
}
