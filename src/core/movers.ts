// @ts-nocheck
const CELL = 10;
const CELLS = 2048;
class Mover {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  speed = 0;
  halfLength = 0.3;
  halfWidth = 0.3;
  height = 1.75;
  solid = true;
  braking = false;
  siren = false;
  engine = false;
  row;
  kind;
  constructor(kind, row) {
    this.kind = kind;
    this.row = row;
  }
}
const cellOf = (x) => Math.floor(x / CELL);
const hashOf = (e, t) => ((Math.imul(e, 2654435761) ^ Math.imul(t, 2246822507)) >>> 21) & 2047;
export function makeMeter(e) {
  if (!e) {
    return {
      charge() {},
      from() {},
      read: () => ({}),
    };
  }
  const byKey = new Map();
  let now = 0;
  return {
    from() {
      now = performance.now();
    },
    charge(e) {
      const now2 = performance.now();
      let i = byKey.get(e);
      if (!i) {
        byKey.set(
          e,
          (i = {
            ms: 0,
          }),
        );
      }
      i.ms += now2 - now;
      now = now2;
    },
    read: () => Object.fromEntries([...byKey].map(([e, t]) => ['cpu.' + e, t.ms])),
  };
}
export function makeMovers() {
  const all = [];
  const list = new Uint32Array(2049);
  const list2 = new Uint32Array(CELLS);
  let list3 = [];
  let i = 0;
  let count = 0;
  let list4 = new Uint16Array();
  let list5 = new Float64Array();
  let list6 = new Float64Array();
  return {
    all,
    add(t) {
      const n = new Mover(t, all.length);
      all.push(n);
      return n;
    },
    remove(t) {
      const n = t;
      const row = n.row;
      if (row < 0 || all[row] !== n) {
        return;
      }
      const i = all.pop();
      if (i !== n) {
        all[row] = i;
        i.row = row;
      }
      n.row = -1;
    },
    index() {
      const count2 = all.length;
      if (count2 > i) {
        i = Math.max(256, count2 * 2);
        list4 = new Uint16Array(i);
        list5 = new Float64Array(i);
        list6 = new Float64Array(i);
        list3 = Array(i).fill(null);
      }
      list.fill(0);
      for (let i = 0; i < count2; i++) {
        const r = hashOf(cellOf(all[i].x), cellOf(all[i].z));
        list4[i] = r;
        list[r + 1]++;
      }
      for (let i = 0; i < CELLS; i++) {
        list[i + 1] += list[i];
        list2[i] = list[i];
      }
      for (let i = 0; i < count2; i++) {
        const i2 = list2[list4[i]]++;
        const all2 = all[i];
        list3[i2] = all2;
        list5[i2] = all2.x;
        list6[i2] = all2.z;
      }
      for (let count3 = count2; count3 < count; count3++) {
        list3[count3] = null;
      }
      count = count2;
    },
    near(e, n, i, list2) {
      const l = cellOf(e - i);
      const u = cellOf(e + i);
      const d = cellOf(n - i);
      const f = cellOf(n + i);
      const p = i * i;
      let m = 0;
      if ((u - l + 1) * (f - d + 1) > CELLS / 4) {
        for (let i = 0; i < count; i++) {
          const i2 = list5[i] - e;
          const a = list6[i] - n;
          const l = list3[i];
          if (i2 * i2 + a * a <= p && l.row >= 0) {
            list2[m++] = l;
          }
        }
        return m;
      }
      for (let i = d; i <= f; i++) {
        for (let a = l; a <= u; a++) {
          const l = hashOf(a, i);
          for (let u = list[l], d = list[l + 1]; u < d; u++) {
            if (cellOf(list5[u]) !== a || cellOf(list6[u]) !== i) {
              continue;
            }
            const t = list5[u] - e;
            const l = list6[u] - n;
            const d = list3[u];
            if (t * t + l * l <= p && d.row >= 0) {
              list2[m++] = d;
            }
          }
        }
      }
      return m;
    },
  };
}
