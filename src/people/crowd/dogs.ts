// @ts-nocheck
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  DataUtils,
  HalfFloatType,
  Matrix4,
  MeshStandardNodeMaterial,
  NearestFilter,
  Quaternion,
  RGBAFormat,
  Vector3,
} from 'three/webgpu';
import { Fn, attribute, float, floor, fract, int, ivec2, mix, mod, normalLocal, textureLoad, vec3 } from 'three/tsl';
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { propNodesOf, y } from '../../core/props/prop-nodes.ts';
import { stepOf } from '../ways.ts';
import { Carried } from '../pose.ts';

const count = 20;
const dogsNumber = Math.PI * 2;
const dogsTable = {
  right: 0.27,
  ahead: 0.06,
  height: 0.47,
};
const dogsList = [
  {
    coat: 0,
    size: [1.2, 1.2, 1.15],
  },
  {
    coat: 14201468,
    size: [1.05, 1.08, 1.12],
  },
  {
    coat: 2828068,
    size: [1.08, 1.1, 1.12],
  },
  {
    coat: 13616824,
    size: [0.62, 0.66, 0.78],
  },
  {
    coat: 8081971,
    size: [0.72, 0.62, 0.85],
  },
  {
    coat: 10512956,
    size: [0.86, 0.86, 0.9],
  },
  {
    coat: 9276038,
    size: [0.98, 1, 0.9],
  },
  {
    coat: 0,
    size: [0.8, 0.7, 0.92],
  },
];
const dogsList2 = [2303531, 5907760, 2966102, 7171952, 3951168];
function makeDogs(list) {
  const t = new DataView(list).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(list, 4, t)));
  const { verts, frames, low, high } = head;
  const verts2 = verts * frames;
  let c = 4 + t;
  const list2 = new Uint16Array(list.slice(c, c + verts2 * 6));
  c += verts2 * 6 + (-(verts2 * 6) & 3);
  const list3 = new Int8Array(list, c, verts2 * 4);
  c += verts2 * 4;
  const list4 = new Uint8Array(list.slice(c, c + verts * 4));
  c += verts * 4;
  const list5 = new Uint16Array(verts2 * 4);
  const list6 = new Uint16Array(verts2 * 4);
  const toHalfFloat = DataUtils.toHalfFloat;
  for (let i = 0; i < verts2; i++) {
    for (let i2 = 0; i2 < 3; i2++) {
      list5[4 * i + i2] = toHalfFloat(low[i2] + (list2[3 * i + i2] / 65535) * (high[i2] - low[i2]));
      list6[4 * i + i2] = toHalfFloat(list3[4 * i + i2] / 127);
    }
  }
  const fn = (e, name) => {
    const dataTexture = new DataTexture(e, verts, frames, RGBAFormat, HalfFloatType);
    dataTexture.name = name;
    dataTexture.minFilter = dataTexture.magFilter = NearestFilter;
    dataTexture.needsUpdate = true;
    return dataTexture;
  };
  const v = fn(list5, 'crowd.dogs');
  const y2 = fn(list6, 'crowd.dogNormals');
  const meshStandardMaterial = new MeshStandardNodeMaterial({
    roughness: 0.92,
    metalness: 0,
  });
  meshStandardMaterial.name = 'crowd.dog';
  meshStandardMaterial.positionNode = Fn(() => {
    const int2 = int(attribute('slot', 'float'));
    const t = propNodesOf();
    const frames2 = frames - 1;
    const fract2 = fract(t.y).mul(frames2).toVar();
    const floor2 = floor(fract2);
    const mod2 = mod(floor2.add(1), frames2);
    const fract3 = fract(fract2);
    const mod3 = mod(t.z, 2);
    const fn = (t) =>
      mix(
        textureLoad(t, ivec2(int2, frames2)).xyz,
        mix(textureLoad(t, ivec2(int2, int(floor2))).xyz, textureLoad(t, ivec2(int2, int(mod2))).xyz, fract3),
        mod3,
      );
    normalLocal.assign(fn(y2).normalize());
    return fn(v);
  })();
  const attribute2 = attribute('coat', 'vec4');
  meshStandardMaterial.colorNode = mix(
    attribute2.xyz.pow(vec3(2.2)),
    vec3(attribute2.w.mul(attribute2.w)),
    float(y).greaterThan(1.5).select(float(1), float(0)),
  );
  return {
    levels: head.levels.map((level, index) => {
      const list5 = new Uint16Array(list.slice(c, c + level * 2));
      const byKey = new Map();
      c += level * 2;
      for (let i = 0; i < level; i++) {
        let size = byKey.get(list5[i]);
        if (size === undefined) {
          byKey.set(list5[i], (size = byKey.size));
        }
        list5[i] = size;
      }
      const size = byKey.size;
      const geometry = new BufferGeometry();
      const list6 = new Float32Array(size);
      const list7 = new Uint8Array(size * 4);
      const list8 = new Float32Array(size * 3);
      const list9 = new Float32Array(size * 3);
      for (const [e, t] of byKey) {
        list6[t] = e;
        for (let i = 0; i < 4; i++) {
          list7[4 * t + i] = list4[4 * e + i];
        }
        for (let i = 0; i < 3; i++) {
          const s = (frames - 1) * verts + e;
          list8[3 * t + i] = low[i] + (list2[3 * s + i] / 65535) * (high[i] - low[i]);
          list9[3 * t + i] = list3[4 * s + i] / 127;
        }
      }
      geometry.setAttribute('position', new BufferAttribute(list8, 3));
      geometry.setAttribute('normal', new BufferAttribute(list9, 3));
      geometry.setAttribute('slot', new BufferAttribute(list6, 1));
      geometry.setAttribute('coat', new BufferAttribute(list7, 4, true));
      geometry.setIndex(new BufferAttribute(list5, 1));
      return {
        to: [16, 40, 120][index],
        parts: [
          {
            geometry,
            material: meshStandardMaterial,
            shadow: 'near',
          },
        ],
      };
    }),
    head,
  };
}
export function makeDogs2(ctx, crowd, n) {
  const { levels, head } = makeDogs(n);
  const a = ctx.props.moving('crowd.dog', levels, count);
  const o = ctx.props.moving(
    'crowd.lead',
    makeProp(
      ctx,
      'crowd.lead',
      (out, t) => {
        const out2 = out.pen('solid', {
          shadow: 'none',
        });
        const r = t ? 4 : 12;
        out2.surface('cloth', 0.2).tint(58, 26, 24);
        for (const [e, t] of [
          [0.009, 0],
          [0, 0.04],
        ]) {
          for (const i of [1, -1]) {
            let vertex = -1;
            let vertex2 = -1;
            for (let i2 = 0; i2 <= r; i2++) {
              const x = i2 / r;
              const l = -4 * x * (1 - x);
              const vertex3 = out2.vertex(x, l + t, e * i, 0, t ? 0 : i, t ? i : 0, x, 0);
              const vertex4 = out2.vertex(x, l - t, -e * i, 0, t ? 0 : i, t ? i : 0, x, 0.02);
              if (i2) {
                out2.quad(vertex, vertex2, vertex4, vertex3);
              }
              vertex = vertex3;
              vertex2 = vertex4;
            }
          }
        }
      },
      [12, 32],
    ),
    count,
  );
  const s = ctx.props.moving(
    'crowd.case',
    makeProp(
      ctx,
      'crowd.case',
      (out, t) => {
        const out2 = out.use({
          surface: 'plastic',
          wear: 0.25,
        });
        const out3 = out.use({
          surface: 'plastic',
          tint: [30, 30, 32],
        });
        out2.box(0, 0.06, 0, 0.37, 0.54, 0.23);
        if (t > 1) {
          return;
        }
        for (const x of [-0.12, -0.04, 0.04, 0.12]) {
          for (const z of [0.118, -0.118]) {
            out2.box(x, 0.1, z, 0.03, 0.46, 0.012);
          }
        }
        out3.box(0, 0.32, 0, 0.375, 0.012, 0.235);
        for (const x of [-0.15, 0.15]) {
          for (const z of [-0.08, 0.08]) {
            out3.box(x, 0, z, 0.025, 0.06, 0.05);
          }
        }
        const brushed = out.use('steel.brushed');
        for (const x of [-0.1, 0.1]) {
          brushed.box(x, 0.6, -0.09, 0.014, 0.42, 0.014);
        }
        out3.box(0, 1.02, -0.09, 0.23, 0.03, 0.03);
      },
      [14, 40, 110],
    ),
    count,
  );
  const fn = () =>
    Array.from(
      {
        length: count,
      },
      () => ({
        walker: null,
        who: -1,
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        step: 0,
        gait: 0,
        side: 1,
      }),
    );
  const list = fn();
  const list2 = fn();
  const matrix4 = new Matrix4();
  const quaternion = new Quaternion();
  const quaternion2 = new Quaternion();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3();
  const vector3_3 = new Vector3(0, 1, 0);
  const vector3_4 = new Vector3(1, 0, 0);
  const scale = new Matrix4().makeScale(0, 0, 0);
  const y = {
    y: 0,
    surface: '',
    kind: 'walk',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  const elements = matrix4.elements;
  function fn2(list, r, i) {
    for (let i = 0; i < count; i++) {
      const lent = list[i];
      const walker = lent.walker;
      if (!(!walker || (walker.here && walker.who === lent.who && walker.with & r))) {
        lent.walker = null;
      }
    }
    const position = ctx.camera.position;
    for (const walker of crowd.walkers) {
      if (
        !walker.here ||
        !(walker.with & r) ||
        Math.abs(walker.x - position.x) > 115 ||
        Math.abs(walker.z - position.z) > 115
      ) {
        continue;
      }
      let walker2 = null;
      let c = false;
      let l = 0;
      for (let i = 0; i < count; i++) {
        if (list[i].walker === walker) {
          c = true;
          break;
        }
        if (list[i].walker === null && !walker2) {
          walker2 = list[i];
          l = i;
        }
      }
      if (c || !walker2) {
        continue;
      }
      const sin = Math.sin(walker.yaw);
      const cos = Math.cos(walker.yaw);
      walker2.walker = walker;
      walker2.who = walker.who;
      walker2.side = 1;
      walker2.yaw = walker.yaw;
      walker2.gait = walker.gait;
      walker2.step = stepOf(walker.seed, 4);
      walker2.x = walker.x + cos * 0.5 + sin * 0.5;
      walker2.z = walker.z + sin * 0.5 - cos * 0.5;
      walker2.y = walker.y;
      i.jump(l);
      if (i === a) {
        o.jump(l);
      }
    }
  }
  return {
    frame(n) {
      fn2(list, Carried.Dog, a);
      fn2(list2, Carried.Case, s);
      a.count = o.count = s.count = count;
      for (let i = 0; i < count; i++) {
        const lent = list[i];
        const walker = lent.walker;
        if (!walker) {
          a.set(i, scale);
          o.set(i, scale);
          continue;
        }
        const blend = crowd.blend(walker);
        const px = walker.px + (walker.x - walker.px) * blend;
        const py = walker.py + (walker.y - walker.py) * blend;
        const pz = walker.pz + (walker.z - walker.pz) * blend;
        const yaw = walker.yaw - walker.pyaw;
        const pyaw = walker.pyaw + (yaw - dogsNumber * Math.round(yaw / dogsNumber)) * blend;
        const sin = Math.sin(pyaw);
        const cos = Math.cos(pyaw);
        const tile = dogsList[Math.floor(stepOf(walker.seed, 31) * dogsList.length)];
        const [D, O, k] = tile.size;
        const A = px + cos * 0.52 + sin * 0.55 - lent.x;
        const j = pz + sin * 0.52 - cos * 0.55 - lent.z;
        const distance = Math.hypot(A, j);
        const N =
          n > 0
            ? Math.min(distance / n, distance < 0.14 && walker.pace === 0 ? 0 : distance * 3.2 + walker.pace * 0.55)
            : 0;
        if (distance > 0.0001) {
          lent.x += (A / distance) * N * n;
          lent.z += (j / distance) * N * n;
        }
        const angle =
          (N > 0.15 ? Math.atan2(A * 0.6 + sin * distance * 0.7, -(j * 0.6 - cos * distance * 0.7)) : lent.yaw) -
          lent.yaw;
        lent.yaw += (angle - dogsNumber * Math.round(angle / dogsNumber)) * Math.min(1, n * 5);
        lent.gait += (Math.min(1, N / 0.35) - lent.gait) * Math.min(1, n * 6);
        lent.step = (lent.step + (N * n) / (head.stride * D)) % 1;
        ctx.world.footing(lent.x, lent.z, py, y);
        lent.y += (y.y - lent.y) * Math.min(1, n * 10 + +(n === 0));
        quaternion.setFromAxisAngle(vector3_3, -lent.yaw);
        a.set(
          i,
          matrix4.compose(vector3.set(lent.x, lent.y, lent.z), quaternion, vector3_2.set(k, O, D)),
          tile.coat || 16777215,
          lent.step,
          Math.min(0.999, lent.gait) + (tile.coat ? 2 : 0),
        );
        const ee = px + cos * dogsTable.right + sin * dogsTable.ahead;
        const py2 = py + walker.mover.height * dogsTable.height;
        const I = pz + sin * dogsTable.right - cos * dogsTable.ahead;
        const x = lent.x + Math.sin(lent.yaw) * -head.neck[2] * D;
        const y2 = lent.y + head.neck[1] * O;
        const z = lent.z + Math.cos(lent.yaw) * head.neck[2] * D;
        const x2 = x - ee;
        const y3 = y2 - py2;
        const z2 = z - I;
        const distance2 = Math.hypot(x2, z2) || 1;
        const se = Math.max(0.04, 0.42 - 0.4 * Math.hypot(x2, y3, z2));
        elements[0] = -x2;
        elements[1] = -y3;
        elements[2] = -z2;
        elements[3] = 0;
        elements[4] = 0;
        elements[5] = se;
        elements[6] = 0;
        elements[7] = 0;
        elements[8] = -z2 / distance2;
        elements[9] = 0;
        elements[10] = x2 / distance2;
        elements[11] = 0;
        elements[12] = ee;
        elements[13] = py2;
        elements[14] = I;
        elements[15] = 1;
        o.set(i, matrix4);
      }
      for (let i = 0; i < count; i++) {
        const lent = list2[i];
        const walker = lent.walker;
        if (!walker) {
          s.set(i, scale);
          continue;
        }
        const blend = crowd.blend(walker);
        const px = walker.px + (walker.x - walker.px) * blend;
        const py = walker.py + (walker.y - walker.py) * blend;
        const pz = walker.pz + (walker.z - walker.pz) * blend;
        const yaw = walker.yaw - walker.pyaw;
        const pyaw = walker.pyaw + (yaw - dogsNumber * Math.round(yaw / dogsNumber)) * blend;
        const sin = Math.sin(pyaw);
        const cos = Math.cos(pyaw);
        lent.gait += (Math.min(1, walker.gait) - lent.gait) * Math.min(1, n * 5);
        const C = 0.62 * lent.gait;
        const w = 0.1 + 0.52 * lent.gait;
        const pyaw2 = pyaw - lent.yaw;
        lent.yaw += (pyaw2 - dogsNumber * Math.round(pyaw2 / dogsNumber)) * Math.min(1, n * 4 + +(n === 0));
        const px2 = px + cos * 0.3;
        const pz2 = pz + sin * 0.3;
        quaternion.setFromAxisAngle(vector3_3, -lent.yaw).multiply(quaternion2.setFromAxisAngle(vector3_4, -C));
        s.set(
          i,
          matrix4.compose(
            vector3.set(px2 - Math.sin(lent.yaw) * w, py + 0.03 * lent.gait, pz2 + Math.cos(lent.yaw) * w),
            quaternion,
            vector3_2.set(1, 1, 1),
          ),
          dogsList2[Math.floor(stepOf(walker.seed, 33) * dogsList2.length)],
        );
      }
      a.commit();
      o.commit();
      s.commit();
    },
  };
}
