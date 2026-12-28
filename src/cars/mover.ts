// @ts-nocheck
export const from = Array.from(
  {
    length: 160,
  },
  () => ({
    mover: null,
    turn: 0,
    model: 0,
    seed: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    roll: 0,
    steer: 0,
    rolled: 0,
    braking: false,
    siren: false,
    signal: 0,
  }),
);
export const from2 = Array.from(
  {
    length: 40,
  },
  () => ({
    mover: null,
    turn: 0,
    sort: 'own',
    seed: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    lean: 0,
    steer: 0,
    crank: 0,
    rolled: 0,
    speed: 0,
    foot: 0,
  }),
);
