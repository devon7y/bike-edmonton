// @ts-nocheck
import '../../core/fast-hypot.ts';
import { letGo, letGoAll } from '../../core/let-go.ts';
import { isPhone } from '../../core/quality.ts';
import { schema } from '../../world/schema.ts';
import { makePacks } from '../../world/packs.ts';
import { makeFile } from '../../world/world-file.ts';
import { doPlan4, doPlan5, makePlan, planNumber } from './plan.ts';
import { TILES_ACROSS } from './cells.ts';
import { makeBlockers } from './blockers.ts';
import { CELL_ROW, Field } from './field.ts';
import { makeSkySeen, skySeenOf } from './sky-seen.ts';

const doLightWorker = (e, t = []) => {
  self.postMessage(e, t);
};
let plan = null;
let plan2 = {
  x0: 0,
  z0: 0,
  shade: new Float32Array(),
};
const cache = new Map();
const byKey = new Map();
const plan3 = makePlan(2, CELL_ROW, true);
const field = new Field(plan3);
let seen = new Set();
let ways = new Float32Array();
let day = null;
let turn = 0;
let bare = [];
let rows = new Float32Array();
let lightWorkerValue = null;
let lightWorkerFlag = false;
let lightWorkerFlag2 = false;
const lightWorkerNumber = 50;
let lightWorkerText = '';
let turn2 = -1;
let lightWorkerText2 = '';
let turn3 = -1;
let text = '';
let roofs = new Float32Array();
let open = new Float32Array();
let promise = Promise.resolve();
const byKey2 = new Map();
const lightWorkerOf = (e, t) => cache.get(e + ',' + t);
const makeLightWorker = () =>
  new Promise((resolve) => {
    const messageChannel = new MessageChannel();
    messageChannel.port1.onmessage = () => resolve();
    messageChannel.port2.postMessage(0);
  });
