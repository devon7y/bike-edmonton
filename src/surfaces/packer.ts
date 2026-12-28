// @ts-nocheck
import workerUrl from '../core/press/aside-worker.ts?worker&url';
import { workerOf } from '../core/worker-of.ts';
import { workerName } from '../core/quality.ts';

let packerValue;
const packerNumber = 15000;
let worker = null;
let packerNumber2 = 0;
const byKey = new Map();
export const doPacker = () => {
  makePacker(
    {
      ready: true,
    },
    [],
  ).catch((error) => {
    console.warn(String(error));
  });
};
function doPacker2(message) {
  worker?.terminate();
  worker = null;
  for (const value of byKey.values()) {
    value.failed(Error('pictures cannot be packed: ' + (message ?? '')));
  }
  byKey.clear();
}
function makePacker(e, t) {
  clearTimeout(packerValue);
  if (!worker) {
    worker = workerOf(workerUrl, {
      type: 'module',
      name: workerName('packer'),
    });
    worker.onmessage = ({ data }) => {
      const shaders = byKey.get(data.id);
      byKey.delete(data.id);
      if (data.error === undefined) {
        shaders?.done(data);
      } else {
        shaders?.failed(Error(data.error));
      }
      if (!byKey.size) {
        clearTimeout(packerValue);
        packerValue = setTimeout(doPacker2, packerNumber);
      }
    };
    worker.onerror = (error) => {
      doPacker2(error.message);
    };
  }
  const id = packerNumber2++;
  return new Promise((resolve, reject) => {
    byKey.set(id, {
      done: resolve,
      failed: reject,
    });
    worker.postMessage(
      {
        id,
        ...e,
      },
      t,
    );
  });
}
export async function packerOf(squares) {
  const list = squares.map(({ size, side }) =>
    Array.from(
      {
        length: Math.floor(Math.log2(size)) + 1,
      },
      (_, index) => Math.ceil(Math.max(1, size >> index) / side) ** 2,
    ),
  );
  try {
    return (
      await makePacker(
        {
          squares,
        },
        squares.flatMap((square) => square.levels.map((level) => level.buffer)),
      )
    ).blocks;
  } catch (error) {
    console.error(String(error));
    return list.map((list) =>
      list.map((e) => {
        const t = new Uint32Array(e * 4);
        for (let i = 0; i < t.length; i += 4) {
          t.set([4294966780, 4294967295, 2147516416, 2147516416], i);
        }
        return new Uint8Array(t.buffer);
      }),
    );
  }
}
export async function packerOf2(picture, t) {
  return (
    await makePacker(
      {
        picture,
        ...t,
      },
      [picture instanceof ImageBitmap ? picture : picture.data.buffer],
    )
  ).levels;
}
