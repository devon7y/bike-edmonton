// @ts-nocheck
import { legislature } from './legislature.ts';
import { fountains, river, skylights } from './grounds.ts';
import { bowker } from './bowker.ts';
import { monuments } from './monuments.ts';
import { offices } from './government.ts';
import { gatehouses, qeii } from './qeii.ts';

export const place = {
  id: 'legislature',
  name: 'Alberta Legislature',
  landmarks: [legislature, fountains, river, skylights, qeii, ...gatehouses, bowker, ...offices, ...monuments],
};
