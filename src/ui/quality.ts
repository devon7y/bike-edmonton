// @ts-nocheck
import { houses } from '../core/troubles.ts';
import { isSmallPhone } from '../core/quality.ts';
import { renderTarget } from '../post/targets.ts';

const TIER_NAMES = {
  phone: 'Phone',
  low: 'Low',
  standard: 'Standard',
  high: 'High',
  film: 'Film',
};
function browserName() {
  const userAgent = navigator.userAgent;
  const fn = (t) => RegExp(t + '/([\\d.]+)').exec(userAgent)?.[1];
  const point = [
    ['Edg', 'Edge'],
    ['CriOS', 'Chrome'],
    ['FxiOS', 'Firefox'],
    ['Firefox', 'Firefox'],
    ['SamsungBrowser', 'Samsung Internet'],
    ['Chrome', 'Chrome'],
    ['Version', 'Safari'],
  ].find(([e]) => fn(e));
  const r = /iPhone|iPad|Android|Mac|Windows|Linux/.exec(userAgent)?.[0] ?? '';
  return [
    point
      ? point[1] +
        ' ' +
        fn(point[0])
          .split('.')
          .slice(0, point[1] === 'Safari' ? 2 : 1)
          .join('.')
      : '',
    r,
  ]
    .filter(Boolean)
    .join(' on ');
}
export function describeSetup(ctx) {
  const domElement = ctx.renderer.domElement;
  const bytes = ctx.webgpu ? houses.bytes : (ctx.renderer.info.memory.total ?? 0);
  return [
    ctx.webgpu ? 'WebGPU' : 'WebGL2' + (houses.why && ' (' + houses.why + ')'),
    (ctx.quality.m3 ? 'Film M3' : (TIER_NAMES[ctx.quality.tier] ?? ctx.quality.tier)) +
      (isSmallPhone() ? ', small' : ''),
    browserName(),
    houses.name,
    'world ' + renderTarget.width + '×' + renderTarget.height + ', shown ' + domElement.width + '×' + domElement.height,
    houses.gap ? Math.round(1000 / houses.gap) + ' pictures a second' : '',
    bytes ? Math.round(bytes / 1048576) + ' MB of graphics memory' : '',
    ...houses.troubles.slice(0, 1),
  ]
    .filter(Boolean)
    .join(' · ');
}
