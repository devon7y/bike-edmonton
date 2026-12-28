// @ts-nocheck

const keyOf = (text) => 'ride.' + text;
const TRICKS_KEY = 'tricks';
const on = stored(TRICKS_KEY, {
  best: {},
  made: {},
  shown: {},
});
let elementsNumber = 0;
export const timesMade = (after) => on.made[after] ?? 0;
export const timesShown = (id) => on.shown[id] ?? 0;
export function makeElement(text, className, ...n) {
  const element = document.createElement(text);
  if (className) {
    element.className = className;
  }
  for (const e of n) {
    if (e !== null && e !== false) {
      element.append(e);
    }
  }
  return element;
}
export function makeButton(className, close, ...n) {
  const r = makeElement('button', className, ...n);
  r.type = 'button';
  r.addEventListener('click', (event) => {
    if (event.detail > 0) {
      r.blur();
    }
    close();
  });
  r.addEventListener('pointerup', (event) => {
    if (
      event.pointerType === 'touch' &&
      !event.isPrimary &&
      r.contains(document.elementFromPoint(event.clientX, event.clientY))
    ) {
      close();
    }
  });
  return r;
}
export function toggleClass(element, text, open) {
  if (element.classList.contains(text) !== open) {
    element.classList.toggle(text, open);
  }
}
export function setText(e, textContent) {
  if (e.textContent !== textContent) {
    e.textContent = textContent;
  }
}
export function store(text, on) {
  try {
    localStorage.setItem(keyOf(text), JSON.stringify(on));
  } catch {}
}
export function stored(text, t) {
  try {
    const item = localStorage.getItem(keyOf(text));
    return item === null ? t : JSON.parse(item);
  } catch {
    return t;
  }
}
function saveTricksSoon() {
  elementsNumber ||= window.setTimeout(() => {
    elementsNumber = 0;
    store(TRICKS_KEY, on);
  }, 1500);
}
export function noteShown(id) {
  on.shown[id] = timesShown(id) + 1;
  saveTricksSoon();
}
export function noteMade(trick, amount) {
  const n = !on.made[trick];
  const r = amount > (on.best[trick] ?? 0);
  on.made[trick] = timesMade(trick) + 1;
  if (r) {
    on.best[trick] = amount;
  }
  saveTricksSoon();
  return r && !n;
}
