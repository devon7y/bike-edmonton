// @ts-nocheck
import { kindsOf2 } from '../tricks/kinds.ts';
import { doControls2, out, shaders } from '../ride/controls.ts';
import { Driver } from './thumbs.ts';
import { tiltTable } from './tilt.ts';
import { makeElement, store, stored, toggleClass } from './elements.ts';

const touchButtonsNumber = 45;
export function makeTouchButtons(ctx) {
  const element = makeElement('i', 'ring');
  const box = makeElement('div', 'glass', element);
  const driver = new Driver(out, () => doControls2('bell'));
  const rider = {
    onFoot: false,
    airborne: false,
    left: 0,
  };
  let a = 0;
  let now = 0;
  let s = stored('ridden', 0);
  let midX = NaN;
  let midY = NaN;
  const fn = (e) => (event) => {
    driver.up(event.pointerId, performance.now(), e);
  };
  box.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    try {
      box.setPointerCapture(event.pointerId);
    } catch {}
    out.on = true;
    ctx.rider.using = 'touch';
    driver.down(event.pointerId, event.clientX, event.clientY, performance.now());
  });
  box.addEventListener('pointermove', (event) => {
    driver.move(event.pointerId, event.clientX, event.clientY, performance.now());
  });
  box.addEventListener('pointerup', fn(false));
  box.addEventListener('pointercancel', fn(true));
  box.addEventListener('lostpointercapture', fn(true));
  for (const e of ['blur', 'pagehide']) {
    window.addEventListener(e, () => driver.clear());
  }
  out.now = () => {
    const { state, airborne } = ctx.rider;
    const now2 = performance.now();
    const c = (now2 - now) / 1000;
    now = now2;
    if (shaders.busy || shaders.photo || state === 'above') {
      driver.clear();
    } else {
      a = airborne ? a + c * ctx.clock.rate : 0;
      rider.onFoot = state === 'inside' || state === 'walking';
      rider.airborne = airborne;
      rider.left = airborne ? (kindsOf2()?.timeInAir ?? 0) - a : 0;
      driver.now(now2, rider);
      if (tiltTable.on && !rider.onFoot && !airborne && state === 'riding') {
        out.steer = Math.max(-1, Math.min(1, out.steer + tiltTable.steer));
      }
    }
  };
  ctx.bus.on('bump', ({ strength }) => {
    if (ctx.rider.using === 'touch' && strength > 0.25) {
      navigator.vibrate?.(Math.round(10 + 30 * Math.min(1, strength)));
    }
  });
  return {
    box,
    update(n) {
      const riding = driver.riding;
      toggleClass(element, 'on', riding);
      if (riding) {
        if (ctx.rider.speed > 1 && (s += n) > touchButtonsNumber && !element.classList.contains('known')) {
          element.classList.add('known');
          store('ridden', 46);
        }
        toggleClass(element, 'braking', out.brake > 0);
        if (driver.midX !== midX || driver.midY !== midY) {
          midX = driver.midX;
          midY = driver.midY;
          element.style.transform = `translate(${midX.toFixed(1)}px,${midY.toFixed(1)}px)`;
        }
      } else {
        midX = NaN;
      }
    },
  };
}
