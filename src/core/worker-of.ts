// @ts-nocheck
import { makePatience } from './patience.ts';
import { isPhone } from './quality.ts';

const workerOfNumber = 1500;
const workerOfNumber2 = 40;
const pattern = /^(tiles|pictures|packer|shapes|map|ambient|reflections|spans|props|rooms|far city)/;
const workerOfNumber3 = 2;
const workerOfNumber4 = 9000;
let workerOfNumber5 = 0;
const voice = [];
class WorkerOf extends EventTarget {
  address;
  how;
  onmessage = null;
  onerror = null;
  worker = null;
  waiting = [];
  over = false;
  leave;
  constructor(address, how = {}) {
    super();
    this.address = address;
    this.how = how;
    this.leave = makeLeave(how.name ?? '', () => {
      this.begin(1);
    });
  }
  begin(e) {
    const worker = (this.worker = new Worker(this.address, {
      ...this.how,
      name: '~' + (this.how.name ?? ''),
    }));
    worker.onmessage = (pen) => {
      if (pen.data !== '\0here') {
        this.onmessage?.(pen);
        return;
      }
      const waiting = this.waiting ?? [];
      this.waiting = null;
      for (const [e, r] of waiting) {
        worker.postMessage(e, r);
      }
    };
    worker.onerror = (event) => {
      if (!this.waiting || event.message || e === workerOfNumber2) {
        this.onerror?.(event);
      } else {
        event.preventDefault();
        worker.terminate();
        makePatience(workerOfNumber).then(() => {
          if (!this.over) {
            this.begin(e + 1);
          }
        });
      }
    };
  }
  postMessage(e, t) {
    if (this.waiting) {
      this.waiting.push([e, t]);
    } else {
      this.worker.postMessage(e, t);
    }
  }
  terminate() {
    if (!this.over) {
      this.over = true;
      this.worker?.terminate();
      this.leave();
    }
  }
}
export const workerOf = (workerUrl, asked) => {
  const how = { ...asked, name: asked?.name ?? '' };
  return isPhone() && typeof document !== 'undefined' ? new WorkerOf(workerUrl, how) : new Worker(workerUrl, how);
};
function makeLeave(name, fn) {
  if (pattern.test(name)) {
    fn();
    return () => {};
  }
  let text = 'waits';
  let r;
  const fn2 = () => {
    if (text !== 'waits') {
      return;
    }
    clearTimeout(r);
    const index = voice.indexOf(fn2);
    if (index >= 0) {
      voice.splice(index, 1);
    }
    text = 'works';
    workerOfNumber5++;
    fn();
  };
  if (workerOfNumber5 < workerOfNumber3) {
    fn2();
  } else {
    if (name.startsWith('far')) {
      voice.unshift(fn2);
    } else {
      voice.push(fn2);
    }
    r = setTimeout(fn2, workerOfNumber4);
  }
  return () => {
    if (text === 'works') {
      workerOfNumber5--;
    } else {
      clearTimeout(r);
      const index = voice.indexOf(fn2);
      if (index >= 0) {
        voice.splice(index, 1);
      }
    }
    text = 'over';
    if (workerOfNumber5 < workerOfNumber3) {
      voice[0]?.();
    }
  };
}
