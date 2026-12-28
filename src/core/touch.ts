// @ts-nocheck
export function isTouch() {
  return typeof matchMedia == 'function'
    ? /iPhone|Android.+Mobile/.test(navigator.userAgent)
      ? true
      : matchMedia('(pointer: coarse)').matches &&
        !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches &&
        (navigator.maxTouchPoints > 0 || 'ontouchstart' in globalThis)
    : false;
}
