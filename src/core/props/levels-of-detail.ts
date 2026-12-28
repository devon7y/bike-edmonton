// @ts-nocheck
import { makeOut } from '../make/make.ts';
import { randomOf3 } from '../random.ts';
import { listLooseSheet, sheetOf } from '../make/loose-sheet.ts';
import { askWorkerOf } from './ask-worker.ts';
import { makeMovingLoad, text } from './moving-load.ts';

const listLevelsOfDetail = (ctx, sheet) =>
  listLooseSheet(sheet).map(({ channel, geometry, shadow }) => ({
    geometry,
    material: ctx.materials.get(channel),
    shadow,
  }));
const levelsOfDetailList = ['solid', 'glass', 'sign', 'glow', 'leaf', 'decal', 'clear'];
const levelsOfDetailNumber = 4;
const seen = new WeakSet();
export function defineProp(ctx, thing, drawBatteryViewer, to, lods) {
  ctx.props.define(thing, makeProp(ctx, thing, drawBatteryViewer, to, lods));
}
export function makeProp(ctx, text, build, to, lods, a = false) {
  doLevelsOfDetail2(ctx);
  return to.map((to, index) => {
    const lod = lods?.[index] ?? Math.min(index, 2);
    const c = () => {
      const sheet = sheetOf(lod);
      build(makeOut(sheet, randomOf3(text, 1)).turn(Math.PI), lod);
      return listLevelsOfDetail(ctx, sheet);
    };
    return a ? askWorkerOf(ctx, text, lod, to, c) : makeMovingLoad(to, c);
  });
}
function doLevelsOfDetail2(ctx) {
  if (seen.has(ctx)) {
    return;
  }
  seen.add(ctx);
  const fn = (t) =>
    makeMovingLoad(1, () => {
      const sheet = sheetOf(0);
      for (const e of t) {
        const out = sheet.pen(e);
        const fn = (x, y) => out.vertex(x, y, 0, 0, 0, 1, x, y);
        out.quad(fn(0, 0), fn(0.1, 0), fn(0.1, 0.1), fn(0, 0.1));
      }
      return listLevelsOfDetail(ctx, sheet);
    });
  ctx.props.define(text, [fn(levelsOfDetailList)]);
  ctx.props.moving(text, [fn(levelsOfDetailList.slice(0, levelsOfDetailNumber))], 1);
}
