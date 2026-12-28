// @ts-nocheck
import { astcShaderOf, astcShaderOf2 } from './astc-shader.ts';
import { pressShaderNumber5 } from './press-shader.ts';

export const astcTablesValue = [4, 5].map(makeAstcTables);
export const astcTablesValue2 = [
  [3, 3, 44, (e) => (e << 7) | (e << 2) | e],
  [4, 3, 22, (e) => (e << 6) | e],
  [6, 3, 5, (e) => (e << 4) | (e >> 4)],
  [4, 5, 13, (e) => (e << 6) | (e >> 1)],
].map(([e, t, n, fn]) =>
  Array.from(
    {
      length: t << e,
    },
    (_, index) => {
      const a = index & ((1 << e) - 1);
      const o = a & 1 ? 511 : 0;
      return (o & 128) | ((((index >> e) * n + fn(a >> 1)) ^ o) >> 2);
    },
  ),
);
export const listAstcTables = (list) =>
  Array.from(
    {
      length: 256,
    },
    (_, index) => list.reduce((sum, r, i) => (Math.abs(r - index) < Math.abs(list[sum] - index) ? i : sum), 0),
  );
const listAstcTables2 = (list) => [...list, ...Array(192 - list.length).fill(0)];
export const astcTablesText = `${pressShaderNumber5}const NEAR = ${astcShaderOf(astcTablesValue2.flatMap(listAstcTables))};
const VALUE = ${astcShaderOf(astcTablesValue2.flatMap(listAstcTables2))};
const THREES = ${astcShaderOf(astcShaderOf2())};
const FIVES = ${astcShaderOf(astcTablesOf())};
const AT = array<array<u32, 6>, 2>(${astcTablesValue.map((out) => 'array<u32, 6>(' + out.at.map((e) => e + 'u').join(', ') + ')').join(', ')});
const BACK = array<array<f32, 6>, 9>(${astcTablesValue.flatMap((e) => e.back.map((list) => 'array<f32, 6>(' + list.map((e) => e.toFixed(5)).join(', ') + ')')).join(', ')});
const FOUR = array<f32, 4>(0.0, 21.0, 43.0, 64.0);
const SIX = array<f32, 6>(0.0, 12.0, 25.0, 39.0, 52.0, 64.0);

var<private> px: array<vec4f, 36>;
var<private> word: array<u32, 4>;
var<private> pen: u32;
/** Of the way of packing at hand: the scale of its ends, points along a side of its grid, steps, and whether cover has its own. */
var<private> scale: u32;
var<private> side: u32;
var<private> steps: u32;
var<private> split: bool;
/** The steps at the grid's points, and what they come to at the texels. */
var<private> point: array<vec2u, 36>;
var<private> share: array<vec2f, 36>;
struct Ends { a: vec4f, b: vec4f }
struct Best { a: vec4f, b: vec4f, miss: f32, way: u32, point: array<vec2u, 36> }
var<private> best: Best;

fn code(v: u32) -> u32 { return (NEAR[scale * 64u + (v >> 2u)] >> ((v & 3u) * 8u)) & 255u; }
fn value(c: u32) -> f32 { return f32((VALUE[scale * 48u + (c >> 2u)] >> ((c & 3u) * 8u)) & 255u); }
fn snap(v: vec4f) -> vec4f { let u = vec4u(clamp(round(v), vec4f(0.0), vec4f(255.0))); return vec4f(value(code(u.x)), value(code(u.y)), value(code(u.z)), value(code(u.w))); }
fn put(v: u32, n: u32) {
  let at = pen >> 5u; let by = pen & 31u;
  word[at] |= v << by;
  if (by + n > 32u) { word[at + 1u] |= v >> (32u - by); }
  pen += n;
}
/** Up to five numbers of a three and some bits each. */
fn putThrees(c: array<u32, 5>, n: u32, bits: u32) {
  let low = (1u << bits) - 1u; var all = 0u; var k = 1u;
  for (var j = 0u; j < n; j++) { all += (c[j] >> bits) * k; k *= 3u; }
  var t = (THREES[all >> 2u] >> ((all & 3u) * 8u)) & 255u;
  for (var j = 0u; j < n; j++) { let most = select(2u, 1u, j == 2u || j == 4u); put(c[j] & low, bits); put(t & ((1u << most) - 1u), most); t >>= most; }
}
fn putEnds(a: vec4f, b: vec4f, bare: bool) {
  let u = vec4u(a); let v = vec4u(b);
  let c = array<u32, 8>(code(u.x), code(v.x), code(u.y), code(v.y), code(u.z), code(v.z), code(u.w), code(v.w));
  if (scale == 3u) {
    for (var i = 0u; i < 6u; i += 3u) {
      let all = (c[i] >> 4u) + 5u * (c[i + 1u] >> 4u) + 25u * (c[i + 2u] >> 4u); let q = (FIVES[all >> 2u] >> ((all & 3u) * 8u)) & 255u;
      put(c[i] & 15u, 4u); put(q & 7u, 3u); put(c[i + 1u] & 15u, 4u); put((q >> 3u) & 3u, 2u); put(c[i + 2u] & 15u, 4u); put(q >> 5u, 2u);
    }
    return;
  }
  let bits = array<u32, 3>(3u, 4u, 6u)[scale];
  putThrees(array<u32, 5>(c[0], c[1], c[2], c[3], c[4]), 5u, bits);
  putThrees(array<u32, 5>(c[5], c[6], c[7], 0u, 0u), select(3u, 1u, bare), bits);
}
/** The line along which the texels lie. Only what the mask lets through counts. */
fn spread(mask: vec4f) -> Ends {
  var mean = vec4f(0.0); var low = vec4f(255.0); var high = vec4f(0.0);
  for (var i = 0; i < 36; i++) { let c = px[i] * mask; mean += c / 36.0; low = min(low, c); high = max(high, c); }
  var m = mat4x4f();
  for (var i = 0; i < 36; i++) { let d = px[i] * mask - mean; m += mat4x4f(d * d.x, d * d.y, d * d.z, d * d.w); }
  // Begun with the widest channel's row, so that it is never square to the way sought.
  let spans = high - low; var way = m[0];
  if (spans.y >= max(spans.x, max(spans.z, spans.w))) { way = m[1]; } else if (spans.z >= max(spans.x, spans.w)) { way = m[2]; } else if (spans.w > spans.x) { way = m[3]; }
  for (var i = 0; i < 6; i++) { let w = m * way; let l = max(max(abs(w.x), abs(w.y)), max(abs(w.z), abs(w.w))); if (l < 1e-3) { break; } way = w / l; }
  way = way / max(length(way), 1e-6);
  var near = 1e6; var far = -1e6;
  for (var i = 0; i < 36; i++) { let t = dot(px[i] * mask - mean, way); near = min(near, t); far = max(far, t); }
  return Ends(mean + way * near, mean + way * far);
}
fn worth(p: vec2u) -> vec2f { if (steps == 6u) { return vec2f(SIX[p.x], SIX[p.y]); } return vec2f(FOUR[p.x], FOUR[p.y]); }
fn nearestStep(v: vec2f) -> vec2u { let top = f32(steps - 1u); return vec2u(clamp(round(v * top), vec2f(0.0), vec2f(top))); }
/** The steps that bring the texels nearest, if the ends are these. */
fn choose(e: Ends) {
  let d = e.b - e.a; var k = vec2f(dot(d, d)); if (split) { k = vec2f(dot(d.rgb, d.rgb), d.a * d.a); }
  k = 1.0 / max(k, vec2f(1e-6));
  var ideal: array<vec2f, 36>;
  for (var i = 0; i < 36; i++) { let c = (px[i] - e.a) * d; let s = c.r + c.g + c.b; ideal[i] = clamp(select(vec2f(s + c.a), vec2f(s, c.a), split) * k, vec2f(0.0), vec2f(1.0)); }
  if (side == 6u) {
    for (var i = 0; i < 36; i++) { point[i] = nearestStep(ideal[i]); share[i] = worth(point[i]) / 64.0; }
    return;
  }
  let one = side - 4u; var half: array<vec2f, 30>;
  for (var y = 0u; y < 6u; y++) { for (var x = 0u; x < side; x++) {
    var s = vec2f(0.0); for (var i = 0u; i < 6u; i++) { s += ideal[y * 6u + i] * BACK[one * 4u + x][i]; }
    half[y * side + x] = s;
  } }
  for (var y = 0u; y < side; y++) { for (var x = 0u; x < side; x++) {
    var s = vec2f(0.0); for (var i = 0u; i < 6u; i++) { s += half[i * side + x] * BACK[one * 4u + y][i]; }
    point[y * side + x] = nearestStep(s);
  } }
  for (var y = 0u; y < 6u; y++) { for (var x = 0u; x < 6u; x++) {
    let gx = AT[one][x]; let gy = AT[one][y]; let fx = gx & 15u; let fy = gy & 15u; let o = (gy >> 4u) * side + (gx >> 4u); let both = (fx * fy + 8u) >> 4u;
    var s = vec2f(8.0) + worth(point[o]) * f32(16u + both - fx - fy);
    if (fx > both) { s += worth(point[o + 1u]) * f32(fx - both); }
    if (fy > both) { s += worth(point[o + side]) * f32(fy - both); }
    if (both > 0u) { s += worth(point[o + side + 1u]) * f32(both); }
    share[y * 6u + x] = floor(s / 16.0) / 64.0;
  } }
}
fn miss(e: Ends) -> f32 {
  let d = e.b - e.a; var sum = 0.0;
  for (var i = 0; i < 36; i++) { let s = share[i]; let c = px[i] - e.a - d * select(s.xxxx, s.xxxy, split); sum += dot(c, c); }
  return sum;
}
/** The ends that suit the steps taken. */
fn suited(old: Ends) -> Ends {
  var aa = vec2f(0.0); var ab = vec2f(0.0); var bb = vec2f(0.0); var ta = vec4f(0.0); var tb = vec4f(0.0);
  for (var i = 0; i < 36; i++) { let s = select(share[i].xx, share[i], split); let r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r.xxxy; tb += px[i] * s.xxxy; }
  let det = aa * bb - ab * ab; let known = abs(det) > vec2f(1e-2); let by = select(vec2f(1.0), det, known);
  return Ends(select(old.a, (ta * bb.xxxy - tb * ab.xxxy) / by.xxxy, known.xxxy), select(old.b, (tb * aa.xxxy - ta * ab.xxxy) / by.xxxy, known.xxxy));
}
fn take(way: u32, bare: bool) {
  side = 6u - way; steps = select(4u, 6u, way == 1u); split = way == 2u;
  scale = select(array<u32, 3>(0u, 1u, 1u)[way], array<u32, 3>(3u, 2u, 1u)[way], bare);
}
@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 5u) / 6u)) { return; }
  var low = 255.0; var high = 0.0;
  for (var i = 0u; i < 36u; i++) {
    let c = textureLoad(src, min(block * 6u + vec2u(i % 6u, i / 6u), level.size - 1u), 0) * 255.0;
    px[i] = vec4f(c.rgb, min(255.0, c.a * grow[level.index])); low = min(low, px[i].a); high = max(high, px[i].a);
  }
  let bare = low > 254.5; let cut = high - low > 4.0;
  // The line of all four values, and that of colour alone.
  var line: array<Ends, 2>;
  for (var k = 0u; k < 2u; k++) { if (k == 0u || cut) { line[k] = spread(vec4f(1.0, 1.0, 1.0, f32(1u - k))); } }
  line[1].a.a = low; line[1].b.a = high;
  best.miss = 1e12;
  // All in one loop, three rounds for each way: said once, or browsers take long to make a shader of it.
  var e: Ends; var over = false;
  for (var t = 0u; t < 9u; t++) {
    let way = t / 3u; let first = t == way * 3u;
    if (first) { over = way == 2u && !cut; take(way, bare); e = line[way / 2u]; }
    if (over) { continue; }
    choose(e);
    e = suited(e);
    let s = Ends(snap(e.a), snap(e.b)); let m = miss(s);
    if (m < best.miss) { best = Best(s.a, s.b, m, way, point); } else if (!first) { over = true; }
  }
  let way = best.way; take(way, bare);
  // The brighter end is the second: the other order means another way of packing.
  var a = best.a; var b = best.b; let turned = dot(b.rgb, vec3f(1.0)) < dot(a.rgb, vec3f(1.0));
  if (turned) { a = best.b; b = best.a; }
  put(array<u32, 3>(0x108u, 0xe3u, 0x442u)[way], 11u); put(0u, 2u); put(select(12u, 8u, bare), 4u);
  putEnds(a, b, bare);
  // The fourth value is the one with steps of its own: said just under them.
  if (split) { word[1] |= 3u << 30u; }
  let first = word; let last = steps - 1u;
  // The steps lie in the block from its other end, the last bit first.
  word = array<u32, 4>(); pen = 0u;
  if (way == 1u) {
    for (var i = 0u; i < 25u; i += 5u) {
      var c: array<u32, 5>;
      // Six steps are numbered 0 5 1 4 2 3.
      for (var j = 0u; j < 5u; j++) { let s = best.point[i + j].x; c[j] = (0x135420u >> (select(s, last - s, turned) * 4u)) & 15u; }
      putThrees(c, 5u, 1u);
    }
  } else {
    for (var i = 0u; i < side * side; i++) { let p = best.point[i]; let s = select(p, last - p, turned); put(s.x, 2u); if (split) { put(s.y, 2u); } }
  }
  let at = level.at + block.y * level.row + block.x * 4u;
  for (var i = 0u; i < 4u; i++) { out[at + i] = first[i] | reverseBits(word[3u - i]); }
}`;
function makeAstcTables(length) {
  const at = Array.from(
    {
      length: 6,
    },
    (_, index) => (205 * index * (length - 1) + 32) >> 6,
  );
  const list = at.map((t) =>
    Array.from(
      {
        length,
      },
      (_, index) => (index === t >> 4 ? 16 - (t & 15) : index === (t >> 4) + 1 ? t & 15 : 0) / 16,
    ),
  );
  const from = Array.from(
    {
      length,
    },
    (_, index) => [
      ...Array.from(
        {
          length,
        },
        (_, index2) => list.reduce((sum, list) => sum + list[index] * list[index2], 0),
      ),
      ...list.map((list) => list[index]),
    ],
  );
  for (let i = 0; i < length; i++) {
    const from2 = from[i][i];
    from[i] = from[i].map((e) => e / from2);
    for (let i2 = 0; i2 < length; i2++) {
      if (i2 !== i) {
        const from2 = from[i2][i];
        from[i2] = from[i2].map((n, index) => n - from2 * from[i][index]);
      }
    }
  }
  return {
    at,
    back: from.map((list) => list.slice(length)),
  };
}
export function astcTablesOf() {
  const list = Array(125).fill(-1);
  for (let i = 127; i >= 0; i--) {
    let n = 4;
    let r = 4;
    let i2;
    const a = i & 1;
    const o = i >> 5;
    const s = (i >> 3) & 3;
    if (((i >> 1) & 3) == 3 && o === 0) {
      i2 = a ? 4 : s;
    } else {
      const e = ((i >> 1) & 3) == 3;
      const c = e ? (s << 3) | ((~o & 3) << 1) | a : i & 31;
      i2 = e ? 4 : o;
      if ((c & 7) == 5) {
        n = c >> 3;
      } else {
        r = c >> 3;
        n = c & 7;
      }
    }
    list[n + 5 * (r + 5 * i2)] = i;
  }
  return list;
}
