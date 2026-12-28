// @ts-nocheck
import { Box3, Vector3 } from 'three/webgpu';
import { loadingTable } from '../loading.ts';
import { wrap, wrap2 } from '../props/prop-nodes.ts';

export const layout = {
  fields: [
    ['iAt', 4],
    ['iLook', 4],
    ['iTime', 2],
  ],
  stride: 10,
  wrap,
};
export const layout2 = {
  fields: [
    ['iRow0', 4],
    ['iRow1', 4],
    ['iRow2', 4],
    ['iWas0', 4],
    ['iWas1', 4],
    ['iWas2', 4],
    ['iLook', 4],
  ],
  stride: 28,
  wrap: wrap2,
};
const viewArray = new Float32Array();
export class View {
  data = viewArray;
  count = 0;
  stride;
  constructor(stride) {
    this.stride = stride;
  }
  next() {
    const e = this.count++ * this.stride;
    if (e + this.stride > this.data.length) {
      const data = new Float32Array(Math.max(8 * this.stride, this.data.length * 2));
      data.set(this.data);
      this.data = data;
    }
    return e;
  }
}
export class View2 {
  view;
  fade;
  cast;
  layout;
  level;
  casts;
  far;
  weight;
  nearWeight;
  wideWeight;
  name;
  constructor(name, level, layout) {
    this.name = name;
    this.level = level;
    this.layout = layout;
    this.view = new View(layout.stride);
    this.fade = new View(layout.stride);
    this.cast = Array.from(
      {
        length: 12,
      },
      () => new View(layout.stride),
    );
    this.casts = level.parts.some((part) => (part.shadow ?? 'all') !== 'none');
    this.far = level.parts.some((part) => (part.shadow ?? 'all') === 'all');
    const fn = (e) =>
      level.parts.reduce((sum, part) => sum + (e.includes(part.shadow ?? 'all') ? cornersOf(part.geometry) / 3 : 0), 0);
    this.weight = fn(['all', 'near', 'none']);
    this.nearWeight = fn(['all', 'near']);
    this.wideWeight = fn(['all']);
  }
  get seen() {
    return this.view.count + this.fade.count;
  }
  get shades() {
    let e = 0;
    for (const t of this.cast) {
      e += t.count;
    }
    return e;
  }
}
export const isView = (use, t) => (loadingTable.pieces[t].fine === 'wide') == (use === 'wide');
export const viewOf = (shadow) =>
  shadow === 'none'
    ? ['view', 'fade']
    : shadow === 'near'
      ? ['view', 'fade', 'near']
      : ['view', 'fade', 'near', 'wide'];
const viewTable = {
  close: 3500,
  near: 1200,
  wide: 1200,
};
export const cornersOf = (geometry) =>
  Math.min(geometry.getIndex()?.count ?? geometry.getAttribute('position').count, geometry.drawRange.count);
export function closeOf(drawn, t) {
  const fn = (e) => !!e && (t === 'wide' ? e.far : e.casts);
  let r = t === 'wide' && drawn.length > 1 && fn(drawn[1]) ? 1 : 0;
  if (!fn(drawn[r])) {
    return -1;
  }
  const fn2 = (extra) => (extra.weight > 2 * extra.nearWeight ? 0 : t === 'wide' ? extra.wideWeight : extra.nearWeight);
  while (fn2(drawn[r]) > viewTable[t] && fn(drawn[r + 1])) {
    r++;
  }
  return r;
}
export function viewOf2(levels, first, n) {
  let first2 = first;
  while (first2 < levels.length - 1 && n > levels[first2].to) {
    first2++;
  }
  return first2;
}
function viewOf3(geometry) {
  const { array, itemSize, normalized } = geometry.getAttribute('position');
  if (!(array instanceof Float32Array) || normalized || itemSize < 3) {
    geometry.computeBoundingBox();
    return geometry.boundingBox;
  }
  let array2 = Infinity;
  let array3 = Infinity;
  let array4 = Infinity;
  let array5 = -1 / 0;
  let array6 = -1 / 0;
  let array7 = -1 / 0;
  for (let i = 0; i < array.length; i += itemSize) {
    const array8 = array[i];
    const array9 = array[i + 1];
    const array10 = array[i + 2];
    if (array8 < array2) {
      array2 = array8;
    }
    if (array8 > array5) {
      array5 = array8;
    }
    if (array9 < array3) {
      array3 = array9;
    }
    if (array9 > array6) {
      array6 = array9;
    }
    if (array10 < array4) {
      array4 = array10;
    }
    if (array10 > array7) {
      array7 = array10;
    }
  }
  return (geometry.boundingBox = new Box3(new Vector3(array2, array3, array4), new Vector3(array5, array6, array7)));
}
export function makeView(levels) {
  let radius = 0;
  let low = 0;
  let high = 0;
  for (const level of levels) {
    for (const { geometry } of level.parts) {
      const { min, max } = geometry.boundingBox ?? viewOf3(geometry);
      radius = Math.max(radius, Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z)));
      low = Math.min(low, min.y);
      high = Math.max(high, max.y);
    }
  }
  return {
    radius,
    low,
    high,
  };
}
