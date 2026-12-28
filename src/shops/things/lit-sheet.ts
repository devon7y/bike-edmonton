// @ts-nocheck
export const litSheetOf = (pen, seed = 0.5) => pen.data(1, 1, 1, seed);
export function makeLitSheet(sheet) {
  return {
    lod: sheet.lod,
    detail: sheet.detail,
    stand: (...t) => {
      sheet.stand(...t);
    },
    wall: (...t) => {
      sheet.wall(...t);
    },
    deck: (t) => {
      sheet.deck(t);
    },
    keep: (t) => {
      sheet.keep(t);
    },
    pen(t, n) {
      const out = sheet.pen(t, n);
      if (t !== 'solid') {
        return out;
      }
      litSheetOf(out);
      const i = {
        surface(e, t, n) {
          out.surface(e, t, n);
          return i;
        },
        tint(red, green, blue) {
          out.tint(red, green, blue);
          return i;
        },
        shade(e) {
          out.shade(e);
          return i;
        },
        data(e, t, n, seed) {
          litSheetOf(out, seed);
          return i;
        },
        vertex: (x, y, z, nx, ny, nz, u, v) => out.vertex(x, y, z, nx, ny, nz, u, v),
        triangle(e, t, n) {
          out.triangle(e, t, n);
        },
        quad(a, b, c, d) {
          out.quad(a, b, c, d);
        },
        get count() {
          return out.count;
        },
      };
      return i;
    },
  };
}
