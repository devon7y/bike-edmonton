// @ts-nocheck
export const pressShaderText = `
struct Spot { rect: vec4f, pick: vec4u }
// how: bottom row first, colour averaged as light, colour weighed by cover, parts that go on at their other side
struct Order { spots: array<Spot, 4>, how: vec4u }
@group(0) @binding(0) var<uniform> order: Order;
@group(0) @binding(1) var first: texture_2d<f32>;
@group(0) @binding(2) var second: texture_2d<f32>;
@group(0) @binding(3) var to: texture_storage_2d<rgba8unorm, write>;

fn texel(s: Spot, p: vec2i) -> vec4f {
  let size = vec2i(s.rect.zw);
  var at = clamp(p, vec2i(0), size - 1);
  if (order.how.w == 1u) { at = (p % size + size) % size; }
  at += vec2i(s.rect.xy);
  if (s.pick.x == 0u) { return textureLoad(first, at, 0); }
  return textureLoad(second, at, 0);
}
fn bent(t: f32) -> vec4f {
  return vec4f(((-0.5 * t + 1.0) * t - 0.5) * t, (1.5 * t - 2.5) * t * t + 1.0, ((-1.5 * t + 2.0) * t + 0.5) * t, (0.5 * t - 0.5) * t * t);
}
/** Between texels, along a curve through them. */
fn smoothed(s: Spot, at: vec2f) -> vec4f {
  let p = at - 0.5; let low = floor(p); let u = bent(p.x - low.x); let v = bent(p.y - low.y);
  var sum = vec4f(0.0);
  for (var j = 0; j < 4; j++) { for (var i = 0; i < 4; i++) { sum += texel(s, vec2i(low) + vec2i(i - 1, j - 1)) * u[i] * v[j]; } }
  return clamp(sum, vec4f(0.0), vec4f(1.0));
}
fn between(s: Spot, at: vec2f) -> vec4f {
  let p = at - 0.5; let low = floor(p); let f = p - low; let q = vec2i(low);
  return mix(mix(texel(s, q), texel(s, q + vec2i(1, 0)), f.x), mix(texel(s, q + vec2i(0, 1)), texel(s, q + vec2i(1, 1)), f.x), f.y);
}
fn taken(s: Spot, p: vec2f, step: vec2f) -> vec4f {
  let ratio = max(step.x, step.y);
  let at = (p + 0.5) * step;
  if (ratio == 1.0) { return texel(s, vec2i(p)); }
  if (ratio < 1.0) { return smoothed(s, at); }
  let n = i32(ceil(ratio - 0.01));
  var sum = vec4f(0.0); var plain = vec3f(0.0);
  for (var j = 0; j < n; j++) { for (var i = 0; i < n; i++) {
    var c = between(s, at + ((vec2f(f32(i), f32(j)) + 0.5) / f32(n) - 0.5) * step);
    if (order.how.y == 1u) { c = vec4f(c.rgb * c.rgb, c.a); }
    plain += c.rgb;
    if (order.how.z == 1u) { c = vec4f(c.rgb * c.a, c.a); }
    sum += c;
  } }
  var rgb = sum.rgb / f32(n * n);
  if (order.how.z == 1u) { rgb = select(plain / f32(n * n), sum.rgb / max(sum.a, 1e-6), sum.a > 0.001); }
  if (order.how.y == 1u) { rgb = sqrt(rgb); }
  return vec4f(rgb, sum.a / f32(n * n));
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(to));
  var p = vec2f(id.xy);
  if (order.how.x == 1u) { p.y = size.y - 1.0 - p.y; }
  var out = vec4f(1.0); var last = vec4f(0.0);
  for (var c = 0u; c < 4u; c++) {
    let s = order.spots[c];
    if (s.pick.x > 1u) { continue; }
    if (s.pick.z == 1u) { last = taken(s, p, s.rect.zw / size); }
    out[c] = last[s.pick.y];
  }
  textureStore(to, id.xy, out);
}`;
const pressShaderOf = (e, t) => `@group(0) @binding(${e}) var<uniform> ${t}: u32;
`;
export const pressShaderNumber =
  pressShaderOf(2, 'light') +
  `
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var to: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(to))) { return; }
  let p = id.xy * 2u; let last = textureDimensions(src) - 1u;
  let a = textureLoad(src, p, 0); let b = textureLoad(src, min(p + vec2u(1, 0), last), 0); let c = textureLoad(src, min(p + vec2u(0, 1), last), 0); let d = textureLoad(src, min(p + vec2u(1, 1), last), 0);
  var mean = (a + b + c + d) * 0.25;
  if (light == 1u) { mean = vec4f(sqrt((a.rgb * a.rgb + b.rgb * b.rgb + c.rgb * c.rgb + d.rgb * d.rgb) * 0.25), mean.a); }
  textureStore(to, id.xy, mean);
}`;
export const pressShaderNumber2 =
  pressShaderOf(2, 'whole') +
  `
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var to: texture_storage_2d<rgba16float, write>;
fn read(p: vec2u) -> vec4f { let c = textureLoad(src, p, 0); return select(c, vec4f(c.rgb * c.a, c.a), whole == 1u); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(to))) { return; }
  let p = id.xy * 2u;
  let mean = (read(p) + read(p + vec2u(1, 0)) + read(p + vec2u(0, 1)) + read(p + vec2u(1, 1))) * 0.25;
  // Only their ratio counts, and a lone texel must not be lost in a large square.
  textureStore(to, id.xy, mean * select(1.0, 4.0, mean.a < 0.25));
}`;
export const pressShaderNumber3 =
  pressShaderOf(4, 'top') +
  `
@group(0) @binding(0) var own: texture_2d<f32>;
@group(0) @binding(1) var larger: texture_2d<f32>;
@group(0) @binding(2) var soft: sampler;
@group(0) @binding(3) var to: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = textureDimensions(to);
  if (any(id.xy >= size)) { return; }
  let c = textureLoad(own, id.xy, 0);
  let mine = c.rgb / max(c.a, 1e-5);
  if (top == 1u) { textureStore(to, id.xy, vec4f(mine, 1.0)); return; }
  let far = textureSampleLevel(larger, soft, (vec2f(id.xy) + 0.5) / vec2f(size), 0.0).rgb;
  textureStore(to, id.xy, vec4f(mix(far, mine, saturate(c.a * 50.0)), 1.0));
}`;
export const pressShaderText2 = `
@group(0) @binding(0) var own: texture_2d<f32>;
@group(0) @binding(1) var larger: texture_2d<f32>;
@group(0) @binding(2) var soft: sampler;
@group(0) @binding(3) var to: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = textureLoad(own, id.xy, 0);
  let far = textureSampleLevel(larger, soft, (vec2f(id.xy) + 0.5) / vec2f(textureDimensions(to)), 0.0).rgb;
  textureStore(to, id.xy, vec4f(mix(far, c.rgb, saturate(c.a * 50.0)), c.a));
}`;
const pressShaderText3 = `
struct Level { size: vec2u, row: u32, at: u32, index: u32, start: u32 }
`;
export const pressShaderNumber4 =
  pressShaderText3 +
  `
@group(0) @binding(0) var<uniform> level: Level;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> counts: array<atomic<u32>>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= level.size)) { return; }
  atomicAdd(&counts[level.index * 256u + u32(textureLoad(src, id.xy, 0).a * 255.0 + 0.5)], 1u);
}`;
export const pressShaderText4 = `
@group(0) @binding(0) var<storage, read> counts: array<u32>;
@group(0) @binding(1) var<storage, read_write> grow: array<f32>;
fn share(level: u32, least: u32) -> f32 {
  var n = 0.0; var all = 0.0;
  for (var i = 0u; i < 256u; i++) { let c = f32(counts[level * 256u + i]); all += c; if (i >= least) { n += c; } }
  return n / max(all, 1.0);
}
@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) id: vec3u) {
  let level = id.x;
  if (level == 0u) { grow[0] = 1.0; return; }
  var texels = 0u;
  for (var i = 0u; i < 256u; i++) { texels += counts[level * 256u + i]; }
  if (texels < 16u) { grow[level] = 1.0; return; }
  let want = share(0u, 128u);
  var low = 32u; var high = 255u;
  while (low < high) { let mid = (low + high + 1u) / 2u; if (share(level, mid) >= want) { low = mid; } else { high = mid - 1u; } }
  grow[level] = clamp(128.0 / f32(low), 0.5, 4.0);
}`;
export const pressShaderNumber5 =
  pressShaderText3 +
  `
@group(0) @binding(0) var<uniform> level: Level;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> out: array<u32>;
@group(0) @binding(3) var<storage, read> grow: array<f32>;
`;
const pressShaderNumber6 =
  pressShaderNumber5 +
  `
const FINE = vec3f(31.0, 63.0, 31.0);
var<private> px: array<vec3f, 16>;
var<private> cover: array<f32, 16>;

fn load(block: vec2u) {
  let last = level.size - 1u;
  for (var i = 0u; i < 16u; i++) {
    let c = textureLoad(src, min(block * 4u + vec2u(i & 3u, i >> 2u), last), 0);
    px[i] = c.rgb; cover[i] = min(1.0, c.a * grow[level.index]) * 255.0;
  }
}
/** Sum of squared misses if the ends are these, in steps of 5, 6 and 5 bits. */
fn miss(a: vec3f, b: vec3f) -> f32 {
  let p = a / FINE; let d = b / FINE - p; let k = 3.0 / max(dot(d, d), 1e-9);
  var sum = 0.0;
  for (var i = 0; i < 16; i++) { let s = clamp(round(dot(px[i] - p, d) * k), 0.0, 3.0) / 3.0; let e = px[i] - p - d * s; sum += dot(e, e); }
  return sum;
}
struct Ends { a: vec3f, b: vec3f, miss: f32 }
fn ends() -> Ends {
  var mean = vec3f(0.0); var low = vec3f(1.0); var high = vec3f(0.0);
  for (var i = 0; i < 16; i++) { mean += px[i] / 16.0; low = min(low, px[i]); high = max(high, px[i]); }
  var x = vec3f(0.0); var y = vec3f(0.0); var z = vec3f(0.0);
  for (var i = 0; i < 16; i++) { let d = px[i] - mean; x += d * d.x; y += d * d.y; z += d * d.z; }
  var way = high - low + 1e-4;
  if (x.y < 0.0) { way.x = -way.x; }
  if (y.z < 0.0) { way.z = -way.z; }
  for (var i = 0; i < 6; i++) {
    let w = vec3f(dot(x, way), dot(y, way), dot(z, way)); let l = max(max(abs(w.x), abs(w.y)), abs(w.z));
    if (l < 1e-8) { break; }
    way = w / l;
  }
  way = normalize(way);
  var near = 9.0; var far = -9.0;
  for (var i = 0; i < 16; i++) { let t = dot(px[i] - mean, way); near = min(near, t); far = max(far, t); }
  let trim = (far - near) / 24.0;
  var best: Ends;
  best.a = round(saturate(mean + way * (far - trim)) * FINE); best.b = round(saturate(mean + way * (near + trim)) * FINE); best.miss = miss(best.a, best.b);
  // The ends that suit the steps the texels have taken, twice.
  for (var n = 0; n < 2; n++) {
    let p = best.a / FINE; let d = best.b / FINE - p; let k = 3.0 / max(dot(d, d), 1e-9);
    var aa = 0.0; var ab = 0.0; var bb = 0.0; var ta = vec3f(0.0); var tb = vec3f(0.0);
    for (var i = 0; i < 16; i++) {
      let s = clamp(round(dot(px[i] - p, d) * k), 0.0, 3.0) / 3.0; let r = 1.0 - s;
      aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r; tb += px[i] * s;
    }
    let det = aa * bb - ab * ab;
    if (abs(det) < 1e-4) { break; }
    let a = round(saturate((ta * bb - tb * ab) / det) * FINE); let b = round(saturate((tb * aa - ta * ab) / det) * FINE); let m = miss(a, b);
    if (m >= best.miss) { break; }
    best = Ends(a, b, m);
  }
  // Then each end a step up and down in each colour.
  for (var c = 0; c < 12; c++) {
    var by = vec3f(0.0); by[(c >> 1u) % 3] = select(-1.0, 1.0, (c & 1) == 1);
    var a = best.a; var b = best.b;
    if (c < 6) { a = clamp(a + by, vec3f(0.0), FINE); } else { b = clamp(b + by, vec3f(0.0), FINE); }
    let m = miss(a, b);
    if (m < best.miss) { best = Ends(a, b, m); }
  }
  return best;
}
fn bits(c: vec3f) -> u32 { let u = vec3u(c); return (u.x << 11u) | (u.y << 5u) | u.z; }
/** Eight bytes: two colours and two bits a texel. */
fn colour() -> vec2u {
  var e = ends();
  if (bits(e.a) < bits(e.b)) { let a = e.a; e.a = e.b; e.b = a; }
  if (bits(e.a) == bits(e.b)) { return vec2u(bits(e.a) | (bits(e.b) << 16u), 0u); }
  let p = e.a / FINE; let d = e.b / FINE - p; let k = 3.0 / dot(d, d);
  var steps = 0u;
  for (var i = 0u; i < 16u; i++) {
    let s = u32(clamp(round(dot(px[i] - p, d) * k), 0.0, 3.0));
    steps |= select(select(s + 1u, 1u, s == 3u), 0u, s == 0u) << (i * 2u);
  }
  return vec2u(bits(e.a) | (bits(e.b) << 16u), steps);
}

/** Misses with eight even steps from a down to b. */
fn missEight(a: f32, b: f32) -> f32 {
  let d = b - a; let k = 7.0 / min(d, -1e-3); var sum = 0.0;
  for (var i = 0; i < 16; i++) { let e = cover[i] - a - d * clamp(round((cover[i] - a) * k), 0.0, 7.0) / 7.0; sum += e * e; }
  return sum;
}
fn stepSix(v: f32, a: f32, b: f32) -> vec2f {
  let s = clamp(round((v - a) * 5.0 / max(b - a, 1e-3)), 0.0, 5.0); let e = abs(v - a - (b - a) * s / 5.0);
  if (v < e) { return vec2f(6.0, v); }
  if (255.0 - v < e) { return vec2f(7.0, 255.0 - v); }
  return vec2f(s, e);
}
/** Eight bytes: two values and three bits a texel. */
fn single() -> vec2u {
  var low = 255.0; var high = 0.0; var inLow = 255.0; var inHigh = 0.0;
  for (var i = 0; i < 16; i++) {
    let v = round(cover[i]); cover[i] = v; low = min(low, v); high = max(high, v);
    if (v > 2.0 && v < 253.0) { inLow = min(inLow, v); inHigh = max(inHigh, v); }
  }
  if (high == low) { return vec2u(u32(high) | (u32(low) << 8u), 0u); }
  var a = high; var b = low; var best = missEight(a, b);
  for (var n = 0; n < 2; n++) {
    let d = b - a; let k = 7.0 / d;
    var aa = 0.0; var ab = 0.0; var bb = 0.0; var ta = 0.0; var tb = 0.0;
    for (var i = 0; i < 16; i++) { let s = clamp(round((cover[i] - a) * k), 0.0, 7.0) / 7.0; let r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += cover[i] * r; tb += cover[i] * s; }
    let det = aa * bb - ab * ab;
    if (abs(det) < 1e-4) { break; }
    let p = round(clamp((ta * bb - tb * ab) / det, 0.0, 255.0)); let q = round(clamp((tb * aa - ta * ab) / det, 0.0, 255.0));
    if (p <= q) { break; }
    let m = missEight(p, q);
    if (m >= best) { break; }
    a = p; b = q; best = m;
  }
  var code: array<u32, 16>;
  var six = false;
  if (low <= 2.0 || high >= 253.0) {
    if (inLow > inHigh) { inLow = 128.0; inHigh = 128.0; }
    var m = 0.0;
    for (var i = 0; i < 16; i++) { let s = stepSix(cover[i], inLow, inHigh); m += s.y * s.y; }
    six = m < best;
  }
  for (var i = 0; i < 16; i++) {
    if (six) { let s = u32(stepSix(cover[i], inLow, inHigh).x); code[i] = select(select(s + 1u, 1u, s == 5u), s, s == 0u || s > 5u); }
    else { let s = u32(clamp(round((cover[i] - a) * 7.0 / (b - a)), 0.0, 7.0)); code[i] = select(select(s + 1u, 1u, s == 7u), 0u, s == 0u); }
  }
  if (six) { a = inLow; b = inHigh; }
  var one = 0u; var two = 0u;
  for (var i = 0u; i < 8u; i++) { one |= code[i] << (i * 3u); two |= code[i + 8u] << (i * 3u); }
  return vec2u(u32(a) | (u32(b) << 8u) | (one << 16u), (one >> 16u) | (two << 8u));
}
`;
export const pressShaderNumber7 =
  pressShaderNumber6 +
  `
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 3u) / 4u)) { return; }
  load(block);
  let at = level.at + block.y * level.row + block.x * 4u; let a = single(); let c = colour();
  out[at] = a.x; out[at + 1u] = a.y; out[at + 2u] = c.x; out[at + 3u] = c.y;
}`;
export const pressShaderNumber8 =
  pressShaderNumber6 +
  `
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 3u) / 4u)) { return; }
  load(block);
  let at = level.at + block.y * level.row + block.x * 2u; let c = colour();
  out[at] = c.x; out[at + 1u] = c.y;
}`;
export const pressShaderText5 = `
// kind: from brightness and colours, and whether there is cover; or four bytes, and whether blue is first and the fourth counts
struct Mix { rows: array<vec4f, 3>, size: vec2u, kind: u32, blue: u32, cover: u32 }
@group(0) @binding(0) var<uniform> how: Mix;
@group(0) @binding(1) var one: texture_2d<f32>; @group(0) @binding(2) var two: texture_2d<f32>; @group(0) @binding(3) var three: texture_2d<f32>; @group(0) @binding(4) var four: texture_2d<f32>;
@group(0) @binding(5) var soft: sampler;
@group(0) @binding(6) var dst: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= how.size)) { return; }
  let first = textureLoad(one, id.xy, 0);
  var c = first;
  if (how.kind == 0u) {
    let at = (vec2f(id.xy) + 0.5) / vec2f(how.size);
    let v = vec4f(first.r, textureSampleLevel(two, soft, at, 0.0).r, textureSampleLevel(three, soft, at, 0.0).r, 1.0);
    c = vec4f(dot(how.rows[0], v), dot(how.rows[1], v), dot(how.rows[2], v), textureLoad(four, id.xy, 0).r);
  } else if (how.blue == 1u) { c = first.bgra; }
  if (how.cover == 0u) { c.a = 1.0; }
  textureStore(dst, id.xy, clamp(c, vec4f(0.0), vec4f(1.0)));
}`;
export const pressShaderNumber9 =
  pressShaderNumber6 +
  `
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 3u) / 4u)) { return; }
  load(block);
  for (var i = 0; i < 16; i++) { cover[i] = px[i].r * 255.0; }
  let at = level.at + block.y * level.row + block.x * 2u; let a = single();
  out[at] = a.x; out[at + 1u] = a.y;
}`;
export const pressShaderNumber10 =
  pressShaderNumber5 +
  `
var<private> px: array<vec4f, 16>;
fn weight(s: f32) -> f32 { return floor(s * 64.0 / 15.0 + 0.5) / 64.0; }
/** The ends have seven bits a channel, and a last one that all four share. */
fn snap(v: vec4f, low: f32) -> vec4f { return clamp(round((v - low) * 0.5), vec4f(0.0), vec4f(127.0)) * 2.0 + low; }
fn nearest(i: i32, a: vec4f, d: vec4f, k: f32) -> f32 { return clamp(round(dot(px[i] - a, d) * k), 0.0, 15.0); }
fn miss(a: vec4f, b: vec4f) -> f32 {
  let d = b - a; let k = 15.0 / max(dot(d, d), 1e-6); var sum = 0.0;
  for (var i = 0; i < 16; i++) { let e = px[i] - a - d * weight(nearest(i, a, d, k)); sum += dot(e, e); }
  return sum;
}
struct Ends { a: vec4f, b: vec4f, miss: f32 }
fn better(old: Ends, a: vec4f, b: vec4f) -> Ends {
  var best = old;
  for (var n = 0u; n < 4u; n++) {
    let p = snap(a, f32(n & 1u)); let q = snap(b, f32(n >> 1u)); let m = miss(p, q);
    if (m < best.miss) { best = Ends(p, q, m); }
  }
  return best;
}
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 3u) / 4u)) { return; }
  var mean = vec4f(0.0); var low = vec4f(255.0); var high = vec4f(0.0);
  for (var i = 0u; i < 16u; i++) {
    var c = textureLoad(src, min(block * 4u + vec2u(i & 3u, i >> 2u), level.size - 1u), 0) * 255.0;
    c.a = min(255.0, c.a * grow[level.index]);
    px[i] = c; mean += c / 16.0; low = min(low, c); high = max(high, c);
  }
  var m = mat4x4f();
  for (var i = 0; i < 16; i++) { let d = px[i] - mean; m += mat4x4f(d * d.x, d * d.y, d * d.z, d * d.w); }
  // Begun with the widest channel's row, so that it is never square to the way sought.
  let spans = high - low; var way = m[0];
  if (spans.y >= max(spans.x, max(spans.z, spans.w))) { way = m[1]; } else if (spans.z >= max(spans.x, spans.w)) { way = m[2]; } else if (spans.w > spans.x) { way = m[3]; }
  for (var i = 0; i < 7; i++) { let w = m * way; let l = max(max(abs(w.x), abs(w.y)), max(abs(w.z), abs(w.w))); if (l < 1e-3) { break; } way = w / l; }
  way = way / max(length(way), 1e-6);
  var near = 1e6; var far = -1e6;
  for (var i = 0; i < 16; i++) { let t = dot(px[i] - mean, way); near = min(near, t); far = max(far, t); }
  var best = better(Ends(mean, mean, 1e12), mean + way * near, mean + way * far);
  // The ends that suit the steps the texels have taken, three times.
  for (var n = 0; n < 3; n++) {
    let d = best.b - best.a; let k = 15.0 / max(dot(d, d), 1e-6);
    var aa = 0.0; var ab = 0.0; var bb = 0.0; var ta = vec4f(0.0); var tb = vec4f(0.0);
    for (var i = 0; i < 16; i++) { let s = weight(nearest(i, best.a, d, k)); let r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r; tb += px[i] * s; }
    let det = aa * bb - ab * ab;
    if (abs(det) < 1e-3) { break; }
    let next = better(best, (ta * bb - tb * ab) / det, (tb * aa - ta * ab) / det);
    if (next.miss >= best.miss) { break; }
    best = next;
  }
  var d = best.b - best.a; var k = 15.0 / max(dot(d, d), 1e-6);
  // The first texel's step has a bit less, so it lies in the lower half.
  if (nearest(0, best.a, d, k) > 7.0) { let a = best.a; best.a = best.b; best.b = a; d = -d; }
  let a = vec4u(best.a); let b = vec4u(best.b);
  let p = a >> vec4u(1u); let q = b >> vec4u(1u);
  var three = b.x & 1u; var four = 0u;
  three |= min(7u, u32(nearest(0, best.a, d, k))) << 1u;
  for (var i = 1u; i < 8u; i++) { three |= u32(nearest(i32(i), best.a, d, k)) << (i * 4u); }
  for (var i = 0u; i < 8u; i++) { four |= u32(nearest(i32(i + 8u), best.a, d, k)) << (i * 4u); }
  let at = level.at + block.y * level.row + block.x * 4u;
  out[at] = 64u | (p.x << 7u) | (q.x << 14u) | (p.y << 21u) | (q.y << 28u);
  out[at + 1u] = (q.y >> 4u) | (p.z << 3u) | (q.z << 10u) | (p.w << 17u) | (q.w << 24u) | ((a.x & 1u) << 31u);
  out[at + 2u] = three; out[at + 3u] = four;
}`;
export const pressShaderNumber11 =
  pressShaderNumber5 +
  `
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2u(id.x * 2u, id.y + level.start);
  if (any(p >= level.size)) { return; }
  let a = textureLoad(src, p, 0) * grow[level.index]; let b = textureLoad(src, min(p + vec2u(1, 0), level.size - 1u), 0);
  out[level.at + p.y * level.row + id.x] = pack4x8unorm(vec4f(a.rg, b.rg));
}`;
