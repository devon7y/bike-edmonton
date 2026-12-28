// @ts-nocheck
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { castTable } from './cast.ts';
import { looksTableOf2 } from './looks-table.ts';
import { doDye, dyeOf, dyeOf4 } from './dye.ts';
import { inSlices } from '../core/work.ts';
import { posesOf, posesOf2 } from './poses.ts';

const bodyMaterialList = [5, 14, 42, 300];
const makeBodyMaterial = (ctx, cast) => ({
  name: 'people',
  async material(n) {
    const layers = cast.members.length;
    const [i, a] = await Promise.all([
      ctx.files.texture('people/colour.avif', {
        srgb: true,
        layers,
      }),
      ctx.files.texture('people/relief.avif', {
        layers,
      }),
    ]);
    return dyeOf4(n, looksTableOf2(cast), i, a);
  },
});
const makeBodyMaterial2 = () => ({
  here: false,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  pitch: 0,
  lean: 0,
  member: 0,
  look: 0,
  row: 0,
  rate: 0,
  other: 0,
  arms: 0,
  legs: 0,
  look2: 0,
  nod: 0,
  shown: 1,
  indoors: false,
  jumped: true,
});
export async function makeBodyMaterial3(ctx, cast, count, r = makeBodyMaterial(ctx, cast)) {
  const poses = await posesOf2(cast);
  const material = await r.material(poses);
  const reach = r.reach ?? bodyMaterialList;
  ctx.materials.make(r.name + '.body', () => material);
  const from = await inSlices(
    (function* () {
      const list = [];
      for (const member of cast.members) {
        list.push(
          ctx.props.moving(
            r.name + '.' + member.name,
            member.levels.map((level, index) => ({
              to: reach[index],
              parts: [
                {
                  geometry: level,
                  material,
                  shadow: index < 3 ? 'all' : 'none',
                },
              ],
            })),
            count,
          ),
        );
        yield;
      }
      return list;
    })(),
  );
  const actors = [];
  const l = [];
  const byKey = new WeakMap();
  const byKey2 = new Map();
  const list = from.map(() => []);
  const matrix4 = new Matrix4();
  const quaternion = new Quaternion();
  const quaternion2 = new Quaternion();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3(1, 1, 1);
  const v = {
    tint: 0,
    a: 0,
    b: 0,
  };
  const vector3_3 = new Vector3(0, 1, 0);
  const vector3_4 = new Vector3(1, 0, 0);
  const vector3_5 = new Vector3(0, 0, 1);
  const fn = (e) => {
    quaternion.setFromAxisAngle(vector3_3, -e.yaw);
    if (e.pitch) {
      quaternion.multiply(quaternion2.setFromAxisAngle(vector3_4, e.pitch));
    }
    if (e.lean) {
      quaternion.multiply(quaternion2.setFromAxisAngle(vector3_5, -e.lean));
    }
    return quaternion;
  };
  const scale = new Matrix4().makeScale(0, 0, 0);
  const vector3_6 = new Vector3();
  const vector3_7 = new Vector3();
  const vector3_8 = new Vector3();
  const quaternion3 = new Quaternion();
  const quaternion4 = new Quaternion();
  return {
    cast,
    poses,
    actors,
    actor() {
      const e = l.pop() ?? makeBodyMaterial2();
      Object.assign(e, makeBodyMaterial2());
      actors.push(e);
      return e;
    },
    drop(walker) {
      const index = actors.indexOf(walker);
      if (!(index < 0)) {
        actors[index] = actors[actors.length - 1];
        actors.pop();
        walker.here = false;
        l.push(walker);
        fn2(walker);
      }
    },
    clip: (e) => cast.clips[e],
    row(e, n) {
      const clip = cast.clips[e];
      return clip.row + (n - Math.floor(n)) * clip.rows;
    },
    joint(actor, handR, vector3_2, quaternion) {
      const data = poses.data;
      const row = Math.floor(actor.row);
      const row2 = actor.row - row;
      const c = posesOf(poses, actor.member, row, handR);
      const l = posesOf(poses, actor.member, row + 1, handR);
      const u = posesOf(poses, actor.member, actor.other, handR);
      const arms = handR > 0 && handR < 13 ? actor.arms : actor.legs;
      const f = posesOf(poses, actor.member, row, 0);
      const p = posesOf(poses, actor.member, actor.other, 0);
      const fn2 = (t) => {
        const n = data[c + 4 + t] * (1 - row2) + data[l + 4 + t] * row2;
        const r = data[u + 4 + t];
        const i = data[f + 4 + t];
        const o = data[p + 4 + t];
        return i * (1 - actor.legs) + o * actor.legs + (n - i) * (1 - arms) + (r - o) * arms;
      };
      vector3_2
        .set(fn2(0), fn2(1), fn2(2))
        .applyQuaternion(fn(actor))
        .add(vector3.set(actor.x, actor.y, actor.z));
      if (quaternion) {
        quaternion
          .set(data[c], data[c + 1], data[c + 2], data[c + 3])
          .slerp(quaternion2.set(data[l], data[l + 1], data[l + 2], data[l + 3]), row2)
          .slerp(quaternion2.set(data[u], data[u + 1], data[u + 2], data[u + 3]), arms);
        quaternion.premultiply(fn(actor));
      }
    },
    head(actor, t, body, post) {
      const data = poses.data;
      const row = Math.floor(actor.row);
      const row2 = actor.row - row;
      const fn2 = (other, handR) => posesOf(poses, actor.member, other, handR);
      const head = castTable.Head;
      const [u, d, f, p, m, g, v, x, C] = [
        fn2(row, 0),
        fn2(row + 1, 0),
        fn2(actor.other, 0),
        fn2(row, castTable.Neck),
        fn2(row + 1, castTable.Neck),
        fn2(row, head),
        fn2(row + 1, head),
        fn2(actor.other, head),
        fn2(-1, head),
      ];
      const fn3 = (e, t, n) => data[e + 4 + n] * (1 - row2) + data[t + 4 + n] * row2;
      for (let i = 0; i < 3; i++) {
        const r = fn3(u, d, i);
        const i2 = data[f + 4 + i];
        const o = r * (1 - actor.legs) + i2 * actor.legs;
        vector3_6.setComponent(i, o + fn3(p, m, i) - r);
        vector3_7.setComponent(i, o + (fn3(g, v, i) - r) * (1 - actor.arms) + (data[x + 4 + i] - i2) * actor.arms);
        vector3_8.setComponent(i, t.getComponent(i) - data[C + 4 + i]);
      }
      quaternion3
        .set(data[g], data[g + 1], data[g + 2], data[g + 3])
        .slerp(quaternion2.set(data[v], data[v + 1], data[v + 2], data[v + 3]), row2)
        .slerp(quaternion2.set(data[x], data[x + 1], data[x + 2], data[x + 3]), actor.arms);
      vector3_7.add(vector3_8.applyQuaternion(quaternion3)).sub(vector3_6);
      quaternion4
        .setFromAxisAngle(vector3_3, -actor.look2)
        .multiply(quaternion2.setFromAxisAngle(vector3_4, actor.nod));
      vector3_7.applyQuaternion(quaternion4).add(vector3_6);
      quaternion3.premultiply(quaternion4);
      const A = fn(actor);
      vector3_7.applyQuaternion(A);
      quaternion3.premultiply(A);
      body.compose(
        vector3_7.set(
          vector3_7.x + actor.x - post.elements[12],
          vector3_7.y + actor.y - post.elements[13],
          vector3_7.z + actor.z - post.elements[14],
        ),
        quaternion3,
        vector3_2,
      );
    },
    draw() {
      for (const actor of actors) {
        let t = byKey2.get(actor);
        if (!(
          t === undefined ||
          (actor.here && list[Math.floor(t / 4096)][t % 4096] === actor && Math.floor(t / 4096) === actor.member)
        )) {
          fn2(actor);
          t = undefined;
        }
        if (!actor.here) {
          continue;
        }
        const list2 = list[actor.member];
        const from2 = from[actor.member];
        if (t === undefined) {
          let count2 = list2.indexOf(null);
          if (count2 < 0) {
            count2 = list2.length;
          }
          if (count2 >= count) {
            continue;
          }
          list2[count2] = actor;
          t = actor.member * 4096 + count2;
          byKey2.set(actor, t);
          actor.jumped = true;
        }
        const o = t % 4096;
        matrix4.compose(vector3.set(actor.x, actor.y, actor.z), fn(actor), vector3_2);
        doDye(
          v,
          actor.row,
          actor.other,
          actor.arms,
          actor.legs,
          r.one ? dyeOf(actor.jumped ? 0 : actor.look2 - (byKey.get(actor) ?? actor.look2)) : actor.look,
          actor.look2,
          actor.nod,
          actor.jumped ? 0 : actor.rate,
          actor.shown,
          actor.indoors,
        );
        if (r.one) {
          byKey.set(actor, actor.look2);
        }
        from2.set(o, matrix4, v.tint, v.a, v.b);
        actor.jumped &&= (from2.jump(o), false);
      }
      from.forEach((e, index) => {
        const patches = list[index];
        while (patches.length && patches[patches.length - 1] === null) {
          patches.pop();
        }
        for (let i = 0; i < patches.length; i++) {
          if (patches[i] === null) {
            e.set(i, scale);
            e.jump(i);
          }
        }
        e.count = patches.length;
        e.commit();
      });
    },
  };
  function fn2(e) {
    const t = byKey2.get(e);
    if (t !== undefined) {
      byKey2.delete(e);
      list[Math.floor(t / 4096)][t % 4096] = null;
    }
  }
}
