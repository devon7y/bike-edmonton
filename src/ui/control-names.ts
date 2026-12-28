// @ts-nocheck
export const controlNamesTable = {
  pedal: 'Pedal',
  steer: 'Steer',
  brake: 'Brake',
  stand: 'Stand on the pedals',
  hop: 'Hop',
  skid: 'Skid',
  wheelie: 'Wheelie, or balance at a stop',
  stoppie: 'Lift the back wheel',
  hands: 'Ride no-handed',
  bell: 'Bell',
  view: 'Change view',
  look: 'Look round',
  back: 'Glance back',
  recover: 'Back to the street',
  map: 'City map',
  photo: 'Photo',
  menu: 'Pause',
  hide: 'Hide all this',
};
const controlNamesTable2 = {
  pedal: ['W'],
  steer: ['A', 'D'],
  brake: ['S'],
  stand: ['Shift'],
  hop: ['Space'],
  skid: ['C'],
  wheelie: ['X'],
  stoppie: ['X', 'S'],
  hands: ['Z'],
  use: ['E'],
  bell: ['B'],
  view: ['V'],
  look: ['Drag'],
  back: ['Q'],
  recover: ['R'],
  map: ['M'],
  photo: ['P'],
  menu: ['Esc'],
  hide: ['H'],
};
const controlNamesTable3 = {
  pedal: ['RT'],
  steer: ['Left stick'],
  brake: ['LT'],
  stand: ['RB'],
  hop: ['A'],
  skid: ['LB'],
  wheelie: ['X'],
  stoppie: ['X', 'LT'],
  hands: ['D-pad ↑'],
  use: ['B'],
  bell: ['D-pad ↓'],
  view: ['Y'],
  look: ['Right stick'],
  map: ['View'],
  menu: ['Menu'],
};
const controlNamesTable4 = {
  ...controlNamesTable3,
  pedal: ['R2'],
  brake: ['L2'],
  stand: ['R1'],
  hop: ['Cross'],
  skid: ['L1'],
  wheelie: ['Square'],
  stoppie: ['Square', 'L2'],
  use: ['Circle'],
  view: ['Triangle'],
  map: ['Create'],
  menu: ['Options'],
};
const controlNamesTable5 = {
  pedal: ['Hold'],
  steer: ['Slide ← →'],
  brake: ['Slide ↓'],
  stand: ['Slide ↑'],
  hop: ['Flick ↑'],
  bell: ['Tap'],
  look: ['2nd thumb ← →'],
  wheelie: ['2nd thumb ↑'],
  skid: ['2nd thumb ↓'],
  map: ['Small map'],
};
let controlNamesFlag = false;
window.addEventListener('gamepadconnected', (event) => {
  controlNamesFlag = /054c|playstation|dualsense|dualshock/i.test(event.gamepad.id);
});
export const controlNamesOf = (using) =>
  using === 'keys'
    ? controlNamesTable2
    : using === 'touch'
      ? controlNamesTable5
      : controlNamesFlag
        ? controlNamesTable4
        : controlNamesTable3;
