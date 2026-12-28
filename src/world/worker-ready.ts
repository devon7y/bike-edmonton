// @ts-nocheck
import { doGaps2 } from '../places/gaps.ts';

self.addEventListener('message', (event) => {
  const gaps = event.data?.gaps;
  if (gaps) {
    doGaps2(gaps);
    event.stopImmediatePropagation();
  }
});
