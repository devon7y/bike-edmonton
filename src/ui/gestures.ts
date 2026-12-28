// @ts-nocheck
const gesturesText = 'button, a, input, select, .leaf, .sheet, nav';
const gesturesOf = (event) => event.target instanceof Element && event.target.closest(gesturesText) !== null;
export function blockPageGestures() {
  const e = (event) => {
    if (!gesturesOf(event) && event.cancelable) {
      event.preventDefault();
    }
  };
  for (const t of ['touchstart', 'touchmove']) {
    document.addEventListener(t, e, {
      passive: false,
    });
  }
  for (const e of ['gesturestart', 'gesturechange', 'dblclick']) {
    document.addEventListener(e, (event) => event.preventDefault(), {
      passive: false,
    });
  }
  if (matchMedia('(pointer: coarse)').matches) {
    document.addEventListener('contextmenu', (event) => event.preventDefault());
  }
  const elementById = document.getElementById('view');
  if (elementById && typeof ResizeObserver !== 'undefined') {
    let clientWidth = 0;
    let clientHeight = 0;
    let timer = 0;
    const fn = () => {
      clientWidth = elementById.clientWidth;
      clientHeight = elementById.clientHeight;
    };
    addEventListener('resize', fn);
    new ResizeObserver(() => {
      if (clientWidth) {
        if (elementById.clientWidth !== clientWidth || elementById.clientHeight !== clientHeight) {
          clearTimeout(timer);
          timer = window.setTimeout(() => {
            if (elementById.clientWidth !== clientWidth || elementById.clientHeight !== clientHeight) {
              dispatchEvent(new Event('resize'));
            }
          }, 60);
        }
      } else {
        fn();
      }
    }).observe(elementById);
  }
  let request = null;
  const fn = () => {
    if (!(document.hidden || (request && !request.released))) {
      navigator.wakeLock?.request('screen').then(
        (request2) => {
          request = request2;
        },
        () => {},
      );
    }
  };
  if (matchMedia('(pointer: coarse)').matches) {
    addEventListener('pointerup', fn);
    document.addEventListener('visibilitychange', () => {
      if (request) {
        fn();
      }
    });
  }
}
