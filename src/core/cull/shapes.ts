// @ts-nocheck
import workerUrl from './shape-worker.ts?worker&url';
import { InterleavedBufferAttribute } from 'three/webgpu';
import { workerOf } from '../worker-of.ts';
import { releaseOwned } from '../let-go.ts';
import { workerName } from '../quality.ts';
import { cornersOf } from './view.ts';
import { formatsTable, formatsValue, formatsValue2, promise2, promise3 } from './formats.ts';
import { makeArrayPacking } from './array-packing.ts';
import { makeShapeWorker } from './shape-worker.ts';

class Worker {
  constructor(e) {
    return workerOf(workerUrl, {
      type: 'module',
      ...e,
    });
  }
}
const shapesOf = (geometry) =>
  Object.fromEntries(
    Object.entries(geometry.attributes).map(([e, attribute]) => {
      const { array, itemSize, normalized } =
        attribute instanceof InterleavedBufferAttribute ? attribute.clone() : attribute;
      return [
        e,
        {
          array,
          size: itemSize,
          normalized,
        },
      ];
    }),
  );
const partsOf = (piece, fn) =>
  piece.parts.map(({ geometry, material, shadow = 'all' }) => {
    const columns = shapesOf(geometry);
    const moves = geometry.userData.moves ?? shapesOf2(material);
    const turns = material.userData.turns;
    return {
      list: fn(material, makeArrayPacking(columns), shadow !== 'none'),
      columns,
      index: geometry.getIndex()?.array ?? null,
      from: geometry.drawRange.start,
      corners: cornersOf(geometry),
      shadow,
      exact: promise2.has(material.name),
      ordered: promise3.has(material.name),
      coneless: material.side !== 0 || ((moves ?? 1) > 0.05 && turns === undefined),
      tilt: turns ?? 0,
      loose: moves,
    };
  });
export class Shaders {
  ready = new WeakMap();
  asked = new WeakSet();
  jobs = new Map();
  worker = null;
  id = 0;
  done(piece, t) {
    if (this.ready.has(piece)) {
      return true;
    }
    if (!this.asked.has(piece)) {
      this.asked.add(piece);
      if (!this.worker) {
        this.worker = new Worker({
          name: workerName('shapes'),
        });
        this.worker.onmessage = (pen) => {
          const job = this.jobs.get(pen.data.id);
          this.jobs.delete(pen.data.id);
          this.ready.set(job, pen.data);
          this.idle();
        };
        this.worker.onerror = (error) => {
          console.error('the shape worker failed: ' + error.message);
          for (const [id, piece] of this.jobs) {
            this.ready.set(
              piece,
              makeShapeWorker({
                id,
                parts: partsOf(piece, t),
              }),
            );
          }
          this.jobs.clear();
        };
      }
      this.jobs.set(++this.id, piece);
      this.worker.postMessage({
        id: this.id,
        parts: partsOf(piece, t),
      });
    }
    return false;
  }
  rest;
  idle() {
    clearTimeout(this.rest);
    if (!this.jobs.size) {
      this.rest = setTimeout(() => {
        if (!this.jobs.size) {
          this.worker?.terminate();
          this.worker = null;
        }
      }, 8000);
    }
  }
  shape(sources, piece, n) {
    const { position, words, triangles, clusters, runs } =
      this.ready.get(piece) ??
      makeShapeWorker({
        id: 0,
        parts: partsOf(piece, n),
      });
    const clusters2 = clusters.length / formatsValue;
    this.ready.delete(piece);
    this.asked.delete(piece);
    const vertices = position.length / formatsValue2;
    const vertex = sources.shapes.take(vertices);
    const word = sources.words.take(words.length);
    const triangle = sources.triangles.take(triangles.length);
    const cluster = sources.clusters.take(clusters2);
    for (let i = 0; i < clusters.length; i += formatsValue) {
      clusters[i + 3] += vertex;
      clusters[i + 7] += triangle;
      clusters[i + 11] += word;
    }
    sources.shapes.write(0, vertex, position, 0, vertices);
    sources.words.write(0, word, words, 0, words.length);
    sources.triangles.write(0, triangle, triangles, 0, triangles.length);
    sources.clusters.write(0, cluster, clusters, 0, clusters2);
    const m = {
      vertex,
      vertices,
      word,
      words: words.length,
      triangle,
      triangles: triangles.length,
      cluster,
      clusters: clusters2,
      runs: runs.map((run) => ({
        ...run,
        first: run.first + cluster,
      })),
    };
    releaseOwned(position, words, triangles, clusters);
    return m;
  }
}
export function shapesOf2(material) {
  return (
    material.userData.moves ??
    formatsTable[material.name] ??
    (material.userData.animated || material.positionNode ? null : 0)
  );
}
export function doShapes(store, shape) {
  store.shapes.space.give(shape.vertex, shape.vertices);
  store.words.space.give(shape.word, shape.words);
  store.triangles.space.give(shape.triangle, shape.triangles);
  store.clusters.space.give(shape.cluster, shape.clusters);
}
