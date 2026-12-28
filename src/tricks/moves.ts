// @ts-nocheck
import { partsList, partsList2, wheel } from '../bike/parts.ts';

export const movesNumber = 9.81;
const movesNumber2 = Math.PI / 180;
export const runner = {
  front: -partsList[2],
  rear: partsList2[2],
  wheel,
  middle: 0.95,
};
export const who = {
  low: 0.2,
  high: 0.5,
  flow: 0.6,
  load: 0.38,
  early: 0.14,
  late: 0.11,
  edge: 1.2,
  nose: 0.2,
  level: -0.05,
};
export const entry = {
  gap: 0.1,
  mostUp: 6.5,
  drift: 0.28,
  counts: 0.62,
};
export const shot = {
  rate: 7.6,
  ease: 0.09,
  settle: 0.2,
  clean: 30 * movesNumber2,
  rough: 62 * movesNumber2,
};
export const pass = {
  least: 0.72,
  quickest: 0.5,
  slowest: 1.05,
  clean: 38 * movesNumber2,
};
export const shot2 = {
  roll: 0.72,
  turn: 0.5,
  ease: 0.11,
};
export const movesTable = {
  wheelie: 29 * movesNumber2,
  manual: 22 * movesNumber2,
  pull: 9,
  sit: 5.5,
  brake: 16,
  topple: 6,
  damp: 8.5,
  hold: 0.86,
  creep: 0.22,
  rest: 5,
  over: 50 * movesNumber2,
  down: 1.5 * movesNumber2,
  waver: 0.55,
  steer: 0.6,
  slowest: 1.4,
};
export const shot3 = {
  fastest: 2.6,
  slowest: 0.5,
  angle: 21 * movesNumber2,
  ease: 0.17,
  swing: 6.5,
  swingBelow: 5.5,
  drag: 0.5,
};
export const movesTable2 = {
  from: 3.2,
  until: 0.6,
  straight: 19 * movesNumber2,
  turned: 52 * movesNumber2,
  ease: 0.15,
  turn: 1.15,
  grip: 5.4,
  drag: 3.9,
  across: 3,
  into: 0.33,
};
export const shot4 = {
  from: 2.4,
  ease: 0.14,
  steer: 0.5,
};
export const movesTable3 = {
  below: 0.35,
  drag: 6,
  rock: 0.032,
  bar: 0.33,
  ease: 0.17,
};
export const movesTable4 = {
  slowest: 2.2,
  angle: 42 * movesNumber2,
  reach: 0.55,
  above: 0.3,
  below: 0.16,
  sees: 0.8,
  over: 0.14,
  snap: 0.07,
  drag: 0.9,
  hang: 0.2,
  across: 68 * movesNumber2,
  calm: 1.1,
  tip: 0.9,
  hold: 2.6,
  falls: 0.62,
  off: 0.55,
};
export const movesTable5 = {
  slowest: 4.6,
  angle: 48 * movesNumber2,
  gravity: 0.34,
  longest: 1.25,
  roll: 66 * movesNumber2,
  ease: 0.1,
  lift: 2.1,
  sink: -2.2,
  drag: 1.1,
  jump: 3,
  away: 20 * movesNumber2,
};
export const movesTable6 = {
  near: 0.55,
  close: 0.24,
  clear: 1,
  speed: 4.5,
  again: 5,
};
export const shot5 = {
  from: 1,
  to: 7.5,
  aside: 0.85,
  speed: 5.5,
  angle: 0.35,
  ease: 0.7,
  help: 1.5,
  counts: 1.5,
};
export const pass2 = {
  gap: 2.1,
  least: 3,
  full: 6,
};
export const userData = {
  rate: 0.42,
  into: 0.1,
  out: 0.35,
  rest: 11,
};
export const rider = {
  lift: 0.7,
  hands: 1.5,
  skid: 1.2,
  grind: 0.35,
  wall: 0.2,
};
