// @ts-nocheck
import { picturesOf3, picturesValue } from '../rooms/pictures.ts';
import { makeCityPictures } from './city-pictures.ts';
import { paneOf7, paneOf8, paneTable } from './pane.ts';
import { isPhone } from '../../core/quality.ts';

let stream = null;
let hooks = null;
export const system = {
  name: 'glass',
  needs: isPhone() ? [] : picturesValue,
  start(ctx) {
    hooks = picturesOf3(ctx);
    stream = makeCityPictures(ctx);
    ctx.materials.make('glass', paneOf7);
    ctx.materials.make('clear', paneOf8);
  },
  frame(e, ctx) {
    stream.update(ctx);
    paneTable.lamps.value = 0.016 + 0.042 * ctx.sky.night;
    paneTable.goods.value = paneTable.lamps.value * 0.6;
  },
  ready: () => (hooks?.ready ?? false) && (stream?.ready() ?? false),
};
