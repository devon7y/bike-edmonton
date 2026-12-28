// @ts-nocheck
export function wornOf(channel, look, count = look.length / 3) {
  if (channel !== 'solid' && channel !== 'decal') {
    return [];
  }
  const list = new Uint8Array(256);
  const list2 = [];
  for (let i = channel === 'solid' ? 0 : 2, count2 = count * 3; i < count2; i += 3) {
    list[look[i] & 255] = 1;
  }
  list.forEach((e, index) => {
    if (e) {
      list2.push(index);
    }
  });
  return list2;
}
