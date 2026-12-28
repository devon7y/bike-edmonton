// @ts-nocheck
import { needs, sky } from '../model.ts';

export const system = {
  name: 'rider.body',
  needs,
  async start(ctx) {
    await sky.load(ctx);
    ctx.scene.add(sky.root);
    ctx.bus.on('jump', () => sky.jump());
  },
  frame(e, t) {
    sky.wind(t, e);
  },
};
