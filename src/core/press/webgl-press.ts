// @ts-nocheck
import { letGo } from '../let-go.ts';
import { astcShaderOf2 } from './astc-shader.ts';
import { astcTablesOf, astcTablesValue, astcTablesValue2, listAstcTables } from './astc-tables.ts';

const webglPressOf = (e) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
const int S = ${e}, N = S * S;
uniform sampler2D src; uniform usampler2D table;
/** The picture's part and its size. */
uniform ivec4 part;
/** Where in the target its blocks begin. */
uniform ivec2 at;
out uvec4 made;
const float FOUR[4] = float[4](0.0, 21.0, 43.0, 64.0);
const float SIX[6] = float[6](0.0, 12.0, 25.0, 39.0, 52.0, 64.0);
${
  e === 6
    ? 'const float BACK[54] = float[54](' +
      astcTablesValue
        .flatMap((e) => e.back.flat())
        .map((e) => e.toFixed(5))
        .join(', ') +
      ');'
    : ''
}
vec4 px[N];
uint word[4];
uint pen;
int scale, side, steps;
bool split;
uvec2 point[36];
vec2 share[N];
struct Ends { vec4 a; vec4 b; };
Ends best; float least; int won; uvec2 bestPoint[36];

uint code(uint v) { return texelFetch(table, ivec2(int(v), scale), 0).r; }
float value(uint c) { return float(texelFetch(table, ivec2(int(c), 4 + scale), 0).r); }
vec4 snap(vec4 v) { uvec4 u = uvec4(clamp(floor(v + 0.5), 0.0, 255.0)); return vec4(value(code(u.x)), value(code(u.y)), value(code(u.z)), value(code(u.w))); }
void put(uint v, uint n) {
  uint at = pen >> 5, by = pen & 31u;
  word[at] |= v << by;
  if (by + n > 32u) word[at + 1u] |= v >> (32u - by);
  pen += n;
}
void putThrees(uint c[5], int n, uint bits) {
  uint low = (1u << bits) - 1u, all = 0u, k = 1u;
  for (int j = 0; j < n; j++) { all += (c[j] >> bits) * k; k *= 3u; }
  uint t = texelFetch(table, ivec2(int(all), 8), 0).r;
  for (int j = 0; j < n; j++) { uint most = j == 2 || j == 4 ? 1u : 2u; put(c[j] & low, bits); put(t & ((1u << most) - 1u), most); t >>= most; }
}
void putEnds(vec4 a, vec4 b, bool bare) {
  uvec4 u = uvec4(a + 0.5), v = uvec4(b + 0.5);
  uint c[8] = uint[8](code(u.x), code(v.x), code(u.y), code(v.y), code(u.z), code(v.z), code(u.w), code(v.w));
  if (scale == 3) {
    for (int i = 0; i < 6; i += 3) {
      uint q = texelFetch(table, ivec2(int((c[i] >> 4) + 5u * (c[i + 1] >> 4) + 25u * (c[i + 2] >> 4)), 9), 0).r;
      put(c[i] & 15u, 4u); put(q & 7u, 3u); put(c[i + 1] & 15u, 4u); put((q >> 3) & 3u, 2u); put(c[i + 2] & 15u, 4u); put(q >> 5, 2u);
    }
    return;
  }
  uint bits = scale == 0 ? 3u : scale == 1 ? 4u : 6u;
  putThrees(uint[5](c[0], c[1], c[2], c[3], c[4]), 5, bits);
  putThrees(uint[5](c[5], c[6], c[7], 0u, 0u), bare ? 1 : 3, bits);
}
Ends spread(vec4 mask) {
  vec4 mean = vec4(0.0), low = vec4(255.0), high = vec4(0.0);
  for (int i = 0; i < N; i++) { vec4 c = px[i] * mask; mean += c / float(N); low = min(low, c); high = max(high, c); }
  mat4 m = mat4(0.0);
  for (int i = 0; i < N; i++) { vec4 d = px[i] * mask - mean; m += outerProduct(d, d); }
  vec4 spans = high - low, way = m[0];
  if (spans.y >= max(spans.x, max(spans.z, spans.w))) way = m[1]; else if (spans.z >= max(spans.x, spans.w)) way = m[2]; else if (spans.w > spans.x) way = m[3];
  for (int i = 0; i < 6; i++) { vec4 w = m * way; float l = max(max(abs(w.x), abs(w.y)), max(abs(w.z), abs(w.w))); if (l < 1e-3) break; way = w / l; }
  way /= max(length(way), 1e-6);
  float near = 1e6, far = -1e6;
  for (int i = 0; i < N; i++) { float t = dot(px[i] * mask - mean, way); near = min(near, t); far = max(far, t); }
  return Ends(mean + way * near, mean + way * far);
}
float one(uint s) { if (steps == 8) return float(s) * 9.0 + (s > 3u ? 1.0 : 0.0); return steps == 6 ? SIX[s] : FOUR[s]; }
vec2 worth(uvec2 p) { return vec2(one(p.x), one(p.y)); }
uvec2 nearest(vec2 v) { float most = float(steps - 1); return uvec2(clamp(floor(v * most + 0.5), 0.0, most)); }
void choose(Ends e) {
  vec4 d = e.b - e.a; vec2 k = split ? vec2(dot(d.rgb, d.rgb), d.a * d.a) : vec2(dot(d, d));
  k = 1.0 / max(k, vec2(1e-6));
  vec2 ideal[N];
  for (int i = 0; i < N; i++) { vec4 c = (px[i] - e.a) * d; float s = c.r + c.g + c.b; ideal[i] = clamp((split ? vec2(s, c.a) : vec2(s + c.a)) * k, 0.0, 1.0); }
  if (side == S) { for (int i = 0; i < N; i++) { point[i] = nearest(ideal[i]); share[i] = worth(point[i]) / 64.0; } return; }
${
  e === 6
    ? `  int o = side == 4 ? 0 : 4; vec2 rows[30];
  for (int y = 0; y < 6; y++) for (int x = 0; x < side; x++) { vec2 s = vec2(0.0); for (int i = 0; i < 6; i++) s += ideal[y * 6 + i] * BACK[(o + x) * 6 + i]; rows[y * side + x] = s; }
  for (int y = 0; y < side; y++) for (int x = 0; x < side; x++) { vec2 s = vec2(0.0); for (int i = 0; i < 6; i++) s += rows[i * side + x] * BACK[(o + y) * 6 + i]; point[y * side + x] = nearest(s); }
  for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) {
    int gx = (205 * x * (side - 1) + 32) >> 6, gy = (205 * y * (side - 1) + 32) >> 6, fx = gx & 15, fy = gy & 15, p = (gy >> 4) * side + (gx >> 4), both = (fx * fy + 8) >> 4;
    vec2 s = vec2(8.0) + worth(point[p]) * float(16 + both - fx - fy);
    if (fx > both) s += worth(point[p + 1]) * float(fx - both);
    if (fy > both) s += worth(point[p + side]) * float(fy - both);
    if (both > 0) s += worth(point[p + side + 1]) * float(both);
    share[y * 6 + x] = floor(s / 16.0) / 64.0;
  }`
    : ''
}
}
float miss(Ends e) {
  vec4 d = e.b - e.a; float sum = 0.0;
  for (int i = 0; i < N; i++) { vec2 s = share[i]; vec4 c = px[i] - e.a - d * (split ? s.xxxy : s.xxxx); sum += dot(c, c); }
  return sum;
}
Ends suited(Ends old) {
  vec2 aa = vec2(0.0), ab = vec2(0.0), bb = vec2(0.0); vec4 ta = vec4(0.0), tb = vec4(0.0);
  for (int i = 0; i < N; i++) { vec2 s = split ? share[i] : share[i].xx, r = 1.0 - s; aa += r * r; ab += r * s; bb += s * s; ta += px[i] * r.xxxy; tb += px[i] * s.xxxy; }
  vec2 det = aa * bb - ab * ab; bvec2 known = greaterThan(abs(det), vec2(1e-2)); vec2 by = mix(vec2(1.0), det, known);
  return Ends(mix(old.a, (ta * bb.xxxy - tb * ab.xxxy) / by.xxxy, known.xxxy), mix(old.b, (tb * aa.xxxy - ta * ab.xxxy) / by.xxxy, known.xxxy));
}
void take(int way, bool bare) {
${
  e === 6
    ? `  side = 6 - way; steps = way == 1 ? 6 : 4; split = way == 2;
  scale = bare ? (way == 0 ? 3 : way == 1 ? 2 : 1) : (way == 0 ? 0 : 1);`
    : '  side = 4; split = way == 2; steps = split ? 4 : 8; scale = split ? 1 : 2;'
}
}
void main() {
  ivec2 block = (ivec2(gl_FragCoord.xy) - at) * S;
  float low = 255.0, high = 0.0;
  for (int i = 0; i < N; i++) {
    px[i] = floor(texelFetch(src, part.xy + min(block + ivec2(i % S, i / S), part.zw - 1), 0) * 255.0 + 0.5); low = min(low, px[i].a); high = max(high, px[i].a);
  }
  bool bare = ${e === 6 ? 'low > 254.5' : 'false'}, cut = high - low > 4.0;
  // The line of all four values, and that of colour alone.
  Ends line[2];
  for (int k = 0; k < 2; k++) if (k == 0 || cut) line[k] = spread(k == 0 ? vec4(1.0) : vec4(1.0, 1.0, 1.0, 0.0));
  line[1] = Ends(vec4(line[1].a.rgb, low), vec4(line[1].b.rgb, high));
  least = 1e12;
  // All in one loop, three rounds for each way: said once, or browsers take seconds to make a shader of it.
  Ends e; bool over = false;
  for (int t = 0; t < 9; t++) {
    int way = t / 3;
    if (t == way * 3) { over = ${e === 6 ? 'way == 2 && !cut' : 'way == 1 || (way == 2 && !cut)'}; take(way, bare); e = line[way == 2 ? 1 : 0]; }
    if (over) continue;
    choose(e);
    e = suited(e);
    Ends s = Ends(snap(e.a), snap(e.b)); float m = miss(s);
    if (m < least) { best = s; least = m; won = way; bestPoint = point; } else if (t > way * 3) over = true;
  }
  int way = won; take(way, bare);
  vec4 a = best.a, b = best.b; bool turned = dot(b.rgb, vec3(1.0)) < dot(a.rgb, vec3(1.0));
  if (turned) { a = best.b; b = best.a; }
  word = uint[4](0u, 0u, 0u, 0u); pen = 0u;
  put(way == 2 ? 0x442u : ${e === 6 ? 'way == 1 ? 0xe3u : 0x108u' : '0x53u'}, 11u); put(0u, 2u); put(bare ? 8u : 12u, 4u);
  putEnds(a, b, bare);
  if (split) word[1] |= 3u << 30;
  uint first[4] = word; uint last = uint(steps - 1);
  word = uint[4](0u, 0u, 0u, 0u); pen = 0u;
  if (way == 1) {
    for (int i = 0; i < 25; i += 5) {
      uint c[5];
      for (int j = 0; j < 5; j++) { uint s = bestPoint[i + j].x; c[j] = (0x135420u >> ((turned ? last - s : s) * 4u)) & 15u; }
      putThrees(c, 5, 1u);
    }
  } else for (int i = 0; i < side * side; i++) { uvec2 s = bestPoint[i]; if (turned) s = uvec2(last) - s; put(s.x, steps == 8 ? 3u : 2u); if (split) put(s.y, 2u); }
  // The steps lie in the block from its other end, the last bit first.
  uvec4 all;
  for (int i = 0; i < 4; i++) {
    uint v = word[3 - i];
    v = ((v >> 1) & 0x55555555u) | ((v & 0x55555555u) << 1); v = ((v >> 2) & 0x33333333u) | ((v & 0x33333333u) << 2); v = ((v >> 4) & 0x0f0f0f0fu) | ((v & 0x0f0f0f0fu) << 4); v = ((v >> 8) & 0x00ff00ffu) | ((v & 0x00ff00ffu) << 8);
    all[i] = first[i] | (v >> 16) | (v << 16);
  }
  made = all;
}`;
const webglPressText = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;
const webglPressText2 = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D src; uniform ivec4 part; uniform bool light; out vec4 made;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2, last = part.zw - 1;
  vec4 a = texelFetch(src, part.xy + min(p, last), 0), b = texelFetch(src, part.xy + min(p + ivec2(1, 0), last), 0), c = texelFetch(src, part.xy + min(p + ivec2(0, 1), last), 0), d = texelFetch(src, part.xy + min(p + ivec2(1, 1), last), 0);
  made = (a + b + c + d) * 0.25;
  if (light) made.rgb = sqrt((a.rgb * a.rgb + b.rgb * b.rgb + c.rgb * c.rgb + d.rgb * d.rgb) * 0.25);
}`;
const webglPressNumber = 64;
const webglPressNumber2 = 256;
const webglPressNumber3 = 1024;
const webglPressOf2 = (width, t) => Math.ceil(width / t);
let webglPressValue = null;
export const webglPressOf3 = (squares) => webglPressOf6((t) => t.squares(squares));
export const webglPressOf4 = () => webglPressOf6((hooks) => hooks.ready());
export const webglPressOf5 = (...e) => webglPressOf6((t) => t.picture(...e));
function makeWebglPress() {
  const context = new OffscreenCanvas(1, 1).getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!context) {
    throw Error('no WebGL in a worker');
  }
  const fn = (t) => {
    const program = context.createProgram();
    for (const [r, i] of [
      [context.VERTEX_SHADER, webglPressText],
      [context.FRAGMENT_SHADER, t],
    ]) {
      const shader = context.createShader(r);
      context.shaderSource(shader, i);
      context.compileShader(shader);
      context.attachShader(program, shader);
    }
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      throw Error(
        'the packer: ' +
          context
            .getAttachedShaders(program)
            .map((attachedShader) => context.getShaderInfoLog(attachedShader))
            .join(' ') +
          context.getProgramInfoLog(program),
      );
    }
    context.useProgram(program);
    context.uniform1i(context.getUniformLocation(program, 'src'), 0);
    context.uniform1i(context.getUniformLocation(program, 'table'), 1);
    return {
      p: program,
      part: context.getUniformLocation(program, 'part'),
      light: context.getUniformLocation(program, 'light'),
      at: context.getUniformLocation(program, 'at'),
    };
  };
  const fn2 = () => {
    const texture = context.createTexture();
    context.bindTexture(context.TEXTURE_2D, texture);
    for (const t of [context.TEXTURE_MIN_FILTER, context.TEXTURE_MAG_FILTER]) {
      context.texParameteri(context.TEXTURE_2D, t, context.NEAREST);
    }
    return texture;
  };
  for (const t of [context.UNPACK_ALIGNMENT, context.PACK_ALIGNMENT]) {
    context.pixelStorei(t, 1);
  }
  context.pixelStorei(context.UNPACK_COLORSPACE_CONVERSION_WEBGL, context.NONE);
  context.activeTexture(context.TEXTURE1);
  fn2();
  const fn3 = (list) => [...list, ...Array(256 - list.length).fill(0)];
  context.texImage2D(
    context.TEXTURE_2D,
    0,
    context.R8UI,
    256,
    10,
    0,
    context.RED_INTEGER,
    context.UNSIGNED_BYTE,
    new Uint8Array([
      ...astcTablesValue2.flatMap(listAstcTables),
      ...astcTablesValue2.flatMap(fn3),
      ...fn3(astcShaderOf2()),
      ...fn3(astcTablesOf()),
    ]),
  );
  context.activeTexture(context.TEXTURE0);
  const s = fn2();
  const u = fn2();
  const framebuffer = context.createFramebuffer();
  const byKey = new Map();
  const fn4 = (e) => {
    let n = byKey.get(e);
    if (!n) {
      byKey.set(e, (n = fn(webglPressOf(e))));
    }
    return n;
  };
  const byKey2 = new Map();
  let walker = null;
  let cols = 0;
  let w = 0;
  context.bindFramebuffer(context.FRAMEBUFFER, framebuffer);
  const fn5 = (t) =>
    context.framebufferTexture2D(context.FRAMEBUFFER, context.COLOR_ATTACHMENT0, context.TEXTURE_2D, t, 0);
  let rows = 0;
  let rows2 = 0;
  let rows3 = 0;
  let list = [];
  function fn6() {
    if (!list.length) {
      return;
    }
    const rows4 = rows2 + rows3;
    const r = new Uint8Array(cols * rows4 * 16);
    fn5(u);
    context.readPixels(0, 0, cols, rows4, context.RGBA_INTEGER, context.UNSIGNED_INT, new Uint32Array(r.buffer));
    const { x, y } = list[0];
    const o = (y * cols + x) * 16;
    if (context.isContextLost() || !r.subarray(o, o + 8).some((e) => e > 0)) {
      throw Error('the card packs no pictures');
    }
    for (const e of list) {
      for (let i = 0; i < e.rows; i++) {
        e.to.set(r.subarray(((e.y + i) * cols + e.x) * 16, ((e.y + i) * cols + e.x + e.cols) * 16), i * e.cols * 16);
      }
    }
    list = [];
    rows = rows2 = rows3 = 0;
    letGo(r);
  }
  function fn7(t, n, r, width, width2, o, s) {
    const cols2 = webglPressOf2(width, o);
    const l = webglPressOf2(width2, o);
    const walker = fn4(o);
    for (let o = 0; o < l;) {
      const rows4 = Math.min(webglPressNumber3, l - o);
      if (rows + cols2 > cols) {
        rows = 0;
        rows2 += rows3;
        rows3 = 0;
      }
      if (cols2 > cols || rows2 + rows4 > w) {
        fn6();
        if (cols2 > cols || rows4 > w) {
          cols = Math.max(webglPressNumber2, cols, cols2);
          w = webglPressNumber3;
          context.bindTexture(context.TEXTURE_2D, u);
          context.texImage2D(
            context.TEXTURE_2D,
            0,
            context.RGBA32UI,
            cols,
            w,
            0,
            context.RGBA_INTEGER,
            context.UNSIGNED_INT,
            null,
          );
        }
      }
      fn5(u);
      context.bindTexture(context.TEXTURE_2D, t);
      context.useProgram(walker.p);
      context.uniform4i(walker.part, n, r, width, width2);
      context.uniform2i(walker.at, rows, rows2 - o);
      for (let i = 0; i < rows4; i += webglPressNumber) {
        context.viewport(rows, rows2 + i, cols2, Math.min(webglPressNumber, rows4 - i));
        context.drawArrays(context.TRIANGLES, 0, 3);
      }
      list.push({
        x: rows,
        y: rows2,
        cols: cols2,
        rows: rows4,
        to: s.subarray(o * cols2 * 16, (o + rows4) * cols2 * 16),
      });
      rows += cols2;
      rows3 = Math.max(rows3, rows4);
      o += rows4;
    }
  }
  return {
    ready() {
      for (const e of [6, 4]) {
        fn4(e);
      }
      walker ??= fn(webglPressText2);
    },
    squares(squares) {
      const list = [];
      const i = squares.map(({ levels, size, side, light }) => {
        const list2 = fn8(size, size, 1, side).map((pen) => pen.data);
        levels.forEach((level, index) => {
          const u = Math.max(1, size >> index);
          context.bindTexture(context.TEXTURE_2D, s);
          context.texImage2D(context.TEXTURE_2D, 0, context.RGBA8, u, u, 0, context.RGBA, context.UNSIGNED_BYTE, level);
          list.push(level);
          if (levels.length > 1) {
            fn7(s, 0, 0, u, u, side, list2[index]);
          } else {
            fn9(0, size, size, side, light, list2);
          }
        });
        return list2;
      });
      fn6();
      fn10();
      letGo(...list);
      return i;
    },
    picture(t, n, r, i) {
      const width = t.width;
      const height = t.height / n;
      const list = fn8(width, height, n, r);
      context.bindTexture(context.TEXTURE_2D, s);
      if (t instanceof ImageBitmap) {
        context.texImage2D(context.TEXTURE_2D, 0, context.RGBA8, context.RGBA, context.UNSIGNED_BYTE, t);
      } else {
        context.texImage2D(
          context.TEXTURE_2D,
          0,
          context.RGBA8,
          width,
          t.height,
          0,
          context.RGBA,
          context.UNSIGNED_BYTE,
          t.data,
        );
      }
      for (let i2 = 0; i2 < n; i2++) {
        fn9(
          i2 * height,
          width,
          height,
          r,
          i,
          list.map(({ data }) => {
            const count = data.length / n;
            return data.subarray(i2 * count, (i2 + 1) * count);
          }),
        );
      }
      fn6();
      fn10();
      return list;
    },
  };
  function fn8(e, t, n, r) {
    return Array.from(
      {
        length: Math.floor(Math.log2(Math.max(e, t))) + 1,
      },
      (_, index) => {
        const width = Math.max(1, e >> index);
        const height = Math.max(1, t >> index);
        return {
          width,
          height,
          data: new Uint8Array(webglPressOf2(width, r) * webglPressOf2(height, r) * 16 * n),
        };
      },
    );
  }
  function fn9(n, i, a, o, c, list) {
    let u = s;
    let d = n;
    list.forEach((n, index) => {
      const f = Math.max(1, i >> index);
      const p = Math.max(1, a >> index);
      fn7(u, 0, d, f, p, o, n);
      if (index === list.length - 1) {
        return;
      }
      const h = Math.max(1, f >> 1);
      const g = Math.max(1, p >> 1);
      const _ = h + 'x' + g;
      let v = byKey2.get(_);
      if (!v) {
        byKey2.set(_, (v = fn2()));
        context.texImage2D(context.TEXTURE_2D, 0, context.RGBA8, h, g, 0, context.RGBA, context.UNSIGNED_BYTE, null);
      }
      walker ??= fn(webglPressText2);
      context.useProgram(walker.p);
      context.uniform4i(walker.part, 0, d, f, p);
      context.uniform1i(walker.light, +!!c);
      context.bindTexture(context.TEXTURE_2D, u);
      fn5(v);
      context.viewport(0, 0, h, g);
      context.drawArrays(context.TRIANGLES, 0, 3);
      u = v;
      d = 0;
    });
  }
  function fn10() {
    for (const value of byKey2.values()) {
      context.deleteTexture(value);
    }
    byKey2.clear();
    context.bindTexture(context.TEXTURE_2D, s);
    context.texImage2D(context.TEXTURE_2D, 0, context.RGBA8, 1, 1, 0, context.RGBA, context.UNSIGNED_BYTE, null);
  }
}
function webglPressOf6(fn) {
  for (let i = 0; ; i++) {
    try {
      return fn((webglPressValue ??= makeWebglPress()));
    } catch (error) {
      webglPressValue = null;
      if (i === 2) {
        throw error;
      }
    }
  }
}