onmessage = ({ data }) => {
  if (data.type === 'pack') {
    bare = data.bare;
    byKey2.get(data.key)?.(data.bytes);
    byKey2.delete(data.key);
  } else if (data.type === 'all') {
    lightWorkerFlag2 = true;
  } else {
    if (data.type === 'open') {
      seen = new Set(data.packs);
      ways = data.ways;
    } else if (data.type === 'glow') {
      rows = data.rows;
    } else if (data.type === 'day') {
      day = data.day;
      turn = data.turn;
    } else {
      lightWorkerValue = [data.tx, data.tz];
    }
    doLightWorker3();
  }
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
async function doLightWorker2(x0, z0, n) {
  const list = [];
  for (let z0_2 = Math.floor(z0 / planNumber); z0_2 * planNumber < z0 + n; z0_2++) {
    for (let x0_2 = Math.floor(x0 / planNumber); x0_2 * planNumber < x0 + n; x0_2++) {
      const key = x0_2 + ',' + z0_2;
      if (cache.has(key)) {
        continue;
      }
      if (!seen.has(key)) {
        cache.set(key, null);
        continue;
      }
      let finally2 = byKey.get(key);
      if (!finally2) {
        finally2 = new Promise((resolve) => {
          byKey2.set(key, resolve);
          doLightWorker({
            type: 'need',
            key,
          });
        })
          .then(async (promise2) => {
            const promise3 = promise;
            let resolve = () => {};
            if (isPhone()) {
              promise = new Promise((resolve2) => {
                resolve = resolve2;
              });
              await promise3;
            }
            try {
              if (!promise2) {
                cache.set(key, null);
                return;
              }
              const n = await makePacks(promise2);
              const city = makeFile(n, schema);
              cache.set(key, makeBlockers(city, bare));
              letGo(n);
              letGoAll(city.t);
            } finally {
              resolve();
            }
          })
          .finally(() => byKey.delete(key));
        byKey.set(key, finally2);
      }
      list.push(finally2);
    }
  }
  await Promise.all(list);
}
function lightWorkerOf2(e, t) {
  const n = Math.min(511, Math.max(0, Math.floor((e - plan2.x0) / 4)));
  const r = Math.min(511, Math.max(0, Math.floor((t - plan2.z0) / 4)));
  return plan2.shade[r * 512 + n];
}
async function doLightWorker3() {
  if (!lightWorkerFlag) {
    lightWorkerFlag = true;
    try {
      while (lightWorkerValue && day) {
        const [tx, tz] = lightWorkerValue;
        const turn4 = turn;
        const r = tx + ',' + tz;
        const fn = () =>
          turn !== turn4 || !lightWorkerValue || lightWorkerValue[0] !== tx || lightWorkerValue[1] !== tz;
        if (lightWorkerText === r && turn2 === turn4) {
          break;
        }
        const a = 2048;
        const x0 = Math.round((tx * 128) / 512) * 512 - a / 2;
        const z0 = Math.round((tz * 128) / 512) * 512 - a / 2;
        await doLightWorker2(x0, z0, a);
        if (fn()) {
          continue;
        }
        if (lightWorkerText2 !== x0 + ',' + z0 || turn3 !== turn4) {
          if (!(lightWorkerText2 === x0 + ',' + z0 && plan)) {
            plan ??= makePlan(4, 512, false);
            doPlan4(plan, x0, z0, lightWorkerOf, ways);
            ({ roofs, open } = makeSkySeen(plan));
          }
          doPlan5(plan, day.dir);
          const map = skySeenOf(plan, roofs, open);
          plan2 = plan;
          if (isPhone()) {
            plan2 = {
              x0,
              z0,
              shade: plan.shade,
            };
            letGo(plan.ground, plan.top, plan.block, plan.under, plan.over, plan.leafy, roofs, open);
            plan = null;
            roofs = open = new Float32Array();
          }
          lightWorkerText2 = x0 + ',' + z0;
          turn3 = turn4;
          doLightWorker(
            {
              type: 'wide',
              x: x0,
              z: z0,
              turn: turn4,
              map,
            },
            [map.buffer],
          );
          await makeLightWorker();
          if (fn()) {
            continue;
          }
        }
        const x0_2 = (tx - TILES_ACROSS / 2 - 2) * 128;
        const z0_2 = (tz - TILES_ACROSS / 2 - 2) * 128;
        if (!plan3.n) {
          Object.assign(plan3, makePlan(2, CELL_ROW, true));
        }
        if (text !== r) {
          doPlan4(plan3, x0_2, z0_2, lightWorkerOf, ways);
          text = r;
        }
        doPlan5(plan3, day.dir, lightWorkerOf2);
        const list = [];
        for (const side of cache.values()) {
          if (side) {
            for (let i = 0; i < side.shops.length; i += 6) {
              if (
                side.shops[i] > x0_2 &&
                side.shops[i + 1] > z0_2 &&
                side.shops[i] < x0_2 + CELL_ROW * 2 &&
                side.shops[i + 1] < z0_2 + CELL_ROW * 2
              ) {
                for (let i2 = 0; i2 < 6; i2++) {
                  list.push(side.shops[i + i2]);
                }
              }
            }
          }
        }
        if (turn2 !== turn4) {
          field.holds.fill(null);
        }
        field.setDay(day);
        const d = [...cache.values()].flatMap((e) => (e ? [e.lamps] : []));
        const from = Float32Array.from(list);
        const list2 = [];
        for (let tz2 = tz - TILES_ACROSS / 2; tz2 < tz + TILES_ACROSS / 2; tz2++) {
          for (let tx2 = tx - TILES_ACROSS / 2; tx2 < tx + TILES_ACROSS / 2; tx2++) {
            if (
              field.holds[
                (((tz2 % TILES_ACROSS) + TILES_ACROSS) % TILES_ACROSS) * TILES_ACROSS +
                  (((tx2 % TILES_ACROSS) + TILES_ACROSS) % TILES_ACROSS)
              ] !==
              tx2 + ',' + tz2
            ) {
              list2.push([tx2, tz2]);
            }
          }
        }
        list2.sort(
          (a, b) => Math.hypot(a[0] + 0.5 - tx, a[1] + 0.5 - tz) - Math.hypot(b[0] + 0.5 - tx, b[1] + 0.5 - tz),
        );
        let h = false;
        const splice = list2.length === TILES_ACROSS * TILES_ACROSS && TILES_ACROSS > 2 ? list2.splice(0, 4) : null;
        for (const list of splice ? [splice, list2] : [list2]) {
          while (splice && list !== splice && !lightWorkerFlag2 && !fn()) {
            await new Promise((resolve) => setTimeout(resolve, lightWorkerNumber));
          }
          if (fn()) {
            h = true;
            break;
          }
          const reach = list === splice ? 1 : TILES_ACROSS / 2;
          for (let i = 0; i < 2 && !h; i++) {
            field.reckon(from, rows, d);
            for (const [t, i2] of list) {
              field.tile(t, i2, i ? 1 : 2);
              await makeLightWorker();
              if (turn !== turn4) {
                h = true;
                break;
              }
            }
          }
          if (h) {
            break;
          }
          for (let tz2 = tz - reach; tz2 < tz + reach; tz2++) {
            for (let tx2 = tx - reach; tx2 < tx + reach; tx2++) {
              if (!list.some((point) => Math.abs(point[0] - tx2) <= 1 && Math.abs(point[1] - tz2) <= 1)) {
                continue;
              }
              const { mean, lean } = field.pack(tx2, tz2);
              doLightWorker(
                {
                  type: 'tile',
                  tx: tx2,
                  tz: tz2,
                  turn: turn4,
                  mean,
                  lean,
                },
                [mean.buffer, lean.buffer],
              );
            }
          }
          doLightWorker({
            type: 'idle',
            turn: turn4,
            tx,
            tz,
            reach,
          });
        }
        if (h) {
          turn2 = -1;
        } else {
          lightWorkerText = r;
          turn2 = turn4;
          if (isPhone()) {
            field.rest();
            letGo(plan3.ground, plan3.top, plan3.block, plan3.cover, plan3.under, plan3.over, plan3.leafy, plan3.shade);
            Object.assign(plan3, makePlan(2, 0, true));
            text = '';
          }
          for (const key of cache.keys()) {
            const [r, i] = key.split(',').map(Number);
            if (
              Math.abs((r + 0.5) * planNumber - tx * 128) > 3200 ||
              Math.abs((i + 0.5) * planNumber - tz * 128) > 3200
            ) {
              cache.delete(key);
            }
          }
        }
      }
    } catch (error) {
      lightWorkerValue = null;
      doLightWorker({
        type: 'failed',
        why: error instanceof Error ? (error.stack ?? error.message) : String(error),
      });
    } finally {
      lightWorkerFlag = false;
    }
  }
}
