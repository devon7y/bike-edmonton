// @ts-nocheck
import { attribute, unpackUnorm4x8 as unpackUnorm4x8_2, varying as varying4, vec3 } from 'three/tsl';

const look = attribute('look', 'uvec3');
const unpackUnorm4x8 = unpackUnorm4x8_2(look.x);
const flat = (node) => node.setInterpolation('flat');
export const int = flat(varying4(unpackUnorm4x8.x.mul(255), 'vRow'))
  .add(0.5)
  .toInt();
export const varying = varying4(vec3(unpackUnorm4x8.y, unpackUnorm4x8.z.mul(2).sub(1), unpackUnorm4x8.w), 'vWorn');
export const varying2 = varying4(tintOf(unpackUnorm4x8_2(look.y).xyz), 'vTint');
export const varying3 = varying4(unpackUnorm4x8_2(look.z), 'vData');
export function tintOf(xyz) {
  return xyz.mul(xyz.mul(xyz.mul(0.305306).add(0.682171)).add(0.012523));
}
