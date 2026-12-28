// @ts-nocheck
import { kindsOf2 } from './kinds.ts';
import { Knocks } from './knocks.ts';
import { Said } from './said.ts';
import { SkidMarks } from './skid-marks.ts';
import { SlowMotion } from './slow-motion.ts';

let making;
let systemValue2;
let moves = null;
let passing = null;
let systemValue = null;
let close = 0;
let systemFlag = false;
export const system = {
  name: 'tricks',
  eyes: true,
  start(ctx) {
    making = new SkidMarks(ctx);
    systemValue2 = new SlowMotion(ctx);
    moves = kindsOf2();
    if (moves) {
      passing = new Knocks(ctx, moves);
      if (ctx.options.hud && !(ctx.options.shot && ctx.options.get('ride') !== '1')) {
        systemValue = new Said(ctx, moves, passing);
      }
      ctx.bus.on('jump', () => systemValue2.stop());
      ctx.bus.on('map.open', () => systemValue2.stop());
    }
  },
  step() {
    making.step();
    passing?.step();
  },
  frame(e) {
    if (!moves || !passing) {
      return;
    }
    const flipping = moves.flipping;
    if (flipping > 0.12 && flipping < 0.6) {
      if (!systemFlag) {
        systemFlag = true;
        systemValue2.ask(0.75);
      }
    } else if (flipping === 0) {
      systemFlag = false;
    }
    if (passing.close !== close) {
      close = passing.close;
      systemValue2.ask(0.45);
    }
    systemValue2.frame(e);
    systemValue?.frame(e);
  },
};
