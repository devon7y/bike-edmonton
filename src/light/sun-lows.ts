// @ts-nocheck
import { FloatType, NearestFilter, NodeMaterial, QuadMesh, RGFormat, RenderTarget, RepeatWrapping } from 'three/webgpu';
import { Fn, float, floor, int, ivec2, screenCoordinate, texture, vec2, vec4 } from 'three/tsl';

export class SunLows {
  target;
  quad;
  across;
  constructor(depthTexture, t, size, reversed) {
    this.across = size / 4;
    this.target = new RenderTarget(this.across, this.across, {
      depthBuffer: false,
      format: RGFormat,
      type: FloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      wrapS: RepeatWrapping,
      wrapT: RepeatWrapping,
    });
    this.target.texture.name = 'sun lows';
    const material = new NodeMaterial();
    material.name = 'sun lows';
    material.depthTest = material.depthWrite = false;
    material.fog = false;
    material.fragmentNode = Fn(() => {
      const i = floor(screenCoordinate.xy).mul(4).sub(2).toVar();
      const float2 = float(1).toVar();
      const deep = float(0).toVar();
      for (let i2 = 0; i2 < 10; i2 += 2) {
        for (let i3 = 0; i3 < 10; i3 += 2) {
          const gather = texture(depthTexture, i.add(vec2(i3, i2)).div(size))
            .depth(int(t))
            .gather();
          const gather2 = (reversed ? gather.oneMinus() : gather).toVar();
          float2.assign(float2.min(gather2.x.min(gather2.y)).min(gather2.z.min(gather2.w)));
          deep.assign(deep.max(gather2.x.max(gather2.y)).max(gather2.z.max(gather2.w)));
        }
      }
      return vec4(float2, deep, 0, 1);
    })();
    this.quad = new QuadMesh(material);
    this.quad.name = 'sun lows';
  }
  at = (e) => texture(this.target.texture).load(ivec2(floor(e.fract().mul(this.across)))).xy;
  draw(renderer, t, n, r, i) {
    const across = this.across;
    const { viewport } = this.target;
    renderer.autoClear = false;
    renderer.setRenderTarget(this.target);
    for (const [s, c] of sunLowsOf(Math.floor(t / 4) - 1, Math.ceil((t + r) / 4) + 1, across)) {
      for (const [t, r] of sunLowsOf(Math.floor(n / 4) - 1, Math.ceil((n + i) / 4) + 1, across)) {
        viewport.set(s, t, c - s, r - t);
        this.quad.render(renderer);
      }
    }
    viewport.set(0, 0, across, across);
  }
  dispose() {
    this.target.dispose();
    this.quad.material.dispose();
  }
}
function sunLowsOf(e, t, across) {
  return t - e >= across
    ? [[0, across]]
    : e < 0
      ? [
          [0, t],
          [e + across, across],
        ]
      : t > across
        ? [
            [e, across],
            [0, t - across],
          ]
        : [[e, t]];
}
