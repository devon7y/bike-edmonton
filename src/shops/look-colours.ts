// @ts-nocheck
import { awning } from '../places/drawing.ts';
import { drawLedge, drawQuad, wallQuad } from '../buildings/quads.ts';

const scale = (a, by) => [a[0] * by, a[1] * by, a[2] * by];
const brightnessOf = (rgb) => (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
const lookColoursOf = (sources) =>
  sources.sign.style === 'awning' || !sources.words?.length
    ? sources.sign
    : {
        ...sources.sign,
        name: sources.words.slice(0, 3).join('  •  '),
        line: '',
        chinese: '',
        lettering: /^(script|serif)/.test(sources.sign.lettering) ? 'serif.book' : 'grotesk.condensed',
      };
const inkOf = (ink, colour) =>
  Math.abs(brightnessOf(ink) - brightnessOf(colour)) > 0.34
    ? ink
    : brightnessOf(colour) > 0.5
      ? [28, 28, 32]
      : [240, 238, 230];
export function drawLookColours(out, sign, x, head, deep, width, valance, out2 = {}) {
  const c = {
    ink: out2.ink ?? sign.ink,
    board: null,
    letters: sign.lettering,
    lit: out2.lit ?? 'none',
    raised: out2.raised ?? 0.012,
  };
  if (sign.chinese) {
    const s = width > valance * 6;
    const letters = sign.lettering.startsWith('serif')
      ? 'han.serif'
      : sign.lettering.startsWith('script')
        ? 'han.brush'
        : 'han.sans';
    if (s) {
      out.sign(x - width * 0.2, head, deep, width * 0.52, valance * 0.86, {
        ...c,
        letters,
        text: sign.chinese,
      });
      out.sign(x + width * 0.28, head, deep, width * 0.4, valance * 0.42, {
        ...c,
        text: sign.name,
      });
    } else {
      out.sign(x, head + valance * 0.17, deep, width, valance * 0.62, {
        ...c,
        letters,
        text: sign.chinese,
      });
      out.sign(x, head - valance * 0.33, deep, width * 0.92, valance * 0.24, {
        ...c,
        letters: 'grotesk.condensed',
        text: sign.name,
      });
    }
    return;
  }
  const l = out2.line !== false && sign.line !== '' && valance > 0.34;
  if (l && width > valance * 9) {
    out.sign(x - width * 0.17, head, deep, width * 0.6, valance, {
      ...c,
      text: sign.name,
    });
    out.sign(x + width * 0.33, head, deep, width * 0.26, valance * 0.42, {
      ...c,
      letters: 'grotesk.condensed',
      text: sign.line,
      raised: 0.006,
    });
  } else {
    out.sign(x, l ? head + valance * 0.17 : head, deep, width, l ? valance * 0.66 : valance, {
      ...c,
      text: sign.name,
    });
    if (l) {
      out.sign(x, head - valance * 0.34, deep, width * 0.9, valance * 0.2, {
        ...c,
        letters: 'grotesk.condensed',
        text: sign.line,
        raised: 0.006,
      });
    }
  }
}
export function drawLookColours2(out, look, x0, x1, foot, head, random) {
  const { sign } = look;
  const x1_2 = x1 - x0;
  const head2 = head - foot;
  const x = (x0 + x1) / 2;
  const head3 = (foot + head) / 2;
  const deep = look.clad ? 0.045 : 0.004;
  if (sign.style === 'glass' || sign.style === 'awning' || sign.style === 'neon' || head2 < 0.2) {
    return;
  }
  const p = out.lod === 0;
  if (sign.style === 'cut') {
    const n = !look.clad || brightnessOf(look.clad.tint ?? [120, 120, 120]) < 0.45;
    const ink =
      Math.abs(brightnessOf(sign.ink) - (n ? 0.2 : 0.75)) > 0.3 ? sign.ink : n ? [236, 232, 222] : [30, 30, 32];
    drawLookColours(out, sign, x, head3, deep, x1_2 * 0.82, head2 * 0.72, {
      ink,
      raised: 0.045,
      lit: random.chance(0.35) ? 'halo' : 'none',
    });
    return;
  }
  const m = sign.style === 'box';
  const deep2 = deep + (m ? 0.2 : 0.055);
  const g = m ? 0.03 : 0.05;
  const pen = out
    .use({
      surface: m ? 'steel.painted' : 'wood.painted',
      tint: m ? [176, 178, 178] : scale(sign.board, 0.72),
      wear: look.wear,
    })
    .pen('solid', {
      shadow: 'near',
    });
  if (!p) {
    pen.surface('paint.gloss', look.wear).tint(...sign.board);
    wallQuad(pen, x0, x1, foot, head, deep2);
  } else {
    drawLedge(pen, x0, x1, foot, head, deep, deep2 - 0.012);
    if (m) {
      const pen2 = out.pen('glow', {
        shadow: 'none',
      });
      pen2.tint(...sign.board).data(0.03, 0.1 * (1 - 0.6 * brightnessOf(sign.board)), 0.01, random());
      wallQuad(pen2, x0 + g, x1 - g, foot + g, head - g, deep2 - 0.006);
      for (const [x0_2, x1_2, foot2, head2] of [
        [x0, x1, foot, foot + g],
        [x0, x1, head - g, head],
        [x0, x0 + g, foot + g, head - g],
        [x1 - g, x1, foot + g, head - g],
      ]) {
        wallQuad(pen, x0_2, x1_2, foot2, head2, deep2);
      }
    } else {
      const pen2 = out
        .use({
          surface: 'paint.gloss',
          tint: sign.board,
          wear: look.wear,
        })
        .pen('solid', {
          shadow: 'none',
        });
      wallQuad(pen2, x0 + g, x1 - g, foot + g, head - g, deep2 - 0.01);
      for (const [x0_2, x1_2, foot2, head2] of [
        [x0, x1, foot, foot + g],
        [x0, x1, head - g, head],
        [x0, x0 + g, foot + g, head - g],
        [x1 - g, x1, foot + g, head - g],
      ]) {
        drawLedge(pen, x0_2, x1_2, foot2, head2, deep2 - 0.012, deep2 + 0.012);
      }
    }
  }
  drawLookColours(
    out,
    p
      ? sign
      : {
          ...sign,
          line: '',
        },
    x,
    head3,
    p ? deep2 - 0.006 : deep2 + 0.006,
    x1_2 * 0.86,
    head2 * 0.66,
    {
      ink: inkOf(sign.ink, sign.board),
      lit: m ? 'box' : 'none',
      raised: m ? 0.004 : 0.014,
    },
  );
}
export function drawLookColours3(out, look, awning2, x0, x1, y) {
  const width = x1 - x0;
  const x = (x0 + x1) / 2;
  const out2 = out.use({
    surface: 'canvas',
    tint: awning2.colour,
    wear: 0.25 + look.wear * 0.5,
  });
  if (awning2.kind === 'cloth') {
    awning(out2, x, y, width, awning2.deep, awning2.drop, {
      valance: awning2.valance,
      sides: false,
      stripe: awning2.stripe,
    });
    if (awning2.text) {
      drawLookColours(
        out,
        {
          ...lookColoursOf(look),
          line: '',
        },
        x,
        y - awning2.drop - awning2.valance * 0.52,
        awning2.deep + 0.004 + out.lod * 0.006,
        width * 0.8,
        awning2.valance * 0.62,
        {
          ink: inkOf(look.sign.ink, awning2.colour),
          raised: 0.002,
        },
      );
    }
    if (out.lod > 0) {
      return;
    }
    const out3 = out.use({
      surface: 'steel.painted',
      tint: [60, 62, 62],
    });
    for (const e of [x0 + 0.06, x1 - 0.06]) {
      out3.tube(
        [
          [e, y - awning2.drop - 0.3, 0.02],
          [e, y - awning2.drop - 0.02, awning2.deep - 0.03],
        ],
        0.011,
        4,
      );
    }
    out3.tube(
      [
        [x0, y - awning2.drop - 0.03, awning2.deep - 0.03],
        [x1, y - awning2.drop - 0.03, awning2.deep - 0.03],
      ],
      0.014,
      5,
    );
  } else if (awning2.kind === 'vinyl') {
    drawLookColours4(out, look, awning2, x0, x1, y);
  } else if (awning2.kind === 'metal') {
    const out2 = out.use({
      surface: 'steel.painted',
      tint: awning2.colour,
      wear: 0.6,
    });
    out2.box(x, y, awning2.deep / 2, width, 0.16, awning2.deep, ['back']);
    if (out.lod > 0) {
      return;
    }
    out2
      .use({
        surface: 'steel.galvanised',
        wear: 0.7,
      })
      .face([
        [x0 + 0.05, y - 0.004, 0.02],
        [x1 - 0.05, y - 0.004, 0.02],
        [x1 - 0.05, y - 0.004, awning2.deep - 0.05],
        [x0 + 0.05, y - 0.004, awning2.deep - 0.05],
      ]);
    for (let i = 0, i2 = Math.max(2, Math.round(width / 2.6)); i < i2; i++) {
      const s = x0 + 0.25 + ((width - 0.5) * i) / (i2 - 1);
      out2.tube(
        [
          [s, y + 0.16, awning2.deep - 0.2],
          [s, y + 1.25, 0.02],
        ],
        0.016,
        5,
      );
    }
  } else {
    drawLookColours5(out, look, awning2, x, y);
  }
}
function drawLookColours4(out, sources, awning, x0, x1, y) {
  const out2 = out.use({
    surface: 'canvas',
    tint: awning.colour,
    wear: 0.3 + sources.wear * 0.5,
    gloss: 0.35,
  });
  const y2 = y - awning.drop;
  const y3 = y2 - awning.valance;
  const deep = awning.deep;
  const list =
    out.lod === 0
      ? [
          [0, y],
          [deep * 0.62, y - awning.drop * 0.42],
          [deep * 0.86, y - awning.drop * 0.68],
          [deep, y2],
          [deep, y3],
        ]
      : [
          [0, y],
          [deep, y2],
          [deep, y3],
        ];
  const pen = out2.pen('solid');
  for (let i = 0; i + 1 < list.length; i++) {
    const [t, n] = list[i];
    const [a, o] = list[i + 1];
    drawQuad(pen, [x0, o, a], [x1, o, a], [x1, n, t], [x0, n, t]);
  }
  for (const [e, t] of [
    [-1, x0],
    [1, x1],
  ]) {
    const from = list.map(([e, n]) => [t, n, e]);
    from.push([t, y3, 0]);
    out2.face(e < 0 ? from : from.reverse());
  }
  pen.shade(0.4);
  drawQuad(pen, [x0, y3 + 0.03, 0], [x1, y3 + 0.03, 0], [x1, y3 + 0.03, deep - 0.01], [x0, y3 + 0.03, deep - 0.01]);
  const ink = inkOf(sources.sign.ink, awning.colour);
  const x1_2 = x1 - x0;
  const x = (x0 + x1) / 2;
  if (awning.stripe) {
    const pen = out
      .use({
        surface: 'canvas',
        tint: awning.stripe,
        wear: 0.4,
      })
      .pen('solid', {
        shadow: 'none',
      });
    wallQuad(pen, x0, x1, y3 + 0.03, y3 + 0.075, deep + 0.003);
  }
  if (awning.text) {
    drawLookColours(
      out,
      out.lod
        ? {
            ...lookColoursOf(sources),
            line: '',
          }
        : lookColoursOf(sources),
      x,
      y3 + awning.valance * 0.54,
      deep + 0.005 + out.lod * 0.006,
      x1_2 * 0.88,
      awning.valance * (sources.sign.style === 'awning' ? 0.74 : 0.55),
      {
        ink,
        raised: 0.002,
      },
    );
  }
}
function drawLookColours5(out, look, awning, x, y) {
  const a = 1.05;
  const deep = awning.deep;
  const out2 = out.use({
    surface: 'canvas',
    tint: awning.colour,
    wear: 0.3,
  });
  const c = out.lod === 0 ? 8 : 3;
  const l = 0.42;
  const y2 = y - l;
  const fn = (e) => {
    const t = (e / c) * Math.PI;
    return [x - Math.cos(t) * a, y2 + Math.sin(t) * l];
  };
  const pen = out2.pen('solid');
  for (let i = 0; i < c; i++) {
    const [n, r] = fn(i);
    const [i2, a] = fn(i + 1);
    drawQuad(pen, [n, r, 0], [n, r, deep], [i2, a, deep], [i2, a, 0]);
    if (out.lod === 0) {
      pen.shade(0.45);
      drawQuad(pen, [i2, a - 0.012, 0], [i2, a - 0.012, deep], [n, r - 0.012, deep], [n, r - 0.012, 0]);
      pen.shade(1);
    }
  }
  for (const e of [-1, 1]) {
    const x2 = x + e * a;
    const from = [
      [x2, y2 - awning.valance, deep],
      [x2, y2 - awning.valance, 0],
      [x2, y2, 0],
      [x2, y2, deep],
    ];
    out2.face(e > 0 ? from : from.reverse());
  }
  out2.face([
    [x - a, y2 - awning.valance, deep],
    [x + a, y2 - awning.valance, deep],
    ...Array.from(
      {
        length: c + 1,
      },
      (_, index) => {
        const [n, r] = fn(c - index);
        return [n, r, deep];
      },
    ),
  ]);
  if (out.lod > 0) {
    return;
  }
  const out3 = out.use({
    surface: 'bronze',
    wear: 0.3,
  });
  for (const e of [-1, 1]) {
    out3.tube(
      [
        [x + e * 1.01, -0.2, deep - 0.06],
        [x + e * 1.01, y2, deep - 0.06],
      ],
      0.028,
      8,
    );
  }
  drawLookColours(
    out,
    {
      ...look.sign,
      line: '',
    },
    x,
    y2 + 0.02,
    deep + 0.004,
    a * 1.3,
    0.2,
    {
      ink: inkOf(look.sign.ink, awning.colour),
      raised: 0.002,
    },
  );
}
export function drawLookColours6(out, gate, x0, x1, foot, head, z, wear, draw) {
  if (gate === 'none') {
    return;
  }
  const l = draw.between(132, 186);
  const u = {
    surface: 'steel.painted',
    tint: [l, l * draw.between(0.98, 1.02), l * draw.between(0.95, 1.02)],
    wear: 0.35 + wear * 0.5,
  };
  const pen = out.use(u).pen('solid', {
    shadow: 'near',
  });
  const f = 0.3;
  const foot2 =
    gate === 'up' ? head - f - 0.07 : gate === 'half' ? foot + (head - foot) * draw.between(0.3, 0.55) : foot;
  drawLedge(pen, x0, x1, head - f, head - 0.012, z, z + 0.27);
  if (out.lod > 0) {
    if (gate !== 'up') {
      wallQuad(pen, x0, x1, foot2, head - f, z + 0.06);
    }
    return;
  }
  for (const x0_2 of [x0, x1 - 0.06]) {
    drawLedge(pen, x0_2, x0_2 + 0.06, foot, head - f, z, z + 0.1, {
      over: false,
      under: false,
    });
  }
  if (gate === 'up') {
    drawLedge(pen, x0 + 0.07, x1 - 0.07, foot2, head - f, z + 0.03, z + 0.07, {
      ends: false,
      over: false,
    });
    return;
  }
  const head2 = head - f;
  const h = Math.max(1, Math.round((head2 - foot2) / 0.115));
  const g = (head2 - foot2) / h;
  const x0_2 = x0 + 0.06;
  const x1_2 = x1 - 0.06;
  for (let i = 0; i < h; i++) {
    const foot = foot2 + i * g;
    pen.shade(1);
    drawQuad(
      pen,
      [x0_2, foot, z + 0.06],
      [x1_2, foot, z + 0.06],
      [x1_2, foot + g * 0.78, z + 0.052],
      [x0_2, foot + g * 0.78, z + 0.052],
    );
    pen.shade(0.76);
    drawQuad(
      pen,
      [x0_2, foot + g * 0.78, z + 0.052],
      [x1_2, foot + g * 0.78, z + 0.052],
      [x1_2, foot + g, z + 0.06],
      [x0_2, foot + g, z + 0.06],
    );
  }
  pen.shade(1);
  drawLedge(pen, x0_2, x1_2, foot2, foot2 + 0.07, z + 0.03, z + 0.085, {
    ends: false,
  });
}
export function drawLookColours7(out, sign, x, r, random) {
  const a = random.between(0.7, 0.95);
  const o = a * random.between(2, 2.7);
  const s = 0.32;
  const pen = out
    .use({
      surface: 'cloth',
      tint: sign.board,
      wear: 0.15,
    })
    .pen('solid', {
      shadow: 'near',
    });
  const l = out.lod === 0 ? 6 : 1;
  const u = random.between(0.01, 0.05);
  const random2 = random() * 6;
  const fn = (e) => [s + (a * e) / l, Math.sin(random2 + (e / l) * 3.4) * u];
  for (let i = 0; i < l; i++) {
    const [t, i2] = fn(i);
    const [a, l] = fn(i + 1);
    const fn2 = (e) => (e - s) * 0.22;
    drawQuad(
      pen,
      [x + i2, r - o + fn2(t), t],
      [x + l, r - o + fn2(a), a],
      [x + l, r + fn2(a), a],
      [x + i2, r + fn2(t), t],
    );
    drawQuad(
      pen,
      [x + l - 0.003, r - o + fn2(a), a],
      [x + i2 - 0.003, r - o + fn2(t), t],
      [x + i2 - 0.003, r + fn2(t), t],
      [x + l - 0.003, r + fn2(a), a],
    );
  }
  for (const i of [1, -1]) {
    drawLookColours(
      out.at(x, r - o / 2 + a * 0.11, s + a / 2, (-i * Math.PI) / 2),
      {
        ...sign,
        line: '',
      },
      0,
      0,
      0.06,
      a * 0.74,
      o * 0.8,
      {
        raised: 0.001,
      },
    );
  }
  if (!(out.lod > 0)) {
    out
      .use({
        surface: 'iron.painted',
      })
      .tube(
        [
          [x, r - 0.07, 0],
          [x, r + 0.02 + (a + 0.08) * 0.22, s + a + 0.1],
        ],
        0.018,
        6,
      );
  }
}
function drawLookColours8(out, sign, x, signTop, depth, height, random) {
  const z = 0.14 + depth / 2;
  const out2 = out.use({
    surface: 'steel.painted',
    tint: scale(sign.board, 0.55),
    wear: 0.6,
  });
  const l = 0.1 * (1 - 0.6 * brightnessOf(sign.board));
  const random2 = random();
  if (out.lod === 0) {
    for (const e of [0.25, height - 0.25]) {
      out2
        .use({
          surface: 'iron.painted',
        })
        .box(x, signTop - e, 0.08, 0.05, 0.05, 0.16);
    }
  }
  out2.box(x, signTop - height, z, 0.2, height, depth);
  for (const o of [1, -1]) {
    const out2 = out.at(x, signTop - height / 2, z, (-o * Math.PI) / 2);
    const pen = out2
      .pen('glow', {
        shadow: 'none',
      })
      .tint(...sign.board)
      .data(0.03, l, 0, random2);
    wallQuad(pen, -depth / 2 + 0.03, depth / 2 - 0.03, -height / 2 + 0.03, height / 2 - 0.03, 0.10400000000000001);
    out2.sign(0, 0, 0.10800000000000001, depth * 0.8, height * 0.9, {
      text:
        sign.chinese ||
        (sign.name.length > 9 ? sign.name.split(' ').sort((a, b) => b.length - a.length)[0] : sign.name).toUpperCase(),
      letters: sign.chinese ? 'han.sans' : /^(script|serif.fine)/.test(sign.lettering) ? 'tall.heavy' : sign.lettering,
      ink: inkOf(sign.ink, sign.board),
      board: null,
      lit: 'box',
      raised: 0.002,
    });
  }
}
export function drawLookColours9(out, sign, x, signTop, depth, height, random) {
  if (depth * 2 < height) {
    drawLookColours8(out, sign, x, signTop, depth, height, random);
    return;
  }
  const out2 = out.use({
    surface: 'iron.painted',
    tint: [26, 26, 28],
  });
  const chance = random.chance(0.3) && Math.abs(depth - height) < 0.3;
  const width = 0.05;
  const z = 0.16 + depth / 2;
  if (out.lod > 0) {
    out
      .use({
        surface: 'paint.gloss',
        tint: sign.board,
      })
      .box(x, signTop - height, z, width, height, depth);
    return;
  }
  out2.tube(
    [
      [x, signTop + 0.07, 0.01],
      [x, signTop + 0.07, depth + 0.2],
    ],
    0.013,
    5,
  );
  out2.box(x, signTop - 0.02, 0.008, 0.06, 0.2, 0.016, ['back']);
  for (const e of [-0.36, 0.36]) {
    out2.tube(
      [
        [x, signTop + 0.07, z + e * depth],
        [x, signTop - 0.01, z + e * depth],
      ],
      0.006,
      4,
    );
  }
  const out3 = out.use({
    surface: 'paint.gloss',
    tint: sign.board,
    wear: 0.35,
  });
  const out4 = out.at(x, signTop - height / 2, z, -Math.PI / 2);
  if (chance) {
    const depth2 = Math.min(depth, height) / 2;
    for (const t of [1, -1]) {
      const from = Array.from(
        {
          length: 20,
        },
        (_, index) => {
          const s = (index / 20) * Math.PI * 2;
          return [x + (t * width) / 2, signTop - height / 2 + Math.sin(s) * depth2, z + Math.cos(s) * depth2 * -t];
        },
      );
      out3.face(from);
    }
    const pen = out3
      .use({
        tint: scale(sign.board, 0.6),
      })
      .pen('solid', {
        shadow: 'near',
      });
    for (let i = 0; i < 20; i++) {
      const i2 = (i / 20) * Math.PI * 2;
      const s = ((i + 1) / 20) * Math.PI * 2;
      const fn = (t, i) => [x + (i * width) / 2, signTop - height / 2 + Math.sin(t) * depth2, z + Math.cos(t) * depth2];
      drawQuad(pen, fn(i2, -1), fn(i2, 1), fn(s, 1), fn(s, -1));
    }
  } else {
    out3.box(x, signTop - height, z, width, height, depth);
  }
  const sign2 = {
    ...sign,
    line: '',
  };
  const m = chance ? 0.66 : 0.84;
  drawLookColours(out4, sign2, 0, 0, 0.026000000000000002, depth * m, height * 0.6, {
    raised: 0.002,
  });
  drawLookColours(
    out.at(x, signTop - height / 2, z, Math.PI / 2),
    sign2,
    0,
    0,
    0.026000000000000002,
    depth * m,
    height * 0.6,
    {
      raised: 0.002,
    },
  );
}
export function yawOfFrame(out) {
  const origin = out.where(0, 0, 0);
  const ahead = out.where(0, 0, 1);
  return Math.atan2(ahead[0] - origin[0], -(ahead[2] - origin[2]));
}
