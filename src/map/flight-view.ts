// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
const flightViewNumber = Math.PI / 180;
const flightViewTable = edmonton.flight.upright;
const flightViewTable2 = edmonton.flight.lying;
export function makeFlightView(e, upright = e < 1) {
  const { x, y, z, yaw, pitch, high, wide } = upright ? flightViewTable : flightViewTable2;
  return {
    x,
    y,
    z,
    yaw,
    pitch,
    roll: 0,
    fov: (2 * Math.atan(Math.max(high, wide / e))) / flightViewNumber,
  };
}
