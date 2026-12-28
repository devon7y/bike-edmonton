// @ts-nocheck
import { ClampToEdgeWrapping, DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three/webgpu';

const looksTableTable = {
  Skin: 0,
  Hair: 1,
  Top: 2,
  Bottom: 3,
  Shoe: 4,
  Fixed: 5,
  Extra: 6,
};
const looksTableOf = (e) => (e <= 0.04045 ? e / 12.92 : ((e + 0.055) / 1.055) ** 2.4);
const looksTableNumber = 0.4;
const top = [
  1908258, 2237482, 2830396, 2042436, 4014152, 6053734, 9072464, 10848870, 11771005, 5916214, 7024428, 3097142, 4608058,
  8076069, 9276036, 2569551,
];
const top2 = [
  1842464, 2303533, 2371660, 3686991, 6251111, 4674108, 5990986, 8202794, 10111524, 11895599, 2970976, 7162467, 9407360,
  12037013, 3431046, 2046772,
];
const top3 = [
  7303799, 10132120, 12433322, 2369067, 2766160, 6105648, 4149570, 9067060, 11110997, 4939642, 8018542, 12828338,
  3356735, 8142635, 5661016, 9142170,
];
const top4 = [1711138, 2106414, 2568266, 3422013, 4869460, 3813936, 5593702, 1974832];
const bottom = [1513499, 1974310, 2304314, 3092790, 4671821, 5919559, 8088920, 3817269, 2827555, 1645344];
const bottom2 = [9406066, 6118732, 3355951, 2039843, 10787720, 4738644, 6969924];
const extra = [9252651, 13222578, 2040102, 2898778, 5003844, 12159546, 7040627, 8014426];
const hair = [1511951, 1774866, 1315087, 2300180];
const hair2 = [1840144, 2300180, 1511951, 2759701];
const hair3 = [2170140, 4867652, 2827812, 7170406];
const hair4 = [2300180, 3022873, 3811872, 4863528];
const hair5 = [7301734, 5920082, 4867652];
const skin = [[1, 1, 1]];
const skin2 = [
  [1, 1, 1],
  [0.9, 0.88, 0.86],
  [1.08, 1.08, 1.08],
  [0.82, 0.79, 0.77],
];
const top5 = [
  [1, 1, 1],
  [0.6, 0.58, 0.6],
  [0.35, 0.4, 0.5],
  [1.25, 1.2, 1.1],
  [0.75, 0.85, 0.7],
  [0.4, 0.38, 0.38],
];
const top6 = [
  [0.85, 0.8, 0.8],
  [0.5, 0.9, 0.95],
  [0.7, 1.3, 1],
  [0.45, 0.5, 0.55],
  [0.6, 1.5, 2.2],
];
const bottom3 = [
  [0.8, 0.85, 0.9],
  [0.4, 0.42, 0.48],
  [0.22, 0.22, 0.24],
  [1.3, 1.3, 1.3],
  [0.55, 0.6, 0.7],
];
const looksTableTable2 = {
  wcoat: {
    top,
    bottom,
    extra,
    skin: skin2,
    hair,
  },
  wplaid: {
    top: top6,
    bottom: [1776414, 2498847, 1974832, 1513242],
    skin: skin2,
    hair: hair4,
  },
  wpuff: {
    top: top2,
    bottom: bottom3,
    skin: skin2,
    hair: hair2,
    gloss: 0.42,
  },
  whood: {
    top: top3,
    bottom,
    skin: skin2,
    hair: hair5,
  },
  wzip: {
    top: top3,
    bottom: bottom3,
    extra,
    skin: skin2,
  },
  wskirt: {
    top: top3,
    bottom,
    skin: skin2,
    hair: hair3,
  },
  msuit: {
    top: top4,
    bottom: top4,
    skin: skin2,
  },
  mcoat: {
    top,
    bottom,
    skin: skin2,
    hair: hair4,
  },
  mwork: {
    top: top2,
    bottom: bottom2,
    extra,
    skin: skin2,
  },
  mkhaki: {
    top: top2,
    bottom: bottom3,
    extra,
    skin: skin2,
    hair,
    gloss: 0.6,
  },
  mpuff: {
    top: top2,
    bottom,
    skin: skin2,
  },
  mleather: {
    top: top5,
    bottom,
    skin: skin2,
    hair: hair5,
    gloss: 0.5,
  },
  mfleece: {
    top: top5,
    bottom: top5,
    skin,
  },
};
function listLooksTable(hair) {
  const t = looksTableOf((hair >> 16) / 255);
  const n = looksTableOf(((hair >> 8) & 255) / 255);
  const r = looksTableOf((hair & 255) / 255);
  const i = t * 0.21 + n * 0.72 + r * 0.07;
  return [t + (i - t) * 0.22, n + (i - n) * 0.22, r + (i - r) * 0.22];
}
function makeLooksTable(e) {
  let t = Math.imul(e + 1, 2654435761) >>> 0;
  return () => {
    t = Math.imul(t ^ (t >>> 15), 739982445) >>> 0;
    t = Math.imul(t ^ (t >>> 12), 695872825) >>> 0;
    t = (t ^ (t >>> 15)) >>> 0;
    return t / 4294967296;
  };
}
export function looksTableOf2(cast) {
  const table = new Float32Array(256 * cast.members.length * 4);
  cast.members.forEach((member, index) => {
    const mpuff = looksTableTable2[member.name] ?? looksTableTable2.mpuff;
    const fn = makeLooksTable(index * 7919);
    const fn2 = (list, t) => list[(t + Math.floor(fn() * 1.6)) % list.length];
    const fn3 = (hair) => {
      if (typeof hair != 'number') {
        return hair;
      }
      const [t, n, r] = listLooksTable(hair);
      return [t / looksTableNumber, n / looksTableNumber, r / looksTableNumber];
    };
    const s = Math.floor(fn() * 97);
    for (let i = 0; i < 32; i++) {
      const skin = mpuff.skin[Math.floor(fn() * mpuff.skin.length)];
      const hair = mpuff.hair ?? hair2;
      const d = listLooksTable(hair[Math.floor(fn() * hair.length)]).map((e) => e / looksTableNumber);
      const fn4 = (e, r, i2) => table.set([...r, i2], (index * 256 + i * 8 + e) * 4);
      const p = fn2(mpuff.top, s + i * 5);
      const m = fn2(mpuff.bottom, s + i * 3);
      fn4(looksTableTable.Skin, skin, 0.52);
      fn4(looksTableTable.Hair, d, 0.5);
      fn4(looksTableTable.Top, fn3(p), mpuff.gloss ?? 0.88);
      fn4(looksTableTable.Bottom, fn3(member.name === 'msuit' ? p : m), 0.9);
      const h = 0.25 + fn() * 0.75;
      fn4(looksTableTable.Shoe, [h, h * 0.97, h * 0.93], 0.6);
      fn4(looksTableTable.Fixed, [1, 1, 1], 0.82);
      fn4(looksTableTable.Extra, fn3(fn2(mpuff.extra ?? extra, s + i * 7)), 0.92);
    }
  });
  const dataTexture = new DataTexture(table, 256, cast.members.length, RGBAFormat, FloatType);
  dataTexture.minFilter = dataTexture.magFilter = NearestFilter;
  dataTexture.wrapS = dataTexture.wrapT = ClampToEdgeWrapping;
  dataTexture.name = 'people.looks';
  dataTexture.needsUpdate = true;
  return dataTexture;
}
