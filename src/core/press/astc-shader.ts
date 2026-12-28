// @ts-nocheck
import { pressShaderNumber5 } from './press-shader.ts';

export const astcShaderOf = (from) => {
  const list = [];
  for (let i = 0; i < from.length; i += 4) {
    list.push(
      ((from[i] | ((from[i + 1] ?? 0) << 8) | ((from[i + 2] ?? 0) << 16) | ((from[i + 3] ?? 0) << 24)) >>> 0) + 'u',
    );
  }
  return `array<u32, ${list.length}>(${list.join(', ')})`;
};
export const astcShaderText = `${pressShaderNumber5}${astcShaderOf3(4)}${astcShaderOf3(6)}const THREES = ${astcShaderOf(astcShaderOf2())};
var<private> px: array<vec4f, 16>;
var<private> word: array<u32, 4>;
var<private> pen: u32;
/** Whether the ends have 192 values, and not 48. */
var<private> fine: bool;
fn code(v: u32) -> u32 { let by = (v & 3u) * 8u; if (fine) { return (NEAR6[v >> 2u] >> by) & 255u; } return (NEAR4[v >> 2u] >> by) & 255u; }
fn value(c: u32) -> f32 { let by = (c & 3u) * 8u; if (fine) { return f32((VALUE6[c >> 2u] >> by) & 255u); } return f32((VALUE4[c >> 2u] >> by) & 255u); }
fn snap(v: vec4f) -> vec4f { let u = vec4u(clamp(round(v), vec4f(0.0), vec4f(255.0))); return vec4f(value(code(u.x)), value(code(u.y)), value(code(u.z)), value(code(u.w))); }
fn put(v: u32, n: u32) {
  let at = pen >> 5u; let by = pen & 31u;
  word[at] |= v << by;
  if (by + n > 32u) { word[at + 1u] |= v >> (32u - by); }
  pen += n;
}
/** The codes of both ends, channel by channel: five together and three. */
fn putEnds(a: vec4f, b: vec4f) {
  let u = vec4u(a); let v = vec4u(b);
  var c = array<u32, 8>(code(u.x), code(v.x), code(u.y), code(v.y), code(u.z), code(v.z), code(u.w), code(v.w));
  let bits = select(4u, 6u, fine); let low = (1u << bits) - 1u;
  for (var i = 0u; i < 8u; i += 5u) {
    var all = 0u; var k = 1u;
    for (var j = i; j < min(i + 5u, 8u); j++) { all += (c[j] >> bits) * k; k *= 3u; }
    let t = (THREES[all >> 2u] >> ((all & 3u) * 8u)) & 255u;
    put(c[i] & low, bits); put(t & 3u, 2u); put(c[i + 1u] & low, bits); put((t >> 2u) & 3u, 2u); put(c[i + 2u] & low, bits); put((t >> 4u) & 1u, 1u);
    if (i == 0u) { put(c[3] & low, bits); put((t >> 5u) & 3u, 2u); put(c[4] & low, bits); put(t >> 7u, 1u); }
  }
}
struct Ends { a: vec4f, b: vec4f, miss: f32 }
/** The way along which the texels lie, and how far they go. Only what the mask lets through counts. */
fn spread(mask: vec4f) -> Ends {
  var mean = vec4f(0.0); var low = vec4f(255.0); var high = vec4f(0.0);
  for (var i = 0; i < 16; i++) { let c = px[i] * mask; mean += c / 16.0; low = min(low, c); high = max(high, c); }
  var m = mat4x4f();
  for (var i = 0; i < 16; i++) { let d = px[i] * mask - mean; m += mat4x4f(d * d.x, d * d.y, d * d.z, d * d.w); }
  // Begun with the widest channel's row, so that it is never square to the way sought.
  let spans = high - low; var way = m[0];
  if (spans.y >= max(spans.x, max(spans.z, spans.w))) { way = m[1]; } else if (spans.z >= max(spans.x, spans.w)) { way = m[2]; } else if (spans.w > spans.x) { way = m[3]; }
  for (var i = 0; i < 7; i++) { let w = m * way; let l = max(max(abs(w.x), abs(w.y)), max(abs(w.z), abs(w.w))); if (l < 1e-3) { break; } way = w / l; }
  way = way / max(length(way), 1e-6);
  var near = 1e6; var far = -1e6;
  for (var i = 0; i < 16; i++) { let t = dot(px[i] * mask - mean, way); near = min(near, t); far = max(far, t); }
  return Ends(mean + way * near, mean + way * far, 1e12);
}

// Along one line, in eight steps.
fn weight8(s: f32) -> f32 { return (s * 9.0 + select(0.0, 1.0, s > 3.0)) / 64.0; }
fn step8(i: i32, a: vec4f, d: vec4f, k: f32) -> f32 { return clamp(round(dot(px[i] - a, d) * k), 0.0, 7.0); }
fn miss8(a: vec4f, b: vec4f) -> f32 {
  let d = b - a; let k = 7.0 / max(dot(d, d), 1e-6); var sum = 0.0;
  for (var i = 0; i < 16; i++) { let e = px[i] - a - d * weight8(step8(i, a, d, k)); sum += dot(e, e); }
  return sum;
}
fn together() -> Ends {
  fine = true;
  var best = spread(vec4f(1.0));
  best.a = snap(best.a); best.b = snap(best.b); best.miss = miss8(best.a, best.b);
  // The ends that suit the steps the texels have taken, three times.
  for (var n = 0; n < 3; n++) {
    let d = best.b - best.a; let k = 7.0 / max(dot(d, d), 1e-6);
    var aa = 0.0; var ab = 0.0; var bb = 0.0; var ta = vec4f(0.0); var tb = vec4f(0.0);
    for (var i = 0; i < 16; i++) { let s = weight8(step8(i, best.a, d, k)); let r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r; tb += px[i] * s; }
    let det = aa * bb - ab * ab;
    if (abs(det) < 1e-3) { break; }
    let a = snap((ta * bb - tb * ab) / det); let b = snap((tb * aa - ta * ab) / det); let m = miss8(a, b);
    if (m >= best.miss) { break; }
    best = Ends(a, b, m);
  }
  return best;
}

// Colour in four steps, and the fourth value in four of its own.
fn weight4(s: vec2f) -> vec2f { return (s * 21.0 + select(vec2f(0.0), vec2f(1.0), s > vec2f(1.0))) / 64.0; }
fn step4(i: i32, a: vec4f, d: vec4f, k: vec2f) -> vec2f { let e = px[i] - a; return clamp(round(vec2f(dot(e.rgb, d.rgb), e.a * d.a) * k), vec2f(0.0), vec2f(3.0)); }
fn scale4(d: vec4f) -> vec2f { return 3.0 / max(vec2f(dot(d.rgb, d.rgb), d.a * d.a), vec2f(1e-6)); }
fn miss4(a: vec4f, b: vec4f) -> vec2f {
  let d = b - a; let k = scale4(d); var sum = vec2f(0.0);
  for (var i = 0; i < 16; i++) { let s = weight4(step4(i, a, d, k)); let e = px[i] - a - d * s.xxxy; sum += vec2f(dot(e.rgb, e.rgb), e.a * e.a); }
  return sum;
}
fn apart() -> Ends {
  fine = false;
  var low = 255.0; var high = 0.0;
  for (var i = 0; i < 16; i++) { low = min(low, px[i].a); high = max(high, px[i].a); }
  let wide = spread(vec4f(1.0, 1.0, 1.0, 0.0));
  var a = snap(vec4f(wide.a.rgb, low)); var b = snap(vec4f(wide.b.rgb, high)); var best = miss4(a, b);
  for (var n = 0; n < 3; n++) {
    let d = b - a; let k = scale4(d);
    var aa = vec2f(0.0); var ab = vec2f(0.0); var bb = vec2f(0.0); var ta = vec4f(0.0); var tb = vec4f(0.0);
    for (var i = 0; i < 16; i++) { let s = weight4(step4(i, a, d, k)); let r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r.xxxy; tb += px[i] * s.xxxy; }
    let det = aa * bb - ab * ab; let known = abs(det) > vec2f(1e-3); let by = select(vec2f(1.0), det, known);
    let p = snap((ta * bb.xxxy - tb * ab.xxxy) / by.xxxy); let q = snap((tb * aa.xxxy - ta * ab.xxxy) / by.xxxy); let m = miss4(p, q);
    let won = known & (m < best);
    a = select(a, p, won.xxxy); b = select(b, q, won.xxxy); best = select(best, m, won);
    if (!any(won)) { break; }
  }
  return Ends(a, b, best.x + best.y);
}

@compute @workgroup_size(4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let block = vec2u(id.x, id.y + level.start);
  if (any(block >= (level.size + 3u) / 4u)) { return; }
  for (var i = 0u; i < 16u; i++) {
    let c = textureLoad(src, min(block * 4u + vec2u(i & 3u, i >> 2u), level.size - 1u), 0) * 255.0;
    px[i] = vec4f(c.rgb, min(255.0, c.a * grow[level.index]));
  }
  let one = together(); var e = one;
  if (one.miss > 8.0) { e = apart(); }
  fine = one.miss <= e.miss;
  if (fine) { e = one; }
  // The brighter end is the second: the other order means another way of packing.
  if (dot(e.b.rgb, vec3f(1.0)) < dot(e.a.rgb, vec3f(1.0))) { let a = e.a; e.a = e.b; e.b = a; if (!fine) { let w = e.a.a; e.a.a = e.b.a; e.b.a = w; } }
  put(select(0x442u, 0x53u, fine), 11u); put(0u, 2u); put(12u, 4u);
  putEnds(e.a, e.b);
  // The steps lie in the block from its other end, the last bit first.
  let d = e.b - e.a; var low = 0u; var high = 0u;
  if (fine) {
    let k = 7.0 / max(dot(d, d), 1e-6);
    for (var i = 0u; i < 16u; i++) {
      let s = u32(step8(i32(i), e.a, d, k)); let at = i * 3u;
      if (at < 32u) { low |= s << at; }
      if (at == 30u) { high |= s >> 2u; }
      if (at >= 32u) { high |= s << (at - 32u); }
    }
  } else {
    // The fourth value is the one with steps of its own: said just under them.
    word[1] |= 3u << 30u;
    let k = scale4(d);
    for (var i = 0u; i < 16u; i++) { let s = vec2u(step4(i32(i), e.a, d, k)); let both = (s.x | (s.y << 2u)) << ((i & 7u) * 4u); if (i < 8u) { low |= both; } else { high |= both; } }
  }
  word[3] |= reverseBits(low); word[2] |= reverseBits(high);
  let at = level.at + block.y * level.row + block.x * 4u;
  out[at] = word[0]; out[at + 1u] = word[1]; out[at + 2u] = word[2]; out[at + 3u] = word[3];
}`;
export function astcShaderOf2() {
  const list = Array(243).fill(-1);
  for (let i = 255; i >= 0; i--) {
    const fn = (e, t) => (e >> t) & 1;
    let r;
    let i2;
    let a;
    let o;
    let s;
    let c;
    if (((i >> 2) & 7) == 7) {
      r = ((i >> 5) << 2) | (i & 3);
      i2 = a = 2;
    } else {
      r = i & 31;
      if (((i >> 5) & 3) == 3) {
        a = 2;
        i2 = fn(i, 7);
      } else {
        a = fn(i, 7);
        i2 = (i >> 5) & 3;
      }
    }
    if ((r & 3) == 3) {
      c = 2;
      s = fn(r, 4);
      o = (fn(r, 3) << 1) | (fn(r, 2) & ~fn(r, 3));
    } else if (((r >> 2) & 3) == 3) {
      c = 2;
      s = 2;
      o = r & 3;
    } else {
      c = fn(r, 4);
      s = (r >> 2) & 3;
      o = (fn(r, 1) << 1) | (fn(r, 0) & ~fn(r, 1));
    }
    list[o + 3 * (s + 3 * (c + 3 * (i2 + 3 * a)))] = i;
  }
  return list;
}
function listAstcShader(e) {
  return Array.from(
    {
      length: 3 << e,
    },
    (_, index) => {
      const r = index & ((1 << e) - 1);
      const i = index >> e;
      const a = r & 1;
      const o = r >> 1;
      const s = e === 4 ? (o << 6) | o : (o << 4) | (o >> 4);
      const c = a ? 511 : 0;
      const l = (i * (e === 4 ? 22 : 5) + s) ^ c;
      return (c & 128) | (l >> 2);
    },
  );
}
function astcShaderOf3(e) {
  const from = listAstcShader(e);
  const from2 = Array.from(
    {
      length: 256,
    },
    (_, index) => from.reduce((sum, r, i) => (Math.abs(r - index) < Math.abs(from[sum] - index) ? i : sum), 0),
  );
  return `const NEAR${e} = ${astcShaderOf(from2)};\nconst VALUE${e} = ${astcShaderOf(from)};\n`;
}
