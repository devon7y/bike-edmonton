// @ts-nocheck
import workerUrl from './tile-worker.ts?worker&url';
import { workerOf } from '../worker-of.ts';
import { coreCount, isPhone, workerCount, workerName } from '../quality.ts';
import { buildersHold } from '../turns.ts';
import { freeSlot, hasSlot, takeSlot } from './worker-count.ts';

class TileWorker {
  constructor(e) {
    return workerOf(workerUrl, {
      type: 'module',
      ...e,
    });
  }
}
const IDLE_MS = 6000;
const JOBS_BEFORE_RENEWAL = 40;
const JOBS_BEFORE_IDLE_RENEWAL = 12;
const FEWER_WORKERS = 2;
const MANY_CORES = 7;
const START_TRIES = 5;
export function makeWorkers() {
  const e = workerCount(6, 2, 1);
  const t = [];
  const byKey = new Map();
  const byKey2 = new WeakMap();
  const retirement = new WeakMap();
  function park(worker) {
    t.push(worker);
    if (isPhone()) return;
    retirement.set(
      worker,
      setTimeout(() => {
        const index = t.indexOf(worker);
        if (index < 0 || t.length <= 1) return;
        t.splice(index, 1);
        worker.terminate();
        c++;
      }, IDLE_MS),
    );
  }
  let i = 0;
  let a = 0;
  let o = false;
  function fn(text, i) {
    const worker = new TileWorker({
      name: workerName(text),
    });
    let o = false;
    worker.onmessage = (pen) => {
      if (pen.data === 'here') {
        o = true;
        return;
      }
      const shaders = byKey.get(worker);
      byKey.delete(worker);
      const l = (byKey2.get(worker) ?? 0) + 1;
      byKey2.set(worker, l);
      if (!isPhone() && t.length >= 3) {
        worker.terminate();
        c++;
      } else if (l >= JOBS_BEFORE_RENEWAL) {
        worker.terminate();
        fn(text, START_TRIES);
      } else {
        park(worker);
      }
      freeSlot(false);
      shaders?.done(pen.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (byKey.has(worker)) {
        freeSlot(false);
      }
      const slot = byKey.get(worker);
      const l = Error('a tile worker failed: ' + (event.message || 'its script did not load'));
      byKey.delete(worker);
      worker.terminate();
      clearTimeout(retirement.get(worker));
      const index = t.indexOf(worker);
      if (index >= 0) {
        t.splice(index, 1);
      }
      if (o || i > 1) {
        setTimeout(fn, o ? 0 : 500, text, o ? START_TRIES : i - 1);
      } else {
        console.error(l);
      }
      slot?.failed(l);
    };
    park(worker);
  }
  Promise.resolve(buildersHold()).then(() => {
    o = true;
    while (i < (coreCount() > MANY_CORES ? e : Math.min(e, FEWER_WORKERS)) || i < a) {
      fn('tiles ' + i++, START_TRIES);
    }
  });
  let c = 0;
  let l;
  function trimIdle() {
    while (t.length > 1) {
      const worker = t.shift();
      clearTimeout(retirement.get(worker));
      worker.terminate();
      c++;
    }
    if (t.length && (byKey2.get(t[0]) ?? 0) >= JOBS_BEFORE_IDLE_RENEWAL) {
      t.pop().terminate();
      fn('tiles', START_TRIES);
    }
  }
  return {
    get size() {
      return i;
    },
    grow() {
      a = e;
      while (o && i < e) {
        fn('tiles ' + i++, START_TRIES);
      }
    },
    free: (e = true) => (hasSlot() ? t.length + (e || !isPhone() ? c : 0) : 0),
    idle: () => byKey.size === 0,
    run(e) {
      clearTimeout(l);
      l = setTimeout(trimIdle, IDLE_MS);
      if (!t.length) {
        fn('tiles ' + c--, START_TRIES);
      }
      const worker = t.pop();
      clearTimeout(retirement.get(worker));
      takeSlot(false);
      return new Promise((resolve, reject) => {
        byKey.set(worker, {
          done: resolve,
          failed: reject,
        });
        worker.postMessage(e);
      });
    },
  };
}
