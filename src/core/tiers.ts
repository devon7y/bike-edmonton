// @ts-nocheck
import { isSmallPhone } from './quality.ts';

const high = {
  detail: 1,
  ratio: 1.5,
  share: 1,
  close: 120,
  middle: 640,
  cascades: 3,
  shadowMap: 2048,
  shadowReach: 200,
  props: 210,
  cars: 100,
  people: 500,
  ao: true,
  reflections: true,
  blur: true,
};
const TIERS = {
  phone: {
    ...high,
    detail: 0,
    ratio: 1.5,
    share: 0.7,
    close: 45,
    middle: 256,
    cascades: 3,
    shadowMap: 896,
    shadowReach: 90,
    props: 120,
    cars: 30,
    people: 70,
    ao: false,
    reflections: false,
    blur: false,
  },
  low: {
    ...high,
    detail: 0,
    ratio: 1,
    share: 0.7,
    close: 60,
    middle: 320,
    cascades: 2,
    shadowMap: 1024,
    shadowReach: 90,
    props: 120,
    cars: 40,
    people: 120,
    ao: false,
    reflections: false,
    blur: false,
  },
  standard: {
    ...high,
    ratio: 1.25,
    share: 0.8,
    close: 100,
    middle: 500,
    shadowReach: 170,
    cars: 80,
    people: 380,
  },
  high: { ...high, ratio: 1.15 },
  film: {
    ...high,
    detail: 2,
    ratio: 2,
    close: 230,
    middle: 1000,
    cascades: 4,
    shadowMap: 4096,
    shadowReach: 280,
    props: 350,
    cars: 140,
    people: 640,
  },
};
export const FILM_M3 = {
  m3: true,
  close: 144,
  middle: 600,
  props: 205,
  cars: 84,
  people: 272,
  shadowMap: 2048,
  shadowReach: 200,
};
export const FILM_M3_PIXELS = 2304 * 1296;
const TUNABLE = ['close', 'middle', 'props', 'shadowMap', 'shadowReach', 'cars', 'people'];
const SMALL_PHONE = {
  share: 0.66,
  close: 30,
  middle: 192,
  shadowMap: 768,
  props: 95,
  cars: 16,
  people: 35,
};
const WEBGL_CAPS = {
  middle: 400,
  shadowReach: 130,
  cars: 50,
  people: 140,
};
const capForWebGL = (quality) => ({
  middle: Math.min(quality.middle, WEBGL_CAPS.middle),
  shadowReach: Math.min(quality.shadowReach, WEBGL_CAPS.shadowReach),
  cars: Math.min(quality.cars, WEBGL_CAPS.cars),
  people: Math.min(quality.people, WEBGL_CAPS.people),
});
export const makeQuality = (tier, fn, webgpu = true) => ({
  tier,
  ...TIERS[tier],
  ...(webgpu || tier === 'film' ? {} : capForWebGL(TIERS[tier])),
  ...(tier === 'phone' && isSmallPhone() ? SMALL_PHONE : {}),
  ...(fn ? Object.fromEntries(TUNABLE.filter((e) => fn(e)).map((e) => [e, Number(fn(e))])) : {}),
});
