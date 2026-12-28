// @ts-nocheck
import { Pen2 } from './pen.ts';
import { makeLook } from './look.ts';
import { listPaneCodes2 } from '../../surfaces/glass/pane-codes.ts';
import { setPaneSurface } from '../../surfaces/glass/panes.ts';

export class SheetMaker {
  sheet;
  random;
  frame;
  look;
  seed;
  ground;
  constructor(sheet, random, frame, look, seed, ground = frame.y) {
    this.sheet = sheet;
    this.random = random;
    this.frame = frame;
    this.look = look;
    this.seed = seed;
    this.ground = ground;
  }
  get lod() {
    return this.sheet.lod;
  }
  get close() {
    return this.sheet.lod === 0;
  }
  solid(surface, t) {
    const look = surface === undefined ? this.look : makeLook(this.look, surface);
    const pen = this.pen('solid', t);
    pen
      .surface(look.surface, look.wear, look.gloss)
      .tint(look.tint[0], look.tint[1], look.tint[2])
      .shade(1)
      .data(0, 0, 0, this.seed);
    return pen;
  }
  glass(glass, bay, head, r = {}) {
    const [du, dv] = listPaneCodes2(bay, head);
    const pen = new Pen2(
      this.sheet.pen(
        r.clear ? 'clear' : 'glass',
        r.clear
          ? {
              shadow: 'none',
            }
          : undefined,
      ),
      this.frame,
      du,
      dv,
    );
    const tint = glass?.tint ?? [255, 255, 255];
    pen.tint(tint[0], tint[1], tint[2]).shade(1);
    setPaneSurface(pen, glass, r.seed ?? this.random(), r.old ?? false);
    return pen;
  }
  pen(e, shadow) {
    return new Pen2(
      this.sheet.pen(
        e,
        shadow
          ? {
              shadow,
            }
          : undefined,
      ),
      this.frame,
    );
  }
  with(surface) {
    return new SheetMaker(this.sheet, this.random, this.frame, makeLook(this.look, surface), this.seed, this.ground);
  }
  in(frame) {
    return new SheetMaker(this.sheet, this.random, frame, this.look, this.seed, this.ground);
  }
  at(x, y, z, yaw = 0, pitch = 0, roll = 0) {
    return this.in(this.frame.within(x, y, z, yaw, pitch, roll));
  }
  aloft(e) {
    return this.frame.y + this.frame.yy * e - this.ground > 13;
  }
  raised(e, t = 7.5) {
    return this.frame.y + this.frame.yy * e - this.ground > t;
  }
  worth(e, t, n) {
    if (this.close) {
      return true;
    }
    const r = Math.max(e, t, n);
    const i = e + t + n - r - Math.min(e, t, n);
    return this.lod === 1 ? i >= 0.09 && r >= 0.3 : i >= 0.7 && r >= 2;
  }
  sides(e, t, n = 0) {
    if (t !== undefined && t <= 8) {
      return t;
    }
    const r = Math.round(5 + 11 * Math.sqrt(e));
    const i = Math.min(64, Math.max(7, t === undefined ? r : Math.min(t, r + 5)));
    return this.lod === 0
      ? e < 1.5 && i > 9 && this.aloft(n)
        ? Math.max(9, Math.round(i * 0.6))
        : i
      : this.lod === 1
        ? Math.max(6, Math.round(i * 0.5))
        : Math.max(5, Math.round(i * 0.3));
  }
}
