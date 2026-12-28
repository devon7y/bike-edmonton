// @ts-nocheck
const preloadValue = (function () {
  const relList = typeof document !== 'undefined' && document.createElement('link').relList;
  return relList && relList.supports && relList.supports('modulepreload') ? 'modulepreload' : 'preload';
})();
