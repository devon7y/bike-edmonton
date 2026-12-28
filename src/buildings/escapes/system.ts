// @ts-nocheck
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { randomOf3 } from '../../core/random.ts';
import {
  drawEscapeBoxes,
  drawEscapeCooler,
  drawEscapeDrop,
  drawEscapePots,
  drawEscapeSwing,
  drawParts,
  drawParts2,
  drawParts3,
  drawParts4,
  partsList,
  partsList2,
  partsList3,
  partsList5,
} from './parts.ts';

export const system = {
  name: 'escapes',
  start(ctx) {
    const fn = (text, fn, list = partsList5) => {
      ctx.props.define(
        text,
        list.flatMap((r, index) => makeProp(ctx, text, (e) => fn(e, index, randomOf3(text, 1)), [r], [0])),
      );
    };
    partsList.forEach((width, index) => {
      for (const r of [-1, 0, 1]) {
        fn('escape.landing.' + index + '.' + r, (edge, n) => drawParts(edge, n, width, r));
      }
      partsList3.forEach((r, index2) =>
        fn('escape.rails.' + index + '.' + index2, (edge, n, random) => drawParts2(edge, n, width, r, random)),
      );
    });
    partsList2.forEach((e, index) => {
      fn('escape.flight.' + index, (edge, n) => drawParts3(edge, n, e));
      fn('escape.ladder.' + index, (edge, n) => drawParts4(edge, n, e));
    });
    fn('escape.drop', drawEscapeDrop);
    fn('escape.swing', drawEscapeSwing);
    fn('escape.pots', drawEscapePots, [22, 60, 170]);
    fn('escape.cooler', drawEscapeCooler, [22, 60, 220]);
    fn('escape.boxes', drawEscapeBoxes, [22, 60, 160]);
  },
};
