// @ts-nocheck
import workerUrl from './city-worker.ts?worker&url';
import {
  Break,
  Fn,
  If,
  Loop,
  exp,
  float,
  floor,
  fract,
  max,
  mix,
  smoothstep,
  step,
  texture,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import {
  ClampToEdgeWrapping,
  Color,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  NearestFilter,
  RGBAFormat,
  RepeatWrapping,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector4,
} from 'three/webgpu';
import { workerOf } from '../../core/worker-of.ts';
import { skyLightOf2 } from '../../light/ambient/sky-light.ts';
import '../../light/sky-colour.ts';
import { CITY_PICTURE_SIZE, cityOf } from './city.ts';
import { isPhone, workerName } from '../../core/quality.ts';
import { textureOf } from '../../core/textures.ts';
import { streetsTurn } from '../../core/turns.ts';
import { fn as fn2, fn2 as fn2_2 } from '../../light/fog.ts';

const cell = 1;
const cityPicturesNumber = 1024;
const cityPicturesNumber2 = 64;
const cityPicturesNumber3 = CITY_PICTURE_SIZE / cityPicturesNumber2;
const cityPicturesNumber4 = 4;
const cityPicturesNumber5 = 380;
let cityPicturesNumber6 = 22;
const form = cityPicturesOf5('form');
const look = cityPicturesOf5('look');
const cityPicturesValue = skyLightOf2;
const vector4 = uniform(new Vector4(0, 0, 0, 0));
const color = uniform(new Color());
export const color2 = uniform(new Color());
let night = float(0);
let sunDir = vec3(0, 1, 0);
const cityPicturesOf = (xz) => texture(form, xz.div(CITY_PICTURE_SIZE * cell)).level(float(0));
const cityPicturesOf2 = (xz) =>
  smoothstep(vector4.z, vector4.z.mul(0.8), xz.sub(vector4.xy).abs().x.max(xz.sub(vector4.xy).abs().y)).mul(
    step(1, vector4.z),
  );
const cityPicturesOf3 = (vec3_2) => {
  const fract2 = fract(vec3_2.mul(vec3(0.1031, 0.11369, 0.13787))).toVar();
  const fract3 = fract2.add(fract2.dot(fract2.yzx.add(19.19))).toVar();
  return fract(fract3.x.add(fract3.y).mul(fract3.z));
};
export const cityPicturesOf4 = (x, t, y) => {
  const r = y.max(0.002);
  const fn = (e) => floor(e).mul(t).add(fract(e).min(t));
  return fn(x.add(r.mul(0.5)))
    .sub(fn(x.sub(r.mul(0.5))))
    .div(r)
    .clamp(0, 1);
};
export const fn = Fn(([e, t, n, r]) => {
  const i = t.xz.length().max(0.04).toVar();
  const a = t.xz.div(i).toVar();
  const o = float(0.6).div(i).min(3).toVar();
  const float2 = float(0).toVar();
  const vec3_2 = vec3(e).toVar();
  const vec4_2 = vec4(0).toVar();
  const float3 = float(0).toVar();
  const float4 = float(0).toVar();
  const float5 = float(0).toVar();
  const float6 = float(1).toVar();
  If(cityPicturesOf2(e.xz).greaterThan(0.01), () => {
    float4.assign(1);
    Loop(cityPicturesNumber6, () => {
      vec3_2.assign(e.add(t.mul(o)));
      vec4_2.assign(cityPicturesOf(vec3_2.xz));
      const y = vec3_2.y.sub(vec4_2.x).toVar();
      If(vec4_2.y.lessThan(0.12).and(vec4_2.y.greaterThan(-1.2)), () => {
        const x = cityPicturesOf(vec3_2.xz.add(a.mul(1.4))).x.toVar();
        const y = vec3_2.y.add(vec4_2.y.mul(t.y).div(i));
        If(y.lessThan(x).and(o.greaterThan(2)), () => {
          float2.assign(2);
          vec4_2.x.assign(x);
          Break();
        });
      }).ElseIf(y.lessThan(0.02).and(vec4_2.y.abs().greaterThan(0.8)).and(o.greaterThan(2)), () => {
        float2.assign(mix(float(1), float(2), step(y, -1.2).max(step(0, t.y)).mul(step(vec4_2.y, 0))));
        float3.assign(step(vec4_2.y, 0));
        Break();
      });
      const r = y.div(t.y.negate().max(0.0001));
      const m = float6.div(vec4_2.y.sub(float5).abs().max(0.01)).clamp(1, 2.5);
      const h = mix(
        vec4_2.y.mul(m).max(mix(float(1.3), float(3.5), step(0.4, y).mul(step(vec4_2.y, -0.8)))),
        vec4_2.y.max(12),
        step(vec4_2.w, vec3_2.y),
      ).div(i);
      const mix2 = mix(h, h.min(r.add(0.05)).max(0.4), step(t.y, -0.0001)).toVar();
      o.addAssign(mix2);
      float6.assign(mix2.mul(i));
      float5.assign(vec4_2.y);
      If(o.greaterThan(cityPicturesNumber5).or(vec3_2.y.greaterThan(480)), () => {
        float4.assign(0);
        Break();
      });
    });
    If(float2.greaterThan(1.5).and(float6.greaterThan(1.5)), () => {
      const n = o.toVar();
      const r = o.sub(float6.div(i)).max(0).toVar();
      Loop(4, () => {
        const i = r.add(n).mul(0.5).toVar();
        const a = e.add(t.mul(i));
        If(a.y.lessThan(cityPicturesOf(a.xz).x), () => {
          n.assign(i);
        }).Else(() => {
          r.assign(i);
        });
      });
      o.assign(n);
      vec3_2.assign(e.add(t.mul(n)));
      vec4_2.assign(cityPicturesOf(vec3_2.xz.add(a.mul(1.4))));
    });
  });
  const color3 = color2
    .mul(0.09)
    .add(color.mul(0.012))
    .add(vec3(0.02, 0.014, 0.008).mul(night));
  const deep = smoothstep(110, 35, e.y)
    .mul(smoothstep(0.3, 0.02, t.y))
    .mul(cityPicturesOf2(e.xz).oneMinus());
  const g = e.y.max(1).div(t.y.negate().max(0.004)).min(60000).toVar();
  const fn = fn2(t).toVar();
  const fn3 = fn2_2(g, e.y, float(0));
  const mix2 = mix(color2.mul(0.07).add(color.mul(0.012)), fn.mul(0.7), exp(t.y.mul(7)).min(1));
  const mix3 = mix(r, mix2.mul(fn3).add(fn.mul(fn3.oneMinus())), smoothstep(0, -0.02, t.y));
  float4.mulAssign(step(vec3_2.y, vec4_2.w).mul(step(vec4_2.y, 0)));
  const smoothstep2 = smoothstep(60, 25, e.y)
    .mul(smoothstep(-0.03, -0.09, t.y))
    .mul(cityPicturesOf2(e.xz));
  const mix4 = mix(
    mix(mix3, color3, deep.max(float4)),
    color2.mul(0.006).add(vec3(0.012, 0.0085, 0.005).mul(night)),
    smoothstep2,
  ).toVar();
  const vec3_3 = vec3(mix4).toVar();
  const float7 = float(0).toVar();
  If(float2.greaterThan(0.5), () => {
    const deep = o.mul(n).add(0.09).toVar();
    If(float2.greaterThan(1.5), () => {
      const n = 0.9;
      const fn = (e, t) => cityPicturesOf(vec3_2.xz.sub(a.mul(0.6)).add(vec2(e, t))).y;
      const vec2_2 = vec2(fn(n, 0).sub(fn(-0.9, 0)), fn(0, n).sub(fn(0, -0.9))).toVar();
      const mix2 = mix(a.negate(), vec2_2.div(vec2_2.length().max(0.001)), step(0.15, vec2_2.length()))
        .normalize()
        .toVar();
      o.addAssign(vec4_2.y.div(mix2.dot(a).abs().max(0.25)).clamp(-3, 0.5).div(i));
      vec3_2.assign(e.add(t.mul(o)));
      vec4_2.x.assign(max(vec4_2.x, cityPicturesOf(vec3_2.xz.sub(mix2.mul(1.5))).x));
      const f = cityPicturesOf(vec3_2.xz.add(mix2.mul(2))).toVar();
      const level = texture(look, vec3_2.xz.add(a.mul(1.2)).div(CITY_PICTURE_SIZE * cell))
        .level(float(0))
        .toVar();
      const step2 = step(0.5, level.w).toVar();
      const fract2 = fract(level.w.mul(2)).toVar();
      const deep2 = vec3_2.y.sub(f.x).toVar();
      const x = vec4_2.x.sub(vec3_2.y).toVar();
      const shown = vec2(mix2.y, mix2.x.negate())
        .dot(vec3_2.xz.sub(floor(vec3_2.xz.div(64).add(0.5)).mul(64)))
        .toVar();
      const mix3 = mix(float(1.9), float(3), fract2);
      const mix4 = mix(float(3.2), float(3.9), fract(fract2.mul(7.3)));
      const vec2_3 = vec2(shown.div(mix3), deep2.sub(4.4).div(mix4)).toVar();
      const floor2 = floor(vec2_3).toVar();
      const vec2_4 = vec2(deep.div(mix3).div(mix2.dot(a).abs().max(0.15)), deep.div(mix4)).toVar();
      const mix5 = mix(
        cityPicturesOf4(vec2_3.x, 0.46, vec2_4.x).mul(cityPicturesOf4(vec2_3.y.add(0.78), 0.58, vec2_4.y)),
        cityPicturesOf4(vec2_3.x.mul(1.5), 0.93, vec2_4.x.mul(1.5)).mul(cityPicturesOf4(vec2_3.y, 0.8, vec2_4.y)),
        step2,
      ).toVar();
      const smoothstep2 = smoothstep(4.6, 4.2, deep2).toVar();
      const floor3 = floor(shown.div(4.7)).toVar();
      const D = cityPicturesOf3(vec3(floor3, fract2.mul(61), 5)).toVar();
      const O = cityPicturesOf4(shown.div(4.7), 0.9, deep.div(4.7))
        .mul(smoothstep(3.5, 3.2, deep2))
        .toVar();
      const mix6 = mix(mix5.mul(smoothstep(0.9, 1.3, x)), O, smoothstep2).toVar();
      const A = cityPicturesOf3(vec3(floor2, fract2.mul(91))).toVar();
      const smoothstep3 = smoothstep(-0.6, 0.6, vec3_2.y.sub(f.z)).mul(mix2.dot(sunDir.xz).max(0)).toVar();
      const M = cityPicturesValue(vec3_2.xz.add(mix2.mul(3)));
      const smoothstep4 = smoothstep(f.x, f.w.max(f.x.add(4)), vec3_2.y);
      const mix7 = mix(M.mul(0.5), float(0.5), smoothstep4.mul(smoothstep4)).add(0.05);
      const vec3_4 = vec3(0.16, 0.1, 0.052)
        .mul(exp(deep2.max(0).div(-9)))
        .mul(night);
      const P = color.mul(smoothstep3).add(color2.mul(mix7)).add(vec3_4).div(Math.PI).toVar();
      const smoothstep5 = smoothstep(0.9, 0.8, x)
        .mul(0.16)
        .add(
          smoothstep(0.25, 0, fract(vec2_3.y).sub(0.02))
            .mul(0.06)
            .mul(smoothstep(0.6, 0.2, vec2_4.y)),
        );
      const mix8 = mix(level.rgb, vec3(level.rgb.dot(vec3(0.3, 0.6, 0.1))), 0.25);
      const mix9 = mix(float(1), D.mul(0.5).add(0.25), smoothstep2);
      const mix10 = mix8
        .mul(smoothstep5.add(1))
        .mul(mix9)
        .mul(
          cityPicturesOf3(vec3(floor2.y, fract2, 3))
            .mul(0.1)
            .add(0.95),
        );
      const F = color2
        .mul(mix7)
        .mul(mix(float(0.02), float(0.17), step2))
        .add(0.002)
        .add(A.mul(A).mul(0.12).mul(P));
      const mix11 = mix(vec3(1, 0.66, 0.38), vec3(0.92, 0.9, 0.82), fract(A.mul(17)))
        .mul(fract(vec2_3.y.add(0.78)).mul(0.9).add(0.15))
        .mul(
          cityPicturesOf3(vec3(floor(vec2_3.mul(vec2(6, 1))), 7))
            .mul(0.7)
            .add(0.4),
        );
      const mix12 = mix(smoothstep(0.64, 1, A).mul(0.03), D.mul(D).mul(0.06).add(0.006), smoothstep2);
      vec3_3.assign(mix(mix10.mul(P), F.add(mix11.mul(mix12).mul(night)), mix6));
      float7.assign(x.div(deep.max(0.05)).clamp(0, 1));
    }).Else(() => {
      const smoothstep2 = smoothstep(-0.6, 0.6, vec3_2.y.sub(vec4_2.z)).mul(sunDir.y.max(0));
      const mix2 = mix(vec3(0.1, 0.1, 0.105), vec3(0.16, 0.16, 0.165), float3);
      vec3_3.assign(
        mix2
          .mul(color.mul(smoothstep2).add(color2.mul(mix(cityPicturesValue(vec3_2.xz).add(0.04), float(0.85), float3))))
          .div(Math.PI)
          .add(vec3(0.012, 0.0085, 0.005).mul(night).mul(float3.oneMinus())),
      );
      float7.assign(1);
    });
    float7.mulAssign(exp(o.div(-2600)).mul(cityPicturesOf2(vec3_2.xz)));
    vec3_3.assign(mix(mix4, vec3_3, float7));
  });
  return vec4(vec3_3, float7);
});
function cityPicturesOf5(e) {
  const dataTexture =
    e === 'form'
      ? new DataTexture(
          new Uint16Array(CITY_PICTURE_SIZE * CITY_PICTURE_SIZE * 4),
          CITY_PICTURE_SIZE,
          CITY_PICTURE_SIZE,
          RGBAFormat,
          HalfFloatType,
        )
      : new DataTexture(
          new Uint8Array(CITY_PICTURE_SIZE * CITY_PICTURE_SIZE * 4),
          CITY_PICTURE_SIZE,
          CITY_PICTURE_SIZE,
          RGBAFormat,
          UnsignedByteType,
        );
  dataTexture.name = 'city.' + e;
  dataTexture.wrapS = dataTexture.wrapT = RepeatWrapping;
  dataTexture.magFilter = dataTexture.minFilter = e === 'form' ? LinearFilter : NearestFilter;
  if (e === 'look') {
    dataTexture.colorSpace = SRGBColorSpace;
  }
  return dataTexture;
}
export function makeCityPictures(ctx) {
  cityPicturesNumber6 =
    ctx.quality.tier === 'low' || ctx.quality.tier === 'phone' ? 12 : ctx.quality.tier === 'standard' ? 18 : 22;
  night = ctx.sky.nodes.night;
  sunDir = ctx.sky.nodes.sunDir;
  const worker = workerOf(workerUrl, {
    type: 'module',
    name: workerName('reflections'),
  });
  const vector2 = new Vector2(Infinity, Infinity);
  const sunDir2 = ctx.sky.sunDir.clone();
  const vector2_2 = new Vector2();
  const a = cityPicturesOf6(new Uint16Array(16384));
  const o = cityPicturesOf6(new Uint8Array(16384));
  const vector2_3 = new Vector2();
  let c = false;
  let l = 0;
  let data = null;
  let list = [];
  let f = true;
  let p = {
    x: 0,
    z: 0,
  };
  let frame = 0;
  let seen = new Set();
  const fn = (t) => {
    c = false;
    seen.clear();
    if (!l++) {
      console.warn('no reflections of the city yet', t);
    }
    frame = ctx.clock.frame + 600;
  };
  worker.onmessage = ({ data: data2 }) => {
    c = false;
    if (data2.error) {
      fn(data2.error);
    } else {
      data = data2;
      if (f) {
        form.image.data = data2.form;
        look.image.data = data2.look;
        form.needsUpdate = look.needsUpdate = true;
        f = false;
        list = [];
        if (isPhone()) {
          data = null;
          textureOf(form);
          textureOf(look);
        }
        fn2();
      }
    }
  };
  function fn2() {
    vector2.set(p.x, p.z);
    vector4.value.set(p.x, p.z, (CITY_PICTURE_SIZE * cell) / 2, 0);
  }
  function fn3(x, z) {
    const x2 = x - (CITY_PICTURE_SIZE * cell) / 2;
    const z2 = z - (CITY_PICTURE_SIZE * cell) / 2;
    const list2 = [];
    for (let t = Math.floor(z2 / cityPicturesNumber); t * cityPicturesNumber < z2 + CITY_PICTURE_SIZE * cell; t++) {
      for (let n = Math.floor(x2 / cityPicturesNumber); n * cityPicturesNumber < x2 + CITY_PICTURE_SIZE * cell; n++) {
        const pack = ctx.world.data.manifest.packs[n + ',' + t];
        if (pack?.file) {
          list2.push({
            key: n + ',' + t,
            file: pack.file,
          });
        }
      }
    }
    list = [];
    const x3 = x - vector2.x;
    const z3 = z - vector2.y;
    const m = sunDir2.distanceTo(ctx.sky.sunDir) > 0.02;
    for (let i = 0; i < cityPicturesNumber3; i++) {
      for (let i2 = 0; i2 < cityPicturesNumber3; i2++) {
        const x = x2 + i2 * cityPicturesNumber2 * cell;
        const z = z2 + i * cityPicturesNumber2 * cell;
        const s = Math.abs(x + 32 - vector2.x);
        const c = Math.abs(z + 32 - vector2.y);
        const u = (CITY_PICTURE_SIZE / 2 - 128) * cell;
        if (m || s > u || c > u || Math.abs(x3) > CITY_PICTURE_SIZE * cell || Math.abs(z3) > CITY_PICTURE_SIZE * cell) {
          list.push(
            (cityOf(Math.round(z / cell)) / cityPicturesNumber2) * cityPicturesNumber3 +
              cityOf(Math.round(x / cell)) / cityPicturesNumber2,
          );
        }
      }
    }
    sunDir2.copy(ctx.sky.sunDir);
    p = {
      x,
      z,
    };
    c = true;
    data = null;
    fn4(x2, z2, list2).catch(fn);
  }
  async function fn4(x0, z0, list) {
    await streetsTurn;
    const packs = await Promise.all(
      list.map(async ({ key, file }) =>
        seen.has(key)
          ? {
              key,
            }
          : {
              key,
              bytes: await ctx.files.bytes('world/' + file),
            },
      ),
    );
    seen = new Set(list.map((pack) => pack.key));
    worker.postMessage(
      {
        x0,
        z0,
        cell,
        sun: sunDir2.toArray(),
        packs,
      },
      packs.flatMap((pack) => (pack.bytes ? [pack.bytes] : [])),
    );
  }
  function fn5(commandEncoder) {
    for (let t = f ? 0 : cityPicturesNumber4; t > 0 && list.length; t--) {
      const t = list.pop();
      const n = (t % cityPicturesNumber3) * cityPicturesNumber2;
      const r = Math.floor(t / cityPicturesNumber3) * cityPicturesNumber2;
      for (const [t, i, c] of [
        [a, data.form, form],
        [o, data.look, look],
      ]) {
        const data = t.image.data;
        for (let i2 = 0; i2 < cityPicturesNumber2; i2++) {
          data.set(
            i.subarray(
              ((r + i2) * CITY_PICTURE_SIZE + n) * 4,
              ((r + i2) * CITY_PICTURE_SIZE + n + cityPicturesNumber2) * 4,
            ),
            i2 * cityPicturesNumber2 * 4,
          );
        }
        t.needsUpdate = true;
        commandEncoder.initTexture(t);
        commandEncoder.copyTextureToTexture(t, c, null, vector2_3.set(n, r));
      }
    }
    if (!list.length) {
      data = null;
      fn2();
    }
  }
  const { x, z } = ctx.rider.at;
  fn3(Math.round(x / 64) * cityPicturesNumber2 * cell, Math.round(z / 64) * cityPicturesNumber2 * cell);
  return {
    update({ sky, renderer, camera, eye, clock }) {
      color.value.copy(sky.sunColour).multiplyScalar(Math.min(1, Math.max(0, sky.sunDir.y * 12)));
      color2.value.copy(sky.skyColour);
      if (data && !f && list.length) {
        fn5(renderer);
        return;
      }
      if (c || clock.frame < frame) {
        return;
      }
      const eye2 = eye ?? camera.position;
      vector2_2.set(
        Math.round(eye2.x / 64) * cityPicturesNumber2 * cell,
        Math.round(eye2.z / 64) * cityPicturesNumber2 * cell,
      );
      if (
        Math.max(Math.abs(eye2.x - vector2.x), Math.abs(eye2.z - vector2.y)) > 64 ||
        sunDir2.distanceTo(sky.sunDir) > 0.02
      ) {
        fn3(vector2_2.x, vector2_2.y);
      }
    },
    ready: () => l > 0 || (!f && !c && !list.length),
  };
}
function cityPicturesOf6(e) {
  const dataTexture = new DataTexture(
    e,
    cityPicturesNumber2,
    cityPicturesNumber2,
    RGBAFormat,
    e instanceof Uint16Array ? HalfFloatType : UnsignedByteType,
  );
  dataTexture.wrapS = dataTexture.wrapT = ClampToEdgeWrapping;
  if (e instanceof Uint8Array) {
    dataTexture.colorSpace = SRGBColorSpace;
  }
  return dataTexture;
}
