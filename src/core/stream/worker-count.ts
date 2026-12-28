// @ts-nocheck
import { coreCount } from '../quality.ts';

const SLOTS = Math.max(2, coreCount() - 2);
let workerCountNumber = 0;
let workerCountNumber2 = 0;
let workerCountFlag = false;
const workerCountList = [];
let isWorkerCount = () => false;
export const doWorkerCount = (e) => {
  isWorkerCount = e;
};
export const hasSpareSlot = () =>
  workerCountNumber < SLOTS &&
  workerCountNumber2 < (SLOTS > 3 && isWorkerCount() ? SLOTS - 2 : workerCountFlag ? SLOTS - 1 : SLOTS);
export const hasSlot = () => workerCountNumber < SLOTS;
export const onSlotFreed = (e) => {
  workerCountList.push(e);
};
export function takeSlot(e) {
  workerCountNumber++;
  if (e) {
    workerCountNumber2++;
  } else {
    workerCountFlag = true;
  }
}
export function freeSlot(e) {
  workerCountNumber--;
  if (e) {
    workerCountNumber2--;
  }
  for (const fn of workerCountList) {
    fn();
  }
}
