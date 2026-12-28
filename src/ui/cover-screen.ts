// @ts-nocheck
export function makeCoverScreen() {
  const cover = document.getElementById('cover');
  const stage = document.getElementById('cover-stage');
  const track = document.getElementById('cover-track');
  let progress = 0;
  let lifted = false;
  function update(value) {
    if (!Number.isFinite(value) || value <= progress) return;
    progress = value;
    track?.style.setProperty('--progress', (value * 100).toFixed(1) + '%');
  }
  cover?.querySelector('p')?.remove();
  return {
    show(label, value) {
      if (lifted) return;
      if (stage && stage.textContent !== label) stage.textContent = label;
      update(Math.min(0.96, value));
    },
    ready() {
      update(0.97);
    },
    get whole() {
      return true;
    },
    lift(immediate = false) {
      if (lifted) return;
      lifted = true;
      document.getElementById('ui')?.classList.remove('under');
      if (immediate) return cover?.remove();
      update(1);
      cover?.classList.add('gone');
      setTimeout(() => cover?.remove(), 500);
    },
    get lifted() {
      return lifted;
    },
  };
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
