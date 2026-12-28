// @ts-nocheck
import {
  Fn,
  If,
  Loop,
  cameraPosition,
  cameraProjectionMatrix,
  cameraViewMatrix,
  cross,
  faceDirection,
  float,
  floor,
  fract,
  log2,
  max,
  mix,
  normalWorldGeometry,
  positionWorld,
  property,
  sin,
  smoothstep,
  step,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  viewportSize,
} from 'three/tsl';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { picturesOf3, picturesValue3, picturesValue4, picturesValue5, picturesValue6 } from '../rooms/pictures.ts';
import { namesValue } from '../rooms/names.ts';
import { tintOf, varying, varying2, varying3 } from '../varyings.ts';
import { cityPicturesOf4, color2, fn } from './city-pictures.ts';
import { skyColourOf } from '../../light/sky-colour.ts';

const same = (value) => value;
const same2 = (value) => value;
const same3 = (value) => value;
const same4 = (value) => value;
const paneOf = (same) => {
  const same4 = same3(fract(same.mul(vec3(0.1031, 0.103, 0.0973))).toVar());
  const same5 = same3(same4.add(same4.dot(same4.yzx.add(33.33))).toVar());
  return same2(fract(vec2(same5.x.add(same5.y).mul(same5.z), same5.x.add(same5.z).mul(same5.y))));
};
const paneOf2 = (same, t) => step(same.sub(namesValue.indexOf(t)).abs(), 0.5);
export const paneTable = {
  day: uniform(0.04),
  lamps: uniform(0.08),
  goods: uniform(0.04),
};
const paneOf3 = (same2, same3, same4) =>
  same(
    same2
      .add(same4.mul(0.5))
      .min(same3)
      .sub(same2.sub(same4.mul(0.5)).max(same3.negate()))
      .div(same4)
      .clamp(0, 1),
  );
