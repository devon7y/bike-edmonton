// @ts-nocheck
import { ClampToEdgeWrapping, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from 'three/webgpu';
import { inSlices } from '../core/work.ts';
import { isPhone } from '../core/quality.ts';
import { textureOf } from '../core/textures.ts';
import { castList } from './cast.ts';

const posesList = [1, 2, 3, 4, -1, 6, 7, 8, -1, 10, 11, 12, -1, 14, 15, 16, -1, 18, 19, 20, -1];
export const posesOf = (poses, member, other, handR) =>
  poses.find ? poses.find(member, other) + handR * 8 : ((other + 1) * poses.width + (member * 21 + handR) * 2) * 4;
export const posesOf2 = (cast) => inSlices(makePoses(cast));
const posesNumber = 600;
const posesList2 = ['sit', 'sit.phone', 'sit.talk', 'drive', 'cycle', 'astride', 'leap'];
let stage = null;
function posesOf3(e) {
  return e === 6 || e === 7
    ? [-1, 0, 0]
    : e === 10 || e === 11
      ? [1, 0, 0]
      : e === 13 || e === 14 || e === 17 || e === 18
        ? [0, -1, 0]
        : null;
}
function* makePoses(cast) {
  const { members, rows } = cast;
  const width = members.length * 21 * 2;
  const height = rows + 1;
  const a = isPhone();
  const data = new Float32Array(a ? posesNumber * 168 : width * height * 4);
  const legs = [];
  const list = members.map(({ joints }) => makePoses2(cast, joints, legs));
  const list2 = new Uint16Array(width * height * 4);
  for (let i = 0; i < members.length; i++) {
    for (let t = -1; t < rows; t++) {
      if ((t & 31) == 31) {
        yield;
      }
      const n = (t + 1) * width * 4 + i * 168;
      const i2 = a ? 0 : n;
      if (a) {
        data.fill(0, 0, 168);
      }
      list[i](t, data, i2);
      for (let i = 0; i < 168; i++) {
        list2[n + i] = DataUtils.toHalfFloat(data[i2 + i]);
      }
    }
  }
  const texture = new DataTexture(list2, width, height, RGBAFormat, HalfFloatType);
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.name = 'people.poses';
  texture.needsUpdate = true;
  textureOf(texture);
  if (!a) {
    return {
      texture,
      width,
      height,
      data,
      legs,
    };
  }
  const byKey = new Map();
  const list3 = new Int32Array(posesNumber).fill(-1);
  let h = 0;
  return {
    texture,
    width,
    height,
    data,
    legs,
    find(e, n) {
      const r = (n + 1) * members.length + e;
      let i = byKey.get(r);
      if (i === undefined) {
        i = h;
        h = (h + 1) % posesNumber;
        byKey.delete(list3[i]);
        list3[i] = r;
        byKey.set(r, i);
        data.fill(0, i * 168, (i + 1) * 168);
        list[e](n, data, i * 168);
      }
      return i * 168;
    },
  };
}
function makePoses2(cast, joints, legs) {
  const { turns, hips } = cast;
  const table = new Float64Array(84);
  for (let i = 0; i < 21; i++) {
    const point = posesOf3(i);
    const r = posesList[i];
    let i2 = 0;
    let joint = 0;
    let s = 0;
    let c = 1;
    if (point) {
      const joint2 = joints[r * 3] - joints[i * 3];
      const joint3 = joints[r * 3 + 1] - joints[i * 3 + 1];
      const joint4 = joints[r * 3 + 2] - joints[i * 3 + 2];
      const distance = Math.hypot(joint2, joint3, joint4);
      i2 = (joint3 * point[2] - joint4 * point[1]) / distance;
      joint = (joint4 * point[0] - joint2 * point[2]) / distance;
      s = (joint2 * point[1] - joint3 * point[0]) / distance;
      c = 1 + (joint2 * point[0] + joint3 * point[1] + joint4 * point[2]) / distance;
    } else if (i === 15 || i === 19) {
      const joint2 = joints[r * 3] - joints[i * 3];
      const joint3 = joints[r * 3 + 2] - joints[i * 3 + 2];
      const distance = Math.hypot(joint2, joint3);
      joint = joint2 / distance;
      c = 1 - joint3 / distance;
    } else if (i === 8 || i === 12 || i === 16 || i === 20) {
      const t = (i - 1) * 4;
      i2 = table[t];
      joint = table[t + 1];
      s = table[t + 2];
      c = table[t + 3];
    }
    const distance = Math.hypot(i2, joint, s, c);
    table.set([i2 / distance, joint / distance, s / distance, c / distance], i * 4);
  }
  const distance =
    Math.hypot(joints[42] - joints[39], joints[43] - joints[40], joints[44] - joints[41]) +
    Math.hypot(joints[45] - joints[42], joints[46] - joints[43], joints[47] - joints[44]);
  legs.push(distance);
  const s = [15, 16, 19, 20].map((e) => [e, joints[e * 3 + 1]]);
  return (n, list, l) => {
    if (n < 0) {
      for (let i = 0; i < 21; i++) {
        list[l + i * 8 + 3] = 1;
        for (let i2 = 0; i2 < 3; i2++) {
          list[l + i * 8 + 4 + i2] = joints[i * 3 + i2];
        }
      }
      return;
    }
    for (let i = 0; i < 21; i++) {
      const s = (n * 21 + i) * 4;
      const u = i * 4;
      const d = l + i * 8;
      const turn = turns[s] / 32767;
      const turn2 = turns[s + 1] / 32767;
      const turn3 = turns[s + 2] / 32767;
      const turn4 = turns[s + 3] / 32767;
      const g = table[u];
      const _ = table[u + 1];
      const v = table[u + 2];
      const y = table[u + 3];
      let b = turn4 * g + turn * y + turn2 * v - turn3 * _;
      let x = turn4 * _ - turn * v + turn2 * y + turn3 * g;
      let S = turn4 * v + turn * _ - turn2 * g + turn3 * y;
      let C = turn4 * y - turn * g - turn2 * _ - turn3 * v;
      const distance2 = Math.hypot(b, x, S, C);
      b /= distance2;
      x /= distance2;
      S /= distance2;
      C /= distance2;
      list[d] = b;
      list[d + 1] = x;
      list[d + 2] = S;
      list[d + 3] = C;
      const T = castList[i];
      if (T < 0) {
        list[d + 4] = (hips[n * 3] / 16384) * distance;
        list[d + 5] = (hips[n * 3 + 1] / 16384) * distance;
        list[d + 6] = (hips[n * 3 + 2] / 16384) * distance;
        continue;
      }
      const E = l + T * 8;
      const joint = joints[i * 3] - joints[T * 3];
      const joint2 = joints[i * 3 + 1] - joints[T * 3 + 1];
      const joint3 = joints[i * 3 + 2] - joints[T * 3 + 2];
      const A = list[E];
      const j = list[E + 1];
      const M = list[E + 2];
      const N = list[E + 3];
      const P = 2 * (j * joint3 - M * joint2);
      const ee = 2 * (M * joint - A * joint3);
      const F = 2 * (A * joint2 - j * joint);
      list[d + 4] = list[E + 4] + joint + N * P + j * F - M * ee;
      list[d + 5] = list[E + 5] + joint2 + N * ee + M * P - A * F;
      list[d + 6] = list[E + 6] + joint3 + N * F + A * ee - j * P;
    }
    let u = Infinity;
    for (const [e, t] of s) {
      u = Math.min(u, list[l + e * 8 + 5] - t);
    }
    if (!isPoses(cast, n)) {
      for (let i = 0; i < 21; i++) {
        list[l + i * 8 + 5] -= u;
      }
    }
  };
}
function isPoses(cast, t) {
  if (stage?.cast !== cast) {
    stage = {
      cast,
      rows: new Uint8Array(cast.rows),
    };
    for (const t of posesList2) {
      const clip = cast.clips[t];
      if (clip) {
        stage.rows.fill(1, clip.row, clip.row + clip.rows + 1);
      }
    }
  }
  return stage.rows[t] === 1;
}
