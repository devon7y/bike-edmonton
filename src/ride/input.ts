// @ts-nocheck
export const out = {
  steer: 0,
  go: 0,
  brake: 0,
  stand: false,
  hop: false,
  skid: false,
  lift: false,
  free: false,
  look: 0,
};
export const drawInput = (out) =>
  out.steer === 0 && out.go === 0 && out.brake === 0 && !out.hop && !out.lift && !out.skid && !out.stand;
const voice = [];
export function drawInput2(out) {
  out.steer = out.go = out.brake = out.look = 0;
  out.stand = out.hop = out.skid = out.lift = out.free = false;
}
export function doInput(e) {
  if (voice.length < 4) {
    voice.push(e);
  }
}
export function inputOf() {
  return voice.length ? voice.shift() : undefined;
}
