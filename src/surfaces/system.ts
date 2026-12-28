// @ts-nocheck
import { solidsOf } from './solids.ts';
import { decalsOf2 } from './decals.ts';
import { glowOf } from './glow.ts';
import { makeLeaves } from './leaves.ts';
import { gpuBlocksOf9 } from '../core/gpu-blocks.ts';
import { doPiece, piece, piece2 } from './piece.ts';
import { isPhone } from '../core/quality.ts';
import { materialOf2 } from './material.ts';
import { wetValue } from './wet.ts';
import { signsOf } from './signs.ts';
import { wavesOf } from '../water/waves.ts';

let hooks = null;
let systemNumber = 0;
const systemList = [
  'tex/leaves/c.avif',
  'tex/leaves/d.avif',
  'tex/solid/wear.d.avif',
  ...[
    [piece, 'solid'],
    [piece2, 'decals'],
  ].flatMap(([rooms, t]) =>
    rooms.names
      .filter((name, index) => rooms.wishes[index].rank < 10)
      .flatMap((name) => [`tex/${t}/${name}.c.avif`, `tex/${t}/${name}.d.avif`]),
  ),
];
export const system = {
  name: 'surfaces',
  start(ctx) {
    const { materials } = ctx;
    if (!isPhone()) {
      ctx.files.ahead?.(systemList);
    }
    hooks = solidsOf(ctx);
    const shadowNode = gpuBlocksOf9(ctx);
    if (shadowNode) {
      doPiece(shadowNode.hurry);
      ctx.bus?.on('shown', shadowNode.seen);
      if (ctx.bus) {
        ctx.bus.on('whole', () => {
          if (ctx.rider.state === 'above') {
            const fn = ctx.bus.on('map.fly', ({ phase }) => {
              if (phase !== 'down') {
                fn();
                shadowNode.rest();
              }
            });
          } else {
            shadowNode.rest();
          }
        });
      } else {
        shadowNode.rest();
      }
    }
    const fn = (mesh) => {
      systemNumber++;
      mesh.ready.then(() => {
        systemNumber--;
      });
      return mesh.material;
    };
    materials.make('solid', materialOf2);
    materials.make('leaf', (ctx) => fn(makeLeaves(ctx)));
    materials.make('decal', decalsOf2);
    materials.make('sign', signsOf);
    materials.make('glow', glowOf);
    materials.make('water', (ctx) => wavesOf(ctx));
  },
  frame(e, ctx) {
    wetValue.value = ctx.sky.nodes.time.value;
  },
  ready: () => systemNumber === 0 && (hooks?.ready ?? false),
};
