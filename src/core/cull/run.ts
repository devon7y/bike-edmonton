// @ts-nocheck

import { tintForOf } from '../../surfaces/tint-for.ts';
import { letGo } from '../let-go.ts';
import { isPhone } from '../quality.ts';
import { drawClusters } from './clusters.ts';

export const bar = {
  all: 0,
  near: 1,
  none: 2,
};
const runOf = (e) => (e <= 0 ? 0 : e >= 1 ? 255 : (e * 255 + 0.5) | 0);
const runOf2 = (nx) => (nx >= 1 ? 127 : nx <= -1 ? -127 : Math.round(nx * 127));
const runNumber = 4294967295;
const runNumber2 = 4286598144;
const runList = [];
class Run {
  count = 0;
  corners = 0;
  position = new Float32Array(1536);
  normal = new Int8Array(2048);
  uv = new Float32Array(1024);
  look = new Uint32Array(1536);
  index = new Uint32Array(1536);
  casts = new Uint8Array(512);
  cells = new Uint8Array(512);
  cell = 0;
  channel;
  x0;
  z0;
  constructor(channel, x0, z0) {
    this.channel = channel;
    this.x0 = x0;
    this.z0 = z0;
    const r = runList.pop();
    if (r) {
      const { position, normal, uv, look, index, casts, cells } = r;
      Object.assign(this, {
        position,
        normal,
        uv,
        look,
        index,
        casts,
        cells,
      });
    }
  }
  moreVertices() {
    const e = (this.look.length / 3) * 2;
    this.position = positionOf(this.position, e * 3);
    this.normal = positionOf(this.normal, e * 4);
    this.uv = positionOf(this.uv, e * 2);
    this.look = positionOf(this.look, e * 3);
  }
  moreTriangles() {
    this.casts = positionOf(this.casts, this.casts.length * 2);
    this.cells = positionOf(this.cells, this.casts.length);
    this.index = positionOf(this.index, this.casts.length * 3);
  }
}
class Run2 {
  surfaceWord = runNumber2;
  tintWord = runNumber;
  dataWord = 0;
  heap;
  casts;
  constructor(heap, casts) {
    this.heap = heap;
    this.casts = casts;
  }
  get count() {
    return this.heap.count;
  }
  surface(e, t = 0.3, n = 0) {
    this.surfaceWord =
      ((this.surfaceWord & 4278190080) | (runOf(n / 2 + 0.5) << 16) | (runOf(t) << 8) | tintForOf(e)) >>> 0;
    return this;
  }
  tint(red, green, blue) {
    this.tintWord = (4278190080 | (runOf3(blue) << 16) | (runOf3(green) << 8) | runOf3(red)) >>> 0;
    return this;
  }
  shade(e) {
    this.surfaceWord = ((this.surfaceWord & 16777215) | (runOf(e) << 24)) >>> 0;
    return this;
  }
  data(e, t = 0, n = 0, r = 0) {
    this.dataWord = (runOf(e) | (runOf(t) << 8) | (runOf(n) << 16) | (runOf(r) << 24)) >>> 0;
    return this;
  }
  vertex(x, y, z, nx, ny, nz, u, v) {
    const heap = this.heap;
    const count = heap.count;
    if (count * 3 === heap.look.length) {
      heap.moreVertices();
    }
    const count2 = count * 3;
    const count3 = count * 4;
    heap.position[count2] = x - heap.x0;
    heap.position[count2 + 1] = y;
    heap.position[count2 + 2] = z - heap.z0;
    heap.normal[count3] = runOf2(nx);
    heap.normal[count3 + 1] = runOf2(ny);
    heap.normal[count3 + 2] = runOf2(nz);
    heap.uv[count * 2] = u;
    heap.uv[count * 2 + 1] = v;
    heap.look[count2] = this.surfaceWord;
    heap.look[count2 + 1] = this.tintWord;
    heap.look[count2 + 2] = this.dataWord;
    return heap.count++;
  }
  triangle(e, t, n) {
    const heap = this.heap;
    const corners = heap.corners / 3;
    if (corners === heap.casts.length) {
      heap.moreTriangles();
    }
    heap.casts[corners] = this.casts;
    heap.cells[corners] = heap.cell;
    heap.index[heap.corners++] = e;
    heap.index[heap.corners++] = t;
    heap.index[heap.corners++] = n;
  }
  quad(a, b, c, d) {
    this.triangle(a, b, c);
    this.triangle(a, c, d);
  }
}
const runOf3 = (blue) => (blue <= 0 ? 0 : blue >= 255 ? 255 : (blue + 0.5) | 0);
const runNumber3 = 1000;
const runNumber4 = 3;
export class Run3 {
  heaps = new Map();
  kept = {};
  stood = new Map();
  wallRows = [];
  deckRows = [];
  lod;
  detail;
  x0;
  z0;
  ground;
  constructor(lod, detail, x0, z0, ground) {
    this.lod = lod;
    this.detail = detail;
    this.x0 = x0;
    this.z0 = z0;
    this.ground = ground;
  }
  cell = 0;
  anchor(e, t) {
    this.cell = e === undefined || t === undefined ? 0 : 1 + (e - this.x0 < 64 ? 0 : 1) + (t - this.z0 < 64 ? 0 : 2);
    for (const value of this.heaps.values()) {
      value.cell = this.cell;
    }
  }
  of(e) {
    this.anchor();
    return {
      anchor: (e, t) => this.anchor(e, t),
      lod: this.lod,
      detail: this.detail,
      pen: (e, t) => this.pen(e, t),
      stand: (e, t, n, r, i, a = 1, o = 16777215) => {
        let out = this.stood.get(e);
        if (!out) {
          this.stood.set(
            e,
            (out = {
              at: [],
              tint: [],
            }),
          );
        }
        out.at.push(t, n, r, i, a);
        out.tint.push(o);
      },
      wall: (e, t, n, r, i = 0.05, a, o) => {
        if (o !== undefined) {
          this.wallRows.push(e, t, n, r, i, o + 0.8, (a ?? runNumber4) - 0.8);
          return;
        }
        a ??= runNumber3;
        const ground = this.ground(e, t);
        const ground2 = this.ground(n, r);
        const ground3 = Math.min(ground, ground2);
        this.wallRows.push(e, t, n, r, i, ground3, a + Math.max(ground, ground2) - ground3);
      },
      deck: (list) => {
        for (let i = 2; i < list.length; i++) {
          this.deckRows.push(...list[0], ...list[i - 1], ...list[i]);
        }
      },
      keep: (t) => {
        (this.kept[e] ??= []).push(t);
      },
    };
  }
  pen(channel, part) {
    let heap = this.heaps.get(channel);
    if (!heap) {
      this.heaps.set(channel, (heap = new Run(channel, this.x0, this.z0)));
      heap.cell = this.cell;
    }
    return new Run2(heap, bar[channel === 'sign' ? 'none' : channel === 'glass' ? 'all' : (part?.shadow ?? 'all')]);
  }
  stands() {
    return [...this.stood].map(([prop, out]) => ({
      prop,
      at: Float32Array.from(out.at),
      tint: Uint32Array.from(out.tint),
    }));
  }
  done() {
    if (isPhone()) {
      for (const value of this.heaps.values()) {
        letGo(value.position, value.normal, value.uv, value.look, value.index, value.casts, value.cells);
      }
    } else {
      runList.push(...[...this.heaps.values()].sort((a, b) => a.look.length - b.look.length));
    }
    this.heaps.clear();
  }
  seal(backend) {
    return drawClusters(
      this.heaps.values(),
      backend,
      this.wallRows,
      this.deckRows,
      this.ground,
      this.x0,
      this.z0,
      this.of('places'),
    );
  }
  walls() {
    return Float32Array.from(this.wallRows);
  }
  decks() {
    return Float32Array.from(this.deckRows);
  }
}
function positionOf(position, count) {
  const table = new position.constructor(count);
  table.set(position);
  letGo(position);
  return table;
}
