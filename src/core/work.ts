// @ts-nocheck
const queue = [];
let isPaced = false;
let turnsTaken = 0;
export const turnsTakenSoFar = () => turnsTaken;
function runUntil(shaders, now) {
  try {
    while (true) {
      const { done, value } = shaders.work.next();
      turnsTaken++;
      if (done) {
        shaders.done(value);
        return true;
      }
      if (performance.now() >= now) {
        return false;
      }
    }
  } catch (error) {
    shaders.failed(error);
    return true;
  }
}
export function inSlices(work) {
  return new Promise((resolve, reject) => {
    const shaders = {
      work,
      done: resolve,
      failed: reject,
    };
    if (isPaced) {
      queue.push(shaders);
    } else {
      runUntil(shaders, Infinity);
    }
  });
}
export function doWork(e) {
  isPaced = true;
  if (!queue.length) {
    return;
  }
  const now = performance.now() + e;
  while (queue.length && performance.now() < now) {
    if (runUntil(queue[0], now)) {
      queue.shift();
    }
  }
}
export function runToEnd(prev) {
  while (true) {
    const { done, value } = prev.next();
    if (done) {
      return value;
    }
  }
}
