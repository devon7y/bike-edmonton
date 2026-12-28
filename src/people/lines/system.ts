// @ts-nocheck
import { crowdLifeOf } from '../crowd-life.ts';
import { makeScenePlayer3 } from './scene-player.ts';
import { makeRemarks2 } from './remarks.ts';
import { scenesNumber, scenesOf2 } from './scenes.ts';
import { makeWalkers } from './walkers.ts';

let plate;
let awning;
let awning2;
let cues;
let systemNumber = 0;
let systemFlag = false;
export const system = {
  name: 'scenes',
  async start(ctx) {
    plate = scenesOf2(ctx, await crowdLifeOf(ctx));
    awning = makeWalkers(plate);
    awning2 = makeRemarks2(plate);
    cues = makeScenePlayer3(plate);
    systemFlag =
      ctx.options.shot !== null &&
      ctx.options.get('ride') !== '1' &&
      ctx.options.get('live') !== '1' &&
      ctx.options.get('scene') === null;
    const { bus, rider } = ctx;
    const { cues: cues2 } = plate;
    bus.on('bell', () => {
      plate.mark(cues2.bell, rider.at.x, rider.at.z);
      cues.bell();
    });
    bus.on('horn', ({ mover }) => {
      if (plate.far(mover.x, mover.z) < 45) {
        plate.mark(cues2.horn, mover.x, mover.z, 1, mover);
      }
    });
    bus.on('flock', ({ x, z, count }) => {
      if (count > 5 && plate.far(x, z) < 40) {
        plate.mark(cues2.birds, x, z, count);
      }
    });
    bus.on('bump', ({ strength, mover }) => {
      if (mover?.kind === 'person' || strength > 3) {
        plate.mark(cues2.bump, rider.at.x, rider.at.z, strength, mover);
      }
    });
    bus.on('trick', ({ trick, phase, amount, clean }) => {
      if (phase === 'end') {
        if (trick === 'nearmiss') {
          plate.mark(cues2.miss, rider.at.x, rider.at.z, amount);
        } else if (
          clean &&
          (trick === 'flip' ||
            trick === 'spin' ||
            trick === 'pose' ||
            trick === 'wallride' ||
            trick === 'grind' ||
            ((trick === 'air' || trick === 'wheelie' || trick === 'manual') && amount > 1.2))
        ) {
          plate.mark(cues2.trick, rider.at.x, rider.at.z, trick === 'flip' ? 2 : 1);
          cues.trick();
        }
      }
    });
    bus.on('map.fly', ({ phase }) => {
      if (phase === 'street') {
        plate.mark(cues2.map, rider.at.x, rider.at.z);
      }
      if (phase === 'up') {
        awning.expect(null);
        awning.drop();
      }
    });
    bus.on('map.pick', ({ station }) => {
      awning.expect(ctx.world.stations[station] ?? null);
    });
    bus.on('jump', () => {
      awning.drop();
      awning2.drop();
      cues.drop();
    });
    bus.on('say', ({ line, x, z }) => {
      awning2.ask(line, x, z);
    });
  },
  tile(e, t) {
    plate.spots.tile(e, t);
  },
  step() {
    if (!(systemFlag || ++systemNumber % 4)) {
      plate.beat(scenesNumber);
      awning.step(scenesNumber);
      if (!awning.pending && !awning.speaking) {
        awning2.step(scenesNumber);
      }
      cues.step(scenesNumber, awning.pending || awning.speaking);
    }
  },
  frame(e) {
    if (!systemFlag) {
      cues.frame(e);
    }
    plate.voice.frame();
  },
};
