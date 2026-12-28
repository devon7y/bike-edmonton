// @ts-nocheck
import { drawBoard } from '../../signs/board.ts';
import { drawFlags } from '../../signs/flags.ts';
import { SheetMaker } from './sheet-maker.ts';
import { Pen } from './pen.ts';
import { look, makeLook } from './look.ts';
import {
  doSolids,
  doSolids2,
  doSolids5,
  doSolids6,
  drawSolids,
  drawSolids3,
  drawSolids4,
  drawSolids5,
} from './solids.ts';
import { doSteps, doSteps2 } from './steps.ts';
import { drawOpenings, openingsOf4 } from '../../buildings/openings.ts';
import { drawCurtain, drawCurtain2 } from './curtain.ts';
import { drawRoofs } from './roofs.ts';
import { drawRails, drawRails2, drawRails5, drawRails6, drawRails7 } from './rails.ts';
import { doRailings, drawRailings, drawRailings2, drawRailings3, drawRailings4 } from '../../spans/railings.ts';
import { drawClocks, drawClocks2, drawClocks3 } from './clocks.ts';

export const lookOf = (out) => out.look;
class Make {
  m;
  constructor(m) {
    this.m = m;
  }
  get look() {
    return this.m.look;
  }
  get lod() {
    return this.m.sheet.lod;
  }
  get sheet() {
    return this.m.sheet;
  }
  get random() {
    return this.m.random;
  }
  at(x, y, z, yaw = 0) {
    return new Make(this.m.at(x, y, z, yaw));
  }
  turn(yaw, pitch = 0, roll = 0) {
    return new Make(this.m.at(0, 0, 0, yaw, pitch, roll));
  }
  use(t) {
    return new Make(this.m.with(t));
  }
  upTo(e) {
    return this.m.lod <= e ? this : undefined;
  }
  where(x, y, z) {
    return this.m.frame.point(x, y, z);
  }
  stop(list, t, n, r) {
    if (!(this.m.lod > 0)) {
      for (let i = 0; i + 1 < list.length; i++) {
        const point = this.m.frame.point(list[i][0], 0, list[i][1]);
        const point2 = this.m.frame.point(list[i + 1][0], 0, list[i + 1][1]);
        this.m.sheet.wall(
          point[0],
          point[2],
          point2[0],
          point2[2],
          n,
          t,
          r === undefined ? undefined : r + this.m.frame.y,
        );
      }
    }
  }
  deck(e) {
    if (this.m.lod === 0) {
      doSteps2(this.m, e);
    }
  }
  pen(e, part) {
    return e === 'solid' ? this.m.solid(undefined, part?.shadow) : this.m.pen(e, part?.shadow);
  }
  box(x, y, z, width, height, depth, o) {
    doSolids(this.m, x, y, z, width, height, depth, o);
  }
  prism(outline, bottom, top, buildings) {
    doSolids2(this.m, outline, bottom, top, buildings);
  }
  face(e, t) {
    drawSolids(this.m, e, t);
  }
  lathe(x, y, z, profile, sides, options) {
    drawSolids3(this.m, x, y, z, profile, sides, options);
  }
  tube(path, radius, sides) {
    doSolids5(this.m, path, radius, sides);
  }
  sweep(from, y, from2, skin) {
    drawSolids4(this.m, from, y, from2, skin);
  }
  dome(x, y, z, radius, height, tier) {
    doSolids6(this.m, x, y, z, radius, height, tier);
  }
  spire(x, y, z, width, depth, height, sides) {
    drawSolids5(this.m, x, y, z, width, depth, height, sides);
  }
  roof(e, t, n, r, i, slate) {
    drawRoofs(this.m, e, t, n, r, i, slate);
  }
  wall(x0, x1, y0, y1, i, a) {
    drawOpenings(this.m, x0, x1, y0, y1, i, a);
  }
  grid(e, t, n, r, i, a, o) {
    return openingsOf4(e, t, n, r, i, a, o);
  }
  glass(e, t, out) {
    drawCurtain(this.m, e, t, out);
  }
  curtain(x, x2, y, y2, i, a, settings) {
    drawCurtain2(this.m, x, x2, y, y2, i, a, settings);
  }
  cornice(e, y, n, r) {
    drawRails(this.m, e, y, n, r);
  }
  column(x, y, z, height, radius, a, o) {
    drawRails2(this.m, x, y, z, height, radius, a, o);
  }
  pilaster(x, foot, head, r, depth, a) {
    drawRails5(this.m, x, foot, head, r, depth, a);
  }
  arch(x, y, width, height, i) {
    drawRails6(this.m, x, y, width, height, i);
  }
  pediment(e, foot, n, r, depth, pier) {
    drawRails7(this.m, e, foot, n, r, depth, pier);
  }
  balustrade(e, y, n, r) {
    drawRailings(this.m, e, y, n, r);
  }
  railing(e, t, n) {
    doRailings(this.m, e, t, n);
  }
  steps(e, t, n, r, i, a, o, look) {
    doSteps(this.m, e, t, n, r, i, a, o, look);
  }
  truss(from, to, n, r, i, heights) {
    drawRailings2(this.m, from, to, n, r, i, heights);
  }
  cable(from, to, n, r, i) {
    drawRailings3(this.m, from, to, n, r, i);
  }
  louvres(x0, x1, foot, head, z) {
    drawRailings4(this.m, x0, x1, foot, head, z);
  }
  sign(x, y, z, width, height, glass) {
    drawBoard(this, x, y, z, width, height, glass);
  }
  lamp(e, t, n, r, i, a) {
    drawClocks(this.m, e, t, n, r, i, a);
  }
  flag(e, t, n, r, i, text) {
    drawFlags(this, e, t, n, r, i, text);
  }
  clock(x, y, z, r, i) {
    drawClocks2(this.m, x, y, z, r, i);
  }
  vines(e, t, n, r, i, a) {
    drawClocks3(this.m, e, t, n, r, i, a);
  }
}
export function makeOut(
  sheet,
  random,
  options = {
    x: 0,
    y: 0,
    z: 0,
  },
  wall,
) {
  return new Make(
    new SheetMaker(
      sheet,
      random,
      new Pen().within(options.x, options.y, options.z, options.yaw ?? 0),
      wall === undefined ? look : makeLook(look, wall),
      random(),
    ),
  );
}
export function outOf(out, random, point, point2, y, wall) {
  return makeOut(
    out,
    random,
    {
      x: point[0],
      y,
      z: point[1],
      yaw: Math.atan2(point2[1] - point[1], point2[0] - point[0]),
    },
    wall,
  );
}
