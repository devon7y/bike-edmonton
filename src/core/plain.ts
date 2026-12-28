// @ts-nocheck
const PLAIN_KEY = 'ride.plain';
const WATCH_MS = 75000;
const pattern = /(solid|glass|leaf|sky|sun|far|rider|bike|cull|post|phone)\b/;
const browserId = () => navigator.userAgent;
export function isPlain() {
  try {
    return localStorage.getItem(PLAIN_KEY) === browserId();
  } catch {
    return false;
  }
}
export function watchForRefusals(device, fn) {
  if ('userAgentData' in navigator) {
    return;
  }
  let n = false;
  const fn2 = (list) => {
    if (!(n || !pattern.test(list) || fn() || performance.now() > WATCH_MS)) {
      n = true;
      console.warn('WebGPU refused something, the page starts again without it: ' + list.slice(0, 600));
      try {
        localStorage.setItem(PLAIN_KEY, browserId());
        if (localStorage.getItem(PLAIN_KEY) !== browserId()) {
          return;
        }
      } catch {
        return;
      }
      location.reload();
    }
  };
  device.addEventListener('uncapturederror', (event) => {
    fn2(event.error.message);
  });
  for (const t of ['createRenderPipelineAsync', 'createComputePipelineAsync']) {
    const fn = device[t].bind(device);
    device[t] = (start) => {
      const t = fn(start);
      t.catch((error) => {
        fn2((start.label ?? '') + ' ' + String(error));
      });
      return t;
    };
  }
}
