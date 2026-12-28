// @ts-nocheck
import { listPaneCodes, listPaneCodes3, paneCodesOf, paneCodesOf2 } from './pane-codes.ts';
import { look, makeLook } from '../../core/make/look.ts';
import { wallsTable } from '../walls.ts';
import { homeOf } from '../rooms/names.ts';

const panesTable = {
  home: 0.45,
  office: 0.35,
  loft: 0.4,
  lobby: 1,
  hall: 0.8,
  dark: 0.04,
  none: 0,
  empty: 0.05,
  stair: 0.7,
  gallery: 0.8,
  bank: 0.8,
};
export const listPanes = (frame) => {
  const { surface, tint } = makeLook(look, {
    surface: 'paint.gloss',
    ...frame,
  });
  const rgb = wallsTable[surface].rgb;
  return [(tint[0] * rgb[0]) / 255, (tint[1] * rgb[1]) / 255, (tint[2] * rgb[2]) / 255];
};
export function setPaneSurface(pen, glass, random, old = false) {
  const room = glass?.room ?? 'home';
  const blinds = glass?.blinds ?? (room === 'home' ? 0.4 : room === 'office' ? 0.3 : 0);
  const o = blinds <= 0 ? 0 : Math.min(1, Math.max(0, blinds * 2 * ((random * 37.71) % 1)));
  pen.surface(
    'glass.dark',
    0.15 + 0.3 * ((random * 91.3) % 1),
    glass?.mirror ?? (old ? -0.3 - 0.4 * ((random * 53.9) % 1) : 0),
  );
  pen.data(random, homeOf(room), o, glass?.lit ?? panesTable[room] ?? 0.9);
}
export function panesOf(e) {
  const fill = e.fill ?? 'sash';
  if (e.panes && e.panes[0] > 100) {
    return listPaneCodes(e.panes[0] - 100);
  }
  if (fill !== 'sash' && fill !== 'ac' && fill !== 'casement' && fill !== 'fixed' && fill !== 'steel') {
    return null;
  }
  const [n, r] =
    e.panes ??
    (fill === 'steel'
      ? [Math.max(2, Math.round(e.w / 0.5)), Math.max(2, Math.round(e.h / 0.55))]
      : fill === 'casement'
        ? [1, 3]
        : [1, 1]);
  const i = fill === 'casement' ? Math.max(1, Math.round(e.w / 0.75)) : 1;
  return n * i > 8 || r > 4 ? null : [fill === 'ac' ? 'sash' : fill, n * i, r];
}
export function panesOf2(pen, frame, w, h, glass, random, o, look, c = false) {
  const old = o[0] === 'sash' || o[0] === 'steel';
  const u = listPanes(frame);
  const point = look ? listPanes(look) : u;
  setPaneSurface(pen, glass, random, old);
  pen
    .surface(
      'glass.dark',
      paneCodesOf(o, c),
      look ? paneCodesOf2(...u) : (glass?.mirror ?? (old ? -0.3 - 0.4 * ((random * 53.9) % 1) : 0)),
    )
    .tint(point[0], point[1], point[2])
    .shade(1);
  return listPaneCodes3(w, h, !!look);
}
export function drawPanes(out, frame, x, x1, y, head, z, glass, random, l, look, d = false) {
  const x1_2 = x1 - x;
  const head2 = head - y;
  const [u, v] = panesOf2(out, frame, x1_2, head2, glass, random, l, look, d);
  out.quad(
    out.vertex(x, y, z, 0, 0, 1, u, v),
    out.vertex(x1, y, z, 0, 0, 1, u + x1_2, v),
    out.vertex(x1, head, z, 0, 0, 1, u + x1_2, v + head2),
    out.vertex(x, head, z, 0, 0, 1, u, v + head2),
  );
}
