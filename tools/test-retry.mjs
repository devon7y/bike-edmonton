import assert from 'node:assert/strict';
import test from 'node:test';
import { patienceOf } from '../src/core/patience.ts';

test('asset fetch retries CDN failures, respects the retry limit and leaves 404 alone', async t => {
  const events = new EventTarget();
  globalThis.addEventListener = events.addEventListener.bind(events);
  globalThis.removeEventListener = events.removeEventListener.bind(events);
  t.after(() => {
    delete globalThis.addEventListener;
    delete globalThis.removeEventListener;
  });
  for (const statuses of [[522, 200], [408, 502, 503], [404]]) {
    const attempts = [];
    const request = t.mock.method(globalThis, 'fetch', async (url, { cache }) => {
      attempts.push(cache);
      return new Response('test', { status: statuses[attempts.length - 1] });
    });
    const result = await patienceOf('https://example.org/map.bin', 'high', true);
    request.mock.restore();
    assert.equal(result.ok, statuses.at(-1) === 200);
    assert.deepEqual(attempts, statuses.map((_, i) => i ? 'no-store' : 'default'));
  }
});
