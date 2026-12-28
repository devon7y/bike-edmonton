// @ts-nocheck
import { doControls, out as out3, shaders } from './controls.ts';
import { doInput, drawInput2, out as out4 } from './input.ts';
import { clamp } from '../core/maths.ts';

const keysTable = {
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyW: 'go',
  ArrowUp: 'go',
  KeyS: 'brake',
  ArrowDown: 'brake',
  ShiftLeft: 'stand',
  ShiftRight: 'stand',
  Space: 'hop',
  KeyC: 'skid',
  KeyX: 'lift',
  KeyZ: 'free',
};
const keysTable2 = {
  KeyE: 'use',
  Enter: 'use',
  KeyR: 'recover',
  KeyB: 'bell',
  KeyV: 'view',
};
const out = {
  hop: 0,
  use: 1,
  lift: 2,
  view: 3,
  skid: 4,
  stand: 5,
  brake: 6,
  go: 7,
  stick: 10,
  free: 12,
  bell: 13,
};
const keysList = [
  [out.use, 'use'],
  [out.view, 'view'],
  [out.bell, 'bell'],
];
const keysNumber = 0.13;
const keysNumber2 = 0.5;
const keysOf = (ax) => {
  const ax2 = Math.abs(ax);
  return ax2 < keysNumber ? 0 : Math.sign(ax) * Math.min(1, (ax2 - keysNumber) / 0.87);
};
const out2 = {
  left: false,
  right: false,
  go: false,
  brake: false,
  stand: false,
  hop: false,
  skid: false,
  lift: false,
  free: false,
};
const doKeys = () => {
  for (const e in out2) {
    out2[e] = false;
  }
};
const keysArray = new Uint8Array(16);
let keysNumber3 = 0;
let keysNumber4 = 0;
let keysNumber5 = 0;
let keysNumber6 = 0;
export function doKeys2(ctx) {
  doControls((e) => {
    if (e !== 'map') {
      doInput(e);
    }
  });
  if (typeof window !== 'undefined' && typeof window.addEventListener == 'function') {
    window.addEventListener('keydown', (event) => {
      const target = event.target;
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      const r = keysTable[event.code];
      const i = keysTable2[event.code];
      if (r || i) {
        if (!(
          shaders.busy ||
          (target?.tagName === 'BUTTON' &&
            (event.code === 'Space' || event.code === 'Enter') &&
            ctx.rider.state === 'above')
        )) {
          event.preventDefault();
          keysNumber3 = ++keysNumber5;
          if (r) {
            out2[r] = true;
          } else if (!event.repeat) {
            doInput(i);
          }
        }
      }
    });
    window.addEventListener('keyup', (event) => {
      const t = keysTable[event.code];
      if (t) {
        out2[t] = false;
      }
      if (event.key === 'Meta') {
        doKeys();
      }
    });
    window.addEventListener('blur', doKeys);
    document.addEventListener('visibilitychange', doKeys);
  }
}
export function doKeys3(ctx, t) {
  out3.now?.();
  let gamepad = null;
  if (typeof navigator !== 'undefined' && navigator.getGamepads) {
    for (const gamepad2 of navigator.getGamepads()) {
      if (gamepad2?.connected && gamepad2.mapping === 'standard') {
        gamepad = gamepad2;
        break;
      }
    }
  }
  const buttons = gamepad?.buttons;
  const fn = (e) => buttons?.[e]?.pressed === true;
  let steer = +!!out2.right - !!out2.left;
  let pedal = +!!out2.go;
  let brake = +!!out2.brake;
  if (gamepad && buttons) {
    const c = keysOf(gamepad.axes[0] ?? 0);
    const l = keysOf(gamepad.axes[1] ?? 0);
    const button = buttons[out.go]?.value ?? 0;
    const button2 = buttons[out.brake]?.value ?? 0;
    if (c || l || button > 0.05 || button2 > 0.05 || buttons.some((button) => button.pressed)) {
      keysNumber4 = ++keysNumber5;
    }
    if (c) {
      steer = c * (0.5 + keysNumber2 * Math.abs(c));
    }
    pedal = Math.max(pedal, button > 0.05 ? button : 0, ctx.rider.state === 'riding' ? 0 : -l);
    brake = Math.max(brake, button2 > 0.05 ? button2 : 0, ctx.rider.state === 'riding' ? 0 : l);
    for (const [e, n] of keysList) {
      const r = +!!fn(e);
      if (r && !keysArray[e] && t) {
        doInput(n);
      }
      keysArray[e] = r;
    }
  }
  steer = clamp(steer + out3.steer, -1, 1);
  pedal = Math.max(pedal, out3.pedal);
  brake = Math.max(brake, out3.brake);
  if (keysNumber3 > keysNumber4 || keysNumber4) {
    const using = keysNumber3 >= keysNumber4 ? 'keys' : 'pad';
    if (keysNumber5 !== keysNumber6) {
      keysNumber6 = keysNumber5;
      ctx.rider.using = using;
      if (out3.on) {
        out3.on = false;
      }
    }
  }
  if (!t || shaders.busy) {
    doKeys();
    drawInput2(out4);
  } else {
    out4.steer = steer;
    out4.brake = brake;
    out4.go = brake > 0.1 ? 0 : pedal;
    out4.stand = out2.stand || fn(out.stand) || fn(out.stick) || out3.sprint;
    out4.hop = out2.hop || fn(out.hop) || out3.hop;
    out4.skid = out2.skid || fn(out.skid) || out3.skid;
    out4.lift = out2.lift || fn(out.lift) || out3.lift;
    out4.free = out2.free || fn(out.free);
  }
}
