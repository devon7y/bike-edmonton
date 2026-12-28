// @ts-nocheck
import {
  Fn,
  If,
  float,
  globalId,
  invocationLocalIndex,
  ivec2,
  localId,
  textureStore,
  uint,
  uvec2,
  workgroupArray,
  workgroupBarrier,
  workgroupId,
  outputStruct,
  property,
  screenCoordinate,
  texture,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { HalfFloatType, LinearFilter, NearestFilter, RenderTarget, StorageTexture } from 'three/webgpu';
import { packingOf3 } from './packing.ts';
import { out } from './layers.ts';
import { Pass, same, same2, same3, same4 } from './pass.ts';
import { sizesOf } from './sizes.ts';

export const siftOf = (same, xyz) => same3(same.div(same.x.max(same.y).max(same.z).mul(xyz).add(1)));
export const siftOf2 = (same, xyz) => same3(same.div(same.x.max(same.y).max(same.z).mul(xyz).oneMinus().max(0.004)));
export const siftOf3 = (same) =>
  same3(
    vec3(
      same.x.add(same.z).mul(0.25).add(same.y.mul(0.5)),
      same.x.sub(same.z).mul(0.5),
      same.y.mul(0.5).sub(same.x.add(same.z).mul(0.25)),
    ),
  );
export const siftOf4 = (same) => {
  const x = same.x.sub(same.z);
  return same3(vec3(x.add(same.y), same.x.add(same.z), x.sub(same.y)));
};
export const siftOf5 = (same, drawn) => ivec2(same.clamp(vec2(0), drawn.sub(1)));
const siftNumber = 0.35;
export class Sift {
  target;
  pass;
  work;
  sizes;
  colour;
  box;
  way;
  constructor(e, same, sizes, room, mode = new URLSearchParams(location.search).get('tiled')) {
    this.sizes = sizes;
    const tiled = sizes.webgpu && (mode === '1' || mode === 'check');
    if (tiled && mode === 'check') this.reference = new Sift(e, same, sizes, room, '0');
    if (!tiled) {
      this.target = new RenderTarget(1, 1, { count: 3, depthBuffer: false, type: HalfFloatType });
    }
    const outputs = this.target?.textures ?? Array.from({ length: 3 }, () => new StorageTexture(1, 1));
    [this.colour, this.box, this.way] = outputs;
    for (const [index, name] of ['colour', 'box', 'way'].entries()) {
      const output = outputs[index];
      output.name = 'post.' + name;
      output.type = HalfFloatType;
      output.generateMipmaps = false;
      output.minFilter = output.magFilter = index === 1 ? LinearFilter : NearestFilter;
    }
    const shader = this.shader(e, same, room, tiled);
    if (tiled) {
      this.work = shader.compute([1, 1, 1], [8, 8, 1]).setName('post.sift');
    } else {
      this.pass = new Pass('post.sift', shader, this.target);
    }
  }
  draw(renderer) {
    const { x, y } = this.sizes.drawn.value;
    if (this.work) {
      if (this.colour.image.width !== x || this.colour.image.height !== y) {
        this.colour.setSize(x, y);
        this.box.setSize(x, y);
        this.way.setSize(x, y);
        this.work.dispatchSize = [Math.ceil(x / 8), Math.ceil(y / 8), 1];
      }
      renderer.compute(this.work);
      this.reference?.draw(renderer);
    } else {
      this.target.setSize(x, y);
      this.pass.draw(renderer);
    }
  }
  shader(e, xyz, n, tiled) {
    const texture2 = (this.lighting = texture(e.colour));
    const texture3 = texture(e.velocity);
    const texture4 = texture(e.depth);
    const texture5 = texture(e.normal);
    const texture6 = texture(e.glow);
    const { drawn, shown, jitter } = this.sizes;
    const sizes = this.sizes;
    const property2 = property('vec4', 'postBox');
    const property3 = property('vec4', 'postWay');
    const tile = tiled ? workgroupArray('vec4', 100) : null;
    const m = Fn(() => {
      const xyz2 = xyz.toVar();
      const same5 = (tiled ? vec2(globalId.xy) : screenCoordinate.xy.floor()).toVar();
      const colourAt = (i) => siftOf3(siftOf(same3(same4(texture2.load(i)).rgb.max(0)), xyz2));
      const depthAt = (i) => sizes.nearness(same(texture4.load(i).x));
      if (tiled) {
        const stage = (slot) => {
          const offset = vec2(slot.mod(uint(10)), slot.div(uint(10)));
          const at = siftOf5(vec2(workgroupId.xy).mul(8).add(offset).sub(1), drawn).toVar();
          tile.element(slot).assign(vec4(colourAt(at), depthAt(at)));
        };
        stage(invocationLocalIndex);
        If(invocationLocalIndex.lessThan(uint(36)), () => stage(invocationLocalIndex.add(uint(64))));
        workgroupBarrier();
      }
      const vec3_2 = vec3(0).toVar();
      const vec3_3 = vec3(0).toVar();
      const float2 = float(1000).toVar();
      const deep = float(0).toVar();
      const vec3_4 = vec3(0).toVar();
      const float3 = float(-1).toVar();
      const float4 = float(2).toVar();
      const ivec2_2 = ivec2(same5).toVar();
      const list = [];
      for (let t = -1; t <= 1; t++) {
        for (let n = -1; n <= 1; n++) {
          const i = siftOf5(same2(same5.add(vec2(n, t))), drawn).toVar();
          const entry = tiled
            ? tile
                .element(
                  localId.y
                    .mul(uint(10))
                    .add(localId.x)
                    .add(uint((t + 1) * 10 + n + 1)),
                )
                .toVar()
            : null;
          const o = (tiled ? entry.xyz : colourAt(i)).toVar();
          vec3_2.addAssign(o);
          vec3_3.addAssign(o.mul(o));
          float2.assign(float2.min(o.x));
          deep.assign(deep.max(o.x));
          if (!n && !t) {
            vec3_4.assign(o);
          }
          const nearness = (tiled ? entry.w : depthAt(i)).toVar();
          list.push(nearness);
          float4.assign(float4.min(nearness));
          If(nearness.greaterThan(float3), () => {
            float3.assign(nearness);
            ivec2_2.assign(i);
          });
        }
      }
      const frame = vec3_2.div(9).toVar();
      const same6 = same3(vec3_3.div(9).sub(frame.mul(frame)).max(0).sqrt().mul(n).add(0.002)).toVar();
      property2.assign(vec4(same(frame.x.sub(same6.x)).max(float2), same(frame.x.add(same6.x)).min(deep), frame.yz));
      const fn = (slope, slope2) =>
        same(
          slope.mul(slope2).lessThan(0).select(float(0), slope.abs().lessThan(slope2.abs()).select(slope, slope2)),
        ).toVar();
      const D = list[4];
      const slope = fn(same(list[5].sub(D)), same(D.sub(list[3])));
      const slope2 = fn(same(list[7].sub(D)), same(D.sub(list[1])));
      const A = slope.abs().add(slope2.abs()).mul(2).add(1e-9).toVar();
      const maskShadowNode = float3.greaterThan(D.mul(1.02).add(A)).toVar();
      const lessThanEqual = maskShadowNode.or(float4.lessThan(D.mul(0.95).sub(A))).toVar();
      const float5 = float(0).toVar();
      const float6 = float3.add(D).mul(0.5);
      for (const e of list) {
        float5.addAssign(e.greaterThan(float6).select(1, 0));
      }
      const maskShadowNode2 = packingOf3(same(same4(texture5.load(ivec2_2)).w), 8)
        .mul(7)
        .sub(out.leaf)
        .abs()
        .lessThan(0.5);
      maskShadowNode.assign(maskShadowNode.and(maskShadowNode2.not()).and(float5.greaterThan(2.5)));
      If(maskShadowNode.not(), () => {
        ivec2_2.assign(siftOf5(same5, drawn));
        float3.assign(D);
      });
      If(maskShadowNode.or(D.lessThanEqual(0)), () => {
        slope.assign(0);
        slope2.assign(0);
      });
      const lessThanEqual2 = packingOf3(same(same4(texture5.load(ivec2_2)).w), 8)
        .mul(7)
        .sub(out.leaf)
        .abs()
        .lessThan(0.5);
      const same7 = same4(texture2.load(ivec2_2)).toVar();
      const lessThanEqual3 = float3
        .greaterThan(0)
        .and(
          same4(texture6.load(ivec2_2))
            .rgb.dot(vec3(1))
            .greaterThan(same7.rgb.dot(vec3(0.6))),
        )
        .toVar();
      property3.assign(
        vec4(
          float3,
          slope,
          slope2,
          lessThanEqual2
            .select(2, lessThanEqual3.select(3, 1))
            .add(maskShadowNode.select(0.25, lessThanEqual.select(0.5, 0))),
        ),
      );
      const same8 = same4(texture3.load(ivec2_2)).toVar();
      const same9 = vec2(ivec2_2).add(0.5).add(jitter).div(drawn).toVar();
      const same10 = same2(same8.xy.mul(vec2(0.5, -0.5))).toVar();
      const same11 = same3(sizes.was(sizesOf(same9), same(float3))).toVar();
      const same12 = same9.sub(same11.xy);
      const metres = sizes.metres(same(float3)).mul(same11.z);
      const se = same8.z.sub(metres).abs().greaterThan(metres.mul(0.006).add(0.03));
      If(float3.greaterThan(0).and(same10.sub(same12).mul(shown).length().greaterThan(siftNumber).or(se)), () => {
        property3.assign(
          vec4(same10, lessThanEqual3.select(same8.z.negate(), same8.z), sizes.metres(same(float3)).negate()),
        );
      });
      const result = vec4(vec3_4, same6.y.max(same6.z));
      if (!tiled) return result;
      If(same5.x.lessThan(drawn.x).and(same5.y.lessThan(drawn.y)), () => {
        const at = uvec2(globalId.xy);
        textureStore(this.colour, at, result).toWriteOnly();
        textureStore(this.box, at, property2).toWriteOnly();
        textureStore(this.way, at, property3).toWriteOnly();
      });
    })();
    return tiled ? m : outputStruct(m, property2, property3);
  }
}
