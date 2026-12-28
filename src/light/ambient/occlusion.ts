// @ts-nocheck
import {
  HalfFloatType,
  Matrix4,
  NearestFilter,
  NodeMaterial,
  NodeUpdateType,
  QuadMesh,
  RGFormat,
  RenderTarget,
  TempNode,
  Vector2,
} from 'three/webgpu';
import {
  Fn,
  If,
  Loop,
  PI,
  acos,
  float,
  floor,
  fract,
  getViewPosition,
  int,
  ivec2,
  mix,
  nodeObject,
  screenCoordinate,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { xyz } from '../../core/swizzles.ts';
import { packingOf6 } from '../../post/packing.ts';

const occlusionNumber = 1.9;
const occlusionNumber2 = 0.22;
const occlusionNumber3 = 2;
const occlusionNumber4 = 5;
const occlusionNumber5 = 90;
const occlusionNumber6 = 150;
const occlusionNumber7 = 60000;
class Occlusion extends TempNode {
  seen;
  static get type() {
    return 'OcclusionNode';
  }
  target = new RenderTarget(1, 1, {
    depthBuffer: false,
    type: HalfFloatType,
    format: RGFormat,
  });
  material = new NodeMaterial();
  quad = new QuadMesh(this.material);
  back = uniform(new Matrix4());
  size = uniform(new Vector2(1, 1));
  scale = uniform(1);
  constructor(seen) {
    super('vec4');
    this.seen = seen;
    this.updateBeforeType = NodeUpdateType.RENDER;
    const texture = this.target.texture;
    texture.name = 'ambient.occlusion';
    texture.minFilter = texture.magFilter = NearestFilter;
    this.quad.name = texture.name;
    this.quad.userData.waits = true;
    this.material.name = texture.name;
    this.material.fragmentNode = this.search();
  }
  updateBefore(ctx) {
    const renderer = ctx.renderer;
    const { camera, depth } = this.seen;
    const image = depth.image;
    const a = Math.max(1, Math.ceil(image.width / 2));
    const o = Math.max(1, Math.ceil(image.height / 2));
    this.target.setSize(a, o);
    this.size.value.set(image.width, image.height);
    this.back.value.copy(camera.projectionMatrixInverse);
    this.scale.value = camera.projectionMatrix.elements[5];
    const renderTarget = renderer.getRenderTarget();
    const mrt = renderer.getMRT();
    renderer.setMRT(null);
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer);
    renderer.setRenderTarget(renderTarget);
    renderer.setMRT(mrt);
  }
  search() {
    const texture2 = texture(this.seen.depth);
    const texture3 = texture(this.seen.normal);
    const { back, size, scale } = this;
    const fn = (t) => {
      const floor2 = floor(t.mul(size)).clamp(vec2(0), size.sub(1));
      return getViewPosition(floor2.add(0.5).div(size), texture2.load(ivec2(floor2)).r, back);
    };
    return Fn(() => {
      const floor2 = floor(screenCoordinate.xy).mul(2).toVar();
      const n = floor2.add(0.5).div(size).toVar();
      const o = fn(n).toVar();
      const s = o.z.negate().toVar();
      const float2 = float(1).toVar();
      If(s.greaterThan(0).and(s.lessThan(occlusionNumber6)), () => {
        const l = packingOf6(texture3.load(ivec2(floor2)).xy).toVar();
        const route = o.normalize().negate().toVar();
        o.addAssign(l.mul(s.mul(0.0012)));
        const d = scale.mul(occlusionNumber).div(s).mul(0.5).min(occlusionNumber2).toVar();
        const xyz2 = xyz.toVar();
        const fract2 = fract(xyz2.mul(61.7).add(floor2.x.mul(0.37)).add(floor2.y.mul(0.71)));
        const float3 = float(0).toVar();
        Loop(
          {
            start: int(0),
            end: int(occlusionNumber3),
            type: 'int',
            condition: '<',
          },
          ({ i }) => {
            const grid = float(i).add(xyz2).mul(PI.div(occlusionNumber3)).toVar();
            const vec2_2 = vec2(grid.cos(), grid.sin()).toVar();
            const vec3_2 = vec3(vec2_2, 0);
            const c = vec3_2.cross(route).normalize().toVar();
            const vec3_3 = vec3_2.sub(route.mul(vec3_2.dot(route))).toVar();
            const g = l.sub(c.mul(l.dot(c))).toVar();
            const _ = g.length().max(0.0001).toVar();
            const v = g.dot(route).div(_).clamp(-1, 1).toVar();
            const sign = vec3_3.dot(g).sign().mul(acos(v)).toVar();
            const xyz = vec2(sign.add(PI.div(2)).cos(), sign.sub(PI.div(2)).cos()).toVar();
            const xyz3 = xyz.toVar();
            const vec2_3 = vec2(vec2_2.x.mul(size.y).div(size.x), vec2_2.y.negate()).mul(d).toVar();
            Loop(
              {
                start: int(0),
                end: int(occlusionNumber4),
                type: 'int',
                condition: '<',
              },
              ({ i }) => {
                const t = float(i).add(fract2).div(occlusionNumber4).toVar();
                const vec2_2 = vec2_3.mul(t.mul(t)).add(vec2_3.normalize().mul(1.6).div(size)).toVar();
                const fn2 = (e) => {
                  const t = fn(e).sub(o).toVar();
                  const shown = t.length().max(0.0001).toVar();
                  return {
                    up: t.dot(route).div(shown),
                    weight: shown.div(occlusionNumber).oneMinus().mul(1.6).clamp(0, 1),
                  };
                };
                const extra = fn2(n.add(vec2_2));
                const extra2 = fn2(n.sub(vec2_2));
                xyz3.assign(
                  vec2(
                    xyz3.x.max(mix(xyz.x, extra.up, extra.weight)),
                    xyz3.y.max(mix(xyz.y, extra2.up, extra2.weight)),
                  ),
                );
              },
            );
            const C = acos(xyz3.y.clamp(-1, 1)).negate();
            const acos2 = acos(xyz3.x.clamp(-1, 1));
            const sin = sign.sin();
            const fn2 = (e) => v.add(e.mul(2).mul(sin)).sub(e.mul(2).sub(sign).cos()).mul(0.25);
            float3.addAssign(_.mul(fn2(C).add(fn2(acos2))));
          },
        );
        float2.assign(
          mix(float3.div(occlusionNumber3).clamp(0.03, 1), float(1), s.smoothstep(occlusionNumber5, occlusionNumber6)),
        );
      });
      return vec4(float2, s.greaterThan(0).select(s.min(occlusionNumber7), float(occlusionNumber7)), 0, 1);
    })();
  }
  setup(e) {
    const texture2 = texture(this.target.texture);
    const texture3 = texture(this.seen.depth);
    const { size, back } = this;
    return Fn(() => {
      const uv2 = uv().toVar();
      const a = uv2.mul(size).sub(0.5).mul(0.5).toVar();
      const floor2 = floor(a.add(0.5)).toVar();
      const s = getViewPosition(uv2, texture3.load(ivec2(floor(uv2.mul(size)).min(size.sub(1)))).r, back)
        .z.negate()
        .toVar();
      const ceil = size.mul(0.5).ceil().sub(1);
      const float2 = float(0).toVar();
      const float3 = float(0.00001).toVar();
      for (let e = -1; e <= 1; e++) {
        for (let n = -1; n <= 1; n++) {
          const floor = floor2.add(vec2(n, e)).toVar();
          const load = texture2.load(ivec2(floor.max(0).min(ceil))).toVar();
          const floor3 = floor.sub(a);
          const f = floor3
            .dot(floor3)
            .mul(-0.55)
            .exp()
            .div(load.y.sub(s).abs().div(s.mul(0.02).add(0.02)).add(0.05))
            .toVar();
          float2.addAssign(load.x.mul(f));
          float3.addAssign(f);
        }
      }
      const d = float2.div(float3).toVar();
      const deep = d.mul(0.38).sub(1.04).mul(d).add(1.66).mul(d);
      return vec4(vec3(deep.max(d)), 1);
    })();
  }
  dispose() {
    super.dispose();
    this.target.dispose();
    this.material.dispose();
  }
}
export const occlusionOf = (seen) => nodeObject(new Occlusion(seen));
