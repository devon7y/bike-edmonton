// @ts-nocheck
import { shaders } from '../../ride/controls.ts';
import { wordsTable } from './words.ts';

const voiceLinesNumber = 34;
export function makeVoiceLines(ctx) {
  const byKey = new Map();
  const byKey2 = new Map();
  const div = document.createElement('div');
  div.className = 'fw-words';
  div.setAttribute('role', 'status');
  ctx.ui.append(div);
  let now = -1000000000;
  let clip = null;
  let now2 = -1;
  return {
    get endedAt() {
      return now;
    },
    get last() {
      return clip;
    },
    heard: (line) => byKey.get(line) ?? 0,
    heardAt: (line) => byKey2.get(line) ?? -1000000000,
    say(clip2, x, y, z) {
      const now3 = ctx.clock.now;
      const sources = wordsTable[clip2];
      if (now3 < now) {
        return false;
      }
      now = now3 + sources.seconds;
      clip = clip2;
      byKey.set(clip2, (byKey.get(clip2) ?? 0) + 1);
      byKey2.set(clip2, now3);
      ctx.bus.send('sound', {
        clip: clip2,
        x,
        y,
        z,
        level: sources.level,
      });
      if (Math.hypot(x - ctx.camera.position.x, z - ctx.camera.position.z) < voiceLinesNumber) {
        div.textContent = '“' + sources.words + '”';
        div.classList.add('on');
        now2 = now + 0.7;
      }
      return true;
    },
    frame() {
      if (now2 >= 0 && (shaders.clear || ctx.clock.now > now2)) {
        now2 = -1;
        div.classList.remove('on');
      }
    },
  };
}
