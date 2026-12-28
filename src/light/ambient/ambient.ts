// @ts-nocheck
import workerUrl from './light-worker.ts?worker&url';
import {
  ClampToEdgeWrapping,
  Data3DTexture,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  RGBAFormat,
  RepeatWrapping,
  UnsignedByteType,
  Vector4,
} from 'three/webgpu';
import { uniform } from 'three/tsl';
import { workerOf } from '../../core/worker-of.ts';
import { BridgeKind } from '../../world/schema.ts';
import { TILES_ACROSS, TILE_CELLS, cellsNumber, cellsOf2 } from './cells.ts';
import { halfOf } from './half.ts';
import '../../places/lookup.ts';
import { isPhone, workerName } from '../../core/quality.ts';
import { textureOf } from '../../core/textures.ts';
import { mayWorkAhead } from '../../core/turns.ts';
import { data } from '../../places/all-data.ts';

const bare = data.flatMap((e) =>
  (e.without ?? []).flatMap((e) =>
    !e.kinds || e.kinds.some((kind) => kind.toLowerCase() === 'shed') ? [e.x, e.z, e.radius] : [],
  ),
);
class Ambient extends Data3DTexture {
  layerUpdates = new Set();
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}
const ambientNumber = 5;
const ambientNumber2 = 260;
export class Ambient2 {
  ctx;
  mean;
  lean;
  wide;
  edges = uniform(new Vector4(0, 0, 0, 0));
  corner = uniform(new Vector4(0, 0, 1 / 2048, 0));
  meanData;
  leanData;
  worker;
  due = [];
  coming = [];
  batch = null;
  held = new Vector4(-1, -1, 0, 0);
  next = new Vector4(-1, -1, 0, 0);
  target = new Vector4(0, 0, 0, 0);
  at = null;
  asked = '';
  done = '';
  stood = '';
  turn = 0;
  fresh = true;
  swap = false;
  failed = false;
  heard = false;
  tries = 0;
  said = new Map();
  constructor(ctx) {
    this.ctx = ctx;
    const t = cellsNumber * cellsNumber * 14;
    this.meanData = new Uint16Array(t * 4).fill(halfOf(0.3));
    this.leanData = new Uint8Array(t * 12).fill(128);
    this.mean = meanOf(this.meanData, 14, HalfFloatType);
    this.lean = meanOf(this.leanData, 42, UnsignedByteType);
    this.wide = new DataTexture(new Uint16Array(1048576).fill(halfOf(0)), 512, 512, RGBAFormat, HalfFloatType);
    this.wide.magFilter = this.wide.minFilter = LinearFilter;
    this.wide.needsUpdate = true;
    if (isPhone()) {
      textureOf(this.wide);
    }
    this.worker = this.hire();
    const { manifest, city } = ctx.world.data;
    const { decks, deckPoints } = city.t;
    const list = [];
    for (let i = 0; i < decks.rows; i++) {
      const t = decks.kind[i] === BridgeKind.Cable ? 0 : decks.kind[i] === BridgeKind.Foot ? 0.6 : 1.6;
      if (t) {
        for (let point = decks.point[i]; point + 1 < decks.point[i + 1]; point++) {
          const r = 3 * point;
          const s = r + 3;
          const c = (deckPoints.xyz[r + 1] + deckPoints.xyz[s + 1]) / 200;
          list.push(
            deckPoints.xyz[r] / 100,
            deckPoints.xyz[r + 2] / 100,
            deckPoints.xyz[s] / 100,
            deckPoints.xyz[s + 2] / 100,
            decks.width[i] / 200,
            c - t,
            c,
          );
        }
      }
    }
    this.send({
      type: 'open',
      packs: Object.keys(manifest.packs),
      ways: Float32Array.from(list),
    });
  }
  hire() {
    const worker = workerOf(workerUrl, {
      type: 'module',
      name: workerName('ambient light'),
    });
    worker.onmessage = ({ data }) => {
      this.heard = true;
      this.hear(data);
    };
    worker.onerror = (error) => {
      if (this.heard || ++this.tries > 3) {
        this.fail(error.message || 'its script did not load');
      } else {
        worker.terminate();
        setTimeout(() => {
          this.worker = this.hire();
          for (const value of this.said.values()) {
            this.worker.postMessage(value);
          }
        }, 400 * this.tries);
      }
    };
    return worker;
  }
  send(e) {
    if (this.heard) {
      this.said.clear();
    } else {
      this.said.set(e.type, e);
    }
    this.worker.postMessage(e);
  }
  fail(e) {
    this.failed = true;
    console.error('ambient light stopped: ' + e);
  }
  setScreens(rows) {
    this.send({
      type: 'glow',
      rows,
    });
  }
  setDay(day) {
    this.turn++;
    this.coming = [];
    this.send({
      type: 'day',
      day,
      turn: this.turn,
    });
    this.asked = '';
  }
  began = 0;
  rested = false;
  follow(e, t, n, r) {
    const tx = Math.round(e / 128);
    const tz = Math.round(t / 128);
    const asked = tx + ',' + tz + ',' + this.turn;
    if (this.turn && asked !== this.asked && mayWorkAhead()) {
      const n = !this.at || Math.max(Math.abs(tx - this.at[0]), Math.abs(tz - this.at[1])) >= TILES_ACROSS;
      if (
        n ||
        this.asked.split(',')[2] !== String(this.turn) ||
        Math.abs(e / 128 - this.at[0]) > 0.6 ||
        Math.abs(t / 128 - this.at[1]) > 0.6
      ) {
        this.asked = asked;
        this.at = [tx, tz];
        this.fresh ||= n;
        this.began = performance.now();
        this.send({
          type: 'go',
          tx,
          tz,
        });
      }
    }
    if (!(this.rested || (this.ctx.options.shot === null && this.ctx.whole?.() === false))) {
      this.rested = true;
      this.send({
        type: 'all',
      });
    }
    const edges = this.edges.value;
    const copy = this.target.copy(this.held);
    const l = r || this.fresh ? Infinity : ambientNumber2 * n;
    const batch = this.due.length ? null : this.batch;
    if (batch && this.fresh) {
      for (const value of batch.tiles.values()) {
        this.put(value);
      }
      this.batch = null;
      if (batch.tx === this.at[0] && batch.tz === this.at[1]) {
        copy.set(-1, -1, 0, 0);
        edges.copy(copy);
        this.take(batch);
      }
    } else if (batch) {
      doAmbient(batch, this.next);
      copy.set(
        Math.max(copy.x, this.next.x),
        Math.max(copy.y, this.next.y),
        Math.min(copy.z, this.next.z),
        Math.min(copy.w, this.next.w),
      );
      if (copy.x >= copy.z || copy.y >= copy.w) {
        copy.set(-1, -1, 0, 0);
        edges.copy(copy);
      }
    }
    const fn = (e, t) => (Math.abs(t - e) <= l ? t : e + Math.sign(t - e) * l);
    edges.set(fn(edges.x, copy.x), fn(edges.y, copy.y), fn(edges.z, copy.z), fn(edges.w, copy.w));
    if (
      batch &&
      this.batch === batch &&
      edges.x >= copy.x &&
      edges.y >= copy.y &&
      edges.z <= copy.z &&
      edges.w <= copy.w
    ) {
      for (const value of batch.tiles.values()) {
        this.put(value);
      }
      this.batch = null;
      this.take(batch);
    }
    if (this.due.length) {
      for (
        let e = r || this.fresh || this.swap || !this.ctx.webgpu ? Infinity : ambientNumber;
        e > 0 && this.due.length;
        e--
      ) {
        const { layers, layer } = this.due.shift();
        layers.layerUpdates.add(layer);
        layers.needsUpdate = true;
      }
      if (!this.due.length) {
        this.held.copy(this.next);
        this.swap = false;
        if (this.fresh || edges.z <= edges.x) {
          edges.copy(this.held);
          this.fresh = false;
        }
      }
    }
    if (this.done === this.asked && !this.batch && !this.due.length) {
      this.stood = this.asked;
    }
  }
  take(e) {
    this.held.copy(this.target);
    doAmbient(e, this.next);
    for (let layer = 0; layer < 14; layer++) {
      this.due.push({
        layers: this.mean,
        layer,
      });
      for (let i = 0; i < 3; i++) {
        this.due.push({
          layers: this.lean,
          layer: i * 14 + layer,
        });
      }
    }
  }
  get settled() {
    return this.failed || (this.turn > 0 && this.stood === this.asked);
  }
  hear(e) {
    if (e.type === 'failed') {
      this.fail(e.why);
    } else if (e.type === 'need') {
      const { key } = e;
      const fn = (bytes) => {
        this.worker.postMessage(
          {
            type: 'pack',
            key,
            bytes,
            bare,
          },
          bytes ? [bytes] : [],
        );
      };
      this.ctx.files.bytes('world/' + this.ctx.world.data.manifest.packs[key].file).then(fn, () => {
        fn(null);
      });
    } else if (e.turn === this.turn) {
      if (e.type === 'wide') {
        if (isPhone()) {
          this.wide.image.data = e.map;
        } else {
          this.wide.image.data.set(e.map);
        }
        this.wide.needsUpdate = true;
        this.corner.value.set(e.x, e.z, 1 / 2048, 1);
      } else if (e.type === 'tile') {
        this.coming.push(e);
      } else {
        if (e.reach === TILES_ACROSS / 2 || this.ctx.options.shot === null) {
          this.done = e.tx + ',' + e.tz + ',' + e.turn;
        }
        if (this.coming.length) {
          const tiles = this.batch?.tiles ?? new Map();
          for (const tile of this.coming) {
            tiles.set(cellsOf2(tile.tz, TILES_ACROSS) * TILES_ACROSS + cellsOf2(tile.tx, TILES_ACROSS), tile);
          }
          this.batch = {
            tx: e.tx,
            tz: e.tz,
            reach: e.reach,
            tiles,
          };
          this.swap ||= this.coming.length === TILES_ACROSS * TILES_ACROSS;
          this.coming = [];
        }
        performance.measure('ambient light', {
          start: this.began,
        });
      }
    }
  }
  put(tile) {
    const t = cellsOf2(tile.tx, TILES_ACROSS) * TILE_CELLS;
    const n = cellsOf2(tile.tz, TILES_ACROSS) * TILE_CELLS;
    const r = TILE_CELLS * 4;
    for (let i = 0; i < 42; i++) {
      for (let i2 = 0; i2 < TILE_CELLS; i2++) {
        const o = (i * TILE_CELLS + i2) * r;
        const s = ((i * cellsNumber + n + i2) * cellsNumber + t) * 4;
        if (i < 14) {
          this.meanData.set(tile.mean.subarray(o, o + r), s);
        }
        this.leanData.set(tile.lean.subarray(o, o + r), s);
      }
    }
  }
}
function doAmbient({ tx, tz, reach }, next) {
  const reach2 = reach * 128;
  next.set(tx * 128 - reach2, tz * 128 - reach2, tx * 128 + reach2, tz * 128 + reach2);
}
function meanOf(meanData, t, halfFloatType) {
  const r = new Ambient(meanData, cellsNumber, cellsNumber, t);
  r.format = RGBAFormat;
  r.type = halfFloatType;
  r.magFilter = r.minFilter = LinearFilter;
  r.wrapS = r.wrapT = RepeatWrapping;
  r.wrapR = ClampToEdgeWrapping;
  r.needsUpdate = true;
  return r;
}
