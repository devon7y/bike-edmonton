// @ts-nocheck
import { wallsValue } from './walls.ts';

const groundReliefOf = (index, t, n) => {
  let r = Math.imul(index, 374761393) ^ Math.imul(t, 668265263) ^ Math.imul(n, 1274126177);
  r = Math.imul(r ^ (r >>> 13), 1274126177);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
};
const groundReliefTable = {
  tactile: {
    fx: 40,
    fy: 40,
    bumps: 1,
    tone: 0.04,
  },
  flat: {
    fx: 4,
    fy: 4,
    bumps: 0,
    tone: 0,
  },
  asphalt: {
    fx: 96,
    fy: 96,
    bumps: 1,
    tone: 0.35,
  },
  asphaltOld: {
    fx: 64,
    fy: 64,
    bumps: 1,
    tone: 0.5,
  },
  gravel: {
    fx: 48,
    fy: 48,
    bumps: 1,
    tone: 0.7,
  },
  grass: {
    fx: 64,
    fy: 24,
    bumps: 1,
    tone: 0.7,
  },
  leaves: {
    fx: 20,
    fy: 20,
    bumps: 1,
    tone: 0.8,
  },
  mulch: {
    fx: 40,
    fy: 16,
    bumps: 1,
    tone: 0.8,
  },
  dirt: {
    fx: 24,
    fy: 24,
    bumps: 0.6,
    tone: 0.4,
  },
  planks: {
    fx: 32,
    fy: 3,
    bumps: 0.6,
    tone: 0.5,
  },
  deckTimber: {
    fx: 3,
    fy: 48,
    bumps: 0.6,
    tone: 0.5,
  },
  barkRough: {
    fx: 16,
    fy: 3,
    bumps: 1,
    tone: 0.6,
    ridge: true,
  },
  barkPlane: {
    fx: 6,
    fy: 4,
    bumps: 0.5,
    tone: 0.6,
  },
  varnished: {
    fx: 24,
    fy: 2,
    bumps: 0.1,
    tone: 0.4,
  },
  paintedWood: {
    fx: 24,
    fy: 2,
    bumps: 0.3,
    tone: 0.08,
  },
  paintedMetal: {
    fx: 12,
    fy: 12,
    bumps: 0.15,
    tone: 0.05,
  },
  brushed: {
    fx: 2,
    fy: 96,
    bumps: 0.05,
    tone: 0.08,
  },
  canvas: {
    fx: 64,
    fy: 64,
    bumps: 0.3,
    tone: 0.1,
  },
  cloth: {
    fx: 64,
    fy: 64,
    bumps: 0.3,
    tone: 0.1,
  },
  rock: {
    fx: 6,
    fy: 6,
    bumps: 1,
    tone: 0.4,
    ridge: true,
  },
  schist: {
    fx: 6,
    fy: 12,
    bumps: 1,
    tone: 0.5,
    ridge: true,
  },
  granite: {
    fx: 80,
    fy: 80,
    bumps: 0.2,
    tone: 0.35,
  },
  plasticBag: {
    fx: 8,
    fy: 8,
    bumps: 0.8,
    tone: 0.1,
    ridge: true,
  },
  stucco: {
    fx: 32,
    fy: 32,
    bumps: 0.4,
    tone: 0.1,
  },
  concrete: {
    fx: 12,
    fy: 12,
    bumps: 0.2,
    tone: 0.18,
  },
  pavement: {
    fx: 32,
    fy: 32,
    bumps: 0.3,
    tone: 0.2,
  },
};
function groundReliefOf2(e, t, fx, fy, i) {
  const a = Math.floor(e);
  const o = Math.floor(t);
  const s = e - a;
  const c = t - o;
  const l = s * s * (3 - 2 * s);
  const u = c * c * (3 - 2 * c);
  const fn = (e, t) => groundReliefOf(((e % fx) + fx) % fx, ((t % fy) + fy) % fy, i);
  return (fn(a, o) * (1 - l) + fn(a + 1, o) * l) * (1 - u) + (fn(a, o + 1) * (1 - l) + fn(a + 1, o + 1) * l) * u;
}
function groundReliefOf3(e, t, fx, fy, i, a = 4) {
  let o = 0;
  let s = 0.5;
  let c = 0;
  for (let i2 = 0; i2 < a; i2++) {
    o += s * groundReliefOf2(e * fx, t * fy, fx, fy, i + i2);
    c += s;
    s *= 0.55;
    fx *= 2;
    fy *= 2;
  }
  return o / c;
}
export function makeGroundRelief(layer, size) {
  const n = wallsValue.find((areas) => areas.layer === layer);
  const cols = n?.cols ?? 0;
  const rows = n?.rows ?? 0;
  const a = (n?.step ?? 1) > 1 ? 0.5 : 0;
  const church = groundReliefTable[layer] ?? {
    fx: 16,
    fy: 16,
    bumps: 0.4,
    tone: 0.25,
  };
  const size2 = size * size;
  const list = new Float32Array(size2);
  const list2 = new Float32Array(size2);
  const list3 = new Float32Array(size2);
  const m = layer.length * 31 + layer.charCodeAt(0) * 7 + layer.charCodeAt(layer.length - 1);
  let h = 0;
  const g = cols ? n.w / cols : 1;
  const _ = rows ? n.h / rows : 1;
  const b = Math.min(g, _) * (_ < 0.2 ? 0.075 : 0.012) + 0.001;
  for (let i = 0; i < size; i++) {
    for (let i2 = 0; i2 < size; i2++) {
      const c = (i2 + 0.5) / size;
      const y = (i + 0.5) / size;
      const x = i * size + i2;
      let S = groundReliefOf3(c, y, church.fx, church.fy, m);
      if (church.ridge) {
        S = 1 - Math.abs(S * 2 - 1);
      }
      if (layer === 'tactile') {
        const distance = Math.hypot(((c * 10) % 1) - 0.5, ((y * 10) % 1) - 0.5) * 2;
        S = distance < 0.38 ? 1 : Math.max(0.5, 1 - (distance - 0.38) * 5);
      }
      let C = 0.5 + (S - 0.5) * church.bumps;
      let w = 1 + (S - 0.5) * 2 * church.tone;
      let T = 1;
      if (cols) {
        const e = Math.floor(y * rows);
        const t = c * cols + (e % 2 ? a : 0);
        const n = Math.floor(t) % cols;
        const o = Math.min(t - Math.floor(t), 1 - t + Math.floor(t)) * g;
        const s = Math.min(y * rows - e, 1 - y * rows + e) * _;
        const l = (groundReliefOf2(c * 40, y * 40, 40, 40, m + 9) - 0.5) * b * 0.7;
        T = Math.min(1, Math.max(0, (Math.min(o, s) + l - b) / b + 0.5));
        C = C * 0.3 * T + T * 0.65;
        w *= 0.8 + 0.4 * groundReliefOf(n, e, m);
      }
      list[x] = C;
      list2[x] = w;
      list3[x] = T;
      h += w;
    }
  }
  h /= size2;
  const colour = new Uint8Array(size2 * 4);
  const relief = new Uint8Array(size2 * 4);
  const size3 = size / 64;
  for (let i = 0; i < size; i++) {
    for (let i2 = 0; i2 < size; i2++) {
      const r = i * size + i2;
      const i3 = r * 4;
      const a = Math.round(255 * Math.min(1, Math.max(0, (list2[r] / h) * 0.5)) ** (1 / 2.2));
      colour[i3] = colour[i3 + 1] = colour[i3 + 2] = a;
      colour[i3 + 3] = list3[r] * 255;
      const o = list[i * size + ((i2 + 1) % size)] - list[i * size + ((i2 + size - 1) % size)];
      const s = list[((i + 1) % size) * size + i2] - list[((i + size - 1) % size) * size + i2];
      const c = -o * size3 * 0.5;
      const f = -s * size3 * 0.5;
      const distance = Math.hypot(c, f, 1);
      relief[i3] = 127.5 + (127 * c) / distance;
      relief[i3 + 1] = 127.5 + (127 * f) / distance;
      relief[i3 + 2] = 128 + (1 - list3[r]) * 60 + (list2[r] / h - 1) * -40;
      relief[i3 + 3] = list[r] * 255;
    }
  }
  return {
    size,
    colour,
    relief,
  };
}
export function groundReliefOf4(e) {
  const list = new Uint8Array(e * e * 4);
  for (let i = 0; i < e; i++) {
    for (let i2 = 0; i2 < e; i2++) {
      const i3 = i2 / e;
      const a = i / e;
      const o = (i * e + i2) * 4;
      const s = groundReliefOf3(i3, a, 3, 3, 71, 6);
      const c = groundReliefOf3(i3, a, 40, 2, 72, 3) * 0.7 + groundReliefOf3(i3, a, 9, 2, 75, 3) * 0.3;
      const l = groundReliefOf3(i3, a, 24, 24, 73, 4);
      const u = groundReliefOf3(i3, a, 5, 5, 74, 6);
      const fn = (e, t) => Math.min(1, Math.max(0, 0.5 + (e - 0.5) * t)) * 255;
      list[o] = fn(s, 2.4);
      list[o + 1] = fn(c, 2.6);
      list[o + 2] = fn(l, 2.2);
      list[o + 3] = fn(u, 2.6);
    }
  }
  return list;
}
export function groundReliefOf5(reliefSize) {
  const list = new Float32Array(reliefSize * reliefSize);
  const list2 = new Uint8Array(reliefSize * reliefSize * 4);
  const from = Array.from(
    {
      length: 42,
    },
    (_, index) => {
      const n = 2 + Math.floor(groundReliefOf(index, 1, 5) ** 1.6 * 26);
      const r = (groundReliefOf(index, 2, 5) - 0.5) * 2.4;
      return {
        x: Math.round(n * Math.cos(r)),
        y: Math.round(n * Math.sin(r)),
        a: 1 / (n + 2) ** 1.15,
        p: groundReliefOf(index, 3, 5) * 6.283,
      };
    },
  );
  let i = 0;
  for (let i2 = 0; i2 < reliefSize; i2++) {
    for (let i3 = 0; i3 < reliefSize; i3++) {
      let o = 0;
      for (const grid of from) {
        o += grid.a * (1 - Math.abs(Math.sin(((grid.x * i3 + grid.y * i2) / reliefSize) * Math.PI + grid.p)));
      }
      list[i2 * reliefSize + i3] = o;
      i = Math.max(i, o);
    }
  }
  for (let i2 = 0; i2 < reliefSize; i2++) {
    for (let i3 = 0; i3 < reliefSize; i3++) {
      const fn = (n, r) => list[((r + reliefSize) % reliefSize) * reliefSize + ((n + reliefSize) % reliefSize)] / i;
      const s = (i2 * reliefSize + i3) * 4;
      const c = (fn(i3 + 1, i2) - fn(i3 - 1, i2)) * reliefSize * 0.045;
      const l = (fn(i3, i2 + 1) - fn(i3, i2 - 1)) * reliefSize * 0.045;
      const distance = Math.hypot(c, l, 1);
      list2[s] = 127.5 - (127 * c) / distance;
      list2[s + 1] = 127.5 - (127 * l) / distance;
      list2[s + 2] = fn(i3, i2) * 255;
      list2[s + 3] = groundReliefOf3(i3 / reliefSize, i2 / reliefSize, 4, 4, 91) * 255;
    }
  }
  return list2;
}
export function groundReliefOf6(layer, t) {
  const list = new Uint8Array(t * t * 4);
  const r = [...layer].reduce((sum, property) => (sum * 31 + property.charCodeAt(0)) | 0, 7);
  if (layer === 'leaves') {
    for (let i = 0; i < 260; i++) {
      const i2 = groundReliefOf(i, 1, r) * t;
      const a = groundReliefOf(i, 2, r) * t;
      const o = t * (0.025 + 0.02 * groundReliefOf(i, 3, r));
      const s = groundReliefOf(i, 4, r) * 6.28;
      const c = 90 + 90 * groundReliefOf(i, 5, r);
      for (let e = -o; e <= o; e++) {
        for (let r = -o; r <= o; r++) {
          const l = (r * Math.cos(s) + e * Math.sin(s)) / o;
          const u = ((-r * Math.sin(s) + e * Math.cos(s)) / o) * 1.9;
          if (l * l + u * u > 1 - 0.3 * Math.abs(l)) {
            continue;
          }
          const d = (((Math.round(a + e) + t) % t) * t + ((Math.round(i2 + r) + t) % t)) * 4;
          const f = c * (Math.abs(u) < 0.08 ? 1.25 : 1);
          list[d] = f;
          list[d + 1] = f;
          list[d + 2] = f * 0.8;
          list[d + 3] = 255;
        }
      }
    }
    return list;
  }
  return list;
}
