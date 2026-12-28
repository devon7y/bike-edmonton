// @ts-nocheck
import { out, shaders } from '../controls.ts';
import { clamp, leanOf, smoothstep } from './maths.ts';

const lookAroundNumber = 0.0046;
const lookAroundNumber2 = 1.3;
const lookAroundNumber3 = 2.6;
const lookAroundNumber4 = 1.5;
const high = 2.75;
const high2 = 1.05;
export class Stream {
  yaw = 0;
  pitch = 0;
  busy = 0;
  wantYaw = 0;
  wantPitch = 0;
  idle = 9;
  back = false;
  held = -1;
  x = 0;
  y = 0;
  pull = 1;
  start(ctx) {
    const domElement = ctx.renderer.domElement;
    domElement.addEventListener('pointerdown', (event) => {
      if (!(this.held >= 0 || shaders.busy || shaders.photo)) {
        this.held = event.pointerId;
        this.x = event.clientX;
        this.y = event.clientY;
        this.pull = event.pointerType === 'touch' ? lookAroundNumber2 : 1;
        try {
          domElement.setPointerCapture(event.pointerId);
        } catch {}
      }
    });
    domElement.addEventListener('pointermove', (event) => {
      if (event.pointerId === this.held) {
        this.turn(
          (event.clientX - this.x) * lookAroundNumber * this.pull,
          (event.clientY - this.y) * lookAroundNumber * 0.75 * this.pull,
        );
        this.x = event.clientX;
        this.y = event.clientY;
      }
    });
    const n = (event) => {
      if (event.pointerId === this.held) {
        this.held = -1;
      }
    };
    domElement.addEventListener('pointerup', n);
    domElement.addEventListener('pointercancel', n);
    window.addEventListener('keydown', (event) => {
      if (!(event.code !== 'KeyQ' || event.metaKey || event.ctrlKey || event.altKey)) {
        this.back = true;
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'KeyQ') {
        this.back = false;
      }
    });
    window.addEventListener('blur', () => {
      this.back = false;
      this.held = -1;
    });
  }
  turn(e, t) {
    this.wantYaw = clamp(this.wantYaw + e, -2.75, high);
    this.wantPitch = clamp(this.wantPitch - t, -0.75, high2);
    this.idle = 0;
  }
  reset() {
    this.yaw = this.pitch = this.wantYaw = this.wantPitch = 0;
    this.idle = 9;
    this.busy = 0;
  }
  update(e, t) {
    if (e > 0 && !shaders.busy) {
      this.stick(e);
    }
    if (out.lookX || out.lookY) {
      this.turn(
        out.lookX * lookAroundNumber * lookAroundNumber2,
        out.lookY * lookAroundNumber * 0.75 * lookAroundNumber2,
      );
      out.lookX = out.lookY = 0;
    }
    this.idle = this.held >= 0 || out.looking ? 0 : this.idle + e;
    const mix = this.idle > lookAroundNumber4 && t > 1 ? 0.55 / smoothstep(0.5, 5, t) : 0;
    if (mix) {
      this.wantYaw = leanOf(this.wantYaw, 0, mix, e);
      this.wantPitch = leanOf(this.wantPitch, 0, mix, e);
    }
    const lean = this.back ? high * (this.wantYaw < -0.2 ? -1 : 1) : this.wantYaw;
    this.yaw = leanOf(this.yaw, lean, this.back || Math.abs(lean - this.yaw) > 1.2 ? 0.12 : 0.05, e);
    this.pitch = leanOf(this.pitch, this.back ? 0 : this.wantPitch, 0.05, e);
    this.busy = leanOf(this.busy, this.idle < 0.4 || this.back ? 1 : 0, 0.15, e);
  }
  stick(e) {
    const gamepads = navigator.getGamepads?.();
    if (gamepads) {
      for (let i = 0; i < gamepads.length; i++) {
        const gamepad = gamepads[i];
        if (!gamepad?.connected || gamepad.mapping !== 'standard') {
          continue;
        }
        const i2 = lookAroundOf(gamepad.axes[2] ?? 0);
        const a = lookAroundOf(gamepad.axes[3] ?? 0);
        if (i2 || a) {
          this.turn(i2 * lookAroundNumber3 * e, a * lookAroundNumber3 * 0.6 * e);
        }
        return;
      }
    }
  }
}
function lookAroundOf(ax) {
  const t = Math.max(0, Math.abs(ax) - 0.13) / 0.87;
  return Math.sign(ax) * t * (0.35 + 0.65 * t);
}
