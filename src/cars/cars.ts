// @ts-nocheck
import { from as from2 } from './mover.ts';
import { from } from './kinds.ts';

export function doCars(ctx, option) {
  const [n = 4, r = 0, i = 35, a = 0] = option.split(',').map(Number);
  const position = ctx.camera.position;
  const elements = ctx.camera.matrixWorld.elements;
  const element = -elements[8];
  const element2 = -elements[10];
  const distance = Math.hypot(element, element2) || 1;
  const element3 = element / distance;
  const element4 = element2 / distance;
  const angle = Math.atan2(element3, -element4);
  for (let model = r; model < from.length && model < r + n * 3; model++) {
    const model2 = model - r;
    const model3 = Math.floor(model2 / n);
    const l = ((model2 % n) - (n - 1) / 2) * 4.4;
    const u = 8 + model3 * 9;
    const from = from2[model2];
    const x = position.x + element3 * u - element4 * l;
    const z = position.z + element4 * u + element3 * l;
    from.mover ??= {
      kind: 'car',
    };
    Object.assign(from, {
      model,
      seed: (model * 0.377) % 1,
      x,
      y: ctx.world.groundY(x, z) + 0.03,
      z,
      yaw: angle + (i * Math.PI) / 180,
      rolled: ctx.clock.now * 3,
      braking: a > 0,
      signal: a > 1 ? 2 : 0,
      siren: a > 0,
      steer: a > 0 ? 0.35 : 0,
    });
  }
}
