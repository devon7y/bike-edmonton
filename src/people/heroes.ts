// @ts-nocheck
import { weaveOf } from '../rider/weave.ts';
import { makeBodyMaterial3 } from './body-material.ts';
import { makeHeroesFiles } from './heroes-files.ts';
import { heroMaterialOf } from './hero-material.ts';
import './heroes-hair.ts';

export async function heroesOf(ctx, t, people) {
  const [{ members, colour, relief }, o] = await Promise.all([
    ctx.quality.tier === 'phone'
      ? makeHeroesFiles(ctx.files, true, 4)
      : makeHeroesFiles(ctx.files, ctx.quality.detail > 0 && ctx.webgpu),
    weaveOf(ctx.files),
  ]);
  return makeBodyMaterial3(
    ctx,
    {
      ...t,
      members,
    },
    people,
    {
      name: 'heroes',
      one: true,
      reach: [6, 16, 45, 300],
      material: (e) => heroMaterialOf(e, colour, relief, o),
    },
  );
}
