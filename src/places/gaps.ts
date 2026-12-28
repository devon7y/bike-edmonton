// @ts-nocheck

const gapsNumber = 32;
const byKey = new Map();
const tileKey = (tx, tz) => (tx + 32768) * 65536 + tz + 32768;
let gapsList = [];
let gaps = {
  without: [],
  rocks: [],
};
let gapsValue = null;
export const doGaps = (e) => {
  gapsValue = e;
};
const promise = new Set(['tree', 'shrub', 'bench', 'lamp', 'bin']);
export function doGaps2(gaps2) {
  gaps = gaps2;
  byKey.clear();
  for (const t of gaps2.without) {
    for (let tx = Math.floor((t.x - t.radius) / gapsNumber); tx <= Math.floor((t.x + t.radius) / gapsNumber); tx++) {
      for (let tz = Math.floor((t.z - t.radius) / gapsNumber); tz <= Math.floor((t.z + t.radius) / gapsNumber); tz++) {
        const tileKey2 = tileKey(tx, tz);
        const list = byKey.get(tileKey2);
        if (list) {
          list.push(t);
        } else {
          byKey.set(tileKey2, [t]);
        }
      }
    }
  }
  gapsList = gaps2.rocks.map((rock) => ({
    outline: rock,
    x0: Math.min(...rock.map((e) => e[0])),
    x1: Math.max(...rock.map((e) => e[0])),
    z0: Math.min(...rock.map((point) => point[1])),
    z1: Math.max(...rock.map((point) => point[1])),
  }));
}
function doGaps3() {
  if (gapsValue) {
    const fn = gapsValue;
    gapsValue = null;
    doGaps2(fn());
  }
}
export function getGaps() {
  doGaps3();
  return gaps;
}
function insideRing(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z != zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
export function inGap(x, z, text) {
  doGaps3();
  const r = byKey.get(tileKey(Math.floor(x / gapsNumber), Math.floor(z / gapsNumber)));
  if (r) {
    for (const i of r) {
      if (
        Math.hypot(i.x - x, i.z - z) <= i.radius &&
        (!i.kinds || i.kinds.some((kind) => kind.toLowerCase() === text.toLowerCase()))
      ) {
        return true;
      }
    }
  }
  return promise.has(text.toLowerCase()) &&
    gapsList.some(
      (ledge) => x > ledge.x0 && x < ledge.x1 && z > ledge.z0 && z < ledge.z1 && insideRing(ledge.outline, x, z),
    )
    ? true
    : false;
}
