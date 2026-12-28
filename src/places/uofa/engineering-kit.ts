// @ts-nocheck
import { clad, panel } from './facade.ts';

export const red = { surface: 'brick.white', tint: [138, 76, 66], wear: 0.15 };
export const buff = { surface: 'brick.white', tint: [178, 156, 130], wear: 0.15 };
export const granite = { surface: 'stone.schist', tint: [255, 150, 104], wear: 0.1 };
export const pale = { surface: 'panel.metal', tint: [196, 198, 192], wear: 0.1 };
export const eave = { surface: 'panel.metal', tint: [92, 94, 90], wear: 0.1 };
export const slate = { surface: 'panel.metal', tint: [70, 82, 86], wear: 0.1 };
export const mint = { tint: [104, 164, 156], mirror: 0.28, room: 'office' };
export const cool = { tint: [118, 148, 160], mirror: 0.32, room: 'office' };
export const door = { tint: [150, 168, 160], mirror: 0.15, room: 'lobby' };
export const light = { surface: 'steel.painted', tint: [206, 212, 208] };

export const aqua = (xs, w, floors, panes = [3, 2]) =>
  floors.flatMap(([a, b]) =>
    xs.map((x) => ({
      x: x - w / 2,
      y: a,
      w,
      h: b - a,
      fill: 'fixed',
      frame: light,
      panes,
      sill: false,
      glass: { ...mint, blinds: 0.15 },
    })),
  );

export function storeys(
  wall,
  length,
  y0,
  y1,
  floors,
  { cols = Math.round(length / 1.5), glass = mint, bands = 0.2, x = 0, look = slate } = {},
) {
  const h = (y1 - y0) / floors;
  for (let i = 0; i < floors; i++) {
    const y = y0 + i * h;
    if (bands)
      wall.use(look).face([
        [x, y, 0.02],
        [x + length, y, 0.02],
        [x + length, y + h * bands, 0.02],
        [x, y + h * bands, 0.02],
      ]);
    panel(wall, { x, y: y + h * bands, w: length, h: h * (1 - bands), cols, rows: 2, frame: light, glass, deep: 0 });
    if (wall.lod === 0) wall.use(light).box(x + length / 2, y + h * bands - 0.05, 0.05, length, 0.1, 0.12, ['back']);
  }
}

export function crown(wall, length, y0, y1, over = 0.9) {
  panel(wall, {
    x: 0,
    y: y0,
    w: length,
    h: (y1 - y0) * 0.5,
    cols: Math.max(1, Math.round(length / 1.5)),
    rows: 1,
    frame: light,
    glass: mint,
    deep: 0.02,
  });
  clad(wall, pale, length, y0 + (y1 - y0) * 0.5, y1);
  if (wall.lod < 2) wall.use(eave).box(length / 2, y1 - 0.02, over / 2, length + over * 1.4, 0.35, over, []);
}

export function badge(wall, x, y, r) {
  if (wall.lod === 2) return;
  const n = wall.lod === 0 ? 20 : 8;
  const disc = (k, z) =>
    Array.from({ length: n }, (_, i) => [x + k * Math.cos((i / n) * 6.2832), y + k * Math.sin((i / n) * 6.2832), z]);
  wall.use({ surface: 'panel.metal', tint: [196, 160, 96] }).face(disc(r, 0.08));
  wall.use({ surface: 'panel.metal', tint: [44, 52, 88] }).face(disc(r * 0.78, 0.1));
  wall.use({ surface: 'panel.metal', tint: [206, 176, 116] }).face(disc(r * 0.45, 0.12));
}

export function doors(wall, x, y, n, h = 2.6) {
  if (wall.lod === 2) return;
  wall
    .at(0, 0, 0.08)
    .use(light)
    .wall(
      x - 0.1,
      x + n * 2.1 + 0.1,
      y,
      y + h + 0.3,
      Array.from({ length: n }, (_, i) => ({
        x: x + 0.08 + i * 2.1,
        y: y + 0.05,
        w: 1.95,
        h,
        fill: 'doors',
        frame: light,
        glass: { room: 'lobby' },
        panes: [1, 1],
        sill: false,
      })),
    );
}