function makePane() {
  const same5 = same3(normalWorldGeometry.mul(faceDirection).normalize().toVar());
  const same6 = same3(positionWorld.sub(cameraPosition).toVar());
  const distance = same(same6.length().toVar());
  const dir = same3(same6.div(distance).toVar());
  const step2 = step(0.9, same5.y.abs());
  const same7 = same3(
    mix(cross(vec3(0, 1, 0), same5), vec3(1, 0, 0), step2)
      .normalize()
      .toVar(),
  );
  const same8 = same3(cross(same5, same7).toVar());
  const facing = same(dir.dot(same5).negate().max(0.02).toVar());
  const c = float(2).div(cameraProjectionMatrix.element(1).y.mul(viewportSize.y));
  const across = same(distance.mul(c).toVar());
  const pixel = same(across.div(facing.sqrt()).toVar());
  const told = same4(floor(varying3.mul(255).add(0.5)).toVar());
  const same9 = same(told.x);
  const often = same(told.w.div(255).toVar());
  const same10 = same2(uv().toVar());
  const same11 = same2(floor(same10.div(32)).toVar());
  const framed = same(step(same11.y, -1.5).mul(step(1.5, same11.x.abs())).toVar());
  const sunk = same(framed.mul(step(same11.x, 0)).toVar());
  const same12 = same2(vec2(mix(same11.x, same11.x.abs(), framed), mix(same11.y, same11.y.negate(), framed)).toVar());
  const same13 = same2(step(vec2(0.5), same12).toVar());
  const size = same2(mix(vec2(1.2, 1.9), same12.mul(0.05), same13).toVar());
  const on = same2(same10.sub(same11.mul(32).add(1).mul(same13)).toVar());
  const slope = same2(vec2(dir.dot(same7), dir.dot(same8)).div(facing).clamp(-7, 7).toVar());
  const deep = same(sunk.mul(mix(float(0.15), float(0.28), step(0.5, varying.x))).toVar());
  const hole = same3(vec3(0).toVar());
  If(sunk.greaterThan(0.5), () => {
    on.addAssign(slope.mul(deep));
    const same = same2(on.negate().max(on.sub(size)).toVar());
    const same3 = same2(same.div(slope.abs().max(0.001)).toVar());
    const n = vec2(1).add(slope.mul(slope)).sqrt().mul(across).max(0.002);
    hole.assign(
      vec3(
        same.div(n).x.max(same.div(n).y).add(0.5).clamp(0, 1),
        step(same3.y, same3.x),
        same3.x.max(same3.y).div(deep.max(0.01)).clamp(0, 1),
      ),
    );
    on.assign(on.clamp(vec2(0), size));
  });
  const same14 = same(mix(varying.y, float(-0.5), sunk).toVar());
  const stain = same3(mix(varying2, vec3(1), framed).toVar());
  const dusty = same(mix(varying.x, float(0.3), framed).toVar());
  const light = same2(floor(on.div(size).add(0.0001)).mul(same13).toVar());
  const at = same2(on.sub(light.mul(size)).toVar());
  const own = same2(paneOf(same3(vec3(same9, same9.mul(3.83).add(7), told.w.mul(0.05)))).toVar());
  const more = same2(paneOf(same3(vec3(own.mul(713), 5))).toVar());
  const chance = same2(paneOf(same3(vec3(light.mul(7).add(own.mul(431)), same9))).toVar());
  const luck = same2(paneOf(same3(vec3(chance.mul(713), light.y.add(3)))).toVar());
  const same15 = same2(smoothstep(0.6, 0.12, pixel.div(size)).toVar());
  const same16 = same(same15.x.mul(same15.y).toVar());
  const same17 = same(step(same14, -0.98).toVar());
  const old = same(same14.negate().max(0).mul(same17.oneMinus()).toVar());
  const coat = same(
    max(same14, step(told.y.sub(1).abs(), 0.5).mul(step(-0.02, same14)).mul(0.22))
      .max(0)
      .toVar(),
  );
  const L = at
    .div(size)
    .sub(0.5)
    .mul(same13)
    .mul(luck.x.sub(0.35))
    .mul(mix(float(0.022), float(0.004), old));
  const chance2 = chance.sub(0.5).mul(mix(float(0.014), float(0.03), old));
  const on2 = on.add(chance.mul(17));
  const ie = vec2(
    sin(on2.x.mul(9.1).add(sin(on2.y.mul(3.7)).mul(1.3))).add(sin(on2.x.mul(19).add(on2.y.mul(3))).mul(0.25)),
    sin(on2.y.mul(6.3).add(sin(on2.x.mul(4.9)).mul(1.7))).add(sin(on2.y.mul(13).sub(on2.x.mul(5))).mul(0.25)),
  )
    .mul(old)
    .mul(0.0034)
    .mul(smoothstep(0.05, 0.012, pixel));
  const same18 = same2(L.add(chance2).mul(same16).add(ie).toVar());
  const normal = same3(same5.add(same7.mul(same18.x)).add(same8.mul(same18.y)).normalize().toVar());
  const se = same(dir.dot(normal).negate().clamp(0.02, 1).toVar()).oneMinus().pow(5);
  const ce = se.mul(0.96).add(0.04);
  const le = ce.mul(2).div(ce.add(1));
  const share = same(mix(le, se.mul(0.32).add(0.68), coat).mul(same17.oneMinus()).toVar());
  const same19 = same3(dir.reflect(normal).toVar());
  same19.assign(same19.add(same5.mul(same19.dot(same5).negate().add(0.02).max(0))).normalize());
  const same20 = same3(skyColourOf(same19).toVar());
  const pe = across.div(distance).mul(2).add(same16.oneMinus().mul(0.02)).add(0.001);
  const same21 = same3(vec3(0.012).toVar());
  If(
    faceDirection
      .greaterThan(0)
      .or(paneOf2(same(told.y), 'none').greaterThan(0.5))
      .and(same17.lessThan(0.5)),
    () => {
      same21.assign(fn(same3(positionWorld.add(same5.mul(0.3))), same19, same(pe), same20).xyz);
    },
  );
  const mix2 = mix(vec3(1), stain, coat.mul(0.7));
  return {
    n: same5,
    t: same7,
    b: same8,
    dir,
    distance,
    facing,
    pixel,
    across,
    size,
    at,
    on,
    light,
    chance,
    luck,
    normal,
    share,
    told,
    often,
    own,
    more,
    thrown: same3(same21.mul(mix2).mul(share).toVar()),
    old,
    coat,
    framed,
    sunk,
    deep,
    hole,
    slope,
    stain,
    dusty,
  };
}
function paneOf4(step2, glow, same5, slope, same6, same7) {
  const same8 = same4(picturesValue3(same5.add(0.5).toInt()).toVar());
  const same9 = same(same8.x.add(floor(step2.own.x.mul(same8.y).min(same8.y.sub(1)))).toVar());
  const same10 = same4(picturesValue4(same9.div(4).toInt()).toVar());
  const same11 = same(same9.mod(4).toVar());
  const int = same(
    mix(mix(same10.x, same10.y, step(0.5, same11)), mix(same10.z, same10.w, step(2.5, same11)), step(1.5, same11))
      .add(0.5)
      .floor()
      .toVar(),
  ).toInt();
  const same12 = same4(picturesValue5(int).toVar());
  const same13 = same2(picturesValue6(int).xy.toVar());
  const p = same12.x.sub(step2.size.x).max(0);
  const same14 = same(step2.on.x.add(same8.w.mul(step2.more.x).mul(p)).toVar());
  const floor2 = floor(same14.div(same12.x));
  const same15 = same(floor2.mod(2).toVar());
  const same16 = same(mix(float(1), float(-1), same15).toVar());
  const same17 = same14.sub(floor2.mul(same12.x));
  const same18 = same2(
    vec2(mix(same17, same12.x.sub(same17), same15), step2.on.y.add(same8.z).clamp(0.02, same12.y.sub(0.02))).toVar(),
  );
  const same19 = same2(vec2(slope.x.mul(same16), slope.y).toVar());
  const fn = (slope, points, n) => mix(n, points.sub(n), step(0, slope)).div(slope.abs().max(0.0001));
  const same20 = same(
    fn(same(same19.x), same(same12.x), same(same18.x))
      .min(fn(same(same19.y), same(same12.y), same(same18.y)))
      .min(same12.z)
      .toVar(),
  );
  const same21 = same(same12.w.div(same12.w.add(same20)).toVar());
  const same22 = same(same12.w.div(same12.w.add(same12.z)).toVar());
  const fn2 = (e) =>
    same2(same13.add(same18.sub(same13).mul(e)).add(same19.mul(same12.w).mul(e.oneMinus())).div(same12.xy));
  const same23 = same(same21.toVar());
  const same24 = same(float(0).toVar());
  If(step2.pixel.lessThan(0.08), () => {
    const same2 = same(same21.oneMinus().div(9).toVar());
    const same3 = same(float(1).toVar());
    const same4 = same(float(0).toVar());
    same23.assign(1);
    const fn = (e) => same(mix(same22, float(1), texture(glow.aux, fn2(e)).depth(int).level(float(0)).y));
    Loop(9, () => {
      If(same4.lessThan(0.5), () => {
        same3.assign(same23);
        same23.subAssign(same2);
        If(same23.lessThan(fn(same23).sub(0.003)), () => {
          same4.assign(1);
        });
      });
    });
    If(same4.greaterThan(0.5), () => {
      Loop(4, () => {
        const same2 = same(same3.add(same23).mul(0.5).toVar());
        If(same2.lessThan(fn(same2).sub(0.003)), () => {
          same23.assign(same2);
        }).Else(() => {
          same3.assign(same2);
        });
      });
      same24.assign(smoothstep(0.015, 0.05, fn(same23).sub(same23)));
    }).Else(() => {
      same23.assign(same21);
    });
    same23.assign(mix(same23, same21, smoothstep(0.035, 0.08, step2.pixel)));
  });
  const O = same12.w.div(same23).sub(same12.w);
  const k = step2.across.mul(step2.distance.add(O)).div(step2.distance).mul(same23).div(same12.x.min(same12.y));
  const same25 = same2(fn2(same23).toVar());
  const same26 = same4(
    texture(glow.colour, same25)
      .depth(int)
      .level(log2(k.mul(glow.size).max(1)).add(same24.mul(4)))
      .toVar(),
  );
  const same27 = same(
    texture(glow.aux, same25)
      .depth(int)
      .level(log2(k.mul(256).max(1)))
      .x.toVar(),
  );
  const rgb = same26.rgb.mul(
    same26.rgb
      .dot(vec3(0.2126, 0.7152, 0.0722))
      .mul(2.4)
      .add(0.45),
  );
  const rgb2 = same26.rgb
    .mul(same27.div(same27.oneMinus().max(0.02)).min(12))
    .mul(paneTable.day)
    .mul(color2);
  const rgb3 = rgb.mul(same7).mul(paneTable.lamps).mul(same6);
  return same3(rgb2.add(rgb3));
}
function paneOf5() {
  const floor2 = floor(varying.y.mul(0.5).add(0.5).mul(255).add(0.5)).toVar();
  const floor3 = floor(floor2.div(16)).mul(16).add(8);
  const mod = floor2.mod(4).sub(1).mul(0.2);
  const mod2 = floor(floor2.div(4)).mod(4).sub(1).mul(0.14);
  return tintOf(
    same3(
      vec3(mod.sub(mod2.mul(0.5)).add(1), mod2.mul(0.5).add(1), mod.add(mod2.mul(0.5)).oneMinus())
        .mul(floor3)
        .div(255)
        .clamp(0, 1),
    ),
  );
}
function paneOf6(step2, slope) {
  const floor2 = floor(varying.x.mul(255).add(0.5)).toVar();
  const same3 = same(floor2.mod(4).toVar());
  const same4 = same(floor(floor2.div(4)).mod(8).add(1).toVar());
  const same5 = same(step(5.5, same4).mul(step(0.5, same3)).mul(step(same3, 1.5)).toVar());
  const same6 = same(same4.sub(same5.mul(4)).toVar());
  const same7 = same(floor(floor2.div(32)).mod(4).add(1).toVar());
  const same8 = same(step2.size.x);
  const same9 = same(step2.size.y);
  const step3 = step(2.5, same3);
  const same10 = same(step(0.5, same3).mul(step(same3, 1.5)).toVar());
  const step4 = step(1.5, same3).mul(step3.oneMinus());
  const same11 = same(mix(same8.mul(0.08).min(0.075), float(0.04), step3).toVar());
  const same12 = same(
    mix(mix(mix(float(0.013), float(0.016), step3), float(0.042), step4), float(0.09), same5).toVar(),
  );
  const same13 = same2(vec2(1).add(slope.mul(slope)).sqrt().mul(step2.across).max(0.002).toVar());
  const same14 = same(same9.mul(0.5).toVar());
  const fn = (e) =>
    same(
      paneOf3(same(e.x.min(same8.sub(e.x)).sub(same11.mul(0.5))), same(same11.mul(0.5)), same(same13.x))
        .max(paneOf3(same(e.y.sub(same11.mul(0.5))), same(same11.mul(0.5)), same(same13.y)))
        .max(e.y.sub(same9).add(same11).div(same13.y).add(0.5).clamp(0, 1))
        .max(paneOf3(same(e.y.sub(same14)), float(0.03), same(same13.y)).mul(same10)),
    );
  const v = same8.sub(same11.mul(2)).div(same6);
  const x = step2.at.x.sub(same11);
  const b = x.div(v).add(0.5).floor().clamp(1, same6.sub(1).max(1));
  const same15 = same(
    mix(same9.sub(same11.mul(2)), same14.sub(same11), same10)
      .div(same7)
      .toVar(),
  );
  const same16 = same(
    mix(
      step2.at.y.sub(same11),
      mix(step2.at.y.sub(same11), step2.at.y.sub(same14), step(same14, step2.at.y)),
      same10,
    ).toVar(),
  );
  const C = same16.div(same15).add(0.5).floor().clamp(1, same7.sub(1).max(1));
  const w = paneOf3(same(x.sub(b.mul(v))), same12, same(same13.x))
    .mul(step(1.5, same6))
    .max(paneOf3(same(same16.sub(C.mul(same15))), same12.min(0.016), same(same13.y)).mul(step(1.5, same7)));
  const mix2 = mix(float(0.035), float(0.08), same10.mul(step(step2.at.y, same14)));
  return same2(vec2(fn(step2.at).max(w), fn(same2(step2.at.add(slope.mul(mix2))))).toVar());
}
export function paneOf7(ctx) {
  const glow = picturesOf3(ctx);
  const night = ctx.sky.nodes.night;
  const emissiveNode = property('vec3', 'fwPane');
  const property2 = property('vec3', 'fwPaneNormal');
  const roughnessNode = property('float', 'fwPaneRough');
  const fn = Fn(() => {
    const step2 = makePane();
    const same4 = same(step2.told.y);
    const often = step2.often;
    property2.assign(step2.normal);
    const same5 = same3(
      mix(step2.stain, vec3(1), 0.15).mul(step2.share.oneMinus()).mul(step2.coat.mul(0.55).oneMinus()).toVar(),
    );
    const slope = step2.slope;
    const smoothstep2 = smoothstep(step2.more.y.mul(0.55), step2.more.y.mul(0.55).add(0.12), night).mul(
      step(step2.own.y, often),
    );
    const same6 = same(
      max(smoothstep2, max(step(0.75, often), paneOf2(same4, 'office').mul(step(step2.own.y, 0.6)))).toVar(),
    );
    const max2 = max(paneOf2(same4, 'home'), paneOf2(same4, 'loft'));
    const mix2 = mix(vec3(1.08, 0.97, 0.86), vec3(0.94, 1, 1.07), step2.more.x);
    const mix3 = mix(vec3(1.16, 0.95, 0.68), vec3(1.2, 0.92, 0.54), step2.more.x);
    const same7 = same3(
      mix(mix2, mix3, max2.mul(step(step2.own.x, 0.75)))
        .mul(mix(mix(float(1.15), float(0.75), max2), float(1.4), step(0.75, often)))
        .mul(mix(float(0.4), float(1.5), fract(step2.more.x.mul(9.7))))
        .toVar(),
    );
    const same8 = same(float(0).toVar());
    const same9 = same3(vec3(0.8).toVar());
    const same10 = same(varying3.z.toVar());
    const same11 = same2(step2.at.add(slope.mul(0.05)).toVar());
    const y = step2.size.y;
    const x = step2.size.x;
    const same12 = same(fract(step2.luck.x.mul(7.31).add(step2.chance.y)).toVar());
    const same13 = same(fract(step2.luck.y.mul(5.7)).toVar());
    const y2 = y.sub(same11.y);
    If(same10.greaterThan(0.02), () => {
      const same2 = same(paneOf2(same4, 'office').toVar());
      const same3 = same(step(mix(float(0.72), float(0.4), same2), same12).toVar());
      const n = step2.pixel.max(0.004);
      const mix2 = mix(
        vec3(0.8, 0.77, 0.69),
        mix(vec3(0.86, 0.86, 0.84), vec3(0.62, 0.55, 0.45), step(0.75, same13)),
        step(0.4, same13),
      );
      const same5 = same(same10.mul(y));
      const same6 = same(smoothstep(n, n.negate(), y2.sub(same5)).toVar());
      const c = 0.05;
      const fract2 = fract(same11.y.div(c));
      const same7 = same(step2.pixel.div(c));
      const smoothstep2 = smoothstep(0.5, 0.18, same7);
      const mix3 = mix(
        float(0.19),
        cityPicturesOf4(same(same11.y.div(c)), 0.21, same(same7.mul(2).max(0.08))).mul(0.9),
        smoothstep2,
      );
      const mix4 = mix(float(0.86), fract2.mul(0.35).add(0.68), smoothstep(0.2, 0.06, same7));
      same8.assign(mix(same6, same6.mul(mix3.oneMinus()), same3));
      same9.assign(
        mix(mix2, vec3(0.78, 0.78, 0.76), same3)
          .mul(mix(float(1), mix4, same3))
          .mul(smoothstep(0, 0.03, y2.sub(same5).abs().add(same3)).mul(0.25).add(0.75)),
      );
      If(same2.lessThan(0.5).and(same12.lessThan(0.45)), () => {
        const same2 = same(same11.x.min(x.sub(same11.x)).toVar());
        const same3 = same10.mul(0.34).add(0.12).mul(x);
        const step3 = step(same12, 0.16);
        const sin2 = sin(
          same11.x
            .mul(61)
            .add(sin(same11.x.mul(17).add(same13.mul(9))).mul(2.2))
            .add(y2.mul(0.6)),
        ).mul(smoothstep(0.06, 0.02, step2.pixel));
        const mix2 = mix(
          vec3(0.84, 0.82, 0.78),
          mix(
            mix(vec3(0.5, 0.2, 0.16), vec3(0.24, 0.3, 0.4), step(0.3, same13)),
            mix(vec3(0.66, 0.58, 0.44), vec3(0.42, 0.46, 0.36), step(0.8, same13)),
            step(0.55, same13),
          ),
          step(0.2, same13).mul(step3.oneMinus()),
        );
        same8.assign(
          mix(smoothstep(n, n.negate(), same2.sub(same3.add(sin2.mul(0.012)))), sin2.mul(0.1).add(0.62), step3),
        );
        same9.assign(mix2.mul(sin2.mul(0.2).add(0.8)));
      });
      same9.mulAssign(smoothstep(-0.02, 0.14, y2).mul(0.45).add(0.55));
    });
    const E = paneOf2(same4, 'none');
    same8.assign(max(same8, E));
    same9.assign(mix(same9, vec3(0.5), E));
    same6.mulAssign(E.oneMinus());
    const same14 = same3(vec3(0).toVar());
    If(same8.lessThan(0.99), () => {
      same14.assign(paneOf4(step2, glow, same4, slope, same6, same7));
    });
    const dusty = step2.dusty.mul(0.035).mul(smoothstep(0, 0.5, step2.at.y.div(y)).oneMinus().mul(0.8).add(0.6));
    emissiveNode.assign(
      same14
        .mul(same8.oneMinus())
        .add(same9.mul(same7).mul(same8).mul(same6).mul(paneTable.lamps).mul(0.3))
        .mul(same5)
        .add(step2.thrown),
    );
    const same15 = same3(same9.mul(same8).mul(same5).mul(0.8).add(dusty).toVar());
    roughnessNode.assign(step2.dusty.mul(0.05).add(0.045));
    const same16 = same(float(1).toVar());
    If(step2.sunk.greaterThan(0.5), () => {
      const sunDir = ctx.sky.nodes.sunDir;
      const deep = sunDir.dot(step2.n);
      const same = same2(
        step2.at.add(vec2(sunDir.dot(step2.t), sunDir.dot(step2.b)).div(deep.max(0.12)).mul(step2.deep)).toVar(),
      );
      const same3 = same2(same.negate().max(same.sub(step2.size)).toVar());
      same16.assign(
        same3.x.max(same3.y).div(step2.across.max(0.012)).add(0.5).clamp(0, 1).mul(step(0, deep)).mul(-0.5).add(1),
      );
      same15.mulAssign(same16);
    });
    If(step2.framed.greaterThan(0.5), () => {
      const e = paneOf6(step2, slope);
      const same2 = same(e.x.max(e.y).toVar());
      const mix2 = mix(varying2, paneOf5(), step2.sunk).mul(same16);
      const varying = varying2.mul(
        mix(mix(step(0, slope.y).mul(-0.35).add(0.9), float(0.72), step2.hole.y), float(1), step2.hole.z),
      );
      const t = step2.t.mul(slope.x.sign().negate());
      const b = step2.b.mul(slope.y.sign().negate());
      same15.assign(
        mix(mix(same15, mix2.mul(mix(float(0.55), float(1), e.x.div(same2.max(0.001)))), same2), varying, step2.hole.x),
      );
      const same3 = same(same2.max(step2.hole.x).toVar());
      emissiveNode.mulAssign(same3.oneMinus());
      roughnessNode.assign(mix(roughnessNode, float(0.6), same3));
      property2.assign(mix(mix(property2, step2.n, same2), mix(b, t, step2.hole.y), step2.hole.x).normalize());
    });
    return same15.mul(varying.z);
  });
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'glass';
  meshStandardMaterial.colorNode = fn();
  meshStandardMaterial.emissiveNode = emissiveNode;
  doPane(meshStandardMaterial, property2);
  meshStandardMaterial.roughnessNode = roughnessNode;
  return meshStandardMaterial;
}
export function paneOf8(e) {
  const emissiveNode = property('vec3', 'fwPane');
  const property2 = property('vec3', 'fwPaneNormal');
  const opacityNode = property('float', 'fwPaneCover');
  const fn = Fn(() => {
    const e = makePane();
    property2.assign(e.normal);
    const x = varying.x.mul(0.05);
    const same2 = same(
      e.share
        .oneMinus()
        .mul(varying2.dot(vec3(0.333)))
        .mul(x.oneMinus())
        .mul(0.97)
        .oneMinus()
        .max(0.03)
        .toVar(),
    );
    opacityNode.assign(same2);
    emissiveNode.assign(e.thrown.div(same2));
    return vec3(x).mul(varying.z).div(same2);
  });
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'clear';
  meshStandardMaterial.transparent = true;
  meshStandardMaterial.depthWrite = false;
  meshStandardMaterial.side = 2;
  meshStandardMaterial.forceSinglePass = true;
  meshStandardMaterial.colorNode = fn();
  meshStandardMaterial.opacityNode = opacityNode;
  meshStandardMaterial.emissiveNode = emissiveNode;
  doPane(meshStandardMaterial, property2);
  return meshStandardMaterial;
}
function doPane(meshStandardMaterial, property) {
  meshStandardMaterial.roughnessNode = float(0.045).add(varying.x.mul(0.05));
  meshStandardMaterial.metalnessNode = float(0);
  meshStandardMaterial.normalNode = cameraViewMatrix.transformDirection(property);
  meshStandardMaterial.userData.ownReflections = true;
}
