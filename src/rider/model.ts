// @ts-nocheck
import { Bone, Group, Mesh, Quaternion, Vector3 } from 'three/webgpu';
import { loading } from '../core/loading.ts';
import { riderPose } from './pose.ts';
import { skinNatureOf } from './skin-nature.ts';
import { figureGeometryOf, makePoint } from './figure-geometry.ts';
import { picturesOf2 } from './pictures.ts';
import { Strands3 } from './strands.ts';
import { Skin } from './skin.ts';
import { weaveOf } from './weave.ts';

export const needs = ['rider/rider.bin', 'rider/colour.avif', 'rider/relief.avif'];
const vector3 = new Vector3(1, 0, 0);
const vector3_2 = new Vector3(0, 1, 0);
const modelNumber = 17;
const modelNumber2 = 0.75;
const modelNumber3 = 0.17;
const ease = (value) => {
  const share = Math.min(1, Math.max(0, value));
  return share * share * (3 - 2 * share);
};
class Sky {
  root = new Group();
  bones = [];
  rest = [];
  parent = [];
  id = {};
  grips;
  shown = null;
  bends = [1, 2, 1];
  lids = [0.4, 0.4];
  limbs = [];
  rig = new Group();
  skin;
  strands;
  near;
  far;
  arms;
  shadow;
  turn = new Quaternion();
  at = new Vector3();
  gaze = {
    yaw: 0,
    pitch: 0,
    blink: 0,
  };
  async load(ctx) {
    const [weave, bytes, colour, relief] = await Promise.all([
      weaveOf(ctx.files),
      ctx.files.bytes(needs[0]),
      ctx.files.texture(needs[1], {
        srgb: true,
      }),
      picturesOf2(ctx.files, needs[2]),
    ]);
    const { bends, shut, bones, grips, shapes, strands } = await figureGeometryOf(bytes);
    this.rest = bones.map((bone) => makePoint(bone.at));
    this.parent = bones.map((bone) => bone.parent);
    this.bones = bones.map((bone, index) => {
      const bone2 = new Bone();
      const parent = bone.parent;
      bone2.name = bone.name;
      this.id[bone.name] = index;
      bone2.position.copy(this.rest[index]);
      if (parent >= 0) {
        bone2.position.sub(this.rest[parent]);
      }
      return bone2;
    });
    this.bones.forEach((bone, index) => {
      (this.bones[this.parent[index]] ?? this.rig).add(bone);
    });
    const fn = (e) => ({
      point: makePoint(e.point),
      axis: makePoint(e.axis),
      ahead: makePoint(e.ahead),
      palm: makePoint(e.palm),
    });
    this.grips = {
      l: fn(grips.l),
      r: fn(grips.r),
    };
    this.skin = new Skin(this.bones, this.rest);
    this.bends = bends;
    this.lids = shut;
    this.limbs = bones.map((bone) => {
      const name = bone.name;
      const n = name.endsWith('_l');
      return /thigh|calf|foot|ball/.test(name)
        ? n
          ? 1
          : 2
        : /clavicle|upper|lower|twist|hand/.test(name)
          ? n
            ? 3
            : 4
          : 0;
    });
    const f = skinNatureOf(this.skin, {
      colour,
      relief,
      weave,
    });
    const fn2 = (e, t, castShadow, receiveShadow) => {
      const mesh = new Mesh(e, t);
      mesh.name = e.name;
      mesh.frustumCulled = false;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      mesh.layers.disableAll();
      if (receiveShadow) {
        mesh.layers.enable(0);
      }
      if (castShadow) {
        mesh.layers.enable(1);
        mesh.layers.enable(2);
      }
      this.root.add(mesh);
      return mesh;
    };
    this.near = fn2(shapes['figure.near'], f, false, true);
    this.far = fn2(shapes['figure.far'], f, false, true);
    this.arms = fn2(shapes['figure.arms'], f, false, true);
    this.arms.userData.loose = true;
    this.shadow = fn2(shapes['figure.shadow'], f, true, false);
    this.strands = new Strands3(strands, this.skin, this.rest[this.id.head], this.id.head);
    this.root.add(...this.strands.meshes);
    this.root.name = 'rider';
    const fn3 = this.root.updateMatrixWorld.bind(this.root);
    this.root.updateMatrixWorld = (t) => {
      fn3(t);
      if (!loading.warming) {
        this.show(ctx);
      }
    };
    this.posed();
  }
  look(yaw, pitch) {
    this.gaze.yaw = yaw;
    this.gaze.pitch = pitch;
  }
  blink(blink) {
    this.gaze.blink = blink;
  }
  shut() {
    return modelNumber3 + 0.83 * this.gaze.blink;
  }
  jump() {
    this.skin?.jump();
  }
  posed() {
    const { yaw, pitch } = this.gaze;
    const shut = this.shut();
    for (const r of ['l', 'r']) {
      const bone = this.bones[this.id['eye_' + r]];
      const bone2 = this.bones[this.id['lid_' + r]];
      const bone3 = this.bones[this.id['lash_' + r]];
      bone.quaternion.setFromAxisAngle(vector3_2, -yaw).multiply(this.turn.setFromAxisAngle(vector3, pitch));
      bone2.quaternion.setFromAxisAngle(vector3, pitch * 0.45);
      bone3.quaternion.setFromAxisAngle(vector3, pitch * 0.45 - shut * this.lids[r === 'l' ? 0 : 1]);
    }
    this.rig.updateMatrixWorld(true);
    this.skin.take();
    this.crease();
  }
  crease() {
    const { id, bones, bends, limbs } = this;
    const fn = (n) => 2 * Math.acos(Math.min(1, Math.abs(bones[id[n]].quaternion.w)));
    const fn2 = (e) => ease((fn('calf_' + e) - bends[0]) / (bends[1] - bends[0]));
    const fn3 = (e) => ease(fn('calf_' + e) / bends[0]);
    const fn4 = (e) => ease(fn('upperarm_' + e) / bends[2]);
    const c = fn2('l');
    const l = fn2('r');
    const u = fn3('l');
    const d = fn3('r');
    const f = 0.5 + 0.5 * (l - c);
    const p = Math.min(u, d);
    const m = fn4('l');
    const h = fn4('r');
    for (let i = 0; i < limbs.length; i++) {
      const limb = limbs[i];
      if (limb === 1) {
        this.skin.bend(i, c * u, (1 - c) * u);
      } else if (limb === 2) {
        this.skin.bend(i, (1 - l) * d, l * d);
      } else {
        const n = limb === 3 ? m : limb === 4 ? h : p;
        this.skin.bend(i, n * (1 - f), n * f);
      }
    }
    this.skin.bend(id.lid_l, this.shut(), 0);
    this.skin.bend(id.lid_r, this.shut(), 0);
  }
  wind(ctx, t) {
    const n = Math.min(1, Math.abs(ctx.rider.speed ?? 0) / 11);
    this.skin.blow(0.06 + 0.94 * n * n, t);
  }
  show(ctx) {
    const { rider, camera } = ctx;
    const waits = rider.state === 'above' && riderPose.waits;
    const distanceTo = this.at
      .setFromMatrixPosition(this.bones[this.id.head].matrixWorld)
      .applyMatrix4(this.root.matrixWorld)
      .distanceTo(camera.position);
    const shown =
      this.shown ??
      (rider.state === 'inside' || (rider.state === 'above' && !waits && !(riderPose.mount >= 0))
        ? 'none'
        : distanceTo > modelNumber2
          ? 'whole'
          : 'bars');
    const o = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const s = o * distanceTo > modelNumber;
    this.strands.show(shown === 'whole', distanceTo, o / Math.max(400, ctx.renderer?.domElement.height ?? 1000));
    this.arms.visible = shown === 'bars';
    this.near.visible = shown === 'whole' && !s;
    this.far.visible = shown === 'whole' && s;
    this.shadow.visible = shown !== 'none';
  }
}
export const sky = new Sky();
