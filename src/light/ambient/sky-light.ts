// @ts-nocheck
import { If, clamp, float, max, mix, texture, texture3D, uniform, vec3, vec4 } from 'three/tsl';
import { Vector3 } from 'three/webgpu';
import { cellsNumber2, cellsNumber3 } from './cells.ts';

const skyLightNumber = 1.7;
const skyLightNumber2 = 26;
const skyLightNumber3 = cellsNumber3 * 170;
const from = Array.from(
  {
    length: 6,
  },
  () => uniform(new Vector3(0.5, 0.6, 0.8)),
);
const vector3 = uniform(new Vector3(1.5, 1.4, 1.2));
export const skyLightOf = (e) => {
  const t = e.mul(e);
  const [n, r, i, a, o, s] = from;
  return t.x
    .mul(mix(r, n, e.x.greaterThan(0).select(float(1), float(0))))
    .add(t.y.mul(mix(a, i, e.y.greaterThan(0).select(float(1), float(0)))))
    .add(t.z.mul(mix(s, o, e.z.greaterThan(0).select(float(1), float(0)))));
};
let field = null;
export const skyLightOf2 = (points) => {
  if (!field) {
    return float(0.4);
  }
  const points2 = points.sub(field.corner.xy).mul(field.corner.z);
  const n = points2.sub(0.5).abs();
  return mix(
    float(0.4),
    texture(field.wide, points2).level(float(0)).w,
    max(n.x, n.y).smoothstep(0.44, 0.49).oneMinus().mul(field.corner.w),
  );
};
export function doSkyLight(from2, sunColour, y) {
  from2.forEach((e, index) => from[index].value.set(e.r, e.g, e.b));
  vector3.value.set(sunColour.r, sunColour.g, sunColour.b).multiplyScalar(Math.max(0, y));
}
export function makeSkyLight() {
  const e = from[2].mul(0.35).add(vector3.mul(0.3)).mul(0.15);
  return {
    height: float(1000),
    on: (t) => skyLightOf(t).add(e.mul(t.y.mul(-0.35).add(0.85))),
    from: (t) => mix(e.mul(1.3 / Math.PI), skyLightOf(t).mul(1 / Math.PI), t.y.smoothstep(-0.25, 0.25)),
    open: (e) => e.y.smoothstep(-0.05, 0.2),
  };
}
export function makeSkyLight2(field2) {
  field = field2;
  const texture3D2 = texture3D(field2.mean);
  const texture3D3 = texture3D(field2.lean);
  const texture2 = texture(field2.wide);
  const fn = (t) => texture2.sample(t.xz.sub(field2.corner.xy).mul(field2.corner.z)).level(float(0));
  return {
    sun(t) {
      const n = fn(t);
      const r = t.xz.sub(field2.corner.xy).mul(field2.corner.z).sub(0.5).abs();
      return mix(
        t.y.add(1.5).sub(n.z).smoothstep(-2.5, 2.5),
        float(1),
        max(r.x, r.y).smoothstep(0.46, 0.5).max(field2.corner.w.oneMinus()),
      );
    },
    at(x, y, z) {
      const x2 = x.add(y.mul(skyLightNumber)).toVar();
      const c = fn(x2).toVar();
      const y2 = x2.y.sub(c.x).toVar();
      const sqrt = max(y2.div(cellsNumber3).sub(1), 0).sqrt().add(0.5).clamp(0.5, 13.5).toVar();
      const d = x2.xz.div(cellsNumber2).toVar();
      const edges = field2.edges;
      const p = x2.x.sub(edges.x).min(edges.z.sub(x2.x)).min(x2.z.sub(edges.y)).min(edges.w.sub(x2.z));
      const z2 = z ? z.oneMinus() : float(1);
      const h = p
        .smoothstep(0, skyLightNumber2)
        .mul(y2.smoothstep(skyLightNumber3 * 0.75, skyLightNumber3).oneMinus())
        .mul(z2)
        .toVar();
      const fn2 = (e) =>
        texture3D3
          .sample(vec3(d, sqrt.div(42).add(e / 3)))
          .level(float(0))
          .mul(510 / 254)
          .sub(256 / 254);
      const vec4_2 = vec4(0).toVar();
      const vec4_3 = vec4(0).toVar();
      const vec4_4 = vec4(0).toVar();
      const vec4_5 = vec4(0).toVar();
      If(h.greaterThan(0), () => {
        vec4_2.assign(texture3D2.sample(vec3(d, sqrt.div(14))).level(float(0)));
        vec4_3.assign(fn2(0));
        vec4_4.assign(fn2(1));
        vec4_5.assign(fn2(2));
      });
      const x3 = x2.xz.sub(field2.corner.xy).mul(field2.corner.z).sub(0.5).abs();
      const S = max(x3.x, x3.y).smoothstep(0.44, 0.49).oneMinus().mul(field2.corner.w);
      const mix2 = mix(
        float(1),
        mix(float(0.7), mix(c.w, float(1), y2.div(max(c.y.sub(c.x), 3)).smoothstep(0, 1)), S),
        z2,
      ).toVar();
      const w = from[2]
        .mul(mix(float(0.35), c.w, S.mul(z2)))
        .add(vector3.mul(0.3))
        .mul(0.15)
        .toVar();
      const fn3 = (e) => vec3(vec4_3.rgb.mul(e.x).add(vec4_4.rgb.mul(e.y)).add(vec4_5.rgb.mul(e.z)));
      return {
        height: x.y.sub(c.x),
        on(e) {
          const t = vec3(
            vec4_3.rgb.mul(vec4_3.rgb).add(vec4_4.rgb.mul(vec4_4.rgb)).add(vec4_5.rgb.mul(vec4_5.rgb)).add(0.00001),
          )
            .sqrt()
            .min(0.98)
            .toVar();
          const n = fn3(e).div(t).mul(0.5).add(0.5).clamp(0, 1);
          const r = t.mul(2).add(1);
          const i = t.oneMinus().div(t.add(1));
          const rgb = vec4_2.rgb.mul(Math.PI).mul(i.add(i.oneMinus().mul(r.add(1)).mul(n.pow(r))));
          const mix3 = mix(w, from[2].add(vector3.mul(0.75)).mul(0.2), mix2);
          const s = skyLightOf(e)
            .mul(mix2)
            .add(mix3.mul(e.y.mul(-0.35).add(0.65)));
          return mix(s, rgb, h);
        },
        from(e) {
          const rgb = vec4_2.rgb.mul(fn3(e).mul(2.2).add(1).max(0.12));
          const mix3 = mix(
            w.mul(1 / Math.PI).mul(1.3),
            skyLightOf(e).mul(1 / Math.PI),
            mix2.mul(e.y.smoothstep(-0.25, 0.25)),
          );
          return mix(mix3, rgb, h);
        },
        open(e) {
          const w = vec4_2.w.add(
            vec4_2.w.mul(vec4_3.w.mul(e.x).add(vec4_4.w.mul(e.y)).add(vec4_5.w.mul(e.z))).mul(2.2),
          );
          const mix3 = mix2.mul(e.y.smoothstep(-0.05, 0.35));
          return clamp(mix(mix3, w, h), 0, 1);
        },
      };
    },
  };
}
