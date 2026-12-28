// @ts-nocheck
import { Fn, float, globalId, int, texture, textureStore, uniform, uv, uvec2, vec2, vec4 } from 'three/tsl';
import { HalfFloatType, RenderTarget as RenderTarget2, StorageTexture, Vector2 } from 'three/webgpu';
import { renderTarget4 } from './targets.ts';
import { Pass, same2, same3, same4 } from './pass.ts';

const glareNumber = 5;
const glareNumber2 = 0.62;
export class Glare {
  half;
  steps = [];
  all = [];
  down = [renderTarget4.texture];
  up = [];
  source;
  constructor(picture, same, webgpu, r = (e) => e) {
    this.source = texture(picture);
    this.half = new Pass('post.down0', glareOf2(this.source, same, r), renderTarget4);
    const fn = (e, t, halvings) => {
      const renderTarget = new RenderTarget(e, t, halvings, webgpu);
      this.steps.push(renderTarget);
      if (renderTarget.work) {
        this.all.push(renderTarget.work);
      }
      return renderTarget.texture;
    };
    for (let i = 1; i <= glareNumber; i++) {
      const texture2 = texture(this.down[i - 1]);
      this.down.push(fn('post.down' + i, (e) => glareOf3(texture2, e), i));
    }
    for (let i = 4; i >= 1; i--) {
      const texture2 = texture(this.down[i]);
      const texture3 = texture(i === 4 ? this.down[glareNumber] : this.up[i]);
      this.up[i - 1] = fn('post.up' + i, (e) => glareOf4(texture2, texture3, e), i);
    }
  }
  get light() {
    return this.up[0];
  }
  get small() {
    return this.down[4];
  }
  resize(e, t) {
    const fn = (e, t) => {
      for (let i = 0; i <= t; i++) {
        e = Math.max(1, Math.ceil(e / 2));
      }
      return e;
    };
    renderTarget4.setSize(fn(e, 0), fn(t, 0));
    for (const step of this.steps) {
      step.resize(fn(e, step.halvings), fn(t, step.halvings));
    }
  }
  draw(backend, value) {
    this.source.value = value;
    this.half.draw(backend);
    if (this.all.length) {
      backend.compute(this.all);
    } else {
      for (const step of this.steps) {
        step.pass.draw(backend);
      }
    }
  }
}
class RenderTarget {
  texture;
  pass = null;
  work = null;
  halvings;
  target = null;
  size = uniform(new Vector2(1, 1));
  constructor(name, fn, halvings, webgpu) {
    this.halvings = halvings;
    if (webgpu) {
      const texture = new StorageTexture(1, 1);
      texture.type = HalfFloatType;
      texture.generateMipmaps = false;
      this.work = Fn(() => {
        textureStore(texture, uvec2(globalId.xy), fn(same2(vec2(globalId.xy).add(0.5).div(this.size)))).toWriteOnly();
      })()
        .compute([1, 1, 1], [8, 8, 1])
        .setName(name.replace(/\d+$/, ''));
      this.texture = texture;
    } else {
      this.target = new RenderTarget2(1, 1, {
        depthBuffer: false,
        type: HalfFloatType,
      });
      this.pass = new Pass(name, Fn(() => fn(same2(uv())))(), this.target);
      this.texture = this.target.texture;
    }
    this.texture.name = name;
  }
  resize(e, t) {
    this.size.value.set(e, t);
    this.target?.setSize(e, t);
    if (this.work) {
      this.texture.setSize(e, t);
      this.work.dispatchSize = [Math.ceil(e / 8), Math.ceil(t / 8), 1];
    }
  }
}
const glareOf = (texture) => same2(vec2(1).div(vec2(texture.size(int(0)))));
const glareValue = uniform(glareNumber2);
function glareOf2(source, xyz, fn) {
  return Fn(() => {
    const same = same2(uv());
    const i = glareOf(source).toVar();
    const xyz2 = xyz.toVar();
    const vec4_2 = vec4(0).toVar();
    const float2 = float(1000000).toVar();
    for (const [t, c] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
      [0.5, 0.5],
    ]) {
      const l = fn(same4(source.sample(same.add(i.mul(vec2(t, c))))), xyz2).toVar();
      const reciprocal = l.r.max(l.g).max(l.b).mul(xyz2).mul(0.01).add(1).reciprocal().toVar();
      vec4_2.addAssign(vec4(l.rgb.mul(reciprocal), reciprocal));
      float2.assign(float2.min(l.a.abs()));
    }
    return vec4(vec4_2.rgb.div(vec4_2.a), float2);
  })();
}
function glareOf3(texture, t) {
  const n = glareOf(texture).toVar();
  const fn = (r, i) => same3(same4(texture.sample(t.add(n.mul(vec2(r, i)))).level(float(0))).rgb);
  const same = same3(fn(-1, -1).add(fn(1, -1)).add(fn(-1, 1)).add(fn(1, 1)));
  const same2 = same3(fn(-2, 0).add(fn(2, 0)).add(fn(0, -2)).add(fn(0, 2)));
  const same5 = same3(fn(-2, -2).add(fn(2, -2)).add(fn(-2, 2)).add(fn(2, 2)));
  return vec4(same.mul(0.125).add(same2.mul(0.0625)).add(same5.mul(0.03125)).add(fn(0, 0).mul(0.125)), 1);
}
function glareOf4(texture, texture2, n) {
  const r = glareOf(texture2).toVar();
  const fn = (e, i) => same3(same4(texture2.sample(n.add(r.mul(vec2(e, i)))).level(float(0))).rgb);
  const a = fn(-1, -1)
    .add(fn(1, -1))
    .add(fn(-1, 1))
    .add(fn(1, 1))
    .add(fn(0, -1).add(fn(0, 1)).add(fn(-1, 0)).add(fn(1, 0)).mul(2))
    .add(fn(0, 0).mul(4))
    .div(16);
  return vec4(
    same4(texture.sample(n).level(float(0)))
      .rgb.mul(glareValue.oneMinus())
      .add(a.mul(glareValue)),
    1,
  );
}
