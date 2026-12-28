// @ts-nocheck
import { gunzipOf2 } from '../../core/gunzip.ts';
import { makeDogs2 } from './dogs.ts';
import { crowdLifeOf } from '../crowd-life.ts';
import { makePartOf } from './part-of.ts';

let crowd;
let systemValue;
let systemValue2;
const systemText = 'people/dog.bin';
export const system = {
  name: 'crowd',
  needs: [systemText],
  async start(ctx) {
    crowd = await crowdLifeOf(ctx);
    systemValue = makeDogs2(ctx, crowd, await gunzipOf2(await ctx.files.bytes(systemText)));
    if (ctx.options.get('crowd') === 'marks') {
      systemValue2 = makePartOf(ctx, crowd);
    }
  },
  step() {
    crowd?.step();
  },
  frame(e) {
    crowd?.frame();
    systemValue?.frame(e);
    systemValue2?.();
  },
  tile(e, t) {
    crowd?.tile(e, t);
  },
  ready: () => crowd?.ready() ?? true,
};
