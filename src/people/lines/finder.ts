// @ts-nocheck

export function makeFinder() {
  const byKey = new Map();
  return {
    tile(tile, n) {
      const r = tile.tx + ',' + tile.tz;
      const scene = tile.kept.scenes?.[0];
      if (n === 'out' || !scene) {
        byKey.delete(r);
        return;
      }
      const list = [];
      for (let i = 0; i < scene.length; i += 5) {
        list.push({
          key: r + '/' + i,
          kind: scene[i],
          x: scene[i + 1],
          z: scene[i + 2],
          yaw: scene[i + 3],
          wide: scene[i + 4],
        });
      }
      byKey.set(r, list);
    },
    find(t, fn) {
      let r = null;
      let i = 0;
      for (const value of byKey.values()) {
        for (const e of value) {
          if (!t.includes(e.kind)) {
            continue;
          }
          const a = fn(e);
          if (a > i) {
            i = a;
            r = e;
          }
        }
      }
      return r;
    },
    each(fn) {
      for (const value of byKey.values()) {
        for (const e of value) {
          fn(e);
        }
      }
    },
  };
}
