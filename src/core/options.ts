// @ts-nocheck
import { isTouch } from './touch.ts';

const optionsList = ['phone', 'low', 'standard', 'high', 'film'];
const hourOf = (uRLSearchParam) =>
  uRLSearchParam === null || uRLSearchParam === '' || !Number.isFinite(+uRLSearchParam) ? null : +uRLSearchParam;
function optionsOf() {
  try {
    return JSON.parse(localStorage.getItem('ride.quality') ?? 'null');
  } catch {
    return null;
  }
}
export function makeOptions(search) {
  const uRLSearchParams = new URLSearchParams(search);
  const uRLSearchParam = uRLSearchParams.get('q') ?? (uRLSearchParams.has('shot') ? null : optionsOf());
  const uRLSearchParam2 = uRLSearchParams.get('only');
  return {
    shot: uRLSearchParams.get('shot'),
    hour: hourOf(uRLSearchParams.get('tod')),
    seed: hourOf(uRLSearchParams.get('seed')) ?? 1,
    tier:
      typeof uRLSearchParam == 'string' && optionsList.includes(uRLSearchParam)
        ? uRLSearchParam
        : isTouch()
          ? 'phone'
          : null,
    hud: uRLSearchParams.get('hud') !== '0',
    settle: Math.max(0, hourOf(uRLSearchParams.get('t')) ?? 0),
    only: uRLSearchParam2 === null ? null : new Set(uRLSearchParam2.split(',').filter(Boolean)),
    get: (e) => uRLSearchParams.get(e),
  };
}
