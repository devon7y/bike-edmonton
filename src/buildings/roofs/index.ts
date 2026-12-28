// @ts-nocheck
import { makeOut } from '../../core/make/make.ts';
import { doMakeCover, drawMakeCover, drawMakeCover2, drawMakeCover3, makeMakeCover } from './make-cover.ts';
import { drawBulkheads, drawBulkheads3, drawBulkheads4, drawBulkheads5 } from './bulkheads.ts';
import { thingsOf3 } from './things.ts';
import { doGardens2, gardensOf2 } from './gardens.ts';
import '../wall-graffiti.ts';
import { outlinesOf4 } from '../outlines.ts';

export function drawRoof(out, sheet) {
  if (out.foot > 2.5) {
    doRoofs(out, sheet);
  }
  if (gardensOf2(out)) {
    doGardens2(out, sheet);
    return;
  }
  const tower = makeMakeCover(out);
  drawMakeCover2(out, sheet, tower);
  const pipes = thingsOf3(out, tower);
  const random = out.random('roof kit');
  const a = sheet.lod > 0;
  doMakeCover(out, sheet, tower, pipes.room);
  const fn = (x, y, z, o = 0) =>
    makeOut(sheet, random, {
      x,
      y,
      z,
      yaw: pipes.yaw + o,
    });
  for (const house of pipes.houses) {
    drawBulkheads(fn(house.x, tower.y, house.z, house.turn), house);
  }
  for (const stack of pipes.stacks) {
    drawBulkheads3(fn(stack.x, tower.y + stack.up, stack.z, stack.turn), stack);
  }
  for (const terrace of pipes.terraces) {
    drawBulkheads5(fn(terrace.x, tower.y + terrace.up, terrace.z, terrace.turn), terrace);
  }
  const edge = makeOut(sheet, random, {
    x: 0,
    y: tower.y,
    z: 0,
  });
  for (const duct of pipes.ducts) {
    drawBulkheads4(edge, duct);
  }
  for (const copy of pipes.copies) {
    sheet.stand(copy.prop, copy.x, tower.y + copy.up, copy.z, pipes.yaw + copy.turn + Math.PI, copy.scale, copy.tint);
  }
  if (!a) {
    drawMakeCover3(out, sheet, tower, pipes.room);
  }
}
function doRoofs(ctx, sheet) {
  const shade = drawMakeCover(sheet.pen('solid'), {
    surface: 'concrete',
    wear: 0.5,
  }).shade(0.45);
  const base = ctx.base + ctx.foot;
  const rings = ctx.rings.flat();
  const list = rings.map((ring) =>
    shade.vertex(ring[0], base, ring[1], 0, -1, 0, ring[0] - rings[0][0], ring[1] - rings[0][1]),
  );
  const list2 = outlinesOf4(ctx.rings.map((ring) => ring.map((point) => [point[0], -point[1]])));
  for (let i = 0; i < list2.length; i += 3) {
    shade.triangle(list[list2[i]], list[list2[i + 2]], list[list2[i + 1]]);
  }
  shade.shade(1);
}
export { makeMakeCover as deckOf } from './make-cover.ts';
export { drawWallGraffiti as drawBack } from '../wall-graffiti.ts';
export { thingsOf3 as layOut } from './things.ts';
