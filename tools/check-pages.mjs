import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import manifest from '../src/core/file-manifest.js';

const dist = new URL('../dist/', import.meta.url);
const read = name => readFileSync(new URL(name, dist));
const files = readdirSync(dist, { recursive: true }).filter(name => statSync(new URL(name, dist)).isFile());
assert(files.length <= 20000, 'Too many files for Pages Free');
for (const name of files) {
  assert(statSync(new URL(name, dist)).size <= 25 * 1024 ** 2, name);
}
for (const name of ['_headers', '404.html']) assert(read(name).length, name);
const html = read('index.html').toString();
assert(html.includes('<title>Ride a bike through Edmonton</title>'));
assert(!html.includes('./files.js'));
assert(html.includes('https://bike-edmonton.pages.dev/share/edmonton.jpg'), 'Missing social preview metadata');
assert.equal(read('share/edmonton.jpg').subarray(0, 2).toString('hex'), 'ffd8', 'Missing JPEG social preview');
const checked = new Map();
for (const [name, hash, size, offset = 0, total = size] of Object.values(manifest)) {
  assert(offset >= 0 && size > 0 && offset + size <= total, name);
  if (!checked.has(name)) {
    const bytes = read(name);
    if (name.endsWith('.gz')) gunzipSync(bytes);
    checked.set(name, [createHash('sha256').update(bytes).digest('hex').slice(0, 16), bytes.length]);
  }
  assert.deepEqual(checked.get(name), [hash, total], name);
  assert(name.includes('-' + hash.slice(0, 10) + '.'), name);
}
assert.equal(checked.size, files.filter(name => name.startsWith('files/')).length);
console.log(`Edmonton: verified ${checked.size} asset files and Pages limits for ${files.length} files.`);
