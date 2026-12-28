// @ts-nocheck
import { askOnCover } from '../ui/cover-screen.ts';

const WHERE_KEY = 'ride.where';
const LOADS_KEY = 'ride.loads';
const reloadNumber = 30;
const reloadNumber2 = 2;
const reloadNumber3 = 2;
const reloadNumber4 = 4;
function readStored(e) {
  try {
    return JSON.parse(sessionStorage.getItem(e) ?? 'null');
  } catch {
    return null;
  }
}
function writeStored(e, t) {
  try {
    if (t === null) {
      sessionStorage.removeItem(e);
    } else {
      sessionStorage.setItem(e, JSON.stringify(t));
    }
  } catch {}
}
export function lastRide() {
  const e = readStored(WHERE_KEY);
  if (!e || e.again || Date.now() - e.at > reloadNumber * 60000 || ![e.x, e.z, e.yaw].every(Number.isFinite)) {
    writeStored(WHERE_KEY, null);
    return null;
  }
  writeStored(WHERE_KEY, {
    ...e,
    again: true,
  });
  return e;
}
export function rememberRide({ rider, bus }) {
  bus.on('whole', () => {
    setInterval(() => {
      if (!document.hidden) {
        writeStored(LOADS_KEY, null);
        writeStored(
          WHERE_KEY,
          rider.state === 'riding'
            ? {
                x: rider.at.x,
                z: rider.at.z,
                yaw: rider.yaw,
                at: Date.now(),
              }
            : null,
        );
      }
    }, reloadNumber2 * 1000);
  });
}
export async function guardReloads() {
  const e = Date.now();
  const list = (readStored(LOADS_KEY) ?? []).filter((t) => e - t < reloadNumber4 * 60000);
  writeStored(LOADS_KEY, [...list, e]);
  if (!(list.length < reloadNumber3)) {
    await askOnCover('This phone is short of memory. Closing other tabs helps.', 'Start again');
    writeStored(LOADS_KEY, [e]);
  }
}
