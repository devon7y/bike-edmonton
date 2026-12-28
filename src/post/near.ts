// @ts-nocheck
import { HalfFloatType, NearestFilter, RenderTarget } from 'three/webgpu';
import { Fn, float, ivec2, screenCoordinate, texture, uv, vec2, vec4 } from 'three/tsl';
import { Pass, same, same2, same3, same4 } from './pass.ts';
import { sizesNumber, sizesOf } from './sizes.ts';

export class Near {
  squares = [0, 1, 2].map((e) => {
    const renderTarget = new RenderTarget(1, 1, {
      depthBuffer: false,
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    renderTarget.texture.name = 'post.near' + e;
    return renderTarget;
  });
  found = texture(this.squares[1].texture);
  lately = texture(this.squares[2].texture);
  passes;
  sizes;
  turn = 0;
  constructor(sift, sizes) {
    this.sizes = sizes;
    const texture2 = texture(sift.way);
    const texture3 = texture(this.squares[0].texture);
    const i = screenCoordinate.xy.floor();
    const { drawn, known, missed } = sizes;
    const fragmentNode = Fn(() => {
      const float2 = float(sizesNumber).toVar();
      const float3 = float(0).toVar();
      for (let i2 = 0; i2 < 4; i2++) {
        for (let i3 = 0; i3 < 4; i3++) {
          const same2 = same4(texture2.load(ivec2(i.mul(4).add(vec2(i3, i2)).min(drawn.sub(1))))).toVar();
          const lessThanEqual = same2.w.lessThan(0);
          float2.assign(
            float2.min(
              same2.w
                .greaterThan(0)
                .and(same2.w.floor().notEqual(2))
                .select(sizes.metres(same(same2.x)), float(sizesNumber)),
            ),
          );
          float3.assign(lessThanEqual.select(float(1), float3));
        }
      }
      return vec4(float2, 1, float3, 1);
    })();
    const fragmentNode2 = Fn(() => {
      const float2 = float(sizesNumber).toVar();
      const deep = float(0).toVar();
      const c = drawn.add(3).div(4).floor().sub(1);
      for (let t = -1; t <= 1; t++) {
        for (let a = -1; a <= 1; a++) {
          const same = same4(texture3.load(ivec2(i.add(vec2(a, t)).clamp(vec2(0), c)))).toVar();
          float2.assign(float2.min(same.x));
          deep.assign(deep.max(same.z));
        }
      }
      const same5 = same4(this.lately.load(ivec2(i))).toVar();
      const same6 = same3(sizes.wasAt(sizesOf(same2(uv())), same(same5.x.max(0.05)))).toVar();
      const same7 = same4(this.lately.load(ivec2(same6.xy.clamp(0, 0.9999).mul(c.add(1)).floor()))).toVar();
      const f = same7.x.div(same6.z);
      const lessThanEqual = same7.y
        .greaterThan(0)
        .and(same5.x.lessThan(sizesNumber))
        .and(f.greaterThan(0.05))
        .and(f.lessThan(float2.mul(0.93)))
        .and(known.greaterThan(0.5));
      const m = deep.max(same5.z.sub(0.5)).max(same7.z.sub(0.5));
      return lessThanEqual.select(vec4(f, same7.y.sub(missed), m, 1), vec4(float2, 1, m, 1));
    })();
    this.passes = [
      new Pass('post.near0', fragmentNode, this.squares[0]),
      new Pass('post.near1', fragmentNode2, this.squares[1]),
    ];
  }
  draw(e) {
    const { x, y } = this.sizes.drawn.value;
    for (const square of this.squares) {
      square.setSize(Math.ceil(x / 4), Math.ceil(y / 4));
    }
    this.lately.value = this.squares[1 + this.turn].texture;
    this.turn ^= 1;
    const square = this.squares[1 + this.turn];
    this.found.value = square.texture;
    this.passes[0].draw(e);
    this.passes[1].draw(e, square);
  }
}
