// @ts-nocheck
import { equirectUV, texture } from 'three/tsl';
import { surroundings } from '../sky/surroundings.ts';
import './fog.ts';

export const skyColourOf = (reflect, log2 = 0) => texture(surroundings, equirectUV(reflect)).level(log2).rgb;
