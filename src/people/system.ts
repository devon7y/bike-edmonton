// @ts-nocheck
import { makeBodyMaterial3 } from './body-material.ts';
import { castOf, makeCast2 } from './cast.ts';
import { crowdLifeOf } from './crowd-life.ts';
import { heroesOf } from './heroes.ts';
import { heroPlacesOf } from './hero-places.ts';
import { heroGaitsTable } from './hero-gaits.ts';
import { doWalker } from './walker.ts';
import { makeClipNames } from './clip-names.ts';
import { doLooks } from './looks.ts';
import { makeHero } from './hero.ts';
import { makeHeroesHair } from './heroes-hair.ts';

let systemValue;
let stage;
let stage2;
let systemValue2;
let systemValue3;
let systemValue4;
const promise = new Set(['mfleece']);
let systemValue5 = null;
export const system = {
  name: 'people',
  needs: ['people/motion.bin', 'people/cast.bin', 'people/colour.avif', 'people/relief.avif'],
  async start(ctx) {
    const [t, crowd] = await Promise.all([castOf(ctx.files), crowdLifeOf(ctx)]);
    const list = [];
    const option = ctx.options.get('people');
    const list2 = [];
    const o = ctx.quality.tier === 'phone' || (!ctx.options.shot && !option) || !ctx.files.has('people/heroes.bin');
    if (!o) {
      stage2 = await heroesOf(ctx, t, 40);
    }
    const keys = stage2?.cast.members.map((member) => member.name) ?? Object.keys(heroGaitsTable);
    if (keys.length !== 7) {
      throw Error(`there are ${keys.length} scanned people, and SCANNED says 7`);
    }
    stage2?.cast.members.forEach((member, member2) => {
      list.push({
        stage: stage2,
        member: member2,
        calm: true,
        ...heroGaitsTable[member.name],
      });
      list2.push({
        female: member.female,
        height: member.height,
        can: heroGaitsTable[member.name]?.holds ? 127 : 0,
        best: heroGaitsTable[member.name]?.gait !== undefined,
        share: heroGaitsTable[member.name]?.gait ? 0.3 : 0,
      });
    });
    if (stage2 && ctx.quality.detail > 0 && ctx.webgpu) {
      systemValue4 = await makeHeroesHair(ctx, stage2);
    }
    crowd.bodies = list2.slice();
    crowd.open = false;
    systemValue2 = makeHero(ctx, list, crowd);
    if (option && stage2 && ctx.options.get('heroes')) {
      systemValue3 = makeClipNames(ctx, stage2, option);
    } else if (!option) {
      systemValue5 = heroPlacesOf(ctx, crowd, keys);
    }
    {
      const cast = await makeCast2(ctx.files, t);
      const stage2 = await makeBodyMaterial3(ctx, cast, Math.min(400, ctx.quality.people));
      const list3 = [];
      const { position } = ctx.camera;
      let x = Infinity;
      let z = 0;
      systemValue = () => {
        if (Math.abs(position.x - x) + Math.abs(position.z - z) > 60) {
          x = position.x;
          z = position.z;
          doLooks(cast.members, x, z, list3);
        }
      };
      systemValue();
      stage = stage2;
      const fn = (member, member2, n = 1) => {
        const i = promise.has(member.name);
        list.push({
          stage: stage2,
          member: member2,
        });
        list2.push({
          female: member.female,
          height: member.height,
          can: i ? 32 : 127,
          get share() {
            return list3[member2] * (i ? 0.5 : 1) * n;
          },
        });
      };
      if (o) {
        for (const key of keys) {
          const list = cast.members.flatMap((member, index) =>
            member.female === (heroGaitsTable[key].female ?? false) && !promise.has(member.name) ? [index] : [],
          );
          const n = list[keys.indexOf(key) % list.length];
          fn(cast.members[n], n, 0.3);
        }
      }
      cast.members.forEach((member, index) => {
        fn(member, index);
      });
      crowd.bodies = list2.slice();
      crowd.open = true;
      if (option && !ctx.options.get('heroes')) {
        systemValue3 = makeClipNames(ctx, stage2, option);
      }
      doWalker(stage2);
    }
  },
  frame() {
    systemValue?.();
    systemValue5?.();
    systemValue2?.();
    systemValue3?.();
    stage?.draw();
    stage2?.draw();
    systemValue4?.();
  },
};
