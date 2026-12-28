// @ts-nocheck
import { Euler, Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { Meshes } from '../bike/meshes.ts';
import { makeProp } from '../core/props/levels-of-detail.ts';
import { walkerOf } from '../people/walker.ts';
import { from2 } from '../cars/mover.ts';

const courierNumber = 0.34;
const courierNumber2 = 0.62;
const courierNumber3 = -0.43;
const courierNumber4 = 0.29;
const courierList = [0.95, -0.22];
const courierList2 = [1.08, 0.42];
const to = [16, 48, 130];
const lods = [0, 1, 1];
const courierList3 = [0, 1, 2, 3, 4, 6, 7, 8, 9, 11];
const courierList4 = [2500651, 9187114, 3100003, 12170926, 3756092, 1908514, 7040883, 11038764];
function doCourier(edge, t, n) {
  const sides = t ? 4 : 8;
  const i = n === 'shared';
  const out = edge.use({
    surface: 'paint.gloss',
    tint: [255, 255, 255],
    wear: 0.25,
  });
  const out2 = edge.use({
    surface: 'plastic',
    tint: [34, 35, 37],
    wear: 0.2,
  });
  const out3 = edge.use('steel.brushed');
  const radius = i ? 0.036 : 0.019;
  const point = [0, courierList[0] - 0.12, courierList[1] + 0.03];
  out.tube([[0, courierNumber4, 0], point], radius * 0.9, sides);
  if (i) {
    out.tube(
      [
        [0, 0.84, 0.43],
        [0, 0.5, 0.3],
        [0, 0.36, 0.12],
        [0, courierNumber4, -0.02],
      ],
      0.05,
      sides,
    );
  } else {
    out.tube(
      [
        [0, 0.72, 0.485],
        [0, courierNumber4, 0],
      ],
      radius,
      sides,
    );
    out.tube(
      [
        [0, 0.86, 0.445],
        [0, 0.76, courierList[1] + 0.1],
      ],
      radius * 0.85,
      sides,
    );
  }
  out.tube(
    [
      [0, 0.68, 0.5],
      [0, 0.92, 0.43],
    ],
    radius * 1.1,
    sides,
  );
  for (const e of [-1, 1]) {
    out.tube(
      [
        [e * 0.03, courierNumber4, -0.03],
        [e * 0.065, courierNumber, courierNumber3],
      ],
      0.011,
      sides,
    );
    out.tube(
      [
        [e * 0.02, point[1] - 0.06, point[2]],
        [e * 0.065, courierNumber, courierNumber3],
      ],
      0.009,
      sides,
    );
    out.tube(
      [
        [e * 0.03, 0.7, 0.5],
        [e * 0.058, 0.6, 0.54],
        [e * 0.058, courierNumber, courierNumber2],
      ],
      0.013,
      sides,
    );
    out2.tube(
      [
        [e * 0.17, courierList2[0], courierList2[1] + 0.02],
        [e * 0.3, courierList2[0], courierList2[1] - 0.03],
      ],
      0.017,
      sides,
    );
  }
  out3.tube(
    [
      [0, 0.9, 0.435],
      [0, courierList2[0] - 0.02, 0.45],
    ],
    0.014,
    sides,
  );
  out2.tube(
    [
      [-0.2, courierList2[0], courierList2[1] + 0.025],
      [0, courierList2[0] - 0.01, 0.45],
      [0.2, courierList2[0], courierList2[1] + 0.025],
    ],
    0.013,
    sides,
  );
  out3.tube([point, [0, courierList[0] - 0.03, courierList[1]]], 0.013, sides);
  out2.box(0, courierList[0] - 0.035, courierList[1] - 0.05, 0.15, 0.05, 0.15);
  out2.box(0, courierList[0] - 0.03, courierList[1] + 0.09, 0.055, 0.042, 0.15);
  if (i || n === 'courier') {
    for (const [e, n, i] of [
      [courierNumber3, 0.15, 2.75],
      [courierNumber2, 0.75, 2.6],
    ]) {
      const path = [];
      for (let i2 = 0; i2 <= (t ? 5 : 9); i2++) {
        const o = n + ((i - n) * i2) / (t ? 5 : 9);
        path.push([0, courierNumber + Math.sin(o) * 0.375, e + Math.cos(o) * 0.375 * (e < 0 ? -1 : 1)]);
      }
      out2.tube(path, 0.022, sides);
    }
  }
  if (n === 'courier') {
    out2.at(0, 0.44, 0.2).turn(0, 0.72).box(0, 0, 0, 0.09, 0.34, 0.11);
    out3.box(0, 0.79, -0.45, 0.16, 0.015, 0.4);
    edge
      .use({
        surface: 'canvas',
        tint: [40, 42, 46],
        wear: 0.4,
      })
      .box(0, 0.805, -0.48, 0.44, 0.42, 0.42);
    edge
      .use({
        surface: 'canvas',
        tint: [196, 200, 196],
        wear: 0.3,
      })
      .box(0, 0.98, -0.48, 0.446, 0.03, 0.426);
  }
  if (i) {
    out2.box(0, 0.83, 0.64, 0.32, 0.2, 0.22, ['top']);
    for (const e of [-1, 1]) {
      out.box(e * 0.05, 0.44, -0.41, 0.008, 0.25, 0.42);
    }
  }
}
function drawTrafficBikeWheel(out, t) {
  const fn = (e, t) =>
    Array.from(
      {
        length: t + 1,
      },
      (_, index) => [0, Math.sin((index / t) * Math.PI * 2) * e, Math.cos((index / t) * Math.PI * 2) * e],
    );
  const r = t ? 14 : 28;
  out
    .use({
      surface: 'rubber',
      wear: 0.4,
    })
    .tube(fn(0.322, r), 0.018, t ? 4 : 7);
  out
    .use({
      surface: 'steel.brushed',
      wear: 0.3,
    })
    .tube(fn(0.29400000000000004, r), 0.011, 4);
  const out2 = out.use({
    surface: 'steel.brushed',
    wear: 0.3,
  });
  const a = t ? 0 : 18;
  for (let i = 0; i < a; i++) {
    const t = (i / a) * Math.PI * 2;
    const n = i % 2 ? 0.025 : -0.025;
    out2.tube(
      [
        [n, Math.sin(t + 0.2) * 0.025, Math.cos(t + 0.2) * 0.025],
        [0, Math.sin(t) * 0.29000000000000004, Math.cos(t) * 0.29000000000000004],
      ],
      0.0022,
      3,
    );
  }
  out2.tube(
    [
      [-0.05, 0, 0],
      [0.05, 0, 0],
    ],
    0.024,
    8,
  );
}
function drawTrafficBikeCranks(out, t) {
  const brushed = out.use('steel.brushed');
  const out2 = out.use({
    surface: 'plastic',
    tint: [34, 35, 37],
  });
  for (const e of [-1, 1]) {
    brushed.tube(
      [
        [e * 0.06, 0, 0],
        [e * 0.075, 0, -e * 0.17],
      ],
      0.011,
      t ? 4 : 6,
    );
    out2.box(e * 0.13, -0.012, -e * 0.17, 0.09, 0.024, 0.075);
  }
  if (!t) {
    brushed.tube(
      Array.from(
        {
          length: 17,
        },
        (_, index) => [
          -0.045,
          Math.sin((index / 16) * Math.PI * 2) * 0.085,
          Math.cos((index / 16) * Math.PI * 2) * 0.085,
        ],
      ),
      0.005,
      4,
    );
  }
}
export function makeCourier(ctx) {
  const { props } = ctx;
  const list = ['courier', 'shared', 'own'];
  const list2 = list.map((n) =>
    props.moving(
      'traffic.bike.' + n,
      makeProp(ctx, 'traffic.bike.' + n, (out, t) => doCourier(out, t, n), to, lods),
      40,
    ),
  );
  const i = props.moving('traffic.bike.wheel', makeProp(ctx, 'traffic.bike.wheel', drawTrafficBikeWheel, to, lods), 80);
  const a = props.moving(
    'traffic.bike.cranks',
    makeProp(ctx, 'traffic.bike.cranks', drawTrafficBikeCranks, [16, 48], [0, 1]),
    40,
  );
  const open = Meshes.open(ctx, 40);
  const matrix4 = new Matrix4();
  const matrix4_2 = new Matrix4();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3(1, 1, 1);
  const quaternion = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const scale = new Matrix4().makeScale(0, 0, 0);
  const list3 = new Int32Array(40).fill(-1);
  const fn = (table, t, n, r, i, a) => {
    matrix4_2
      .compose(vector3.set(0, n, -r), quaternion.setFromEuler(euler.set(-i, -a, 0)), vector3_2)
      .premultiply(matrix4);
    table.set(t, matrix4_2);
  };
  const list4 = [];
  let other = 0;
  function fn2(t, n, r) {
    const stage = walkerOf(ctx);
    if (!stage) {
      return;
    }
    let actor = list4[t];
    if (n.mover) {
      if (!actor) {
        actor = list4[t] = stage.actor();
        other = Math.round(stage.row('astride', 0.5));
      }
      if (r || !actor.here) {
        actor.member = courierList3[Math.floor(n.seed * 997) % courierList3.length];
        actor.look = Math.floor(n.seed * 9973) % 32;
        actor.jumped = true;
        actor.here = true;
      }
      actor.x = n.x;
      actor.y = n.y;
      actor.z = n.z;
      actor.yaw = n.yaw;
      actor.pitch = n.pitch;
      actor.lean = n.lean;
      actor.row = stage.row('cycle', (n.crank / (Math.PI * 2)) % 1);
      actor.other = other;
      actor.arms = actor.legs = n.foot;
    } else if (actor) {
      actor.here = false;
    }
  }
  return {
    frame() {
      for (let i2 = 0; i2 < 40; i2++) {
        const from = from2[i2];
        const c = from.turn !== list3[i2];
        fn2(i2, from, c);
        for (let i = 0; i < list2.length; i++) {
          if (!from.mover || list[i] !== from.sort || (open && from.sort === 'shared')) {
            list2[i].set(i2, scale);
          }
        }
        const g = open !== null && from.sort === 'shared';
        if (!from.mover || !g) {
          open?.hide(i2);
        } else {
          open.set(i2, from, from.rolled / courierNumber, from.speed, c);
          list3[i2] = from.turn;
        }
        if (!from.mover || g) {
          if (!from.mover) {
            list3[i2] = -1;
          }
          i.set(2 * i2, scale);
          i.set(2 * i2 + 1, scale);
          a.set(i2, scale);
          continue;
        }
        matrix4.compose(
          vector3.set(from.x, from.y, from.z),
          quaternion.setFromEuler(euler.set(from.pitch, -from.yaw, -from.lean)),
          vector3_2,
        );
        const _ = list2[list.indexOf(from.sort)];
        _.set(
          i2,
          matrix4,
          from.sort === 'shared'
            ? 13225168
            : from.sort === 'courier'
              ? 7632506
              : courierList4[Math.floor(from.seed * 97) % courierList4.length],
        );
        fn(i, 2 * i2, courierNumber, courierNumber2, from.rolled / courierNumber, from.steer);
        fn(i, 2 * i2 + 1, courierNumber, courierNumber3, from.rolled / courierNumber, 0);
        fn(a, i2, courierNumber4, 0, from.crank, 0);
        if (c) {
          list3[i2] = from.turn;
          _.jump(i2);
          i.jump(2 * i2);
          i.jump(2 * i2 + 1);
          a.jump(i2);
        }
      }
      for (const open of list2) {
        open.count = 40;
        open.commit();
      }
      i.count = 80;
      a.count = 40;
      i.commit();
      a.commit();
      open?.commit();
    },
  };
}
