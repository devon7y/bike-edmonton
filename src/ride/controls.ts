// @ts-nocheck
let controlsValue;
export const out = {
  on: false,
  steer: 0,
  pedal: 0,
  brake: 0,
  hop: false,
  skid: false,
  lift: false,
  sprint: false,
  lookX: 0,
  lookY: 0,
  looking: false,
  now: null,
};
const controlsList = [];
const byKey = new Map();
export const shaders = {
  busy: false,
  photo: false,
  clear: true,
  telling: false,
};
export function doControls(e) {
  controlsList.push(e);
}
export function doControls2(e) {
  for (const fn of controlsList) {
    fn(e);
  }
}
export function doControls3(e, shop) {
  const shop2 = byKey.get(e);
  if (shop === null) {
    if (shop2) {
      byKey.delete(e);
    }
  } else if (!(shop2 && shop2.text === shop.text && shop2.at === shop.at)) {
    byKey.delete(e);
    byKey.set(e, shop);
  }
}
export function controlsOf() {
  let e = null;
  byKey.forEach((t) => {
    e = t;
  });
  return e;
}
export function doControls4(e) {
  controlsValue = e;
}
