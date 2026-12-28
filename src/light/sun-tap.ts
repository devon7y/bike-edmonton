// @ts-nocheck
import { Break, Fn, If, Loop, bool, float, floor, int, max, step, texture, vec2, vec3, vec4 } from 'three/tsl';
import { swizzlesValue, xyz } from '../core/swizzles.ts';

const sunTapNumber = 0.0052;
const sunTapNumber2 = 40;
const sunTapNumber3 = 48;
const sunTapNumber4 = 0.3;
const sunTapList = [
  [0, 0],
  [-2, -2],
  [2, -2],
  [-2, 2],
  [2, 2],
];
const sunTapNumber5 = 0.05;
const sunTapNumber6 = 0.22;
const sunTapNumber7 = 1;
const sunTapNumber8 = 2.399963;
function sunTapOf(name, type, n, fn) {
  return Fn((e) => fn(...e)).setLayout({
    name,
    type,
    inputs: Object.entries(n).map(([name, type]) => ({
      name,
      type,
    })),
  });
}
export function makeSunTap(maps) {
  const { count, size } = maps;
  const count2 = count - 1;
  const count3 = Math.min(count2, count > 2 ? 2 : count2);
  const fn = (t, n) => {
    const gather = texture(maps.depth, t).depth(n).gather();
    return maps.reversed ? gather : gather.oneMinus();
  };
  const fn2 = sunTapOf(
    'sunTap',
    'vec4',
    {
      st: 'vec2',
      plane: 'vec3',
      layer: 'int',
      low: 'float',
      high: 'float',
      aside: 'vec2',
      moves: 'bool',
    },
    (points, r, i, o, s, c, l) => {
      const floor2 = floor(points).toVar();
      const points2 = points.sub(floor2).toVar();
      const frame = points2.oneMinus().toVar();
      const p = floor2.add(1).div(size).toVar();
      const deep = fn(p, i).toVar();
      If(l, () => {
        deep.assign(deep.max(fn(p.add(c), i.add(count))));
      });
      const h = floor2.dot(r.xy).add(r.z);
      const deep2 = deep.sub(vec4(r.y, r.x.add(r.y), r.x, 0).add(h)).toVar();
      const step2 = step(deep2, vec4(s)).toVar();
      const step3 = step(vec4(o), deep2).mul(step2).toVar();
      const vec4_2 = vec4(frame.x, points2.x, points2.x, frame.x).mul(vec4(points2.yy, frame.yy)).toVar();
      const step4 = step3.mul(vec4_2).toVar();
      return vec4(step4.dot(vec4(1)), step3.dot(vec4(1)), step4.dot(deep2), step2.oneMinus().dot(vec4_2));
    },
  );
  const fn3 = (t, r, i) => {
    const element = maps.place.element(i).toVar();
    const element2 = maps.plan.element(i).toVar();
    const element3 = maps.shift.element(i).toVar();
    const st = vec2(t.x, t.y.negate()).mul(element.w).add(element3.xy).mul(size).sub(0.5).toVar();
    const per = float(1).div(element2.w).toVar();
    const vec2_2 = vec2(r.x, r.y.negate()).mul(element2.x.mul(per)).toVar();
    return {
      st,
      per,
      plane: vec3(vec2_2, float(1).sub(element.z.sub(t.z).mul(per)).sub(st.dot(vec2_2))).toVar(),
      texel: element2.x,
      range: element2.w,
      aside: element3.zw.sub(element3.xy).toVar(),
    };
  };
  const fn4 = sunTapOf(
    'sunLook',
    'vec4',
    {
      at: 'vec3',
      slope: 'vec2',
      layer: 'int',
      low: 'float',
      high: 'float',
      r: 'float',
      turn: 'float',
      n: 'int',
      close: 'bool',
      moves: 'bool',
    },
    (e, t, n, r, i, shown, grid, end, u, d) => {
      const { st, per, plane, texel, range, aside } = fn3(e, t, n);
      const vec4_2 = vec4(0).toVar();
      const y = r.mul(per).toVar();
      const b = i.mul(per).toVar();
      const x = shown.div(texel).toVar();
      const S = float(1).div(float(end)).toVar();
      const vec2_2 = vec2(grid.cos(), grid.sin().negate()).toVar();
      Loop(
        {
          start: int(0),
          end,
          type: 'int',
        },
        ({ i }) => {
          const float2 = float(i).toVar();
          const float3 = float2
            .add(grid.mul(0.7).add(float2.mul(0.38)).fract())
            .mul(S)
            .toVar();
          If(u, () => {
            float3.mulAssign(float2.add(0.5).mul(S));
          });
          vec4_2.addAssign(fn2(st.add(vec2_2.mul(float3.sqrt().mul(x))), plane, n, y, b, aside, d));
          vec2_2.assign(
            vec2(
              vec2_2.x.mul(Math.cos(sunTapNumber8)).add(vec2_2.y.mul(Math.sin(sunTapNumber8))),
              vec2_2.y.mul(Math.cos(sunTapNumber8)).sub(vec2_2.x.mul(Math.sin(sunTapNumber8))),
            ),
          );
        },
      );
      return vec4_2.mul(vec4(1, 1, range, 1));
    },
  );
  const fn5 = (n, r, deep, a, o, s, l, u) => {
    const int2 =
      count > 3
        ? int(step(sunTapNumber5, s))
            .add(int(step(sunTapNumber6, s)))
            .add(int(step(sunTapNumber7, s)))
        : int(step(sunTapNumber6, s));
    const f = deep.max(int2).toVar();
    const p = a.add(maps.plan.element(f).x.mul(0.6));
    return fn4(n, r, f, p, o, s, l, int(maps.read), bool(false), u ? f.lessThan(int(maps.moving)) : bool(false)).xw.div(
      maps.read,
    );
  };
  const fn6 = sunTapOf(
    'sunSeen',
    'vec2',
    {
      at: 'vec3',
      normal: 'vec3',
      away: 'float',
      grain: 'float',
    },
    (n, a, u, d) => {
      const f = d.mul(2 * Math.PI).toVar();
      const int2 = int(count).toVar();
      Loop(
        {
          start: int(0),
          end: int(count),
          type: 'int',
        },
        ({ i }) => {
          const element = maps.place.element(i);
          const element2 = maps.plan.element(i).toVar();
          const max2 = max(n.x.sub(element.x).abs(), n.y.sub(element.y).abs());
          If(
            max2
              .lessThan(element2.y.mul(d.mul(-0.14).add(0.97)).sub(sunTapNumber4))
              .and(u.lessThan(element2.z.mul(d.mul(-0.14).add(1)))),
            () => {
              int2.assign(i);
              Break();
            },
          );
        },
      );
      const float2 = float(1).toVar();
      const deep = float(0).toVar();
      If(int2.lessThan(count), () => {
        const x = maps.plan.element(int2).x.toVar();
        const max2 = max(a.z.abs(), 0.07).mul(step(0, a.z).mul(2).sub(1));
        const g = vec2(a.x, a.y).div(max2).negate().toVar();
        const _ = g.length().toVar();
        const v = x
          .mul(_.mul(0.12).add(0.35))
          .add(0.006)
          .add(maps.steps ? maps.plan.element(int2).w.mul(0.8 / maps.steps) : 0)
          .toVar();
        const y = g.mul(float(3).div(max(_, 3))).toVar();
        const float3 = (
          count > 3 ? int2.equal(count2).select(v.add(x), float(sunTapNumber2)) : float(sunTapNumber2)
        ).toVar();
        const x2 = maps.plan.element(int(count2)).x.toVar();
        const float4 = float(0).toVar();
        const fn = () => {
          const { st, per, plane, range, aside } = fn3(n, y, int(count2));
          const float5 = float3.mul(per).toVar();
          const vec4_2 = vec4(0).toVar();
          for (const [t, n] of sunTapList) {
            vec4_2.addAssign(fn2(st.add(vec2(t, -n)), plane, int(count2), float5, float(2), aside, bool(false)));
          }
          If(vec4_2.x.greaterThan(0.0001), () => {
            const e = vec4_2.z.div(vec4_2.x).mul(range).toVar();
            const max2 = max(e.mul(sunTapNumber), 0.12).toVar();
            If(vec4_2.y.greaterThan(sunTapList.length * 4 - 0.5).and(max2.lessThan(x2.mul(2))), () => {
              float2.assign(0);
            }).Else(() => {
              const e = fn5(n, y, int(count3), v, float3, max2, f, null).toVar();
              deep.assign(max2);
              float2.subAssign(e.y);
              float4.assign(e.x.div(max(e.y.oneMinus(), 0.01)).clamp(0, 1));
            });
          });
        };
        if (!maps.lows) {
          fn();
        } else {
          const element = maps.place.element(int(count2)).toVar();
          const [i, a] = [0, 0].map(() => float(0).toVar());
          const lows = maps
            .lows(
              vec2(n.x, n.y.negate())
                .mul(element.w)
                .add(maps.shift.element(int(count2)).xy),
            )
            .mul(maps.plan.element(int(count2)).w)
            .toVar();
          const s = y.x.abs().add(y.y.abs()).mul(x2).mul(7);
          const z = element.z.sub(n.z).toVar();
          a.assign(z.sub(lows.x).add(s));
          i.assign(z.sub(lows.y).sub(s));
          If(a.greaterThan(float3), () => {
            If(i.greaterThan(float3).and(a.mul(sunTapNumber).lessThan(x2.mul(2))), () => {
              float2.assign(0);
            }).Else(fn);
          });
        }
        const w = float2.greaterThan(0.004);
        If(count > 3 ? w.and(int2.lessThan(count2)) : w, () => {
          const t = int2.lessThan(int(maps.moving)).toVar();
          const r = fn4(
            n,
            g,
            int2,
            v,
            float(sunTapNumber3),
            max(x.mul(1.5), sunTapNumber2 * sunTapNumber),
            f.add(2.1),
            int(maps.seek),
            bool(true),
            t,
          ).toVar();
          If(r.y.greaterThan(maps.seek * 4 - 0.5), () => {
            float2.assign(0);
          })
            .ElseIf(r.y.greaterThan(0.5), () => {
              const max2 = max(r.z.div(r.x.max(0.0001)).mul(sunTapNumber), x.mul(1.1)).toVar();
              const a = fn5(n, g, int2, v, float(sunTapNumber3), max2, f.add(3.4), t).toVar();
              deep.assign(deep.max(max2));
              const y = a.y.oneMinus().toVar();
              const max3 = max(r.x.div(max(float(maps.seek).sub(r.w), 0.02)).clamp(0, 1), float4);
              float2.mulAssign(
                y
                  .greaterThan(0.1)
                  .select(a.x.div(max(y, 0.1)).clamp(0, 1), max3)
                  .oneMinus(),
              );
            })
            .Else(() => {
              float2.mulAssign(float4.mul(step(maps.seek * 0.9, r.w)).oneMinus());
            });
        });
        float2.assign(float2.clamp(0, 1));
      });
      return vec2(float2, int2.lessThan(count).select(deep.add(1), float(0)));
    },
  );
  return (e, t, n) => fn6(e, t, n, xyz.add(swizzlesValue.mul(0.018634)).fract());
}
