// @ts-nocheck
let patienceValue2;
const patienceNumber = 30;
const patienceNumber2 = 240;
const patienceNumber3 = 6;
const patienceNumber4 = 5000;
let patienceNumber5 = 0;
let patienceNumber6 = 0;
let patienceValue = patienceNumber;
const seen = new Set();
const doPatience = () => {
  patienceNumber5++;
  patienceNumber6 = 0;
  patienceValue = patienceNumber;
};
function doPatience2() {
  if (!(++patienceNumber6 < patienceValue)) {
    console.warn(`nothing has come for ${patienceValue} s: ${seen.size} files are asked for again`);
    patienceNumber6 = 0;
    patienceValue = Math.min(patienceNumber2, patienceValue * 2);
    for (const e of [...seen]) {
      e.abort();
    }
  }
}
export function makePatience(e) {
  const fn = () => typeof document !== 'undefined' && (document.hidden || navigator.onLine === false);
  return new Promise((resolve) => {
    let r = false;
    const fn2 = () => {
      clearTimeout(o);
      removeEventListener('online', a);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', a);
      }
      resolve();
    };
    const a = () => {
      if (!fn()) {
        fn2();
      }
    };
    const o = setTimeout(function e() {
      if (!fn() || r) {
        fn2();
      } else {
        r = !document.hidden;
        setTimeout(e, patienceNumber4);
      }
    }, e);
    addEventListener('online', a);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', a);
    }
  });
}
async function makePatience2(e, t, fn, abortController, attempt) {
  const all = await fetch(e, {
    ...t,
    signal: abortController.signal,
  });
  // A temporary CDN error can return an HTML page instead of a map tile.
  // Reuse the network backoff for two retries, then report the HTTP failure.
  if (attempt < 2 && (all.status === 408 || all.status >= 500)) {
    await all.body?.cancel();
    throw new Error('Temporary asset error ' + all.status);
  }
  const header = all.headers.get('content-type') ?? '';
  const { ok } = all;
  doPatience();
  if (!fn || !all.body) {
    const body = await all.arrayBuffer();
    doPatience();
    return {
      type: header,
      ok,
      body,
    };
  }
  const length = Number(all.headers.get('content-length'));
  let direct =
    !all.headers.has('content-encoding') && Number.isSafeInteger(length) && length > 0 && length <= 16777216
      ? new Uint8Array(length)
      : null;
  let offset = 0;
  const list = [];
  const reader = all.body.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    doPatience();
    if (direct && offset + value.length <= direct.length) {
      direct.set(value, offset);
      offset += value.length;
    } else {
      if (direct) list.push(direct.subarray(0, offset));
      direct = null;
      list.push(value);
    }
    fn(value.byteLength);
  }
  if (direct) {
    return { type: header, ok, body: offset === direct.length ? direct.buffer : direct.buffer.slice(0, offset) };
  }
  const l = new Uint8Array(list.reduce((sum, list) => sum + list.length, 0));
  let u = 0;
  for (const list2 of list) {
    l.set(list2, u);
    u += list2.length;
  }
  return {
    type: header,
    ok,
    body: l.buffer,
  };
}
export async function patienceOf(e, priority, n, fn) {
  for (let s = 0, c = 0, p = -1; ; c++) {
    const abortController = new AbortController();
    let _ = 0;
    seen.add(abortController);
    patienceValue2 ||= ((patienceNumber6 = 0), setInterval(doPatience2, 1000));
    try {
      return await makePatience2(
        e,
        {
          priority,
          cache: n && !c ? 'default' : 'no-store',
        },
        fn &&
          ((e) => {
            _ += e;
            fn(e);
          }),
        abortController,
        c,
      );
    } catch (error) {
      if (_) {
        fn?.(-_);
      }
      if (!abortController.signal.aborted) {
        if (patienceNumber5 !== p && ++s === patienceNumber3) {
          throw error;
        }
        p = patienceNumber5;
        await makePatience(Math.min(patienceNumber4, 300 * 2 ** Math.min(c + 1, 6)));
      }
    } finally {
      seen.delete(abortController);
      if (!seen.size) {
        clearInterval(patienceValue2);
        patienceValue2 = undefined;
      }
    }
  }
}
