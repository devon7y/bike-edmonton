// @ts-nocheck
import './core/fast-hypot.ts';
import { start } from './core/start.ts';
import { stopWith } from './ui/cover-screen.ts';
import './core/renderer.ts';
import { guardReloads } from './core/reload.ts';
import { blockPageGestures } from './ui/gestures.ts';
import { isTouch } from './core/touch.ts';

blockPageGestures();
if (
  typeof OffscreenCanvas === 'undefined' ||
  typeof DecompressionStream === 'undefined' ||
  typeof structuredClone === 'undefined'
) {
  stopWith('This browser is too old for the city. Open the page in a current one.', false);
} else {
  (isTouch() ? guardReloads() : Promise.resolve())
    .then(() => start(location.search))
    .catch((error) => {
      console.error(error);
      if (error instanceof Error && error.message === 'neither WebGPU nor WebGL2') {
        stopWith(
          'This browser can’t draw the city, as its graphics are switched off. Turn on graphics acceleration in its settings, or open the page in another browser.',
        );
      } else {
        stopWith('The city did not load. Start again, or open the page in a current browser.');
      }
    });
}
