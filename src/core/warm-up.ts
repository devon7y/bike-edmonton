// @ts-nocheck
import { turnsTakenSoFar } from './work.ts';

const warmUpNumber = 180;
const promise = new Set([
  'surfaces',
  'glass',
  'signs',
  'sky',
  'light',
  'ambient',
  'ride',
  'bike',
  'rider.body',
  'rider.motion',
  'people',
  'crowd',
  'cars',
  'furniture',
  'trees',
  'post',
]);
const promise2 = new Set([
  'tiles',
  'shaders',
  'surfaces',
  'signs',
  'glass',
  'trees',
  'cars',
  'ride',
  'bike',
  'rider.body',
  'rider.motion',
]);
const promise3 = new Set(['tiles', 'light', 'ambient', 'crowd']);
const promise4 = new Set(['surfaces', 'trees']);
const promise5 = new Set(['rider.body', 'rider.motion']);
const warmUpNumber2 = 16;
export function makeWarmUp(way) {
  const { parts, live, stream, props, shaders, files } = way;
  const seen = new Set();
  const limit = (way.limit ?? (way.beside ? warmUpNumber : Infinity)) * 1000;
  const promise6 = new Set(parts.filter((part) => part.shown).map((part) => part.system));
  const count = parts.filter((part) => part.opening).length;
  const fn = () => (way.beside ? stream.settled(350) || (now < Infinity && stream.arrived(350)) : stream.ready());
  const seen2 = new Set();
  const seen3 = new Set();
  let m = 0;
  let now = Infinity;
  let now2 = performance.now();
  let now3 = now2;
  let v = 0;
  function fn2() {
    const now = performance.now();
    const n = files.share() + stream.share() + shaders.share() + m + turnsTakenSoFar();
    if (way.limit === null && n !== v) {
      v = n;
      now2 = now;
    }
    now2 = Math.min(now, now2 + Math.max(0, now - now3 - 3000));
    now3 = now;
    return now - now2 > limit;
  }
  function waiting() {
    const voice = live.filter((hooks) => hooks.ready?.() === false).map((e) => e.name);
    voice.unshift(...seen2);
    if (!fn()) {
      voice.push('tiles');
    }
    if (!props.ready()) {
      voice.push('props');
    }
    if (way.beside && shaders.busy()) {
      voice.push('shaders');
    }
    if (!way.beside) {
      return voice.filter((e) => !seen.has(e));
    }
    const r = performance.now() - now > warmUpNumber2 * 1000;
    if (now < Infinity && !voice.includes('tiles')) {
      for (const e of live) {
        if (!promise2.has(e.name) && !voice.includes(e.name)) {
          seen3.add(e.name);
        }
      }
      for (const e of ['props', 'shaders']) {
        if (!voice.includes(e)) {
          seen3.add(e);
        }
      }
    }
    return voice.filter(
      (e) =>
        !seen.has(e) && !seen3.has(e) && (seen2.has(e) || promise2.has(e) || (!r && (e === 'props' || promise.has(e)))),
    );
  }
  function above() {
    const list = live.filter((hooks) => promise6.has(hooks) && hooks.ready?.() === false).map((e) => e.name);
    if (m < count) {
      list.push('start');
    }
    if (shaders.openingBusy()) {
      list.push('shaders');
    }
    return list.filter((e) => !seen.has(e));
  }
  function fn3(list) {
    if (!list.length) {
      return true;
    }
    if (!fn2()) {
      return false;
    }
    console.warn(`goes on after ${limit / 1000} s without waiting for ${list.join(', ')}`);
    for (const t of list) {
      seen.add(t);
    }
    return true;
  }
  return {
    waiting,
    whole: () => fn3(waiting()),
    aboveMade: () => m >= count && live.every((e) => !promise6.has(e) || e.name === 'spans' || e.ready?.() !== false),
    above,
    nearly: (e) => m >= count && shaders.openingLeft() <= e && above().every((e) => e === 'shaders'),
    opening: () => fn3(above()),
    stands: () => waiting().length === 0,
    made: () => stream.arrived(350) && waiting().every((e) => promise3.has(e)),
    stage() {
      const waiting2 = waiting();
      return waiting2.length
        ? stream.arrived(350) &&
          waiting2.every((e) => (e === 'shaders' ? !shaders.busyUpTo('street') : promise5.has(e) || promise3.has(e)))
          ? 2
          : stream.arrived(350) && !waiting2.some((e) => promise4.has(e))
            ? 1
            : 0
        : 3;
    },
    seen() {
      now = performance.now();
    },
    afresh() {
      now2 = performance.now();
      seen.clear();
      seen3.clear();
    },
    async start(e, fn) {
      seen2.add(e.name);
      now2 = performance.now();
      let n;
      const promise = new Promise((resolve, reject) => {
        n = setInterval(() => {
          if (fn2()) {
            reject(Error('its start got nowhere for ' + limit / 1000 + ' s'));
          }
        }, 1000);
      });
      try {
        await Promise.race([fn(), promise]);
      } finally {
        clearInterval(n);
        seen2.delete(e.name);
        m++;
        now2 = performance.now();
      }
    },
  };
}
