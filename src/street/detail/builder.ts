// @ts-nocheck
import { doCovers2, doCovers5, doCovers6 } from './covers.ts';
import { doGutters } from './gutters.ts';
import { doLeaves2, doLeaves3 } from './leaves.ts';
import { Bus } from './footing.ts';
import { doPatches, doPatches2, doPatches3, doPatches4, doPatches5 } from './patches.ts';
import { doStains, doStains2 } from './stains.ts';

const groundUnder = {
  owner: 'ground-under',
  lods: [0, 1],
  build(tile, out) {
    const floor = new Bus(tile, out);
    doPatches3(floor);
    doPatches(floor, false);
  },
};
const groundDetail = {
  owner: 'ground-detail',
  lods: [0, 1],
  build(tile, out) {
    const floor = new Bus(tile, out);
    doPatches4(floor);
    doPatches2(floor);
    doPatches(floor, true);
    doStains(floor);
    doStains2(floor);
    doPatches5(floor);
    doCovers6(floor, out);
    doCovers2(floor);
    doCovers5(floor);
    doGutters(floor);
    doLeaves2(floor);
    doLeaves3(floor);
  },
};
export const builders = [groundUnder, groundDetail];
