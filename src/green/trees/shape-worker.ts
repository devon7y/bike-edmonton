// @ts-nocheck
import '../../core/fast-hypot.ts';
import { isPhone } from '../../core/quality.ts';
import { makeShape, makeStreet } from './shape.ts';

self.onmessage = (pen) => {
  const tenement = makeShape(pen.data);
  tenement.heads.forEach((head, index) => {
    const grown = {
      near: isPhone() && !head.low ? null : makeStreet(tenement, head, 0),
      street: makeStreet(tenement, head, head.low ? 3 : 1),
      block: head.low ? null : makeStreet(tenement, head, 2),
      caster: head.low ? null : makeStreet(tenement, head, 3),
    };
    const o = Object.values(grown).flatMap((value) => (value ? Object.values(value).map((value) => value.buffer) : []));
    self.postMessage(
      {
        i: index,
        grown,
      },
      o,
    );
  });
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
