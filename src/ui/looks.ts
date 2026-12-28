// @ts-nocheck
import { textContent } from './styles.ts';
import { makeElement } from './elements.ts';

const id = 'looks';
export function doLooks() {
  if (document.getElementById(id)) {
    return;
  }
  const e = makeElement('style', '');
  e.id = id;
  e.textContent = textContent;
  document.head.append(e);
}
