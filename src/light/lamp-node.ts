// @ts-nocheck
import {
  AnalyticLightNode,
  DataTexture,
  FloatType,
  Light as Light2,
  NearestFilter,
  RGBAFormat,
  Vector2,
  Vector3,
  Vector4,
} from 'three/webgpu';
import {
  Fn,
  If,
  Loop,
  cameraViewMatrix,
  float,
  floor,
  int,
  ivec2,
  max,
  positionWorld,
  renderGroup,
  smoothstep,
  textureLoad,
  uniform,
  uniformArray,
  vec3,
} from 'three/tsl';
import { partsOf } from '../bike/parts.ts';
import { riderPose } from '../rider/pose.ts';
import { LampKind } from '../world/schema.ts';
import { tileShapesOf } from '../core/tile-shapes.ts';

const lampNodeNumber = 10;
const lampNodeValue = tileShapesOf() ? 256 : 64;
const lampNodeNumber2 = 8;
const lampNodeNumber3 = 34;
const lampNodeNumber4 = 30;
const lampNodeNumber5 = 5;
const lampNodeNumber6 = 14;
const lampNodeNumber7 = 2.2;
const lampNodeNumber8 = 3;
const lampNodeNumber9 = 4;
const lampNodeNumber10 = 2 * Math.PI;
const length = 10;
const lampNodeNumber11 = 26;
class Light extends Light2 {
  isLampLight = true;
  grid;
  middle = uniform(new Vector2()).setGroup(renderGroup);
  on = uniform(0).setGroup(renderGroup);
  beams = uniform(0).setGroup(renderGroup);
  from = Array.from(
    {
      length,
    },
    () => new Vector4(),
  );
  towards = Array.from(
    {
      length,
    },
    () => new Vector4(),
  );
  fromNode = uniformArray(this.from, 'vec4').setGroup(renderGroup);
  towardsNode = uniformArray(this.towards, 'vec4').setGroup(renderGroup);
  constructor() {
    super(16777215, 1);
    this.name = 'lamps';
    this.grid = new DataTexture(
      new Float32Array(lampNodeValue * lampNodeNumber2 * lampNodeValue * 4),
      lampNodeValue * lampNodeNumber2,
      lampNodeValue,
      RGBAFormat,
      FloatType,
    );
    this.grid.magFilter = this.grid.minFilter = NearestFilter;
    this.grid.needsUpdate = true;
  }
}
class LampNode extends AnalyticLightNode {
  static get type() {
    return 'LampNode';
  }
  setup(e) {
    const light = this.light;
    const { lightingModel, reflectedLight } = e.context;
    const fn = (t, lightColor) =>
      lightingModel.direct(
        {
          lightDirection: cameraViewMatrix.transformDirection(t),
          lightColor,
          lightNode: this,
          reflectedLight,
        },
        e,
      );
    const positionWorld2 = positionWorld;
    Fn(() => {
      const on = light.on;
      If(on.greaterThan(0.004), () => {
        const floor2 = floor(positionWorld2.xz.div(lampNodeNumber)).toVar();
        const r = floor2.sub(light.middle).abs();
        If(max(r.x, r.y).lessThan(lampNodeValue / 2 - 1), () => {
          const mod = floor2.mod(lampNodeValue).toVar();
          Loop(
            {
              start: int(0),
              end: int(lampNodeNumber2),
              type: 'int',
            },
            ({ i }) => {
              const textureLoad2 = textureLoad(
                light.grid,
                ivec2(int(mod.x.mul(lampNodeNumber2)).add(i), int(mod.y)),
              ).toVar();
              If(textureLoad2.w.greaterThan(0), () => {
                const xyz = textureLoad2.xyz.sub(positionWorld2).toVar();
                const n = xyz.dot(xyz).max(0.3).toVar();
                const sqrt = n.sqrt().toVar();
                const lessThanEqual = textureLoad2.w.greaterThan(1.5);
                xyz.divAssign(sqrt);
                const c = lessThanEqual.select(
                  smoothstep(-1, 0.4, xyz.y).mul(0.3),
                  smoothstep(0.1, 0.42, xyz.y).mul(xyz.y.mul(0.55).add(0.45)),
                );
                const l = float(1).sub(n.div(1156).pow(2)).clamp(0, 1).toVar();
                const vec3_2 = vec3(1, 0.82, 0.6).mul(l.mul(l).mul(c).mul(lampNodeNumber4)).toVar();
                vec3_2.assign(lessThanEqual.select(vec3_2.mul(vec3(1, 0.9, 0.77)), vec3_2));
                If(textureLoad2.w.greaterThan(2.5).and(textureLoad2.w.lessThan(3.5)), () => {
                  const float2 = float(1).sub(n.div(196)).clamp(0, 1);
                  vec3_2.assign(
                    vec3(1, 0.78, 0.52).mul(
                      float2
                        .mul(float2)
                        .mul(lampNodeNumber7)
                        .mul(n.div(n.add(0.4))),
                    ),
                  );
                });
                If(textureLoad2.w.greaterThan(3.5), () => {
                  const grid = textureLoad2.w.sub(lampNodeNumber9);
                  const r = xyz.x.mul(grid.sin()).sub(xyz.z.mul(grid.cos())).negate();
                  const float2 = float(1).sub(n.div(196)).clamp(0, 1);
                  vec3_2.assign(
                    vec3(1, 0.8, 0.56).mul(
                      smoothstep(-0.05, 0.75, r)
                        .mul(float2)
                        .mul(float2)
                        .mul(lampNodeNumber5)
                        .mul(n.div(n.add(2))),
                    ),
                  );
                });
                fn(xyz, vec3_2.mul(on).div(n));
              });
            },
          );
        });
        Loop(
          {
            start: int(0),
            end: int(light.beams),
            type: 'int',
          },
          ({ i }) => {
            const element = light.fromNode.element(i).toVar();
            const element2 = light.towardsNode.element(i).toVar();
            const xyz = element.xyz.sub(positionWorld2).toVar();
            const deep = xyz.dot(xyz).toVar();
            If(deep.lessThan(3025), () => {
              xyz.divAssign(deep.max(0.01).sqrt());
              const t = xyz.dot(element2.xyz).negate().toVar();
              const smoothstep2 = smoothstep(0.72, 0.985, t).mul(smoothstep(-0.03, 0.02, xyz.y).mul(0.95).add(0.05));
              const float2 = float(1).sub(deep.div(3025)).clamp(0, 1);
              fn(xyz, vec3(1, 0.93, 0.82).mul(on.mul(element.w).mul(smoothstep2).mul(float2).div(deep.add(1.5))));
            });
          },
        );
      });
    }, 'void')();
  }
}
export const doLampNode = (renderer) => {
  renderer.library.addLight(LampNode, Light);
};
const vector3 = new Vector3();
const promise = new Set(['car', 'taxi', 'van', 'truck', 'bus', 'emergency']);
export class LampNode2 {
  light = new Light();
  tiles = new Map();
  dirty = true;
  cx = NaN;
  cz = NaN;
  strength = new Float32Array(lampNodeValue * lampNodeValue * lampNodeNumber2);
  near = [];
  tile(tile, t) {
    const n = tile.tx + ',' + tile.tz;
    const fn = (n) => (t === 'out' ? undefined : tile.kept[n]?.find((e) => e instanceof Float32Array));
    let from = fn('furniture');
    const a = fn('shops');
    const list = [];
    const list2 = [];
    if (t !== 'out') {
      for (const t in tile.kept) {
        for (const n of tile.kept[t]) {
          const { windows, lamp, posts } = n ?? {};
          if (posts) {
            from = Float32Array.from([...(from ?? []), ...posts]);
          }
          if (lamp) {
            list2.push(lamp[0], lamp[1], lamp[2], lampNodeNumber8);
          }
          if (windows) {
            for (let i = 0; i < windows.length; i++) {
              list.push(windows[i]);
            }
          }
        }
      }
    }
    if (a) {
      for (const e of a) {
        list.push(e);
      }
    }
    if (!from && !list.length && !list2.length) {
      if (!this.tiles.delete(n)) {
        return;
      }
    } else {
      const list3 = new Float32Array((from?.length ?? 0) + list.length + list2.length);
      for (let i = 0; i < (from?.length ?? 0); i += 4) {
        list3.set(from.subarray(i, i + 3), i);
        list3[i + 3] = from[i + 3] === LampKind.Park ? 2 : 1;
      }
      for (let t = 0, count = from?.length ?? 0; t < list.length; t += 4, count += 4) {
        list3.set([list[t], list[t + 1], list[t + 2]], count);
        list3[count + 3] = lampNodeNumber9 + (((list[t + 3] % lampNodeNumber10) + lampNodeNumber10) % lampNodeNumber10);
      }
      list3.set(list2, list3.length - list2.length);
      this.tiles.set(n, list3);
    }
    this.dirty = true;
  }
  frame(ctx) {
    const { light } = this;
    const { night } = ctx.sky;
    const position = ctx.camera.position;
    const eye = ctx.eye ?? position;
    const a = Math.min(1, Math.max(0, (night - 0.25) / 0.4));
    light.on.value = a * a * (3 - 2 * a);
    if (!light.on.value) {
      return;
    }
    const o = Math.floor(eye.x / lampNodeNumber);
    const s = Math.floor(eye.z / lampNodeNumber);
    if (this.dirty || Math.abs(o - this.cx) > 6 || Math.abs(s - this.cz) > 6 || Number.isNaN(this.cx)) {
      this.lay(o, s);
    }
    this.shineAhead(ctx, eye);
  }
  lay(cx, cz) {
    this.cx = cx;
    this.cz = cz;
    this.dirty = false;
    this.light.middle.value.set(cx, cz);
    const data = this.light.grid.image.data;
    const { strength } = this;
    const i = lampNodeValue / 2;
    const a = Math.ceil(lampNodeNumber3 / lampNodeNumber);
    data.fill(0);
    strength.fill(0);
    for (const value of this.tiles.values()) {
      for (let i2 = 0; i2 < value.length; i2 += 4) {
        const c = value[i2];
        const l = value[i2 + 1];
        const u = value[i2 + 2];
        const d = value[i2 + 3];
        const f = d >= lampNodeNumber8;
        const p = f ? lampNodeNumber6 : lampNodeNumber3;
        const m = Math.floor(c / lampNodeNumber);
        const h = Math.floor(u / lampNodeNumber);
        const g = f ? 1 : a;
        if (!(Math.abs(m - cx) > i + g || Math.abs(h - cz) > i + g)) {
          for (let a = Math.max(h - g, cz - i + 1); a <= Math.min(h + g, cz + i - 1); a++) {
            for (let t = Math.max(m - g, cx - i + 1); t <= Math.min(m + g, cx + i - 1); t++) {
              const e = (t + 0.5) * lampNodeNumber - c;
              const i = (a + 0.5) * lampNodeNumber - u;
              const o = e * e + i * i;
              if (o > (p + lampNodeNumber * 0.7) ** 2) {
                continue;
              }
              const s = (f ? (lampNodeNumber5 / lampNodeNumber4) * 3 : 1) / (o + 40);
              const m =
                ((((a % lampNodeValue) + lampNodeValue) % lampNodeValue) * lampNodeValue +
                  (((t % lampNodeValue) + lampNodeValue) % lampNodeValue)) *
                lampNodeNumber2;
              let h = m;
              for (let i = 1; i < lampNodeNumber2; i++) {
                if (strength[m + i] < strength[h]) {
                  h = m + i;
                }
              }
              if (!(strength[h] >= s)) {
                strength[h] = s;
                data[h * 4] = c;
                data[h * 4 + 1] = l;
                data[h * 4 + 2] = u;
                data[h * 4 + 3] = d;
              }
            }
          }
        }
      }
    }
    this.light.grid.needsUpdate = true;
  }
  shineAhead(ctx, t) {
    const { light, near } = this;
    const { rider } = ctx;
    let value = 0;
    const fn = (e, t, r, i, o, s) => {
      light.from[value].set(e, t, r, s);
      light.towards[value++].set(Math.sin(i) * Math.cos(o), -Math.sin(o), -Math.cos(i) * Math.cos(o), 0);
    };
    if (rider.state === 'riding') {
      partsOf(vector3.set(0, 0.765, -0.75), riderPose.steer)
        .applyQuaternion(riderPose.turn)
        .add(riderPose.at);
      fn(vector3.x, vector3.y, vector3.z, riderPose.yaw + riderPose.steer, 0.14, lampNodeNumber11 * 0.3);
    }
    const s = ctx.movers.near(t.x, t.z, 75, near);
    for (let i = 25; i <= 75 && value < length; i += 25) {
      for (let i2 = 0; i2 < s && value < length; i2++) {
        const near2 = near[i2];
        const distance = Math.hypot(near2.x - t.x, near2.z - t.z);
        if (!(!promise.has(near2.kind) || distance > i || distance <= i - 25)) {
          fn(
            near2.x + Math.sin(near2.yaw) * (near2.halfLength + 0.05),
            near2.y + 0.68,
            near2.z - Math.cos(near2.yaw) * (near2.halfLength + 0.05),
            near2.yaw,
            0.035,
            lampNodeNumber11,
          );
        }
      }
    }
    light.beams.value = value;
  }
}
