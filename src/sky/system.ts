// @ts-nocheck
import { makeClouds, needs } from './clouds.ts';
import { makeDome } from './dome.ts';
import { fogNode } from '../light/fog.ts';
import { doSurroundings, from, surroundings } from './surroundings.ts';

let small;
let mesh;
let y = NaN;
export const system = {
  name: 'sky',
  needs,
  async start(ctx) {
    small = await makeClouds(ctx.files, 256, 64);
    mesh = makeDome(ctx, small);
    ctx.scene.add(mesh.mesh);
    ctx.scene.fogNode = fogNode;
    ctx.sky.surroundings = surroundings;
    this.frame(0, ctx);
  },
  frame(e, out) {
    const { sky } = out;
    if (sky.sunDir.y !== y) {
      y = sky.sunDir.y;
      doSurroundings(sky.sunDir, small);
      sky.skyColour.copy(from[2]);
    }
    mesh.frame(out.clock.now);
  },
};
