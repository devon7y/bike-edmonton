// @ts-nocheck
const swizzleText = 'xyzw';
const swizzleOf = (list, t) => Array.from(t, (_) => list[swizzleText.indexOf(_)] ?? '').join('');
function codeOf(code) {
  return code
    .replace(/([\w\])>]?)(\s*)\(\s*([A-Za-z_][\w.]*\.[xyzw]{1,4})\s*\)(?=\.[xyzw]{1,4}\b)/g, (e, t, n, r) =>
      t ? e : n + r,
    )
    .replace(/(?<=[\w)\]])(?:\.[xyzw]{1,4}\b){2,}/g, (text) => {
      const [, t, ...list] = text.split('.');
      const list2 = list.reduce(swizzleOf, t);
      return list2.length === list.at(-1).length ? '.' + list2 : text;
    });
}
export function doSwizzle(device) {
  const fn = device.createShaderModule.bind(device);
  device.createShaderModule = (event) =>
    fn({
      ...event,
      code: codeOf(event.code),
    });
}
