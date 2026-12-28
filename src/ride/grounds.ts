// @ts-nocheck
export const groundsNumber = 9.81;
export const groundsTable = {
  top: 11.18,
  most: 12.8,
  shove: 2.6,
  power: 14.5,
  standing: 0.42,
  governor: 0.45,
  push: 0.16,
  ease: 0.09,
  hub: 0.17,
  air: 0.0046,
  brake: 5.6,
  lever: 0.11,
  back: 1.05,
  backAfter: 0.3,
  uphill: 0.3,
  downhill: 0.85,
  hill: 1.3,
};
export const groundsTable2 = {
  side: 5.5,
  spin: 1.9,
  lean: 16,
  damp: 0.9,
  most: 0.56,
  weight: 0.5,
  over: 12,
  back: 12,
  bars: 1.3,
  leans: 4.2,
  counter: 0.085,
};
export const help = {
  radius: 0.33,
  ends: 0.52,
  climb: 0.27,
  pivot: 1.25,
};
const groundsTable3 = {
  drag: 0,
  grip: 1,
  rough: 0.0011,
  pitch: 0.85,
};
const groundsTable4 = {
  drag: 0.03,
  grip: 0.96,
  rough: 0.0016,
  pitch: 1.52,
};
const groundsTable5 = {
  'ground.asphalt': groundsTable3,
  'ground.asphaltOld': {
    drag: 0.02,
    grip: 0.98,
    rough: 0.0021,
    pitch: 0.6,
  },
  'ground.asphaltPatch': {
    drag: 0.03,
    grip: 0.97,
    rough: 0.0026,
    pitch: 0.7,
  },
  'ground.setts': {
    drag: 0.3,
    grip: 0.8,
    rough: 0.0062,
    pitch: 0.19,
  },
  'ground.concrete': groundsTable4,
  'ground.flags': groundsTable4,
  'ground.bluestone': groundsTable4,
  'stone.granite': groundsTable4,
  'ground.brick': {
    drag: 0.08,
    grip: 0.9,
    rough: 0.0029,
    pitch: 0.22,
  },
  'ground.hex': {
    drag: 0.04,
    grip: 0.93,
    rough: 0.002,
    pitch: 0.24,
  },
  'ground.gravel': {
    drag: 0.55,
    grip: 0.72,
    rough: 0.0045,
    pitch: 0.16,
  },
  'ground.dirt': {
    drag: 0.4,
    grip: 0.78,
    rough: 0.0042,
    pitch: 0.42,
  },
  'ground.mulch': {
    drag: 0.9,
    grip: 0.7,
    rough: 0.005,
    pitch: 0.3,
  },
  'ground.leaves': {
    drag: 0.25,
    grip: 0.72,
    rough: 0.0025,
    pitch: 0.3,
  },
  'ground.grass': {
    drag: 0.8,
    grip: 0.74,
    rough: 0.0048,
    pitch: 0.45,
  },
  'ground.sand': {
    drag: 1.5,
    grip: 0.62,
    rough: 0.0025,
    pitch: 0.35,
  },
  'ground.rock': {
    drag: 0.3,
    grip: 0.85,
    rough: 0.0085,
    pitch: 0.38,
  },
  'ground.timber': {
    drag: 0.06,
    grip: 0.9,
    rough: 0.0031,
    pitch: 0.145,
  },
  'ground.steelDeck': {
    drag: 0.05,
    grip: 0.82,
    rough: 0.0024,
    pitch: 0.12,
  },
};
export const groundOf = (surface) => groundsTable5[surface] ?? groundsTable3;
