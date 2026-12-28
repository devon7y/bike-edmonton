// @ts-nocheck
const fileCacheText = 'ride.files';
const fileCacheNumber = 4;
export async function fileCacheOf(e) {
  const t = new Uint8Array(await crypto.subtle.digest('SHA-256', e), 0, 8);
  return Array.from(t, (_) => _.toString(16).padStart(2, '0')).join('');
}
function makeFileCache(promise) {
  return new Promise((resolve) => {
    let n = 0;
    const r = setInterval(() => {
      if (++n >= fileCacheNumber) {
        clearInterval(r);
        resolve(undefined);
      }
    }, 1000);
    promise.then(
      (promise) => {
        clearInterval(r);
        resolve(promise);
      },
      () => {
        clearInterval(r);
        resolve(undefined);
      },
    );
  });
}
export function makeFileCache2() {
  const fn = (e) => new URL('/kept-for-the-ride/' + e, location.origin).href;
  const promise = makeFileCache(
    (async () => {
      if (!/^https?:$/.test(location.protocol) || !globalThis.caches || !globalThis.crypto?.subtle) {
        return null;
      }
      const cache = await caches.open(fileCacheText);
      return {
        cache,
        has: new Set((await cache.keys()).map((key) => key.url)),
      };
    })(),
  );
  const byKey = new Map();
  let r = true;
  let i = true;
  let resolve = () => {};
  let promise2 = new Promise((resolve2) => {
    resolve = resolve2;
  });
  const fn2 = async (n, r) => {
    const promise2 = await promise;
    if (promise2 && i && !promise2.has.has(fn(n))) {
      if (await makeFileCache(promise2.cache.put(fn(n), r).then(() => true))) {
        promise2.has.add(fn(n));
      } else {
        i = false;
      }
    }
  };
  return {
    works: promise.then((promise) => !!promise),
    async take(i) {
      const list = byKey.get(i);
      if (list) {
        return list.slice(0);
      }
      const promise2 = await promise;
      if (!promise2 || !r || !promise2.has.has(fn(i))) {
        return null;
      }
      const s = await makeFileCache(promise2.cache.match(fn(i)).then((all) => all?.arrayBuffer() ?? null));
      if (s === undefined) {
        r = false;
      }
      return s && (await fileCacheOf(s)) === i ? s : null;
    },
    put(e, list) {
      if (!i || byKey.has(e)) {
        return;
      }
      const r = list.slice(0);
      byKey.set(e, r);
      promise2 = promise2
        .then(() => fn2(e, new Response(r)))
        .catch(() => {})
        .finally(() => byKey.delete(e));
    },
    write() {
      resolve();
    },
    async keepOnly(n) {
      const promise2 = await promise;
      const seen = new Set(Array.from(n, fn));
      if (promise2 && seen.size) {
        for (const e of [...promise2.has]) {
          if (!seen.has(e)) {
            promise2.has.delete(e);
            await promise2.cache.delete(e).catch(() => false);
          }
        }
      }
    },
  };
}
