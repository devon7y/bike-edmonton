// @ts-nocheck
const fontsList = [
  ['500', 'ui/figtree-500.woff2'],
  ['700', 'ui/figtree-700.woff2'],
];
export function doFonts(files) {
  for (const [weight, n] of fontsList) {
    files
      .bytes(n)
      .then((bytes) =>
        new FontFace('Figtree', bytes, {
          weight,
        }).load(),
      )
      .then(
        (bytes) => {
          document.fonts.add(bytes);
        },
        () => {},
      );
  }
}
