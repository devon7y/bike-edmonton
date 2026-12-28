// @ts-nocheck
import { finish, masonry } from './street-kit.ts';

const survey = {
  id: 217207,
  name: 'East corner of Whyte Avenue and 104 Street',
  key: 'corner-104-east',
  at: [-402.6, 2967.0],
  ground: 71.8,
  top: 81.98,
  ring: [
    [-397.46, 2986.67],
    [-397.4, 2947.31],
    [-407.58, 2947.37],
    [-407.95, 2986.42],
  ],
};

const wall = finish('brick.face', [151, 78, 59]);
const trim = finish('stone.limestone', [208, 191, 163]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);
const fascia = finish('panel.metal', [160, 87, 54]);
export const corner104East = masonry(survey, {
  material: wall,
  trim,
  levels: [{ y: 77.25, h: 1.77, w: 0.94, lintel: true }],
  edges: {
    1: {
      bays: 3,
      margin: 0.46,
      stores: [{ trim: fascia }, null],
      bands: [76.05],
      cornice: { tall: 0.42, deep: 0.25 },
      piers: [72.04, 78.0],
    },
    2: {
      bays: 10,
      margin: 0.45,
      stores: [{ trim: fascia }, { trim: dark }, null, { trim: dark }],
      bands: [76.06],
      cornice: { tall: 0.45, deep: 0.31 },
      piers: [72.02, 78.1],
    },
  },
});
