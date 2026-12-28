// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
const creditsText = 'credits/index.html';
let files = null;
const textContent = `
:host { position: fixed; inset: 0; z-index: 30; display: block; pointer-events: auto; }
.sheet { position: absolute; inset: 0; box-sizing: border-box; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); overflow: auto; -webkit-user-select: text; user-select: text; overscroll-behavior: contain; background: #0d0f12; outline: none; }
.close { position: absolute; top: max(14px, env(safe-area-inset-top)); right: max(24px, env(safe-area-inset-right)); z-index: 1; min-width: 44px; height: 44px; padding: 0 18px;
  border: 0; border-radius: 22px; background: #f2efe8; color: #0d0f12; font: 600 15px/1 system-ui, sans-serif; cursor: pointer; }
.close:hover { background: #fff; }
.close:focus-visible { outline: 2px solid #ffd34d; outline-offset: 3px; }
.wait { padding: 88px 24px; color: #b9b6af; font: 16px/1.5 system-ui, sans-serif; }
`;
export function doCredits(files2) {
  files = files2;
}
async function mapCredits(main) {
  const { credits = [] } = await files.json('world/manifest.json');
  if (!credits.length) {
    return;
  }
  const title = document.createElement('h2');
  title.textContent = 'The map of ' + edmonton.name;
  const list = document.createElement('ul');
  for (const { source, licence, text, url } of credits) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = source;
    item.append(link, `: ${text} (${licence})`);
    list.append(item);
  }
  const note = document.createElement('p');
  note.textContent =
    'Roads, buildings, terrain, water, trees and shops follow these surveys. Wall colours, windows, shop fronts, parked cars and people are invented.';
  main.prepend(title, note, list);
}
export function openCredits(ui, fn) {
  const div = document.createElement('div');
  const attachShadow = div.attachShadow({
    mode: 'open',
  });
  const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const style = document.createElement('style');
  const div2 = document.createElement('div');
  const button = document.createElement('button');
  div.setAttribute('role', 'dialog');
  div.setAttribute('aria-modal', 'true');
  div.setAttribute('aria-label', 'Credits');
  style.textContent = textContent;
  div2.className = 'sheet';
  div2.tabIndex = 0;
  div2.innerHTML = '<div class="wait" role="status">Loading the credits</div>';
  button.className = 'close';
  button.type = 'button';
  button.textContent = 'Close';
  attachShadow.append(style, button, div2);
  let c = true;
  const onclick = () => {
    if (c) {
      c = false;
      removeEventListener('keydown', u, true);
      div.remove();
      activeElement?.focus({
        preventScroll: true,
      });
      fn();
    }
  };
  const u = (event) => {
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      onclick();
    }
  };
  for (const e of ['wheel', 'pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove']) {
    div.addEventListener(e, (event) => event.stopPropagation(), {
      passive: true,
    });
  }
  addEventListener('keydown', u, true);
  button.onclick = onclick;
  ui.append(div);
  button.focus({
    preventScroll: true,
  });
  const href = files?.url(creditsText) ?? new URL('./' + creditsText, document.baseURI).href;
  fetch(href)
    .then((shop) => {
      if (!shop.ok) {
        throw Error(String(shop.status));
      }
      return shop.text();
    })
    .then((e) => {
      const fromString = new DOMParser().parseFromString(e, 'text/html');
      const element = fromString.querySelector('main');
      const element2 = fromString.querySelector('style');
      if (!element || !element2) {
        throw Error('no credits in the page');
      }
      div2.replaceChildren(element2, element);
      mapCredits(element);
    })
    .catch(() => {
      const div = document.createElement('div');
      const link = document.createElement('a');
      div.className = 'wait';
      link.href = href;
      link.target = '_blank';
      link.style.color = 'inherit';
      link.textContent = 'Open them as a page';
      div.append('The credits did not load here. ', link);
      div2.replaceChildren(div);
    });
}
