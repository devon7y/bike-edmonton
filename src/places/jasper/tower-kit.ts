// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { darkMetal, strip } from '../whyte/street-kit.ts';

export function bandedTier(
  out,
  ring,
  bottom,
  top,
  {
    wall,
    glazing,
    frame = darkMetal,
    glass,
    bay = 2.05,
    floor = 3.7,
    glassShare = 0.58,
    pilaster = 0,
    ledge = 0,
    close = true,
    edge,
  },
) {
  sides(out, ring, (side, length, i, a, b) => {
    if (edge?.(side, length, i, a, b)) return;
    const height = top - bottom;
    const floors = Math.max(1, Math.round(height / floor));
    if (length < 1.35 || height < 1.5) {
      side.use(wall).wall(0, length, bottom, top, []);
      return;
    }
    const detail = side.lod < 2;
    const storeys = detail ? floors : Math.min(floors, 6, Math.max(2, Math.floor(100 / ring.length)));
    const step = height / storeys;
    const panels = Math.max(1, Math.round(length / bay));
    const border = Math.min(0.4, Math.max(0.1, length * 0.028));
    for (let level = 0; level < storeys; level++) {
      const y = bottom + level * step;
      const sill = y + step * (1 - glassShare);
      side.use(wall).wall(0, length, y, sill, []);
      if (detail) {
        pane(side, border, length - border, sill, y + step, -0.045, { n: panels, frame, glass });
        if (pilaster && side.lod === 0)
          for (let j = 1; j < panels; j++)
            side.use(wall).box((length * j) / panels, sill, 0.035, pilaster, step * glassShare, 0.18, ['back']);
        if (ledge) strip(side.use(wall), 0, length, sill - 0.09, 0.09, ledge);
      } else {
        side.use(glazing).wall(0, length, sill, y + step, []);
        continue;
      }
      side.use(wall).wall(0, border, sill, y + step, []);
      side.use(wall).wall(length - border, length, sill, y + step, []);
    }
  });
  if (close) roof(out.use(wall), ring, top - 0.23, { parapet: 0.23, cover: 'roof.gravel' });
}
