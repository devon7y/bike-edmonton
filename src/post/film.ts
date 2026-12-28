// @ts-nocheck
import { Matrix4, RenderTarget, UnsignedByteType, Vector2 } from 'three/webgpu';
import { Fn, mix, texture, uniform, uv, vec4 } from 'three/tsl';
import { swizzlesValue } from '../core/swizzles.ts';
import { pace } from '../core/pace.ts';
import { note } from '../core/late.ts';
import { doDerivatives } from './derivatives.ts';
import { STEP } from '../core/lift.ts';
import { Carry } from './between.ts';
import { Develop } from './develop.ts';
import { Finish } from './finish.ts';
import { Gather } from './gather.ts';
import { Glare } from './glare.ts';
import { doTone } from './tone.ts';
import { Lit2 } from './lit.ts';
import { Value } from './meter.ts';
import { Shutter } from './shutter.ts';
import { stream } from './motion.ts';
import { Pass, same, same2, same3, same4 } from './pass.ts';
import { doTargets, outputsOf, renderTarget, renderTarget2, targetsTable, targetsTable2 } from './targets.ts';

const LONGEST_BETWEEN = 0.045;
const WORLD_PIXELS = 800000;
const WORLD_PIXELS_FILM_M3 = 1100000;
const LEAST_SHARE = 0.3;
const GLOW = 0.055;
export class Film {
  develop = new Develop();
  finish = new Finish();
  meter;
  shutter = new Shutter();
  ctx;
  gather;
  glare;
  outputs;
  lit;
  paced;
  scaled = 1;
  print;
  finished;
  pictureSlot;
  printed = new RenderTarget(1, 1, {
    depthBuffer: false,
    type: UnsignedByteType,
  });
  carried = new RenderTarget(1, 1, {
    depthBuffer: false,
    type: UnsignedByteType,
  });
  carry;
  finishedCarried;
  clean = new Matrix4();
  cleanInverse = new Matrix4();
  eye = new Matrix4();
  size2 = new Vector2();
  glow = uniform(GLOW);
  share;
  passes;
  cutting = true;
  holding = false;
  clock = -1;
  metered = 0;
  live;
  constructor(ctx, t) {
    this.ctx = ctx;
    if (ctx.webgpu) ctx.renderer.depth = false;
    this.live = ctx.options.shot === null && ctx.options.get('hand') !== '1';
    this.passes = Math.max(1, Number(ctx.options.get('passes') ?? 1));
    this.develop.film = this.passes > 1 || ctx.quality.tier === 'film';
    const option = ctx.options.get('shutter');
    if (option) {
      this.shutter.time = Number(option);
    }
    ctx.renderer.getDrawingBufferSize(this.size2);
    this.share = shareOf(ctx, this.size2);
    doDerivatives(Number(ctx.options.get('fine')) || this.share);
    if (ctx.renderer.reversedDepthBuffer && !ctx.camera.reversedDepth) {
      ctx.camera._reversedDepth = true;
      ctx.camera.updateProjectionMatrix();
    }
    doTone(ctx);
    this.outputs = outputsOf(ctx.renderer);
    const r = {
      value: null,
    };
    const same5 = same(Fn(() => r.value.exposure)());
    const screenOcclusion = ctx.quality.ao
      ? t.screenOcclusion?.({
          depth: targetsTable.depth,
          normal: targetsTable.normal,
          camera: ctx.camera,
        })
      : undefined;
    this.gather = new Gather(
      {
        ...targetsTable,
        colour: renderTarget2.texture,
        glow: targetsTable.colour,
      },
      same5,
      ctx.webgpu,
    );
    if (
      ctx.webgpu &&
      ctx.quality.tier === 'film' &&
      !ctx.quality.m3 &&
      Number(ctx.options.get('scale')) === 1 &&
      this.share === 1 &&
      ctx.options.get('reuse') !== '0' &&
      ctx.renderer._textures?.updateRenderTarget
    ) {
      this.lightingViews = this.gather.pictures.map((picture) => {
        const view = new RenderTarget(1, 1, { depthBuffer: false });
        view.texture = picture.textures[0];
        return view;
      });
    }
    for (const text of (ctx.options.get('tune') ?? '').split(',')) {
      const [e, n] = text.split(':');
      const tune = this.gather.tune[e];
      if (tune) {
        tune.value = Number(n);
      }
    }
    this.glare = new Glare(this.gather.picture, same5, ctx.webgpu);
    this.meter = r.value = new Value(this.glare.small, same(this.develop.look.key));
    this.lit = new Lit2(screenOcclusion ?? null);
    this.paced = !ctx.options.shot || ctx.options.get('ride') === '1';
    this.pictureSlot = texture(this.gather.picture);
    const texture2 = texture(this.glare.light);
    this.print = new Pass(
      'post.print',
      Fn(() => {
        const same = same2(uv());
        const expose =
          this.passes > 1
            ? this.shutter.expose(this.pictureSlot, targetsTable.velocity, same)
            : ctx.quality.blur
              ? this.shutter.see(this.pictureSlot, targetsTable.velocity, same)
              : same3(same4(this.pictureSlot.sample(same)).rgb);
        const same5 = same3(same4(texture2.sample(same)).rgb);
        const exposure = this.meter.exposure.toVar();
        return vec4(
          this.develop.shade(same3(mix(expose, same5, this.glow).mul(exposure)), same3(same5.mul(exposure))),
          1,
        );
      })(),
      this.printed,
    );
    this.finished = new Pass('post.show', this.finish.shade(this.printed.texture));
    this.canPair =
      ctx.options.get('between') !== '0' && !(Number(ctx.options.get('scale')) && ctx.quality.tier === 'film');
    this.carry = new Carry(this.printed.texture, this.gather.picture, targetsTable.velocity, this.carried);
    this.finishedCarried = new Pass('post.show', this.finish.shade(this.carried.texture));
  }
  size() {
    const { x, y } = this.ctx.renderer.getDrawingBufferSize(this.size2);
    this.share = shareOf(this.ctx, this.size2);
    this.gather.resize(x, y);
    if (this.lightingViews) {
      const textures = this.ctx.renderer._textures;
      for (const [index, view] of this.lightingViews.entries()) {
        view.setSize(x, y);
        textures.updateRenderTarget(this.gather.pictures[index]);
        Object.assign(textures.get(view), { width: x, height: y, sampleCount: 1 });
      }
    }
    this.glare.resize(x, y);
    this.printed.setSize(x, y);
    this.carried.setSize(x, y);
    this.scale();
  }
  scale() {
    const { x, y } = this.size2;
    this.scaled = this.paced ? pace.share : 1;
    const share = Math.max(this.share * this.scaled, Math.min(this.share, LEAST_SHARE));
    this.finish.reach.value = Math.min(1.6, Math.max(1, 0.85 / share));
    this.finish.rest.value = this.passes > 1 ? 0 : Math.min(1, 0.35 + 1.2 * (1 / share - 1));
    doTargets(Math.max(1, Math.round(x * share)), Math.max(1, Math.round(y * share)));
  }
  cut() {
    this.cutting = true;
  }
  balance() {
    const { sunColour, skyColour, sunDir, night } = this.ctx.sky;
    const y = Math.max(0, sunDir.y);
    const a = Math.min(1, y / 0.35);
    const film = this.develop.film;
    const s = (film ? 0.35 : 0.45) * a;
    const c = film ? 0.9 : 0.8;
    const l = sunColour.r * s + skyColour.r * c;
    const u = sunColour.g * s + skyColour.g * c;
    const d = sunColour.b * s + skyColour.b * c;
    const f = l > d ? 0.3 : 0.5;
    const p = (f + (0.85 - f) * a * a) * (1 - night) + 0.3 * night;
    this.develop.balance.value.set((u / l) ** p * (1 - 0.07 * night), 1, (u / d) ** p * (1 + 0.14 * night));
    this.meter.dark.value = -0.4 * night;
    this.glow.value = GLOW + 0.045000000000000005 * night;
  }
  get shown() {
    return this.printed;
  }
  still(holding) {
    this.holding = holding;
  }
  draw(e = false) {
    const { renderer, scene, camera, clock } = this.ctx;
    const a = this.clock < 0 ? 0 : Math.max(0, clock.now - this.clock);
    this.clock = clock.now;
    const toneMapping = renderer.toneMapping;
    const outputColorSpace = renderer.outputColorSpace;
    camera.updateMatrixWorld();
    this.clean.copy(camera.projectionMatrix);
    this.cleanInverse.copy(camera.projectionMatrixInverse);
    stream.begin(camera, this.cutting);
    this.cutting &&= (this.gather.forget(), this.meter.snap(), false);
    this.shutter.set(a, this.ctx.sky.night);
    this.finish.tick.value = clock.frame % 61;
    if (this.paced && pace.share !== this.scaled) {
      this.scale();
      note('share', pace.share * 100);
    }
    this.balance();
    const { x, y, z } = camera.position;
    this.develop.height(y - (this.ctx.world?.groundY(x, z) ?? 0));
    const holding = this.holding || (clock.paused && this.eye.equals(stream.view));
    this.eye.copy(stream.view);
    if (this.passes > 1) {
      this.gather.forget();
      this.gather.hold(false);
    }
    for (let i = 0; i < this.passes; i++) {
      swizzlesValue.value = (clock.frame * this.passes + i) % (this.passes > 1 ? 509 : 16);
      this.gather.hold(holding || this.passes > 1);
      this.gather.shake(camera, renderTarget.width, renderTarget.height);
      renderer.toneMapping = toneMapping;
      renderer.outputColorSpace = outputColorSpace;
      renderer.setMRT(this.outputs);
      renderer.setRenderTarget(renderTarget);
      try {
        renderer.render(scene, camera);
        renderer.setMRT(null);
        renderer.toneMapping = 0;
        renderer.outputColorSpace = 'srgb-linear';
        const light = this.lightingViews?.[this.gather.turn ^ 1] ?? renderTarget2;
        const { sift } = this.gather;
        sift.lighting.value = light.texture;
        if (sift.reference) sift.reference.lighting.value = light.texture;
        renderer.setRenderTarget(light);
        this.lit.draw(renderer, scene, camera);
      } finally {
        renderer.setMRT(null);
        camera.projectionMatrix.copy(this.clean);
        camera.projectionMatrixInverse.copy(this.cleanInverse);
      }
      this.gather.draw(renderer, camera, stream.view, stream.lastView);
    }
    this.glare.draw(renderer, this.gather.picture);
    targetsTable2.view.value.copy(stream.view);
    const metered = performance.now();
    const p = Math.min(0.6, (metered - this.metered) / 1000);
    this.metered = metered;
    this.meter.draw(renderer, clock.paused ? 1 / 60 : this.live ? Math.max(a, p) : a);
    this.pictureSlot.value = this.gather.picture;
    this.print.draw(renderer);
    if (this.canPair) this.carry.keep(camera, this.gather.picture);
    this.took = this.stamp() - this.taken;
    this.taken = this.stamp();
    if (!e) {
      this.finished.draw(renderer);
    }
    renderer.toneMapping = toneMapping;
    renderer.outputColorSpace = outputColorSpace;
    if (this.canPair && ++this.drawn === 3) {
      this.onScreen(() => {
        this.carry.ready(renderer);
        this.finishedCarried.make(renderer).catch(() => {});
      });
    }
  }
  show() {
    this.onScreen(() => {
      this.finished.draw(this.ctx.renderer);
    });
  }
  drawn = 0;
  taken = 0;
  took = 0;
  stamp() {
    return this.ctx.clock.now + this.ctx.clock.blend * STEP;
  }
  canInterpolate() {
    return this.canPair && this.took <= LONGEST_BETWEEN;
  }
  between() {
    const { renderer, camera, rider, world } = this.ctx;
    const stamp = this.stamp() - this.taken;
    const stamp2 = this.took > 0 ? stamp / this.took : 0;
    camera.updateMatrixWorld();
    let ready = false;
    this.onScreen(() => {
      ready = this.carry.ready(renderer);
    });
    const { x, y, z } = camera.position;
    const u = rider.state === 'riding' ? rider.view !== 'bars' : y - world.groundY(x, z) < 25;
    if (
      !ready ||
      u ||
      this.cutting ||
      stamp > LONGEST_BETWEEN ||
      this.took > LONGEST_BETWEEN ||
      stamp2 > 1.6 ||
      !this.carry.moved(camera)
    ) {
      return;
    } else {
      this.onScreen(() => {
        this.carry.draw(renderer, camera, stamp2);
        this.finishedCarried.draw(renderer);
      });
    }
  }
  onScreen(fn) {
    const { renderer } = this.ctx;
    const toneMapping = renderer.toneMapping;
    const outputColorSpace = renderer.outputColorSpace;
    renderer.toneMapping = 0;
    renderer.outputColorSpace = 'srgb-linear';
    fn();
    renderer.toneMapping = toneMapping;
    renderer.outputColorSpace = outputColorSpace;
  }
}
function shareOf({ quality, options }, { x, y }) {
  return (
    Number(options.get('share')) ||
    (quality.tier === 'film' && !quality.m3
      ? quality.share
      : Math.min(
          quality.share,
          Math.max(LEAST_SHARE, Math.sqrt((quality.m3 ? WORLD_PIXELS_FILM_M3 : WORLD_PIXELS) / (x * y))),
        ))
  );
}
