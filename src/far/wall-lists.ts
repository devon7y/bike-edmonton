// @ts-nocheck
import { letGo } from '../core/let-go.ts';
import { numbersList, numbersNumber, numbersNumber2, numbersNumber4 } from './numbers.ts';

class Ends {
  a;
  length = 0;
  constructor(a) {
    this.a = a;
  }
  room(e) {
    while (this.length + e > this.a.length) {
      const a = new this.a.constructor(this.a.length * 2);
      a.set(this.a);
      letGo(this.a);
      this.a = a;
    }
    return this.a;
  }
  done() {
    const a = this.a.slice(0, this.length);
    letGo(this.a);
    return a;
  }
}
export const wallListsList = [52, 58, 64, 0];
export const bays = [3, 3.5, 0, 0];
const wallListsOf = (y) => Math.max(-32767, Math.min(32767, Math.round(y / numbersNumber2)));
const wallListsOf2 = (street) => Math.max(0, Math.min(65535, Math.round((street - numbersNumber4) / numbersNumber2)));
const wallListsOf3 = (seed) => Math.max(0, Math.min(255, Math.round(seed)));
class WallLists {
  i;
  j;
  ends = new Ends(new Int16Array(4096));
  rise = new Ends(new Uint16Array(4096));
  wallPaint = new Ends(new Uint8Array(4096));
  wallBays = new Ends(new Uint8Array(4096));
  wallPane = new Ends(new Uint8Array(4096));
  place = new Ends(new Int16Array(4096));
  facing = new Ends(new Int8Array(4096));
  facePaint = new Ends(new Uint8Array(4096));
  faceBays = new Ends(new Uint8Array(4096));
  index = new Ends(new Uint32Array(4096));
  wallCuts = [];
  faceCuts = [];
  top = 0;
  next = numbersList.length - 1;
  stand = 0;
  street = 0;
  seed = 0;
  side;
  mx;
  mz;
  constructor(i, j, side) {
    this.i = i;
    this.j = j;
    this.side = side;
    this.mx = (i + 0.5) * side;
    this.mz = (j + 0.5) * side;
  }
  block(e, t) {
    while (this.next >= 0 && e < numbersList[this.next]) {
      this.cut();
    }
    this.top = Math.max(this.top, t);
  }
  cut() {
    this.wallCuts[this.next] = this.ends.length / 4;
    this.faceCuts[this.next] = this.index.length;
    this.next--;
  }
  wall(e, t, n, r, street, street2, point, s, c = wallListsList) {
    const room = this.ends.room(4);
    const room2 = this.rise.room(4);
    const room3 = this.wallPaint.room(4);
    const room4 = this.wallBays.room(4);
    const room5 = this.wallPane.room(4);
    const count = this.ends.length;
    room[count] = wallListsOf(e - this.mx);
    room[count + 1] = wallListsOf(t - this.mz);
    room[count + 2] = wallListsOf(n - this.mx);
    room[count + 3] = wallListsOf(r - this.mz);
    room2[count] = wallListsOf2(street);
    room2[count + 1] = wallListsOf2(street2);
    room2[count + 2] = wallListsOf2(this.street);
    room2[count + 3] = this.stand;
    room3[count] = wallListsOf3(point[0]);
    room3[count + 1] = wallListsOf3(point[1]);
    room3[count + 2] = wallListsOf3(point[2]);
    room3[count + 3] = wallListsOf3(this.seed * 255);
    room4[count] = wallListsOf3(s[0] * 32);
    room4[count + 1] = wallListsOf3(s[1] * 32);
    room4[count + 2] = wallListsOf3(s[2] * 255);
    room4[count + 3] = wallListsOf3(s[3] * 255);
    room5[count] = wallListsOf3(c[0]);
    room5[count + 1] = wallListsOf3(c[1]);
    room5[count + 2] = wallListsOf3(c[2]);
    room5[count + 3] = wallListsOf3(127.5 + c[3] * 127.5);
    this.ends.length =
      this.rise.length =
      this.wallPaint.length =
      this.wallBays.length =
      this.wallPane.length =
        count + 4;
  }
  vertex(x, y, z, nx, ny, nz, u, v, c = bays) {
    const room = this.place.room(4);
    const room2 = this.facing.room(4);
    const room3 = this.facePaint.room(4);
    const room4 = this.faceBays.room(4);
    const count = this.place.length;
    room[count] = wallListsOf(x - this.mx);
    room[count + 1] = wallListsOf(y);
    room[count + 2] = wallListsOf(z - this.mz);
    room[count + 3] = this.stand;
    room2[count] = Math.round(nx * 127);
    room2[count + 1] = Math.round(ny * 127);
    room2[count + 2] = Math.round(nz * 127);
    room2[count + 3] = Math.round(u * 127);
    room3[count] = wallListsOf3(v[0]);
    room3[count + 1] = wallListsOf3(v[1]);
    room3[count + 2] = wallListsOf3(v[2]);
    room3[count + 3] = wallListsOf3(this.seed * 255);
    room4[count] = wallListsOf3(c[0] * 32);
    room4[count + 1] = wallListsOf3(c[1] * 32);
    room4[count + 2] = wallListsOf3(c[2] * 255);
    room4[count + 3] = wallListsOf3(c[3] * 255);
    this.place.length = this.facing.length = this.facePaint.length = this.faceBays.length = count + 4;
    return count / 4;
  }
  triangle(e, t, n) {
    const room = this.index.room(3);
    const count = this.index.length;
    room[count] = e;
    room[count + 1] = t;
    room[count + 2] = n;
    this.index.length = count + 3;
  }
  done() {
    while (this.next >= 0) {
      this.cut();
    }
    return {
      x: this.mx,
      z: this.mz,
      side: this.side,
      top: this.top,
      walls: {
        ends: this.ends.done(),
        rise: this.rise.done(),
        paint: this.wallPaint.done(),
        bays: this.wallBays.done(),
        pane: this.wallPane.done(),
        cuts: Uint32Array.from(this.wallCuts),
      },
      faces: {
        place: this.place.done(),
        facing: this.facing.done(),
        paint: this.facePaint.done(),
        bays: this.faceBays.done(),
        index: this.index.done(),
        cuts: Uint32Array.from(this.faceCuts),
      },
    };
  }
}
export const wallListsOf4 = (e, t) => makeWallLists2(e, 0, e.walls.cuts[t], 0, e.faces.cuts[t]);
export const listWallLists = (squares) =>
  squares.flatMap(({ walls, faces }) => [...Object.values(walls), ...Object.values(faces)].map((e) => e.buffer));
