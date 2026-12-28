// @ts-nocheck
import { makeProp } from '../core/props/levels-of-detail.ts';
import { allTable } from './models/all.ts';
import { geometryOf, geometryOf2, name } from './geometry.ts';
import { needs, scansOf2 } from './scans.ts';
import { makeFurniture } from './furniture.ts';

const systemList = [11, 42];
let systemValue = null;
export const system = {
  name: 'furniture',
  needs,
  async start(ctx) {
    ctx.materials.make(name, geometryOf);
    const backend = await scansOf2(ctx);
    for (const [key, value] of Object.entries(allTable)) {
      const list = listSystem(ctx, key, value);
      const list2 = backend.get(key);
      ctx.props.define(
        key,
        list2
          ? [
              ...list2.map((parts, index) => ({
                to: systemList[index],
                parts,
              })),
              list[list.length - 1],
            ]
          : list,
      );
    }
    systemValue = makeFurniture(ctx);
  },
  tile(e, t) {
    systemValue?.tile(e, t);
  },
  frame() {
    systemValue?.frame();
  },
};
function listSystem(ctx, text, n) {
  const panes = n.panes && {
    geometry: geometryOf2(n.panes),
    material: ctx.materials.get('furniture.pane'),
    shadow: 'none',
  };
  return n.to.map((i, index) => {
    const [o] = makeProp(
      ctx,
      text,
      (e) => {
        n.draw(e, index);
      },
      [i],
      [0],
    );
    return panes
      ? {
          to: o.to,
          parts: [...o.parts, panes],
        }
      : o;
  });
}
