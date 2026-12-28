// @ts-nocheck
import { edmonton } from '../../cities/edmonton.ts';
import { note } from '../late.ts';
import { doKinds, kindsOf } from '../cull/kinds.ts';
import { Pool } from '../cull/pool.ts';
import { makeRefused } from '../cull/space.ts';
import { Materials } from '../cull/materials.ts';
import { TileLooks } from '../cull/tile-looks.ts';
import { doFarSpace } from '../../far/far-space.ts';
import { ctx } from '../cull/sight.ts';
import { freeGeometryOf } from '../free-geometry.ts';
import { makeWorkers } from './workers.ts';
import { Tile } from './tile.ts';
import { loadBridges } from '../../spans/elsewhere/bridges.ts';
import { makePieces } from './pieces.ts';
import { doWorkerCount } from './worker-count.ts';
import { isStreetsTurn, mayWorkAhead } from '../turns.ts';
import { isPhone } from '../quality.ts';

let bridgesAt = null;
export async function readyBridges(files) {
  bridgesAt = await loadBridges(files);
}
const tileKey = (tx, tz) => (tx + 32768) * 65536 + tz + 32768;
const level = edmonton.level;
const streamNumber = 28;
const streamNumber2 = 5;
const streamOf = () => (isPhone() ? 40 : 70);
const streamNumber3 = 900;
const streamNumber4 = 700;
const streamNumber5 = 260;
const streamNumber6 = 1.2;
const streamNumber7 = 1500000;
const streamNumber8 = 2;
const streamNumber9 = 6;
const streamNumber10 = 24;
const streamNumber11 = 1500000;
const streamNumber12 = 16000000;
const streamNumber13 = 8000000;
const streamNumber14 = 5000000;
const streamNumber15 = 150;
const streamNumber16 = 8;
const streamNumber17 = 10;
const streamNumber18 = 3;
const streamNumber19 = 150000;
const streamNumber20 = 2;
const streamValue = isPhone() ? 12 : 60;
export function makeStream(ctx2, t, world, props, city = null, fn = () => true) {
  const byKey = new Map();
  const entry = makeWorkers();
  const memory = freeGeometryOf(ctx2.renderer);
  if (isPhone() && !ctx2.webgpu) {
    new TileLooks(ctx2.renderer);
  }
  const only = ctx2.options.only ? [...ctx2.options.only] : null;
  const material = (t) => ctx2.materials.get(t);
  const list = [];
  const voice = [];
  const list2 = {};
  const fn2 = (e, t) => {
    const now = performance.now();
    list2[e] = Math.max(list2[e] ?? 0, now - t);
    return now;
  };
  const voice2 = [];
  let x = Infinity;
  let z = Infinity;
  let v = 0;
  let y = false;
  let b = 0;
  let x2 = true;
  let S = false;
  let high = false;
  let aloft = false;
  let now = performance.now();
  let x3 = 0;
  let z2 = 0;
  let O = 0;
  let k = 0;
  let A = false;
  let now2 = 0;
  const list3 = {};
  const seen = new Set();
  const P = ctx2.options.get('lod') === '1';
  const ee = ctx2.options.get('hand') === '1';
  const F =
    ctx2.options
      .get('path')
      ?.split(';')
      .map((text) => text.split(',').map(Number)) ?? null;
  const helping = {
    left: 0,
  };
  const out = {
    scene: ctx2.scene,
    helping,
    dt: 0,
    unseen: true,
    high: false,
    aloft: false,
    share: null,
  };
  const point = ctx2.options.get('fold')?.split(',').map(Number) ?? null;
  let ne = false;
  const fn3 = () => (ne ||= fn() || performance.now() - Se > streamNumber19);
  let shaders;
  ctx2.bus.on('shown', () => {
    x2 = false;
  });
  ctx2.bus.on('whole', () => {
    entry.grow();
    shaders?.done();
    if (city) {
      city.covered = false;
    }
  });
  const ae = ctx2.options.shot !== null && ctx2.options.get('ride') !== '1';
  ctx2.bus.on('jump', ({ x, z }) => {
    if (ae || Math.hypot(x - x3, z - z2) > streamNumber15) {
      S = true;
    }
  });
  const fn4 = (e, t, n) => Math.hypot(Math.max(e[0] - t, t - e[2], 0), Math.max(e[1] - n, n - e[3], 0));
  const fn5 = (e, t) => {
    if (!F) {
      return Math.hypot(Math.max(e * 128 - x3, x3 - (e + 1) * 128, 0), Math.max(t * 128 - z2, z2 - (t + 1) * 128, 0));
    }
    let distance = Infinity;
    for (const [r, i, a = 0] of F) {
      distance = Math.min(
        distance,
        Math.hypot(Math.max(e * 128 - r, r - (e + 1) * 128, 0), Math.max(t * 128 - i, i - (t + 1) * 128, 0), a),
      );
    }
    return distance;
  };
  function fn6(e) {
    let distance = Infinity;
    if (F) {
      for (const [n, r, i = 0] of F) {
        distance = Math.min(distance, Math.hypot(fn4(e, n, r), i));
      }
      return distance;
    }
    for (let i = 0; i <= 3; i++) {
      distance = Math.min(distance, fn4(e, x3 + (O * i) / 3, z2 + (k * i) / 3));
    }
    return distance;
  }
  const le = (stage) => (stage.state === 'wanted' ? stage.ahead : Infinity);
  const ue = (e) =>
    e.state !== 'there' || e.building || e.tile.leaving
      ? Infinity
      : e.levels[1]
        ? e.tile.wantsClose && !e.levels[0] && (!e.lacks || city.store.fits(e.lacks))
          ? e.ahead + 40
          : Infinity
        : e.ahead;
  function fn7(fn) {
    let value = null;
    let n = Infinity;
    for (const value2 of byKey.values()) {
      const i = fn(value2);
      if (i < n) {
        n = i;
        value = value2;
      }
    }
    return value;
  }
  function fn8(runner, n) {
    for (const r of t) {
      if (r.tile) {
        voice2.push(() => {
          try {
            r.tile(runner.live, n);
          } catch (error) {
            console.error(r.name + ' threw on a tile', error);
          }
        });
      }
    }
  }
  function fn9(tx, tz) {
    const x0 = tx * 128;
    const z0 = tz * 128;
    const key = tx + ',' + tz;
    const tileKey2 = tileKey(tx, tz);
    const s = {
      id: tileKey2,
      key,
      tx,
      tz,
      data: null,
      state: 'wanted',
      live: {
        tx,
        tz,
        x0,
        z0,
        lod: 1,
        kept: {},
      },
      building: false,
      failed: 0,
      levels: [],
      tile: new Tile(
        tx,
        tz,
        (e) => fn13(s, e),
        (out) => {
          if (s.levels[out.lod] === out) {
            s.levels[out.lod] = undefined;
          }
          voice.push(out);
        },
      ),
      square: [x0, z0, x0 + 128, z0 + 128],
      reach: [],
      distance: 0,
      ahead: 0,
      solid: false,
      presented: false,
    };
    byKey.set(tileKey2, s);
    return s;
  }
  function fn10(e) {
    byKey.delete(e.id);
    e.tile.drop();
    if (e.presented) {
      voice2.push(() => props.tile(e.key, null));
      fn8(e, 'out');
    }
    if (e.solid) {
      voice2.push(() => world.addSolids?.(e.tx, e.tz, null, null));
    }
  }
  function fn11(e) {
    e.state = 'loading';
    b++;
    world
      .loadTile(e.tx, e.tz)
      .then(
        (tile) => {
          e.data = tile;
          e.state = tile ? 'there' : 'empty';
        },
        (t) => {
          if (++e.failed < 5) {
            setTimeout(() => {
              e.state = 'wanted';
            }, 300 * e.failed);
          } else {
            e.state = 'empty';
            console.error('tile ' + e.key + ' did not load', t);
          }
        },
      )
      .finally(() => {
        b--;
      });
  }
  function fn12(slot, lod) {
    const group = city ? kindsOf() : -1;
    if (city && group < 0) {
      return false;
    }
    slot.building = true;
    entry
      .run({
        tile: bridgesAt ? { ...slot.data, bridges: bridgesAt(slot.tx, slot.tz) } : slot.data,
        lod,
        detail: ctx2.quality.detail,
        seed: ctx2.options.seed,
        only,
        group,
      })
      .then(
        (built) => {
          slot.building = false;
          for (const error of built.errors) {
            const error2 =
              error.slice(0, error.indexOf(' on tile')) + error.slice(error.indexOf(': '), error.indexOf(': ') + 80);
            if (!seen.has(error2)) {
              seen.add(error2);
              console.error(error);
            }
          }
          for (const [key, value] of Object.entries(built.took)) {
            list3[key] = (list3[key] ?? 0) + value;
          }
          if (byKey.get(slot.id) !== slot) {
            doKinds(group);
            return;
          }
          const level = city
            ? new Pool(lod, built, slot.live.x0, slot.live.z0, () => city)
            : new Materials(lod, built, slot.live.x0, slot.live.z0, memory, material);
          slot.levels[lod] = level;
          if (lod === 1) {
            slot.reach = level.bounds.map((bound, index) => {
              if (bound[2] > bound[0]) {
                return bound;
              }
              const { x0, z0 } = slot.live;
              const x0_2 = x0 + ((index - 1) & 1) * 64;
              const z0_2 = z0 + ((index - 1) >> 1) * 64;
              return index ? [x0_2, z0_2, x0_2 + 64, z0_2 + 64] : slot.square;
            });
          }
          list.push({
            slot,
            level,
          });
          if (out.unseen || high) {
            fn17();
            fn19(() => true);
          }
        },
        (e) => {
          doKinds(group);
          slot.building = false;
          if (!(++slot.failed < 6)) {
            slot.state = 'empty';
            console.error(e);
          }
        },
      );
    return true;
  }
  function fn13(e, out) {
    note('tile ' + e.key + ' stands at ' + out.lod);
    const i = !e.presented;
    e.presented = true;
    e.live.lod = out.lod;
    e.live.kept = out.built.kept;
    const { stands, walls, decks, gone } = out.built;
    if (out.lod === 0) {
      voice2.push(() => world.addSolids?.(e.tx, e.tz, walls, decks, gone));
      e.solid = true;
    } else if (e.solid || i) {
      voice2.push(() => world.addSolids?.(e.tx, e.tz, null, null, gone));
      e.solid = gone.length > 0;
    }
    voice2.push(() => props.tile(e.key, stands));
    fn8(e, i ? 'in' : 'relod');
  }
  function fn14() {
    let all = 0;
    let done = 0;
    for (const value of byKey.values()) {
      if (value.state === 'empty') {
        continue;
      }
      const wantsClose = value.tile.wantsClose;
      all += wantsClose ? 9 : 1;
      done += value.tile.settled(high, aloft)
        ? wantsClose
          ? 9
          : 1
        : (value.levels[1] ? 0.9 : value.data ? 0.2 : 0) + (wantsClose && value.levels[0] ? 6 : 0);
    }
    return {
      all,
      done,
    };
  }
  let close = Infinity;
  let ve = Infinity;
  let B = 128;
  function fn15() {
    const { middle } = ctx2.quality;
    if (!city) {
      return middle;
    }
    let distance = 0;
    let r = false;
    if (city.short) {
      for (const value of byKey.values()) {
        if (value.levels[1]) {
          if (value.tile.leaving) {
            r = true;
          } else {
            distance = Math.max(distance, value.distance);
          }
        }
      }
      const close2 = Math.min(ctx2.quality.close, ve) + B;
      if (!r && !voice.length) {
        if (close <= close2) {
          fn16();
        }
        close = Math.max(close2, Math.min(close, distance) - 1 - 56);
      }
    } else if (city.full < 0.88 && city.roomier) {
      if (close < middle) {
        close += 0.25;
      }
      if (ve < ctx2.quality.close) {
        ve += 0.02;
      }
      if (B < 128) {
        B += 0.05;
      }
    }
    return Math.min(middle, close);
  }
  function fn16() {
    let value = null;
    for (const value2 of byKey.values()) {
      if (value2.levels[0] && !value2.tile.close && (!value || value2.ahead > value.ahead)) {
        value = value2;
      }
    }
    if (!value) {
      B = Math.max(-28, B - streamNumber);
      return;
    }
    ve = Math.max(0, value.ahead - 1);
    for (let count = list.length - 1; count >= 0; count--) {
      if (list[count].slot === value && list[count].level.lod === 0) {
        voice.push(list[count].level);
        list.splice(count, 1);
      }
    }
    const { pack } = value.levels[0].built;
    if (pack) {
      value.lacks = makeRefused(pack);
    }
    value.levels[0] = undefined;
    for (const part of value.tile.parts) {
      part.want = 1;
    }
    city.short = false;
  }
  function fn17() {
    const t = fn15();
    doFarSpace(t);
    const close = P ? -1 / 0 : Math.min(ctx2.quality.close, ve);
    if (Math.hypot(x3 - x, z2 - z) > 8 || Math.abs(t - v) > 4) {
      x = x3;
      z = z2;
      v = t;
      for (const [e, n] of F ?? [[x3, z2]]) {
        for (let tz = Math.floor((n - t) / 128); tz <= Math.floor((n + t) / 128); tz++) {
          for (let tx = Math.floor((e - t) / 128); tx <= Math.floor((e + t) / 128); tx++) {
            if (!byKey.has(tileKey(tx, tz)) && fn5(tx, tz) <= t) {
              fn9(tx, tz);
            }
          }
        }
      }
    }
    for (const value of byKey.values()) {
      const { tile } = value;
      const level = value.levels[1];
      value.distance = fn5(value.tx, value.tz);
      if (value.distance > t + 56) {
        tile.leaving = true;
      } else if (value.distance <= t) {
        tile.leaving = false;
      }
      if (tile.leaving && tile.left === 0) {
        fn10(value);
      } else {
        value.ahead = value.distance > close + streamOf() + 256 ? value.distance : fn6(value.square);
        if (level) {
          for (let i = 0; i < 5; i++) {
            const part = tile.parts[i];
            const ahead = value.distance > close + streamOf() + 256 ? Infinity : fn6(value.reach[i]);
            if (ahead <= close) {
              part.want = 0;
              if (ahead < value.ahead) {
                value.ahead = ahead;
              }
            } else if (ahead > close + streamNumber) {
              part.want = 1;
            }
          }
        }
      }
    }
  }
  let Se = 0;
  let now3 = 0;
  const fn18 = () =>
    y && !isStreetsTurn()
      ? Math.min(entry.size, Math.max(mayWorkAhead() ? streamNumber20 : 0, navigator.hardwareConcurrency - 8))
      : x2 || S || high
        ? entry.size
        : Math.min(entry.size, 3);
  function fn19(fn) {
    for (let e; b < streamNumber16 && (e = fn7(le));) {
      fn11(e);
    }
    for (
      let t;
      entry.free(x2 || S || high) > entry.size - fn18() &&
      list.length < (isPhone() ? streamNumber18 : x2 || high ? 256 : streamNumber17) &&
      (t = fn7(ue)) &&
      fn12(t, +!t.levels[1]) &&
      !fn();
    ) {}
    Se ||= performance.now();
    if (!(now3 || b || !entry.idle() || fn7(le) || fn7(ue))) {
      now3 = performance.now();
    }
  }
  const stream = {
    liveTile(tx, tz) {
      const runner = byKey.get(tileKey(tx, tz));
      return runner?.presented ? runner.live : undefined;
    },
    left(e) {
      let t = 0;
      for (const value of byKey.values()) {
        if (value.state !== 'empty' && value.distance <= e && !value.tile.leaving && !value.tile.settled(high, aloft)) {
          t++;
        }
      }
      return t;
    },
    settled(e = Infinity) {
      if (!A || voice2.length || !fn3()) {
        return false;
      }
      const high2 = high && !!city;
      for (const value of byKey.values()) {
        if (
          value.state !== 'empty' &&
          value.distance <= e &&
          !value.tile.leaving &&
          !value.tile.settled(high2, aloft)
        ) {
          return false;
        }
      }
      return true;
    },
    arrived(e) {
      if (!A || !fn3()) {
        return false;
      }
      for (const value of byKey.values()) {
        if (
          value.state !== 'empty' &&
          value.distance <= e &&
          !value.tile.leaving &&
          (!value.tile.flat || (!value.tile.close && value.tile.wantsClose))
        ) {
          return false;
        }
      }
      return true;
    },
    begin(e, t, n) {
      x3 = e;
      z2 = t;
      S = true;
      y = n;
      const fn = () => {
        if (!A) {
          fn17();
          fn19(() => false);
          setTimeout(fn, 20);
        }
      };
      fn();
    },
    ready: () => A && (high || stream.settled()),
    share() {
      if (A && high) {
        return 1;
      }
      const bar = fn14();
      return A && bar.all ? bar.done / bar.all : 0;
    },
    update(t, r) {
      const now3 = performance.now();
      const dt = Math.min(0.1, (now3 - now) / 1000);
      now = now3;
      x3 = t.x;
      z2 = t.z;
      const distance = Math.hypot(r.x, r.z);
      const l = Math.min(streamNumber2, streamOf() / (distance || 1));
      O = r.x * l;
      k = r.z * l;
      A = true;
      if (!city && !shaders) {
        (shaders = makePieces(ctx2.scene, material)).at(x3, t.y, z2);
      }
      high = !F && ctx2.camera.position.y - level > (high ? streamNumber4 : streamNumber3);
      aloft = !F && ctx2.camera.position.y - level > (aloft ? 220 : streamNumber5);
      if (high) {
        S = false;
      }
      fn17();
      let p = fn2('scan', now3);
      const g = !x2 && !S && !ee;
      const fn = () => g && performance.now() - now3 > streamNumber6;
      fn19(fn);
      p = fn2('post', p);
      if (S && stream.settled()) {
        S = false;
      }
      out.dt = dt;
      out.unseen = !g;
      out.high = high || !fn3();
      out.aloft = aloft;
      if (point) {
        const t = Math.min(1, Math.max(0, (ctx2.camera.position.y - level - point[0]) / (point[1] - point[0])));
        const n = ctx2.camera.position.y - level < (point[2] ?? point[0]) ? 1 : 254 / 255;
        out.share = Math.round(Math.min(n, 1 - t * t * (3 - 2 * t)) * 255) / 255;
      }
      helping.left =
        !city && ctx2.rider.state === 'above'
          ? streamNumber10
          : ctx2.camera.position.y - level > streamNumber4 / 3
            ? streamNumber9
            : streamNumber8;
      for (const value of byKey.values()) {
        value.tile.move(out);
        if (!F) {
          value.tile.behind(ctx);
        }
      }
      p = fn2('move', p);
      while (voice2.length && (voice2.shift()(), !fn())) {}
      p = fn2('news', p);
      if (list.length > 1) {
        list.sort((a, b) => a.slot.distance - b.slot.distance);
      }
      for (
        let upload = x2
            ? streamNumber12
            : S || ee
              ? streamNumber13
              : high
                ? streamNumber14
                : city
                  ? streamNumber11
                  : streamNumber7,
          t = 0;
        t < list.length && upload > 0;
      ) {
        const { slot, level } = list[t];
        if (byKey.get(slot.id) !== slot) {
          list.splice(t, 1);
          voice.push(level);
          continue;
        }
        const upload2 = upload;
        upload = level.upload(upload, g && !high && !city ? 1 : Infinity);
        note('tile ' + slot.key + ' sent', (upload2 - upload) / 1000000);
        if (fn()) {
          upload = 0;
        }
        if (level.bare) {
          t++;
        }
        if (level.stage !== 'uploading') {
          list.splice(t, 1);
          if (level.lod === 0) {
            slot.tile.close = level;
          } else {
            slot.tile.flat = level;
          }
        }
      }
      p = fn2('upload', p);
      while (voice.length && (voice[0].dispose(g ? 1 : Infinity) && voice.shift(), !fn())) {}
      p = fn2('free', p);
      city?.update();
      fn2('city', p);
      fn2('update', now3);
      if (now3 - now2 > streamValue * 1000) {
        now2 = now3;
        world.keepNear?.(x3, z2);
      }
    },
    stats() {
      const list = {};
      let tilesClose = 0;
      let tilesFlat = 0;
      let r = 0;
      let tileTriangles = 0;
      for (const value of byKey.values()) {
        for (const level of value.levels) {
          if (level) {
            r += level.bytes;
          }
        }
        const level = value.tile.told < 0 ? undefined : value.levels[value.tile.told];
        if (level) {
          if (level.lod === 0) {
            tilesClose++;
          } else {
            tilesFlat++;
          }
          for (const [key, value] of Object.entries(level.built.wrote)) {
            const r = 'tri' + level.lod + '.' + key;
            list[r] = (list[r] ?? 0) + value;
          }
          tileTriangles += level.triangles;
        }
      }
      const bar = fn14();
      const fromEntries = Object.fromEntries(
        Object.entries(list2).map(([e, t]) => ['stream.' + e, Math.round(t * 10) / 10]),
      );
      for (const e in list2) {
        list2[e] = 0;
      }
      return {
        ...city?.stats(),
        ...fromEntries,
        'stream.began': Math.round(Se),
        'stream.built': Math.round(now3),
        tilesClose,
        tilesFlat,
        tilesWaiting: bar.all - bar.done,
        tileMB: Math.round(r / 100000) / 10,
        tileTriangles,
        workers: entry.size,
        ...list,
        ...Object.fromEntries(Object.entries(list3).map(([e, t]) => ['ms.' + e, Math.round(t)])),
      };
    },
  };
  doWorkerCount(() => !now3);
  return stream;
}
