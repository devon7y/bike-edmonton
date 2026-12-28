// @ts-nocheck
import { Fn, abs, float, floor, max, mix, mod, smoothstep, step, vec2, vec4 } from 'three/tsl';
import { made } from '../bike/parts.ts';

export const figureInputsList = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
const figureInputsNumber = 0.0136;
const figureInputsNumber2 = 0.0296;
const figureInputsNumber3 = 0.00176;
const figureInputsNumber4 = 0.09;
const figureInputsNumber5 = -0.0272;
const figureInputsNumber6 = -0.0054;
const figureInputsNumber7 = -0.0028;
const figureInputsValue = [
  [0.0137, 0.0118, 0.0137, 0.0056],
  [0.0137, 0.0101, 0.0158, 0.0076],
  [0.0144, 0.0094, 0.016, 0.0118],
  [0.0185, 0.0118, 0.0185, 0.0076],
  [0.0209, 0.0118, 0.0209, 0.0076],
  [0.0233, 0.0118, 0.0233, 0.0076],
  [0.0185, 0.0076, 0.0233, 0.0076],
  [0.0253, 0.0126, 0.0275, 0.0056],
  [0.0297, 0.0118, 0.0297, 0.0056],
  [0.0327, 0.0118, 0.0327, 0.0076],
  [0.0297, 0.0076, 0.0327, 0.0076],
];
export const figureInputsOf = (xyz) => {
  const [, t, n] = made.normal;
  const [x, y, z] = made.at;
  return vec2(xyz.x.sub(x), xyz.z.sub(z).mul(t).sub(xyz.y.sub(y).mul(n)));
};
const makeFigureInputs = (name, t) => ({
  name,
  type: 'float',
  inputs: Object.entries(t).map(([name, type]) => ({
    name,
    type,
  })),
});
const setLayout = Fn(([points, depth, n, r]) => {
  const zw = depth.zw.sub(depth.xy);
  const points2 = points.sub(depth.xy);
  const o = points2.dot(zw).div(zw.dot(zw)).clamp(0, 1);
  const s = points2.sub(zw.mul(o)).length();
  return s.add(n).div(r).add(0.5).clamp(0, 1).sub(s.sub(n).div(r).add(0.5).clamp(0, 1));
}).setLayout(
  makeFigureInputs('glassStroke', {
    p: 'vec2',
    ends: 'vec4',
    r: 'float',
    w: 'float',
  }),
);
const setLayout2 = Fn(([e, shown, n]) => {
  const float2 = float(0).toVar();
  const i = figureInputsNumber / 2;
  const a = figureInputsNumber2 / 2;
  const o = figureInputsNumber3 * 1.25;
  [
    [-0.0046, -0.0148, 0.0046, -0.0148],
    [i, -0.0126, i, -0.0022],
    [i, o, i, 0.0126],
    [-0.0046, a, 0.0046, a],
    [-0.0068, o, -0.0068, 0.0126],
    [-0.0068, -0.0126, -0.0068, -0.0022],
    [-0.0046, 0, 0.0046, 0],
  ].forEach((i, index) => {
    float2.assign(
      max(
        float2,
        setLayout(e, vec4(...i), figureInputsNumber3, n).mul(mod(floor(shown.div(2 ** index).add(0.001)), 2)),
      ),
    );
  });
  return float2;
}).setLayout(
  makeFigureInputs('glassFigure', {
    p: 'vec2',
    bits: 'float',
    w: 'float',
  }),
);
const figureInputsOf2 = (fract, t, n, r) =>
  fract.sub(t).div(r).add(0.5).clamp(0, 1).mul(float(n).sub(fract).div(r).add(0.5).clamp(0, 1));
export const figureInputsOf3 = (e, y, z, w, i) =>
  Fn(() => {
    const float2 = float(0).toVar();
    const fn = (t) =>
      vec2(e.x.sub(t).add(e.y.sub(figureInputsNumber7).mul(figureInputsNumber4)), e.y.sub(figureInputsNumber7));
    float2.assign(max(setLayout2(fn(figureInputsNumber5), y, i), setLayout2(fn(figureInputsNumber6), z, i)));
    for (const t of figureInputsValue) {
      float2.assign(max(float2, setLayout(e, vec4(...t), 0.00042, i).mul(0.9)));
    }
    const s = e.sub(vec2(0.0252, -0.0165)).toVar();
    const abs2 = abs(s).sub(vec2(0.0098, 0.0047));
    const abs3 = abs(max(abs2.x, abs2.y));
    float2.assign(
      max(
        float2,
        abs3.add(0.0004).div(i).add(0.5).clamp(0, 1).sub(abs3.sub(0.0004).div(i).add(0.5).clamp(0, 1)).mul(0.9),
      ),
    );
    float2.assign(
      max(
        float2,
        figureInputsOf2(s.x, 0.0103, 0.0117, i)
          .mul(figureInputsOf2(s.y, -0.0018, 0.0018, i))
          .mul(0.9),
      ),
    );
    const u = s.x.add(0.0088).div(0.0044);
    const fract = u.fract().mul(0.0044);
    float2.assign(
      max(
        float2,
        figureInputsOf2(fract, 0.0004, 0.004, i)
          .mul(figureInputsOf2(s.y, -0.0033, 0.0033, i))
          .mul(step(0, u))
          .mul(step(u, 4))
          .mul(mix(float(0.9), float(0.03), step(3, u))),
      ),
    );
    const f = e.x.add(0.0378).div(0.0063).toVar();
    const fract2 = f.fract().mul(0.0063);
    float2.assign(
      max(
        float2,
        figureInputsOf2(fract2, 0.0006, 0.0057, i)
          .mul(figureInputsOf2(e.y, 0.0217, 0.0243, i))
          .mul(step(0, f))
          .mul(step(f, 12))
          .mul(mix(float(0.05), float(0.95), step(floor(f).add(0.5), w))),
      ),
    );
    return float2;
  })();
export const figureInputsOf4 = (e, sqrt) =>
  Fn(() => {
    const float2 = float(0).toVar();
    for (const [r, i, a, o] of [
      [0.021, 0.009, 0.5, 1],
      [-0.034, 0.014, -0.3, 0.7],
      [0.006, -0.021, 0.9, 0.55],
      [0.034, -0.004, 0.2, 0.45],
    ]) {
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const l = e.sub(vec2(r, i));
      const vec2_2 = vec2(
        l.x.mul(cos).add(l.y.mul(sin)).div(0.0062),
        l.y.mul(cos).sub(l.x.mul(sin)).div(0.0086),
      ).toVar();
      const d = vec2_2.length();
      const sin2 = vec2_2.add(vec2(0.1, 0.35)).length().mul(62).add(vec2_2.x.mul(3.1).sin()).sin().mul(0.5).add(0.5);
      float2.assign(
        max(
          float2,
          smoothstep(1, 0.55, d)
            .mul(mix(float(0.55), sin2, smoothstep(0.00035, 0.00012, sqrt)))
            .mul(o),
        ),
      );
    }
    const y = e.y.add(e.x.mul(0.35));
    const sin = y.mul(2300).sin().mul(0.5).add(0.5).mul(y.mul(900).sin().mul(0.5).add(0.5));
    return max(
      float2,
      smoothstep(0.016, 0.004, abs(y.sub(0.004)))
        .mul(mix(float(0.3), sin, smoothstep(0.0011, 0.0003, sqrt)))
        .mul(0.35),
    );
  })();
