// @ts-nocheck
import { lower } from './blocks.ts';
import { macewan } from './macewan.ts';
import { towers } from './towers.ts';

export const place = { id: 'downtown', name: 'Downtown', landmarks: [...towers, ...lower, ...macewan] };
