// @ts-nocheck
import { BufferAttribute, BufferGeometry } from 'three/webgpu';
import { makeOut } from './make.ts';
import { isPhone } from '../quality.ts';
import { randomOf3 } from '../random.ts';
import { listLooseSheet, sheetOf } from './loose-sheet.ts';

const modelWorkerNumber = 8000;
export const partsOf = (ctx, ask) =>
  ask.map(({ channel, shadow, rows, index, worn }) => {
    const geometry = new BufferGeometry();
    for (const row of rows) {
      geometry.setAttribute(row.name, new BufferAttribute(row.array, row.size, row.normalized));
    }
    geometry.setIndex(new BufferAttribute(index.array, 1, index.normalized));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    Object.assign(geometry.userData, worn);
    return {
      geometry,
      material: ctx.materials.get(channel),
      shadow,
    };
  });
export function doModelWorker(list) {
  self.onmessage = (pen) => {
    const { id, name, lod } = pen.data;
    try {
      const sheet = sheetOf(lod);
      list[name](makeOut(sheet, randomOf3(name, 1)).turn(Math.PI), lod);
      const fn = (name, attribute) => ({
        name,
        array: attribute.array,
        size: attribute.itemSize,
        normalized: attribute.normalized,
      });
      const parts = listLooseSheet(sheet).map(({ channel, geometry, shadow }) => ({
        channel,
        shadow,
        worn: geometry.userData,
        rows: Object.entries(geometry.attributes).map(([e, t]) => fn(e, t)),
        index: fn('', geometry.index),
      }));
      const seen = new Set(
        parts.flatMap((part) => [part.index, ...part.rows].map((attribute) => attribute.array.buffer)),
      );
      self.postMessage(
        {
          id,
          parts,
        },
        {
          transfer: [...seen],
        },
      );
    } catch (error) {
      self.postMessage({
        id,
        failed: name + ': ' + String(error.stack ?? error),
      });
    }
  };
}
export function makeModelWorker(fn, t = false) {
  let worker = null;
  let r = 0;
  const byKey = new Map();
  let a;
  const fn2 = () => {
    worker?.terminate();
    worker = null;
  };
  function begin() {
    if (!worker) {
      worker = fn();
      worker.onmessage = ({ data }) => {
        const shaders = byKey.get(data.id);
        byKey.delete(data.id);
        if ('failed' in data) {
          shaders?.fail(Error(data.failed));
        } else {
          shaders?.done(data.parts);
        }
        if (!byKey.size) {
          if (t) {
            if (isPhone()) {
              clearTimeout(a);
              a = setTimeout(() => {
                if (!byKey.size) {
                  fn2();
                }
              }, modelWorkerNumber);
            }
          } else {
            fn2();
          }
        }
      };
      worker.onerror = (error) => {
        for (const value of byKey.values()) {
          value.fail(Error('shapes: ' + (error.message || 'the worker stopped')));
        }
        byKey.clear();
        fn2();
      };
    }
  }
  return {
    begin,
    ask: (name, lod) =>
      new Promise((resolve, reject) => {
        begin();
        byKey.set(r, {
          done: resolve,
          fail: reject,
        });
        worker.postMessage({
          id: r++,
          name,
          lod,
        });
      }),
  };
}
