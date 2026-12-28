// @ts-nocheck

import { nodeFunctionsNumber, nodeFunctionsNumber2, nodeFunctionsNumber3 } from '../node-functions.ts';
import { out } from '../shader-text.ts';
import { formatsNumber2, formatsNumber3, formatsValue, formatsValue2 } from './formats.ts';

const viewShaderNumber = 4294967295;
export const viewShaderNumber2 = 4096;
export const viewShaderNumber3 = 32768;
export const viewShaderNumber4 = 2048;
export const size = 4095;
const viewShaderText = `
struct View {
  /** World, from the pool's origin, to clip space. */
  clip: mat4x4f,
  /** The eye from the same origin, and pixels for a metre at 1 m, or at any distance where the view has no eye. */
  eye: vec4f,
  /** Bits: 1 with perspective, 2 houses hide things, 4 triangles are looked at. Blocks; most triangles; triangles to draw at least. */
  flags: u32, blocks: u32, most: u32, least: u32,
  /** Where its indices begin; its first draw; where the origin lies in the world. */
  base: u32, draws: u32, origin: vec2f,
  /** Its picture in pixels; from the origin to the one that copies count from. */
  size: vec2f, home: vec2f,
  /** The first of its places among the pieces shown; what distances are multiplied by, and the time, for copies that stand; how many places it has. */
  slots: u32, reach: f32, now: f32, room: u32,
  /** The first block of each list, and the end. */
  first: array<vec4u, 41>,
}
`;
const viewShaderText2 = `
struct Cluster { middle: vec3f, vertex: u32, half: vec3f, triangle: u32, cone: u32, count: u32, group: u32, words: u32${formatsValue === 16 ? ', base: vec3u, more: u32' : ''} }
`;
export const viewShaderNumber5 = formatsValue === 16;
const viewShaderText3 = `
/** Where a cell of a tile lies and its share, then its first row of looks and the scale of its steps. */
@group(0) @binding(2) var<storage, read> groups: array<vec4f>;
@group(0) @binding(14) var<storage, read> standing: array<f32>;
@group(0) @binding(15) var<storage, read> moving: array<f32>;
struct Stand { turn: mat3x3f, at: vec3f }
fn standOf(kind: u32, copy: u32, group: u32) -> Stand {
  if (kind == 0) { return Stand(mat3x3f(1, 0, 0, 0, 1, 0, 0, 0, 1), groups[group * 2].xyz); }
  let home = vec3f(view.home.x, 0, view.home.y);
  if ((kind & 1u) == 1u) {
    let o = copy * 8u;
    let tile = vec2f(floor(standing[o + 6] / ${2 * viewShaderNumber4}), standing[o + 6] % ${2 * viewShaderNumber4}) - ${viewShaderNumber4};
    let s = sin(standing[o + 3]) * standing[o + 4];
    let c = cos(standing[o + 3]) * standing[o + 4];
    var turn = mat3x3f(c, 0, s, 0, standing[o + 4], 0, -s, 0, c);
    if (kind == 3) {
      let tip = floor(standing[o + 3] / ${Math.PI * 2}) % ${out.steps};
      let pitch = select(tip, tip - ${out.steps}, tip >= ${out.steps / 2}) * ${out.step};
      turn = turn * mat3x3f(1, 0, 0, 0, cos(pitch), sin(pitch), 0, -sin(pitch), cos(pitch));
    }
    return Stand(turn, vec3f(standing[o] + (tile.x * 128 - view.origin.x), standing[o + 1], standing[o + 2] + (tile.y * 128 - view.origin.y)));
  }
  let o = copy * 28u;
  return Stand(
    mat3x3f(moving[o], moving[o + 4], moving[o + 8], moving[o + 1], moving[o + 5], moving[o + 9], moving[o + 2], moving[o + 6], moving[o + 10]),
    vec3f(moving[o + 3], moving[o + 7], moving[o + 11]) + home);
}
`;
export const viewShaderNumber6 = 2048;
export const viewShaderNumber7 = 4096;
export const viewShaderNumber8 = 8192;
export const viewShaderNumber9 =
  viewShaderText +
  viewShaderText2 +
  viewShaderText3 +
  `
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var<storage, read> clusters: array<Cluster>;
/** First cluster; how many, and bits; first copy; clusters of each copy, and the row of its level. */
@group(0) @binding(3) var<storage, read> blocks: array<vec4u>;
@group(0) @binding(4) var<storage, read_write> marks: array<u32>;
@group(0) @binding(5) var<storage, read_write> sums: array<vec2u>;
@group(0) @binding(6) var houses: texture_2d<f32>;
@group(0) @binding(17) var<storage, read> table: array<vec2f>;

/** Metres behind a house's wall that still may be seen: doorways and windows lie deeper than the wall. */
const BEHIND = 3.5;

/** How far a level has given way to the next at a distance: as ramp() in src/core/props/placed.ts. */
fn gone(until: f32, d: f32) -> f32 { return saturate((d - until) / max(until * ${nodeFunctionsNumber}, min(${nodeFunctionsNumber2}, until * 0.35))); }
/** Whether a copy that stands is drawn at this level, whole or, in the other list, in part. */
fn due(copy: u32, level: u32, bits: u32) -> bool {
  if ((bits & ${viewShaderNumber8}u) != 0u) { return true; }
  let reach = table[level];
  let d = distance(standOf(1, copy, 0).at, view.eye.xyz) * view.reach;
  let life = table[u32(standing[copy * 8u + 7]) + ${viewShaderNumber2}u];
  let age = min(saturate((view.now - life.x) / ${nodeFunctionsNumber3}), saturate((life.y - view.now) / ${nodeFunctionsNumber3}));
  let shown = min(select(gone(reach.x, d), 1, reach.x <= 0), age);
  let lost = gone(reach.y, d);
  return shown > lost + 0.002 && (shown < 1 || lost > 0) == ((bits & ${viewShaderNumber7}u) != 0u);
}

fn seen(c: Cluster, stand: Stand, kind: u32, single: bool) -> bool {
  let p = stand.turn * c.middle + stand.at;
  var h = c.half;
  if (kind > 0) { h = abs(stand.turn[0]) * h.x + abs(stand.turn[1]) * h.y + abs(stand.turn[2]) * h.z; }
  let w = vec4f(view.clip[0].w, view.clip[1].w, view.clip[2].w, view.clip[3].w);
  let x = vec4f(view.clip[0].x, view.clip[1].x, view.clip[2].x, view.clip[3].x);
  let y = vec4f(view.clip[0].y, view.clip[1].y, view.clip[2].y, view.clip[3].y);
  let sides = array<vec4f, 4>(w + x, w - x, w + y, w - y);
  for (var i = 0; i < 4; i++) {
    let s = sides[i];
    if (dot(s.xyz, p) + s.w + dot(abs(s.xyz), h) < 0) { return false; }
  }
  let round = length(h);
  if ((view.flags & 1u) == 0u) { return round * 2 * view.eye.w >= 1; }
  let deep = dot(w.xyz, p) + w.w;
  let thick = dot(abs(w.xyz), h);
  if (deep + thick < 0.05) { return false; }
  let way = p - view.eye.xyz;
  let away = length(way);
  if (round * 2 * view.eye.w < 0.7 * (away - round)) { return false; }
  if (single) {
    let cone = unpack4x8snorm(c.cone);
    if (cone.w < 1) {
      // Only where a copy is as large in all directions does its cone turn with it.
      let a = stand.turn[0];
      let b = stand.turn[1];
      let k = length(a);
      if (kind == 1 || (abs(length(b) - k) < 0.01 * k && abs(length(stand.turn[2]) - k) < 0.01 * k && dot(cross(a, b), stand.turn[2]) > 0)) {
        if (dot(way, normalize(stand.turn * cone.xyz)) >= cone.w * away + round) { return false; }
      }
    }
  }
  if ((view.flags & 2u) == 0u || deep - thick < 6) { return true; }
  var low = vec2f(1e9);
  var high = vec2f(-1e9);
  for (var i = 0u; i < 8u; i++) {
    let q = p + h * (vec3f(f32(i & 1u), f32((i >> 1u) & 1u), f32(i >> 2u)) * 2 - 1);
    let d = dot(w.xyz, q) + w.w;
    let at = vec2f(dot(x.xyz, q) + x.w, -(dot(y.xyz, q) + y.w)) / d;
    low = min(low, at);
    high = max(high, at);
  }
  // A pixel more all round, as a wall is drawn where it covers a pixel's middle.
  let size = vec2f(512, 256);
  let a = clamp((low * 0.5 + 0.5) * size - 1, vec2f(0), size - 1);
  let b = clamp((high * 0.5 + 0.5) * size + 1, vec2f(0), size - 1);
  let span = max(b.x - a.x, b.y - a.y);
  let level = u32(clamp(ceil(log2(max(span, 1) / 4)), 0, 8));
  let start = vec2u(a) >> vec2u(level);
  let end = vec2u(b) >> vec2u(level);
  var wall = 0.0;
  for (var j = start.y; j <= end.y; j++) {
    for (var i = start.x; i <= end.x; i++) { wall = max(wall, textureLoad(houses, vec2u(i, j), level).x); }
    if (wall + BEHIND >= deep - thick) { return true; }
  }
  return false;
}

var<workgroup> counts: array<u32, 64>;
@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) which: vec3u, @builtin(local_invocation_index) i: u32) {
  let block = blocks[which.x];
  var n = 0u;
  if (i < (block.y & 255u)) {
    let each = block.w & 255u;
    let c = clusters[block.x + i % each];
    let kind = (block.y >> 10u) & 3u;
    let copy = block.z + i / each;
    if ((kind & 1u) == 0u || due(copy, block.w >> 8u, block.y)) {
      if (seen(c, standOf(kind, copy, c.group), kind, (block.y & 256u) != 0u)) { n = c.count & 255u; }
    }
  }
  counts[i] = n;
  workgroupBarrier();
  if (i > 0) { return; }
  var before = 0u;
  var many = 0u;
  for (var j = 0u; j < 64u; j++) {
    let k = counts[j];
    marks[which.x * 64u + j] = k | (many << 8u) | (before << 16u);
    before += k;
    many += (k + 31u) / 32u;
  }
  sums[which.x] = vec2u(before, many);
}
`;
export const viewShaderNumber10 =
  viewShaderText +
  `
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(5) var<storage, read_write> sums: array<vec2u>;
struct Draw { count: u32, copies: u32, first: u32, base: u32, copy: u32 }
@group(0) @binding(7) var<storage, read_write> draws: array<Draw>;
@group(0) @binding(8) var<storage, read_write> work: array<u32, 4>;
@group(0) @binding(9) var<storage, read_write> shown: array<vec4u>;
@group(0) @binding(11) var<storage, read_write> indices: array<u32>;

var<workgroup> parts: array<vec2u, 256>;
/** Only for the barrier that comes with reading it. */
var<workgroup> started: u32;
fn begins(list: u32) -> u32 { return min(sums[view.first[list >> 2u][list & 3u]].x, view.most); }
@compute @workgroup_size(256)
fn main(@builtin(local_invocation_index) i: u32) {
  // One more than there are, so that the end has a number too.
  let all = view.blocks + 1;
  let each = (all + 255u) / 256u;
  let head = min(i * each, all);
  let tail = min(head + each, all);
  var sum = vec2u(0);
  for (var b = head; b < tail; b++) { let s = select(vec2u(0), sums[b], b < view.blocks); sums[b] = sum; sum += s; }
  parts[i] = sum;
  workgroupBarrier();
  if (i == 0) { var run = vec2u(0); for (var k = 0u; k < 256u; k++) { let s = parts[k]; parts[k] = run; run += s; } }
  let start = workgroupUniformLoad(&started);
  let add = parts[i];
  for (var b = head; b < tail; b++) { sums[b] += add; }
  storageBarrier();
  workgroupBarrier();
  if (i < 160u) {
    let a = begins(i);
    let n = (begins(i + 1u) - a) * 3;
    // What has to draw something and has nothing draws a point: the last indices are never written.
    draws[view.draws + i] = Draw(max(n, view.least), 1, select(arrayLength(&indices) - 3, view.base + a * 3, n > 0), 0, 0);
  }
  let pieces = min(sums[view.blocks].y, view.room - 128u);
  if (i == 160u) { work[0] = 128; work[1] = (pieces + 127u) / 128u; work[2] = 1; work[3] = pieces; }
  // The last row of them is not full.
  if (i < 128u) { shown[view.slots + pieces + i] = vec4u(${viewShaderNumber}u); }
}
`;
export const viewShaderNumber11 =
  viewShaderText +
  `
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(3) var<storage, read> blocks: array<vec4u>;
@group(0) @binding(4) var<storage, read_write> marks: array<u32>;
@group(0) @binding(5) var<storage, read_write> sums: array<vec2u>;
@group(0) @binding(9) var<storage, read_write> shown: array<vec4u>;
@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) which: vec3u, @builtin(local_invocation_index) i: u32) {
  let m = marks[which.x * 64u + i];
  if ((m & 255u) == 0u) { return; }
  let s = sums[which.x];
  let b = blocks[which.x];
  let slot = view.slots + s.y + ((m >> 8u) & 255u);
  for (var k = 0u; k * 32u < (m & 255u); k++) {
    if (s.y + ((m >> 8u) & 255u) + k >= view.room - 128u) { return; }
    shown[slot + k] = vec4u((b.x + i % (b.w & 255u)) | (((b.y >> 8u) & 15u) << 28u), s.x + (m >> 16u) + k * 32u, (b.z + i / (b.w & 255u)) | ((b.w >> 8u) << 20u), k);
  }
}
`;
export const viewShaderOf = (e, count) =>
  viewShaderText +
  viewShaderText2 +
  viewShaderText3 +
  `
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var<storage, read> clusters: array<Cluster>;
@group(0) @binding(9) var<storage, read_write> shown: array<vec4u>;
@group(0) @binding(10) var<storage, read> triangles: array<u32>;
@group(0) @binding(11) var<storage, read_write> indices: array<u32>;
@group(0) @binding(12) var<storage, read> shapes: array<${formatsValue2 === 2 ? 'vec2u' : 'f32'}>;
${e ? `@group(0) @binding(16) var<storage, read> places: array<${viewShaderNumber5 ? 'u32' : 'vec2u'}>;` : ''}
${count ? '@group(0) @binding(13) var<storage, read_write> tally: array<atomic<u32>, 4>;' : ''}
fn corner(kind: u32, i: u32, scale: f32, c: Cluster) -> vec3f {
  ${e && viewShaderNumber5 ? `if (kind == 0) { let a = places[i * 3]; let b = places[i * 3 + 1]; let across = c.base.x >> 24u; let down = c.base.z >> 24u; let steps = vec3u(a & ((1u << across) - 1u), (((a << (c.more >> 25u)) >> (c.more >> 25u)) >> across) | (((b >> down) & ((1u << ((c.more >> 20u) & 31u)) - 1u)) << (32u - across)), b & ((1u << down) - 1u)); return (vec3f((c.base & vec3u(0xffffffu)) + (steps << vec3u(c.base.y >> 24u))) * ${formatsNumber2} - vec3f(64, 256, 64)) * scale; }` : e ? `if (kind == 0) { let p = places[i]; return (vec3f(vec3u(p.x & 0xfffffu, (p.x >> 20u) | ((p.y >> 20u) << 12u), p.y & 0xfffffu)) * ${formatsNumber2} - vec3f(64, 256, 64)) * scale; }` : ''}
  ${formatsValue2 === 2 ? `let q = shapes[i]; return vec3f(vec3u(q.x & 0x1fffffu, (q.x >> 21u) | ((q.y & 0x3ffu) << 11u), q.y >> 10u)) * ${formatsNumber3} - 256;` : 'return vec3f(shapes[i * 3], shapes[i * 3 + 1], shapes[i * 3 + 2]);'}
}
/** Cards move corners to a grid of a sixteenth of a pixel or finer before they fill: what comes that near a middle stays. */
fn between(low: f32, high: f32) -> bool { return floor(low - 0.57) == floor(high - 0.43); }
fn lost(stand: Stand, kind: u32, v: vec3u, scale: f32, single: bool, c: Cluster) -> bool {
  let a = stand.turn * corner(kind, v.x, scale, c) + stand.at;
  let b = stand.turn * corner(kind, v.y, scale, c) + stand.at;
  let d = stand.turn * corner(kind, v.z, scale, c) + stand.at;
  let deep = (view.flags & 1u) != 0u;
  if (single && deep && dot(cross(b - a, d - a), a - view.eye.xyz) > 0) { return true; }
  let p = view.clip * vec4f(a, 1);
  let q = view.clip * vec4f(b, 1);
  let r = view.clip * vec4f(d, 1);
  if (min(p.w, min(q.w, r.w)) < 0.05) { return false; }
  let x = (vec3f(p.x / p.w, q.x / q.w, r.x / r.w) * 0.5 + 0.5) * view.size.x;
  let y = (0.5 - vec3f(p.y / p.w, q.y / q.w, r.y / r.w) * 0.5) * view.size.y;
  return between(min(x.x, min(x.y, x.z)), max(x.x, max(x.y, x.z))) || between(min(y.x, min(y.y, y.z)), max(y.x, max(y.y, y.z)));
}
@compute @workgroup_size(32)
fn main(@builtin(workgroup_id) which: vec3u, @builtin(local_invocation_index) i: u32) {
  let slot = view.slots + which.y * 128u + which.x;
  let s = shown[slot];
  let there = s.y != ${viewShaderNumber}u;
  let n = s.w * 32u + i;
  let c = clusters[s.x & 0xfffffffu];
  let bits = s.x >> 28u;
  let kind = bits >> 2u;
  // From here on it says where the cluster's vertices begin and their further words, for the vertex shader.
  workgroupBarrier();
  storageBarrier();
  if (there && n == 0) { shown[slot].x = ${viewShaderNumber5 ? 'select(c.words, s.x & 0xfffffffu, kind == 0)' : 'c.words'}; shown[slot].w = c.vertex; }
  if (!there || n >= (c.count & 255u) || s.y + i >= view.most) { return; }
  ${
    viewShaderNumber5
      ? `let pairs = c.count >> 8u;
  let t = triangles[c.triangle + select(n - pairs, n / 2u, n < pairs * 2u)];
  let late = n < pairs * 2u && (n & 1u) == 1u;
  var v = vec3u(t & 255u, (t >> select(8u, 16u, late)) & 255u, (t >> select(16u, 24u, late)) & 255u);`
      : `let t = triangles[c.triangle + n];
  var v = vec3u(t & 255u, (t >> 8u) & 255u, (t >> 16u) & 255u);`
  }
  if ((view.flags & 4u) != 0u && (bits & 2u) != 0u && ${e ? '(kind == 0 || c.group == 0)' : 'kind != 0 && c.group == 0'} && lost(standOf(kind, s.z & ${(1 << 20) - 1}u, c.group), kind, v + c.vertex, groups[c.group * 2 + 1].y, (bits & 1u) != 0u, c)) { v = vec3u(0); }
  ${count ? 'else { atomicAdd(&tally[select(1u, 0u, (view.flags & 1u) != 0u)], 1); }' : ''}
  // All pieces of a cluster name its first, so that they share corners.
  v += ${viewShaderNumber5 ? '(slot - s.w) << 8u' : 'select((slot - s.w) << 8u, c.vertex, kind == 0)'};
  let at = view.base + (s.y + i) * 3;
  indices[at] = v.x;
  indices[at + 1] = v.y;
  indices[at + 2] = v.z;
}
`;
export const code =
  viewShaderText +
  `
@group(0) @binding(0) var<uniform> view: View;
struct Point { @builtin(position) at: vec4f, @location(0) deep: f32 }
@vertex fn corner(@builtin(vertex_index) i: u32, @location(0) ends: vec4f, @location(1) top: f32) -> Point {
  let end = select(ends.xy, ends.zw, (i & 1u) == 1u) - view.origin;
  var out: Point;
  // A wall without a top is an empty place in the list. One that is turned away hides something from above only.
  let way = ends.zw - ends.xy;
  let outward = dot(view.eye.xz + view.origin - ends.xy, vec2f(-way.y, way.x)) > 0;
  let there = top > -50 && (outward || view.eye.y > top);
  out.at = view.clip * vec4f(end.x, select(-60.0, top, i > 1u && there), end.y, 1);
  out.deep = out.at.w;
  // Near is 1, whatever the camera's own way of counting.
  out.at.z = 0.05;
  return out;
}
@fragment fn metres(p: Point) -> @location(0) vec4f { return vec4f(p.deep, 0, 0, 1); }
`;
export const viewShaderText4 = `
@group(0) @binding(0) var fine: texture_2d<f32>;
@group(0) @binding(1) var coarse: texture_storage_2d<r32float, write>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) at: vec3u) {
  let size = textureDimensions(coarse);
  if (any(at.xy >= size)) { return; }
  let a = at.xy * 2;
  let last = textureDimensions(fine) - 1;
  let x = max(max(textureLoad(fine, min(a, last), 0).x, textureLoad(fine, min(a + vec2u(1, 0), last), 0).x), max(textureLoad(fine, min(a + vec2u(0, 1), last), 0).x, textureLoad(fine, min(a + vec2u(1, 1), last), 0).x));
  textureStore(coarse, at.xy, vec4f(x, 0, 0, 1));
}
`;