export function makeWallLists(side = numbersNumber) {
  const byKey = new Map();
  return {
    square(t, n) {
      const r = Math.floor(t / side);
      const i = Math.floor(n / side);
      const a = (r + 512) * 1024 + i;
      let o = byKey.get(a);
      if (!o) {
        byKey.set(a, (o = new WallLists(r, i, side)));
      }
      return o;
    },
    *done() {
      for (const [t, shaders] of byKey) {
        byKey.delete(t);
        yield shaders.done();
      }
    },
  };
}
function makeWallLists2({ walls, faces, ...n }, cut, cut2, a, cut3) {
  let s = Infinity;
  let c = -1;
  for (let e = a; e < cut3; e++) {
    const n = faces.index[e];
    if (n < s) {
      s = n;
    }
    if (n > c) {
      c = n;
    }
  }
  if (c < 0) {
    s = 0;
  }
  const index = new (c - s < 65536 ? Uint16Array : Uint32Array)(cut3 - a);
  const cut4 = cut * 4;
  const cut5 = cut2 * 4;
  const f = s * 4;
  const p = (c + 1) * 4;
  for (let e = a; e < cut3; e++) {
    index[e - a] = faces.index[e] - s;
  }
  return {
    ...n,
    walls: {
      ends: walls.ends.slice(cut4, cut5),
      rise: walls.rise.slice(cut4, cut5),
      paint: walls.paint.slice(cut4, cut5),
      bays: walls.bays.slice(cut4, cut5),
      pane: walls.pane.slice(cut4, cut5),
      cuts: walls.cuts.map((cut3) => Math.min(Math.max(cut3, cut), cut2) - cut),
    },
    faces: {
      place: faces.place.slice(f, p),
      facing: faces.facing.slice(f, p),
      paint: faces.paint.slice(f, p),
      bays: faces.bays.slice(f, p),
      index,
      cuts: faces.cuts.map((cut) => Math.min(Math.max(cut, a), cut3) - a),
    },
  };
}
export function castOf(e) {
  const { index } = e.faces;
  const cut = e.walls.cuts[0];
  const list = [];
  let i = 0;
  let a = Infinity;
  let o = -1;
  for (let i2 = 0; i2 < index.length; i2 += 3) {
    const c = Math.min(a, index[i2], index[i2 + 1], index[i2 + 2]);
    const l = Math.max(o, index[i2], index[i2 + 1], index[i2 + 2]);
    if (l - c > 65535) {
      list.push(makeWallLists2(e, list.length ? cut : 0, cut, i, i2));
      i = i2;
      a = Math.min(index[i2], index[i2 + 1], index[i2 + 2]);
      o = Math.max(index[i2], index[i2 + 1], index[i2 + 2]);
    } else {
      a = c;
      o = l;
    }
  }
  if (!list.length && index instanceof Uint16Array) {
    return [e];
  }
  if (i < index.length || (cut && !list.length)) {
    list.push(makeWallLists2(e, list.length ? cut : 0, cut, i, index.length));
  }
  return list;
}
function makeWallLists3(e, t) {
  const list = Object.values(e).map((value) => new Uint32Array(value.buffer, value.byteOffset, t));
  const list2 = [];
  const list3 = new Uint32Array(t);
  for (let i = 0; i < t; i++) {
    if (!i || list.some((list) => list[i] !== list[i - 1])) {
      list2.push(i);
    }
    list3[i] = list2.length - 1;
  }
  const o = Object.entries(e).map(([e, t], index) => {
    const a = new Uint32Array(list2.length);
    list2.forEach((e, index2) => {
      a[index2] = list[index][e];
    });
    return [e, t instanceof Int8Array ? new Int8Array(a.buffer) : new Uint8Array(a.buffer)];
  });
  letGo(...Object.values(e));
  const which = list2.length > 65536 ? list3 : Uint16Array.from(list3);
  if (which !== list3) {
    letGo(list3);
  }
  return {
    ...Object.fromEntries(o),
    which,
  };
}
export function makeWallLists4(e) {
  const { walls, faces } = e;
  return {
    ...e,
    walls: {
      ...walls,
      ...makeWallLists3(
        {
          paint: walls.paint,
          bays: walls.bays,
          pane: walls.pane,
        },
        walls.ends.length / 4,
      ),
    },
    faces: {
      ...faces,
      ...makeWallLists3(
        {
          facing: faces.facing,
          paint: faces.paint,
          bays: faces.bays,
        },
        faces.place.length / 4,
      ),
    },
  };
}
