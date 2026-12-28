// @ts-nocheck
import {
  Color,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  RepeatWrapping,
  Vector3,
} from 'three/webgpu';
import { uniform } from 'three/tsl';
import { makeScatter, scatterOf12, scatterOf4, scatterOf9 } from './scatter.ts';
import { cloudsNumber, cloudsOf, small as small3 } from './clouds.ts';

const small = {
  sun: 0.27,
  sky: 0.62,
  veil: 0.3,
  tall: 1500,
  veilTall: 8000,
};
export const small2 = {
  fair: 0.96,
  veil: 0.36,
};
const surroundingsOf = (e, t) => {
  const dataTexture = new DataTexture(new Uint16Array(e * t * 4), e, t, RGBAFormat, HalfFloatType);
  dataTexture.colorSpace = '';
  dataTexture.magFilter = dataTexture.minFilter = LinearFilter;
  return dataTexture;
};
export const surroundingsValue = surroundingsOf(96, 256);
export const surroundings = surroundingsOf(256, 128);
surroundings.wrapS = RepeatWrapping;
surroundings.minFilter = LinearMipmapLinearFilter;
surroundings.mipmaps = Array.from(
  {
    length: 7,
  },
  (_, index) => ({
    data: index ? new Uint16Array((256 >> index) * (128 >> index) * 4) : surroundings.image.data,
    width: 256 >> index,
    height: 128 >> index,
  }),
);
export const from = Array.from(
  {
    length: 6,
  },
  () => new Color(),
);
const getHazeAcross = () => uniform(new Vector3());
export const SKY = {
  hazeAcross: getHazeAcross(),
  hazeTowards: getHazeAcross(),
  hazeClose: getHazeAcross(),
  sunFlat: getHazeAcross(),
  lift: uniform(1),
  glowHigh: getHazeAcross(),
  glowLow: getHazeAcross(),
  cloudSun: getHazeAcross(),
  cloudSky: getHazeAcross(),
  veilSun: getHazeAcross(),
  disc: getHazeAcross(),
  ground: getHazeAcross(),
};
const surroundingsList = [0.2126, 0.7152, 0.0722];
const surroundingsOf2 = (even) =>
  even[0] * surroundingsList[0] + even[1] * surroundingsList[1] + even[2] * surroundingsList[2];
