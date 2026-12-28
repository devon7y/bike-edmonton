// @ts-nocheck
export const randomOf = (text, seed = 1) => makeRandom(randomOf2(text + '/' + seed));
export function randomOf2(property) {
  let t = 2166136261;
  for (let i = 0; i < property.length; i++) {
    t = Math.imul(t ^ property.charCodeAt(i), 16777619);
  }
  t = Math.imul(t ^ (t >>> 16), 2246822507);
  return (t ^ (t >>> 13)) >>> 0;
}
export function makeRandom(e) {
  let t = e | 0;
  return () => {
    t = (t + 2654435769) | 0;
    let e = Math.imul(t ^ (t >>> 16), 569420461);
    e = Math.imul(e ^ (e >>> 15), 1935289751);
    return ((e ^ (e >>> 15)) >>> 0) / 4294967296;
  };
}
export function randomOf3(text, seed = 1) {
  const random = randomOf(text, seed);
  random.between = (e, t) => e + (t - e) * random();
  random.whole = (e) => Math.floor(random() * e);
  random.chance = (e) => random() < e;
  random.choose = (list) => list[Math.floor(random() * list.length)];
  return random;
}
