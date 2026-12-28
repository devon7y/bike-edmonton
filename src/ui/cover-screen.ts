// @ts-nocheck
const FADE_MS = 350;
export function makeCoverScreen() {
  const elementById = document.getElementById('cover');
  let n = 0;
  let r = false;
  const i = true;
  let a = false;
  const fn = () => {
    elementById?.remove();
  };
  elementById?.querySelector('p')?.remove();
  return {
    show(ariaLabel, a) {
      if (elementById && !r) {
        if (elementById.ariaLabel !== ariaLabel) {
          elementById.ariaLabel = ariaLabel;
        }
        if (!(a < n + 0.002)) {
          n = Math.min(1, a);
        }
      }
    },
    ready() {
      if (!a) {
        a = true;
      }
    },
    get whole() {
      return i;
    },
    lift(n = false) {
      if (!r) {
        r = true;
        document.getElementById('ui')?.classList.remove('under');
        if (n) {
          return fn();
        }
        elementById?.classList.add('gone');
        setTimeout(fn, 450);
      }
    },
    get lifted() {
      return r;
    },
  };
}
export function liftLoadingWhen(fn) {
  const elementById = document.getElementById('loading');
  if (!elementById) {
    return;
  }
  const fn2 = () => {
    if (fn()) {
      elementById.classList.add('gone');
      setTimeout(() => {
        elementById.remove();
      }, FADE_MS);
    } else {
      requestAnimationFrame(fn2);
    }
  };
  fn2();
}
export function askOnCover(textContent, textContent2) {
  const element = document.querySelector('#cover span');
  return element
    ? new Promise((resolve) => {
        const elementById = coverButton(textContent2, () => {
          elementById.remove();
          element.textContent = '';
          resolve();
        });
        element.textContent = textContent;
        element.after(elementById);
      })
    : Promise.resolve();
}
function coverButton(textContent, t) {
  const button = document.createElement('button');
  button.textContent = textContent;
  button.style.cssText =
    'justify-self:center;margin-top:10px;padding:12px 26px;border:0;border-radius:99px;background:#f2efe8;color:#0d0f12;font:600 16px/1.2 Figtree,system-ui,sans-serif';
  button.addEventListener('click', t, {
    once: true,
  });
  return button;
}
export function stopWith(textContent, t = true) {
  document.getElementById('cover')?.remove();
  document.getElementById('loading')?.remove();
  document.getElementById('stopped')?.remove();
  const div = document.createElement('div');
  const span = document.createElement('span');
  div.id = 'stopped';
  div.setAttribute('role', 'alert');
  div.style.cssText =
    'position:fixed;inset:0;z-index:20;display:grid;place-content:center;gap:6px;padding:8vw;background:#0d0f12;color:#f2efe8;font:16px/1.5 system-ui,sans-serif;text-align:center';
  span.textContent = textContent;
  span.style.cssText = 'max-width:30em;text-wrap:balance';
  div.append(span);
  if (t) {
    div.append(
      coverButton('Start again', () => {
        location.reload();
      }),
    );
  }
  document.body.append(div);
}
