// @ts-nocheck
const pictureSizeNumber = 1769173093;
export function pictureSizeOf(sealed, turned) {
  const dataView = new DataView(sealed);
  const byteLength = Math.min(sealed.byteLength, 4096) - 16;
  let width = 0;
  let height = 0;
  for (let i = 0; i < byteLength; i++) {
    if (dataView.getUint8(i) === 105 && dataView.getUint32(i) === pictureSizeNumber) {
      const t = dataView.getUint32(i + 8);
      const r = dataView.getUint32(i + 12);
      if (t * r > width * height) {
        width = t;
        height = r;
      }
    }
  }
  return width
    ? {
        sealed,
        turned,
        width,
        height,
      }
    : null;
}
