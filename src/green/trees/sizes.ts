// @ts-nocheck

import { TreeKind } from '../../world/schema.ts';

const sizesValue = TreeKind;
const sizesTable = {
  [sizesValue.Plane]: [
    ['plane.a', 12.9],
    ['plane.b', 13.5],
    ['plane.big', 18.5],
  ],
  [sizesValue.HoneyLocust]: [
    ['locust.small', 7.8],
    ['locust.a', 11.1],
    ['locust.b', 12.3],
  ],
  [sizesValue.Pear]: [
    ['pear.small', 7],
    ['pear.a', 9.4],
  ],
  [sizesValue.Ginkgo]: [
    ['ginkgo.small', 8.2],
    ['ginkgo.a', 11.9],
  ],
  [sizesValue.Pagoda]: [
    ['locust.small', 7.8],
    ['locust.a', 11.1],
    ['linden.a', 10.2],
  ],
  [sizesValue.Linden]: [['linden.a', 10.2]],
  [sizesValue.Zelkova]: [['elm.a', 12.9]],
  [sizesValue.Oak]: [
    ['oak.a', 11.1],
    ['oak.big', 17.8],
  ],
  [sizesValue.Cherry]: [['cherry.a', 6]],
  [sizesValue.Maple]: [['maple.a', 11.5]],
  [sizesValue.Elm]: [
    ['elm.a', 12.9],
    ['elm.big', 19.5],
  ],
  [sizesValue.Pine]: [['pine.a', 13.7]],
  [sizesValue.Other]: [
    ['linden.a', 10.2],
    ['maple.a', 11.5],
    ['cherry.a', 6],
    ['elm.a', 12.9],
    ['oak.a', 11.1],
  ],
};
const sizesTable2 = {
  [sizesValue.Plane]: [
    ['plane.a', 12.9],
    ['plane.tall', 17.2],
  ],
  [sizesValue.Ginkgo]: [
    ['ginkgo.small', 8.2],
    ['ginkgo.a', 11.6],
    ['ginkgo.tall', 13.6],
  ],
};
export const sizesValue2 = [
  ...new Set([...Object.values(sizesTable), ...Object.values(sizesTable2)].flat().map(([e]) => e)),
].sort();
export function chooseTree(sheet, honeyLocust, x, ground, y, a, yaw, random, d, f = false) {
  const list = (f ? sizesTable2[honeyLocust] : undefined) ?? sizesTable[honeyLocust] ?? sizesTable[sizesValue.Other];
  const fn = (e) => Math.abs(Math.log(a / e));
  const h = Math.min(...list.map(([, e]) => fn(e)));
  const [g, _] = random.choose(list.filter(([, e]) => fn(e) < h + 0.16));
  sheet.stand(
    'tree.' + g,
    Math.round(x * 100) / 100,
    ground,
    Math.round(y * 100) / 100,
    yaw,
    Math.min(1.5, Math.max(0.45, a / _)) * random.between(0.96, 1.04),
    d,
  );
}
