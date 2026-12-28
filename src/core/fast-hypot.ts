// @ts-nocheck
const generateNodeType = Math.hypot;
Math.hypot = function (e, n, r) {
  const count = arguments.length;
  return count === 2
    ? Math.sqrt(e * e + n * n)
    : count === 3
      ? Math.sqrt(e * e + n * n + r * r)
      : generateNodeType.apply(Math, arguments);
};