const surroundingsList2 = [0.0013, 0.0018, 0.0034];
const surroundingsList3 = [0.0086, 0.0073, 0.0068];
const surroundingsNumber = 0.17;
const surroundingsList4 = [0.115, 0.118, 0.12];
const surroundingsNumber2 = 0.3;
const surroundingsArray = new Float32Array(131072);
export function doSurroundings(sunDir, small2) {
  const n = makeScatter(sunDir.y);
  const distance = Math.hypot(sunDir.x, sunDir.z) || 1;
  const x = sunDir.x / distance;
  const z = sunDir.z / distance;
  const o = Math.min(1, Math.max(0, (0.03 - sunDir.y) / 0.17));
  const s = o * o * (3 - 2 * o);
  let c = 0;
  for (let i = 0; i < 39; i++) {
    for (let i2 = 0; i2 < 24; i2++) {
      const r = scatterOf9(i / 39);
      const i3 = scatterOf9((i + 1) / 39);
      const a = (i * 25 + i2) * 3;
      c +=
        (surroundingsOf2(n.even.subarray(a, a + 3)) + surroundingsOf2(n.lobe.subarray(a, a + 3)) * 0.08) *
        (i3 - r) *
        (r + i3) *
        (Math.PI / 24);
    }
  }
  const value = c < surroundingsNumber2 ? (surroundingsNumber2 / Math.max(c, 0.000001)) ** 0.5 : 1;
  SKY.lift.value = value;
  SKY.sunFlat.value.set(x, 0, z);
  SKY.glowHigh.value.set(...surroundingsList2).multiplyScalar(s);
  SKY.glowLow.value.set(...surroundingsList3).multiplyScalar(s);
  doSurroundings2(n);
  const fn = makeSurroundings(n, sunDir, value, s);
  const d = scatterOf12(small.tall, sunDir.y, [0, 0, 0]);
  const f = scatterOf12(small.veilTall, sunDir.y, [0, 0, 0]);
  const list = scatterOf12(60, sunDir.y, [0, 0, 0]);
  const list2 = [0, 0, 0];
  const list3 = [0, 0, 0];
  for (let i = 0; i < 96; i++) {
    const t = (i + 0.5) / 96;
    const n = i * 2.39996;
    const r = Math.sqrt(1 - t * t);
    fn(r * Math.cos(n), t, r * Math.sin(n), list3);
    for (let i = 0; i < 3; i++) {
      list2[i] += list3[i] / 96;
    }
  }
  SKY.cloudSun.value
    .set(...d)
    .multiplyScalar(small.sun * value * (0.6 + 0.4 * Math.min(1, Math.max(0, sunDir.y) / 0.3)));
  SKY.veilSun.value.set(...f).multiplyScalar(small.veil * value);
  SKY.cloudSky.value
    .set(...list2)
    .multiplyScalar(small.sky)
    .addScaledVector(SKY.glowLow.value, 0.36);
  SKY.disc.value.set(...list).multiplyScalar(80 * Math.min(1, Math.max(0, sunDir.y / 0.02 + 0.6)));
  doSurroundings3(fn, x, z);
  const list4 = [0, 0, 0];
  doSurroundings4(fn, sunDir, small2, list4);
  for (let i = 0; i < 3; i++) {
    list3[i] =
      (surroundingsList4[i] / Math.PI) * (list[i] * Math.max(0, sunDir.y) * 0.5 + list4[i] * 0.8) +
      surroundingsList3[i] * s * 0.35;
  }
  SKY.ground.value.set(...list3);
  doSurroundings5(list3);
  doSurroundings6();
  surroundingsValue.needsUpdate = true;
  surroundings.needsUpdate = true;
}
function makeSurroundings(e, sunDir, n, r) {
  const distance = Math.hypot(sunDir.x, sunDir.z) || 1;
  return (a, o, s, list) => {
    const distance2 = Math.hypot(a, s) || 0.000001;
    const u =
      (Math.acos(Math.min(1, Math.max(-1, (a * sunDir.x + s * sunDir.z) / (distance2 * distance)))) / Math.PI) * 24;
    const d = Math.sqrt(Math.asin(Math.min(1, Math.max(0, o))) / (Math.PI / 2)) * 39;
    const f = Math.min(23, u | 0);
    const p = Math.min(38, d | 0);
    const m = u - f;
    const h = d - p;
    const g = (p * 25 + f) * 3;
    const _ = scatterOf4(a * sunDir.x + o * sunDir.y + s * sunDir.z);
    const v = Math.exp(-Math.max(0, o) / surroundingsNumber);
    for (let i = 0; i < 3; i++) {
      const fn = (list) =>
        (list[g + i] * (1 - m) + list[g + 3 + i] * m) * (1 - h) +
        (list[g + 75 + i] * (1 - m) + list[g + 75 + 3 + i] * m) * h;
      list[i] = (fn(e.even) + fn(e.lobe) * _) * n + (surroundingsList2[i] + surroundingsList3[i] * v) * r;
    }
    return list;
  };
}
function doSurroundings2(e) {
  const data = surroundingsValue.image.data;
  const list = new Float32Array(4);
  const list2 = new Float32Array(4);
  const fn = (e, t) => {
    t[0] = e * (-0.5 + e * (1 - 0.5 * e));
    t[1] = 1 + e * e * (-2.5 + 1.5 * e);
    t[2] = e * (0.5 + e * (2 - 1.5 * e));
    t[3] = e * e * (-0.5 + 0.5 * e);
  };
  for (let i = 0; i < 2; i++) {
    const lobe = i ? e.lobe : e.even;
    for (let i2 = 0; i2 < 128; i2++) {
      const c = (i2 / 127) * 39;
      const l = Math.min(38, c | 0);
      fn(c - l, list2);
      for (let i3 = 0; i3 < 96; i3++) {
        const u = (i3 / 95) * 24;
        const d = Math.min(23, u | 0);
        fn(u - d, list);
        const f = ((i2 + i * 128) * 96 + i3) * 4;
        for (let i = 0; i < 3; i++) {
          let i2 = 0;
          for (let i3 = 0; i3 < 4; i3++) {
            const a = Math.min(39, Math.max(0, l + i3 - 1));
            for (let i4 = 0; i4 < 4; i4++) {
              let c = Math.abs(d + i4 - 1);
              if (c > 24) {
                c = 48 - c;
              }
              i2 += list2[i3] * list[i4] * lobe[(a * 25 + c) * 3 + i];
            }
          }
          data[f + i] = DataUtils.toHalfFloat(Math.max(0, i2));
        }
      }
    }
  }
}
function doSurroundings3(fn, x, z) {
  const list = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const list2 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const list3 = [0, 0, 0];
  for (let i = 0; i <= 48; i++) {
    const s = (Math.PI * i) / 48;
    const c = 0.5 + 0.5 * Math.cos(s);
    const list4 = [1, c * c, c ** 12];
    const u = i === 0 || i === 48 ? 0.5 : 1;
    fn((x * Math.cos(s) - z * Math.sin(s)) * 0.9987, 0.05, (z * Math.cos(s) + x * Math.sin(s)) * 0.9987, list3);
    for (let i = 0; i < 3; i++) {
      for (let i2 = 0; i2 < 3; i2++) {
        list[i][i2] += u * list4[i] * list4[i2];
        list2[i][i2] += u * list4[i] * list3[i2];
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    for (let i2 = 0; i2 < 3; i2++) {
      if (i !== i2) {
        const n = list[i2][i] / list[i][i];
        for (let i3 = 0; i3 < 3; i3++) {
          list[i2][i3] -= n * list[i][i3];
          list2[i2][i3] -= n * list2[i][i3];
        }
      }
    }
  }
  const list4 = [SKY.hazeAcross, SKY.hazeTowards, SKY.hazeClose];
  for (let i = 0; i < 3; i++) {
    list4[i].value.set(list2[i][0] / list[i][i], list2[i][1] / list[i][i], list2[i][2] / list[i][i]);
  }
}
function doSurroundings4(fn, sunDir, n, point) {
  for (const e of from) {
    e.setRGB(0, 0, 0);
  }
  const list = [0, 0, 0];
  const angle = Math.atan2(sunDir.z, sunDir.x) / (2 * Math.PI);
  const { cloudSun, cloudSky, veilSun } = SKY;
  for (let i = 0; i < 64; i++) {
    const r = ((i + 0.5) / 64) * (Math.PI / 2);
    const sin = Math.sin(r);
    const cos = Math.cos(r);
    const d = (Math.PI / 128) * cos * ((2 * Math.PI) / 256);
    for (let i2 = 0; i2 < 256; i2++) {
      const f = (i2 + 0.5) / 256;
      const p = (f - 0.5) * 2 * Math.PI;
      const cos2 = cos * Math.cos(p);
      const cos3 = cos * Math.sin(p);
      fn(cos2, sin, cos3, list);
      if (n) {
        const { small } = n;
        const r = cloudsOf(small.veil, f - 0.5 - angle + small3.veil, i) * small2.veil;
        const u = cloudsOf(small.cover, f - 0.5 - angle + small3.fair, i) * small2.fair * Math.exp(-0.06 / sin);
        const d = (cloudsOf(small.shade, f - 0.5 - angle + small3.fair, i) * cloudsNumber) ** 2;
        for (let i = 0; i < 3; i++) {
          const list2 = ['x', 'y', 'z'][i];
          list[i] = list[i] * (1 - r) + veilSun.value[list2] * r;
          list[i] = list[i] * (1 - u) + (cloudSun.value[list2] * d + cloudSky.value[list2]) * u;
        }
      }
      const g = ((i + 64) * 256 + i2) * 4;
      for (let i = 0; i < 3; i++) {
        surroundingsArray[g + i] = list[i];
      }
      const fn2 = (e, t) => {
        if (t > 0) {
          const from2 = from[e];
          from2.r += list[0] * t * d;
          from2.g += list[1] * t * d;
          from2.b += list[2] * t * d;
        }
      };
      fn2(0, cos2);
      fn2(1, -cos2);
      fn2(2, sin);
      fn2(4, cos3);
      fn2(5, -cos3);
    }
  }
  const from2 = from[2];
  point[0] = from2.r;
  point[1] = from2.g;
  point[2] = from2.b;
}
function doSurroundings5(list) {
  for (let i = 0; i < 64; i++) {
    const sin = Math.sin(((64 - i - 0.5) / 64) * (Math.PI / 2));
    const r = Math.exp(-sin / 0.05);
    for (let i2 = 0; i2 < 256; i2++) {
      for (let i3 = 0; i3 < 3; i3++) {
        const a = (i * 256 + i2) * 4 + i3;
        surroundingsArray[a] = list[i3] + (surroundingsArray[(16384 + i2) * 4 + i3] - list[i3]) * r;
      }
    }
  }
}
function doSurroundings6() {
  let list = surroundingsArray.slice();
  let t = 256;
  let n = 128;
  for (let i = 0; i < 7; i++) {
    const data = surroundings.mipmaps[i].data;
    for (let i = 0; i < t * n; i++) {
      for (let i2 = 0; i2 < 3; i2++) {
        data[i * 4 + i2] = DataUtils.toHalfFloat(list[i * 4 + i2]);
      }
      data[i * 4 + 3] = 15360;
    }
    const o = t / 2;
    const s = n / 2;
    const list2 = new Float32Array(o * s * 4);
    for (let i = 0; i < s; i++) {
      const cos = Math.cos(((i + 0.5) / s - 0.5) * Math.PI);
      const a = Math.min(o >> 1, Math.round(0.75 / Math.max(cos, 0.02)));
      for (let i2 = 0; i2 < o; i2++) {
        let s = 0;
        const l = (i * o + i2) * 4;
        for (let o = -1; o <= 2; o++) {
          const u = Math.min(n - 1, Math.max(0, 2 * i + o));
          const d = o === 0 || o === 1 ? 3 : 1;
          for (let n = -1 - a; n <= 2 + a; n++) {
            const r = u * t + ((2 * i2 + n + 4 * t) % t);
            const o = d * (n >= -a && n <= 1 + a ? 3 : 1);
            for (let i = 0; i < 3; i++) {
              list2[l + i] += list[r * 4 + i] * o;
            }
            s += o;
          }
        }
        for (let i = 0; i < 3; i++) {
          list2[l + i] /= s;
        }
      }
    }
    list = list2;
    t = o;
    n = s;
  }
}
