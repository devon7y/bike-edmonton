// @ts-nocheck
import { bar } from './run.ts';
import { letGo } from '../let-go.ts';
import { isPhone } from '../quality.ts';

export const formatsList = ['solid', 'leaf', 'decal', 'glass', 'sign', 'glow', 'water', 'clear'];
export const promise = new Set(['decal', 'sign', 'water', 'clear']);
const formatsNumber = 256;
export const formatsValue = isPhone() ? 16 : 12;
export const formatsNumber2 = 1 / 4096;
export const promise2 = new Set(['glass', 'clear']);
export const formatsOf = (array, array2) => {
  const array3 = Math.max(Math.abs(array), Math.abs(array2));
  const r = array3 < 28 ? 0 : array3 < 224 ? 1 : 3;
  const i = r ? 64 : 8;
  return r === 3 ? 192 : (r << 6) | ((Math.round(array / i) & 7) << 3) | (Math.round(array2 / i) & 7);
};
export const formatsOf2 = (array, array2, n) => {
  const r = n >> 6 ? 64 : 8;
  const fn = (e) => Math.min(65535, Math.round((e / r - Math.round(e / r) + 0.5) * 65536));
  return fn(array) | (fn(array2) << 16);
};
export const formatsValue2 = isPhone() ? 2 : 3;
export const formatsNumber3 = 1 / 4096;
export class Formats {
  all = new Map();
  list = [];
  of(e, t) {
    let table = this.all.get(e);
    if (!table) {
      this.all.set(e, (table = new Map()));
    }
    let r = table.get(t);
    if (r === undefined) {
      table.set(t, (r = this.list.length / 2));
      this.list.push(e, t);
    }
    return r;
  }
}
export const promise3 = new Set(['decal', 'sign', 'clear']);
const length = 5;
const formatsNumber4 = 0.25;
const promise4 = new Set(['decal', 'glow', 'water', 'clear']);
const promise5 = new Set(['leaf', 'sign', 'water', 'clear']);
export const formatsTable = {
  leaf: 0.5,
  sign: 0.3,
  decal: 0.01,
};
const formatsNumber5 = 384;
class Formats2 {
  a;
  n = 0;
  constructor(a) {
    this.a = a;
  }
  room(e) {
    const n = this.n;
    if (n + e > this.a.length) {
      const a = new this.a.constructor(Math.max(this.a.length * 2, n + e));
      const a2 = this.a;
      a.set(a2);
      this.a = a;
      letGo(a2);
    }
    this.n += e;
    return n;
  }
}
export class Bar {
  words = new Uint32Array(16384);
  slots = new Int32Array(16384).fill(-1);
  n = 0;
  last = -1;
  of(e, t, n, r) {
    e >>>= 0;
    t >>>= 0;
    n >>>= 0;
    r >>>= 0;
    const { words } = this;
    const last = this.last * 4;
    if (last >= 0 && words[last] === e && words[last + 1] === t && words[last + 2] === n && words[last + 3] === r) {
      return this.last;
    }
    const count = this.slots.length - 1;
    let c = Math.imul(e, 2654435761) ^ Math.imul(t, 2246822507) ^ Math.imul(n, 3266489909) ^ Math.imul(r, 668265263);
    c = (c ^ (c >>> 15)) & count;
    for (let last; (last = this.slots[c]) >= 0; c = (c + 1) & count) {
      if (
        words[last * 4] === e &&
        words[last * 4 + 1] === t &&
        words[last * 4 + 2] === n &&
        words[last * 4 + 3] === r
      ) {
        return (this.last = last);
      }
    }
    const last2 = this.n++;
    this.slots[c] = last2;
    words[last2 * 4] = e;
    words[last2 * 4 + 1] = t;
    words[last2 * 4 + 2] = n;
    words[last2 * 4 + 3] = r;
    this.last = last2;
    if (this.n * 4 === words.length) {
      this.words = new Uint32Array(words.length * 2);
      this.words.set(words);
      letGo(words);
    }
    if (this.n * 2 > this.slots.length) {
      this.widen();
    }
    return last2;
  }
  widen() {
    const { words } = this;
    const slots = (this.slots = new Int32Array(this.slots.length * 2).fill(-1));
    const count = slots.length - 1;
    for (let i = 0; i < this.n; i++) {
      let i2 =
        Math.imul(words[i * 4], 2654435761) ^
        Math.imul(words[i * 4 + 1], 2246822507) ^
        Math.imul(words[i * 4 + 2], 3266489909) ^
        Math.imul(words[i * 4 + 3], 668265263);
      i2 = (i2 ^ (i2 >>> 15)) & count;
      while (slots[i2] >= 0) {
        i2 = (i2 + 1) & count;
      }
      slots[i2] = i;
    }
  }
  all(e) {
    const table = new Uint32Array((this.n + e) * 4);
    table.set(this.words.subarray(0, this.n * 4));
    letGo(this.words, this.slots);
    return table;
  }
}
const formatsOf3 = (corners) => new Uint8Array(corners).fill(bar.none);
export function makeFormats(e, group, r = isPhone()) {
  const list = [...e]
    .filter((e) => e.corners)
    .sort((a, b) => formatsList.indexOf(a.channel) - formatsList.indexOf(b.channel));
  const { members, from, ...pack } = makeFormats2(
    list.map((e) => ({
      count: e.count,
      corners: e.corners,
      index: e.index,
      position: e.position,
      cells: e.cells,
      channel: formatsList.indexOf(e.channel),
      casts: promise4.has(e.channel) ? formatsOf3(e.corners / 3) : e.casts,
      ordered: promise3.has(e.channel),
      coneless: promise5.has(e.channel),
      loose: formatsTable[e.channel] ?? 0,
      tilt: 0,
    })),
    group,
    formatsNumber4,
  );
  const count = members.length;
  const place = new Uint32Array(count * 2);
  const uv = r ? new Uint32Array(count) : new Float32Array(count * 2);
  const key = new Uint32Array(count);
  const b = new Formats();
  let scale = 1;
  for (const box of pack.boxes) {
    while (
      box[0] <= box[3] &&
      (Math.min(box[0], box[2]) < -64 * scale ||
        Math.max(box[3], box[5]) >= ((1 << 20) * 0.000244140625 - 64) * scale ||
        box[1] < -256 * scale)
    ) {
      scale *= 2;
    }
  }
  const bar = new Bar();
  const k = 1 / (formatsNumber2 * scale);
  const A = 64 / formatsNumber2;
  const N = 256 / formatsNumber2;
  for (let i = 0; i < from.length; i++) {
    const { heap, at, cell } = from[i];
    const l = list[heap];
    const at2 = i + 1 < from.length ? from[i + 1].at : count;
    const list2 = new Int32Array(l.normal.buffer, l.normal.byteOffset, l.count);
    const g = (group + cell) << 20;
    const x = promise2.has(l.channel);
    for (let at3 = at; at3 < at2; at3++) {
      const member = members[at3];
      const member2 = member * 3;
      const i = Math.round(l.position[member2] * k + A);
      const a = Math.round(l.position[member2 + 1] * k + N);
      const s = Math.round(l.position[member2 + 2] * k + A);
      place[at3 * 2] = i | ((a & 4095) << 20);
      place[at3 * 2 + 1] = s | ((a >> 12) << 20);
      const array = l.uv[member * 2];
      const array2 = l.uv[member * 2 + 1];
      let d = 0;
      if (r) {
        d = x ? 192 : formatsOf(array, array2);
        uv[at3] = d >> 6 == 3 ? b.of(array, array2) : formatsOf2(array, array2, d);
      } else {
        uv[at3 * 2] = array;
        uv[at3 * 2 + 1] = array2;
      }
      key[at3] =
        bar.of((list2[member] & 16777215) | (d << 24), l.look[member2], l.look[member2 + 1], l.look[member2 + 2]) | g;
    }
  }
  const looks = bar.all(Math.ceil(b.list.length / 4));
  letGo(members.buffer);
  if (b.list.length) {
    const e = looks.length / 2 - Math.ceil(b.list.length / 4) * 2;
    new Float32Array(looks.buffer).set(b.list, e * 2);
    for (let i = 0; i < count; i++) {
      if (looks[(key[i] & ((1 << 20) - 1)) * 4] >>> 30 == 3) {
        uv[i] += e;
      }
    }
  }
  if (!r) {
    return {
      corners: null,
      place,
      uv,
      key,
      looks,
      scale,
      ...pack,
    };
  }
  const corners = formatsOf4(pack.clusters, place, uv, key);
  letGo(place, uv, key);
  return {
    corners,
    place: new Uint32Array(),
    uv: new Uint32Array(),
    key: new Uint32Array(),
    looks,
    scale,
    ...pack,
  };
}
function formatsOf4(clusters, place, uv, list) {
  const count = list.length;
  const a = (1 << 20) - 1;
  const list2 = new Uint32Array(count * 3);
  const list3 = [0, 0, 0, 0];
  const list4 = [0, 0, 0, 0];
  const fn = (e, n) =>
    n === 0
      ? place[e * 2] & a
      : n === 1
        ? (place[e * 2] >>> 20) | ((place[e * 2 + 1] >>> 20) << 12)
        : n === 2
          ? place[e * 2 + 1] & a
          : list[e] & a;
  for (let i = 0; i < clusters.length; i += formatsValue) {
    const cluster = clusters[i + 3];
    const cluster2 = i + formatsValue < clusters.length ? clusters[i + formatsValue + 3] : count;
    list3.fill(Infinity);
    list4.fill(0);
    for (let cluster3 = cluster; cluster3 < cluster2; cluster3++) {
      for (let i = 0; i < 4; i++) {
        const n = fn(cluster3, i);
        if (n < list3[i]) {
          list3[i] = n;
        }
        if (n > list4[i]) {
          list4[i] = n;
        }
      }
    }
    const fn2 = (e) => Math.max(1, 32 - Math.clz32(e));
    const p = fn2(list4[3] - list3[3]);
    let m = 0;
    let point;
    for (
      ;
      (point = [0, 1, 2].map((e) => fn2((list4[e] >> m) - (list3[e] >> m) + +!!m))),
        !(point[0] + point[1] + point[2] + p <= 64);
      m++
    ) {}
    const list5 = list3.map((e) => (e >> m) << m);
    const [v, y, b] = point;
    const x = Math.max(0, y - (32 - v));
    const S = Math.max(0, 32 - v - y);
    clusters[i + 12] = list5[0] | (v << 24);
    clusters[i + 13] = list5[1] | (m << 24);
    clusters[i + 14] = list5[2] | (b << 24);
    clusters[i + 15] = list3[3] | (x << 20) | (S << 25);
    for (let cluster3 = cluster; cluster3 < cluster2; cluster3++) {
      const fn2 = (t) => Math.round((fn(cluster3, t) - list5[t]) / (1 << m));
      const cluster = cluster3 * 3;
      const c = fn2(1);
      const u = (list[cluster3] & a) - list3[3];
      list2[cluster] = fn2(0) | (c << v) | (S ? u << (32 - S) : 0);
      list2[cluster + 1] = fn2(2) | (x ? (c >>> (32 - v)) << b : 0) | ((u >>> S) << (b + x));
      list2[cluster + 2] = uv[cluster3];
    }
  }
  return list2;
}
function formatsOf5(a, room, n, ordered) {
  const list = [];
  const list2 = [];
  for (let i = 0; i < n; i++) {
    const s = a[room + i];
    const c = a[room + i + 1];
    let l = 0;
    let u = false;
    if (i + 1 < n && !(ordered && list2.length)) {
      for (let i = 0; i < 3 && !u; i++) {
        for (let i2 = 0; i2 < 3; i2++) {
          const n = (s >> (8 * i)) & 255;
          const r = (s >> (8 * ((i + 1) % 3))) & 255;
          if (((c >> (8 * i2)) & 255) === r && ((c >> (8 * ((i2 + 1) % 3))) & 255) === n) {
            l = r | (((s >> (8 * ((i + 2) % 3))) & 255) << 8) | (n << 16) | (((c >> (8 * ((i2 + 2) % 3))) & 255) << 24);
            u = true;
            break;
          }
        }
      }
    }
    if (u) {
      list.push(l);
      i++;
    } else {
      list2.push(s);
    }
  }
  a.set(list, room);
  a.set(list2, room + list.length);
  return list.length;
}
export function makeFormats2(list, group, r) {
  const a = new Formats2(new Uint32Array(16384));
  const s = new Formats2(new Uint32Array(8192));
  const c = new Formats2(new Uint32Array(1024));
  const runs = [];
  const from = [];
  const boxes = Array.from(
    {
      length,
    },
    () => [Infinity, Infinity, Infinity, -1 / 0, -1 / 0, -1 / 0],
  );
  list.forEach(g);
  return {
    triangles: s.a.slice(0, s.n),
    clusters: c.a.slice(0, c.n),
    runs,
    boxes,
    members: a.a.subarray(0, a.n),
    from,
  };
  function g(e, heap) {
    const corners = e.corners / 3;
    const { index, position, casts, cells, channel, ordered, coneless, loose, tilt } = e;
    const list = [new Float32Array(corners), new Float32Array(corners), new Float32Array(corners)];
    const list2 = new Uint8Array(corners);
    const list3 = new Uint8Array(corners);
    const list4 = new Uint32Array(16);
    for (let i = 0; i < corners; i++) {
      const t = index[i * 3] * 3;
      const n = index[i * 3 + 1] * 3;
      const i2 = index[i * 3 + 2] * 3;
      for (let i3 = 0; i3 < 3; i3++) {
        list[i3][i] =
          (Math.min(position[t + i3], position[n + i3], position[i2 + i3]) +
            Math.max(position[t + i3], position[n + i3], position[i2 + i3])) /
          2;
      }
      const a = position[n] - position[t];
      const s = position[n + 1] - position[t + 1];
      const c = position[n + 2] - position[t + 2];
      const l = position[i2] - position[t];
      const u = position[i2 + 1] - position[t + 1];
      const d = position[i2 + 2] - position[t + 2];
      const f = s * d - c * u;
      const p = c * l - a * d;
      const m = a * u - s * l;
      const h = Math.abs(f);
      const g = Math.abs(p);
      const _ = Math.abs(m);
      list2[i] = g >= h && g >= _ ? (p > 0 ? 0 : 1) : h > _ ? (f > 0 ? 2 : 3) : m > 0 ? 4 : 5;
      let cast = casts[i];
      if (cast === bar.all) {
        const e = (a - l) ** 2 + (s - u) ** 2 + (c - d) ** 2;
        if (f * f + p * p + m * m < r * r * Math.max(a * a + s * s + c * c, l * l + u * u + d * d, e)) {
          cast = bar.near;
        }
      }
      list3[i] = cells[i] * 3 + cast;
      list4[list3[i] + 1]++;
    }
    for (let i = 0; i < 15; i++) {
      list4[i + 1] += list4[i];
    }
    const M = new Uint32Array(corners);
    const list5 = list4.slice();
    for (let i = 0; i < corners; i++) {
      M[list5[list3[i]]++] = i;
    }
    const list6 = new Int32Array(e.count).fill(-1);
    const F = new Float32Array(formatsValue);
    const I = new Uint32Array(F.buffer);
    for (let i = 0; i < 15; i++) {
      const t = list4[i];
      const n = list4[i + 1];
      const cell = (i / 3) | 0;
      if (t === n) {
        continue;
      }
      const first = c.n / formatsValue;
      const at = a.n;
      from.push({
        heap,
        at,
        cell,
      });
      if (ordered) {
        fn(t, n, cell);
      } else if (coneless || n - t < formatsNumber5) {
        fn2(t, n, cell);
      } else {
        const e = M.slice(t, n);
        const list = new Uint32Array(7);
        for (const t of e) {
          list[list2[t] + 1]++;
        }
        for (let i = 0; i < 6; i++) {
          list[i + 1] += list[i];
        }
        const list3 = list.slice();
        for (const n of e) {
          M[t + list3[list2[n]]++] = n;
        }
        for (let i = 0; i < 6; i++) {
          if (list[i] < list[i + 1]) {
            fn2(t + list[i], t + list[i + 1], cell);
          }
        }
      }
      runs.push({
        cell,
        channel,
        casts: i % 3,
        first,
        count: c.n / formatsValue - first,
        triangles: n - t,
      });
    }
    letGo(...list, list2, list3, M, list6);
    function fn(e, t, n) {
      let r = e;
      let list2 = [Infinity, Infinity, -1 / 0, -1 / 0];
      for (let a = e; a < t; a++) {
        const e = list[0][M[a]];
        const t = list[2][M[a]];
        const o = Math.max(list2[2], e) - Math.min(list2[0], e) + Math.max(list2[3], t) - Math.min(list2[1], t);
        if (a - r >= 128 || (a - r >= 12 && o > 30)) {
          fn3(r, a, n);
          r = a;
          list2 = [e, t, e, t];
        }
        list2 = [Math.min(list2[0], e), Math.min(list2[1], t), Math.max(list2[2], e), Math.max(list2[3], t)];
      }
      fn3(r, t, n);
    }
    function fn2(e, t, n) {
      const r = t - e;
      if (r <= 128) {
        M.subarray(e, t).sort();
        fn3(e, t, n);
        return;
      }
      let i = 0;
      let a = -1;
      for (let i2 = 0; i2 < 3; i2++) {
        let r = Infinity;
        let o = -1 / 0;
        const list2 = list[i2];
        for (let n = e; n < t; n++) {
          const e = list2[M[n]];
          if (e < r) {
            r = e;
          }
          if (e > o) {
            o = e;
          }
        }
        if (o - r > a) {
          a = o - r;
          i = i2;
        }
      }
      const o = e + 128 * Math.ceil(Math.ceil(r / 128) / 2);
      doFormats(M, list[i], e, t - 1, o);
      fn2(e, o, n);
      fn2(o, t, n);
    }
    function fn3(e, r, i) {
      if (e === r) {
        return;
      }
      const n = a.n;
      const room = s.room(r - e);
      let d = 0;
      let position2 = Infinity;
      let position3 = Infinity;
      let position4 = Infinity;
      let position5 = -1 / 0;
      let position6 = -1 / 0;
      let position7 = -1 / 0;
      let D = 0;
      let O = 0;
      let k = 0;
      for (let t = e; t < r; t++) {
        const n2 = M[t] * 3;
        let c = 0;
        let l = 0;
        for (let i = 0; i < 3; i++) {
          if (list6[index[n2 + i]] < 0) {
            l++;
          }
        }
        if (d + l > formatsNumber) {
          for (let i = 0; i < d; i++) {
            list6[a.a[n + i]] = -1;
          }
          a.n = n;
          s.n = room;
          const n2 = ordered ? t : (e + r) >> 1;
          fn3(e, n2, i);
          fn3(n2, r, i);
          return;
        }
        for (let i = 0; i < 3; i++) {
          const t = index[n2 + i];
          let r = list6[t];
          if (r < 0) {
            list6[t] = r = d++;
            a.room(1);
            a.a[n + r] = t;
            const position8 = position[t * 3];
            const position9 = position[t * 3 + 1];
            const position10 = position[t * 3 + 2];
            if (position8 < position2) {
              position2 = position8;
            }
            if (position8 > position5) {
              position5 = position8;
            }
            if (position9 < position3) {
              position3 = position9;
            }
            if (position9 > position6) {
              position6 = position9;
            }
            if (position10 < position4) {
              position4 = position10;
            }
            if (position10 > position7) {
              position7 = position10;
            }
          }
          c |= r << (8 * i);
        }
        s.a[room + t - e] = c;
      }
      for (let i = 0; i < d; i++) {
        list6[a.a[n + i]] = -1;
      }
      let A = 127 << 24;
      if (!coneless) {
        const list = [];
        for (let n = e; n < r; n++) {
          const e = M[n] * 3;
          const r = index[e] * 3;
          const i = index[e + 1] * 3;
          const a = index[e + 2] * 3;
          const o = position[i] - position[r];
          const s = position[i + 1] - position[r + 1];
          const c = position[i + 2] - position[r + 2];
          const l = position[a] - position[r];
          const u = position[a + 1] - position[r + 1];
          const d = position[a + 2] - position[r + 2];
          const f = s * d - c * u;
          const p = c * l - o * d;
          const m = o * u - s * l;
          const h = Math.sqrt(f * f + p * p + m * m);
          if (!(h < 1e-9)) {
            list.push(f / h, p / h, m / h);
            D += f / h;
            O += p / h;
            k += m / h;
          }
        }
        const n = Math.sqrt(D * D + O * O + k * k);
        if (n > 0.000001) {
          const e = Math.round((D / n) * 127);
          const r = Math.round((O / n) * 127);
          const i = Math.round((k / n) * 127);
          const a = Math.sqrt(e * e + r * r + i * i);
          let o = 1;
          for (let i2 = 0; i2 < list.length; i2 += 3) {
            o = Math.min(o, (list[i2] * e + list[i2 + 1] * r + list[i2 + 2] * i) / a);
          }
          const s = Math.acos(Math.min(1, Math.max(0, o))) + tilt;
          const c = s < 1.47 ? Math.min(127, Math.ceil(Math.sin(s) * 127) + 2) : 127;
          A = (e & 255) | ((r & 255) << 8) | ((i & 255) << 16) | (c << 24);
        }
      }
      const box = boxes[i];
      box[0] = Math.min(box[0], position2 - loose);
      box[1] = Math.min(box[1], position3 - loose);
      box[2] = Math.min(box[2], position4 - loose);
      box[3] = Math.max(box[3], position5 + loose);
      box[4] = Math.max(box[4], position6 + loose);
      box[5] = Math.max(box[5], position7 + loose);
      F[0] = (position2 + position5) / 2;
      F[1] = (position3 + position6) / 2;
      F[2] = (position4 + position7) / 2;
      I[3] = n;
      F[4] = (position5 - position2) / 2 + loose;
      F[5] = (position6 - position3) / 2 + loose;
      F[6] = (position7 - position4) / 2 + loose;
      I[7] = room;
      const N = isPhone() ? formatsOf5(s.a, room, r - e, ordered) : 0;
      s.n = room + r - e - N;
      I[8] = A;
      I[9] = (r - e) | (N << 8);
      I[10] = group + i;
      I[11] = 0;
      const room2 = c.room(formatsValue);
      c.a.set(I, room2);
    }
  }
}
function doFormats(list, list2, n, r, i) {
  while (r > n) {
    const a = list2[list[n]];
    const o = list2[list[(n + r) >> 1]];
    const s = list2[list[r]];
    const c = Math.max(Math.min(a, o), Math.min(Math.max(a, o), s));
    let l = n;
    let u = r;
    while (l <= u) {
      while (list2[list[l]] < c) {
        l++;
      }
      while (list2[list[u]] > c) {
        u--;
      }
      if (l <= u) {
        const t = list[l];
        list[l] = list[u];
        list[u] = t;
        l++;
        u--;
      }
    }
    if (i <= u) {
      r = u;
    } else if (i >= l) {
      n = l;
    } else {
      return;
    }
  }
}
