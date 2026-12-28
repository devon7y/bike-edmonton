// @ts-nocheck
import { outOf } from '../core/make/make.ts';
import { drawStreetSigns7 } from '../signs/street-signs.ts';
import { facesOf2 } from '../signs/faces.ts';

const stationNamesList = [0, 104, 71];
const ink = [244, 245, 242];
export function drawStationNames(spot, out, text, r) {
  if (!text) {
    return;
  }
  const a = '';
  const width = Math.min(1.22, Math.max(0.61, 0.2 + text.length * 0.078));
  const height = 0.229;
  const board = stationNamesList;
  const l =
    spot.roadway(0, 3.2) && !spot.roadway(0, -3.2)
      ? 1
      : spot.roadway(0, -3.2) && !spot.roadway(0, 3.2)
        ? -1
        : spot.r(9) < 0.5
          ? 1
          : -1;
  const u = spot.at(0, l * 0.07);
  const d = spot.at(0, l * (0.07 + width));
  const base = spot.y + r;
  const random = spot.tile.random('blade ' + text);
  const out2 = outOf(out, random, u, d, base).at(width / 2, height / 2, 0);
  if (a && facesOf2(a, 'han.sans')) {
    drawStreetSigns7(out2.at(0, 0.052, 0), text, width, 0.15, {
      board,
      ink,
      both: true,
    });
    for (const yaw of [0, Math.PI]) {
      const out = out2.at(0, 0, 0, yaw);
      out.sign(0, -0.072, 0.001, width, 0.098, {
        text: '',
        board,
        raised: 0.004,
      });
      out.sign(0, -0.072, 0.006, width * 0.9, 0.082, {
        text: [...a].join(' '),
        letters: 'han.sans',
        ink,
        board: null,
        raised: 0,
      });
    }
  } else {
    drawStreetSigns7(out2, text, width, height, {
      board,
      ink,
      both: true,
    });
  }
  if (!(out.lod > 0)) {
    outOf(out, random, u, d, base, {
      surface: 'steel.galvanised',
    }).box(0, 0.02, 0, 0.1, 0.189, 0.03);
  }
}
