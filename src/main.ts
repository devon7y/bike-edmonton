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
  stopWith('This browser is missing features the city needs. Update your browser or try a newer one.', false);
} else {
  (isTouch() ? guardReloads() : Promise.resolve())
    .then(() => start(location.search))
    .catch((error) => {
      console.error(error);
      if (error instanceof Error && error.message === 'neither WebGPU nor WebGL2') {
        stopWith(
          'Your browser couldn’t start WebGPU or WebGL2. Search its settings for “acceleration”. If graphics acceleration is off, turn it on and restart the browser. Otherwise, try another browser or device.',
        );
      } else {
        stopWith('The city did not load. Start again, or open the page in a current browser.');
      }
    });
}
