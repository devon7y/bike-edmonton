// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';

export function listLatLon2(lat, lon) {
  return edmonton.project(lat, lon);
}
