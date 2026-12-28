// @ts-nocheck
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { makeProp } from '../core/props/levels-of-detail.ts';
import { castTable } from './cast.ts';
import { Carried, Pose } from './pose.ts';

const carriedNumber = 42;
const count = 64;
const carriedTable = {
  phone(out) {
    out
      .use({
        surface: 'plastic',
        tint: [24, 25, 28],
        gloss: 0.4,
      })
      .box(0, -0.076, 0, 0.074, 0.152, 0.008);
    out
      .use({
        surface: 'glass.dark',
        gloss: 0.6,
      })
      .face([
        [-0.034, -0.071, 0.0046],
        [0.034, -0.071, 0.0046],
        [0.034, 0.071, 0.0046],
        [-0.034, 0.071, 0.0046],
      ]);
  },
  cup(out) {
    out
      .use({
        surface: 'plastic',
        tint: [226, 222, 212],
      })
      .lathe(
        0,
        0,
        0,
        [
          [0.028, 0],
          [0.038, 0.1],
        ],
        12,
      );
    out
      .use({
        surface: 'plastic',
        tint: [44, 36, 32],
      })
      .lathe(
        0,
        0.1,
        0,
        [
          [0.041, 0],
          [0.041, 0.008],
          [0.034, 0.016],
          [0, 0.017],
        ],
        12,
      );
  },
  tote(out) {
    const out2 = out.use({
      surface: 'cloth',
      tint: [198, 186, 160],
    });
    out2.prism(
      [
        [-0.05, 0.17],
        [0.05, 0.17],
        [0.05, -0.17],
        [-0.05, -0.17],
      ],
      -0.56,
      -0.24,
      {
        bottom: true,
        taper: 0.1,
      },
    );
    for (const e of [-0.035, 0.035]) {
      out2.tube(
        [
          [e, -0.25, -0.09],
          [e * 0.4, -0.06, -0.05],
          [0, 0, 0],
          [e * 0.4, -0.06, 0.05],
          [e, -0.25, 0.09],
        ],
        0.006,
        4,
      );
    }
  },
  bag(out) {
    const out2 = out.use({
      surface: 'cardboard',
      tint: [214, 190, 158],
    });
    out2.prism(
      [
        [-0.055, 0.13],
        [0.055, 0.13],
        [0.055, -0.13],
        [-0.055, -0.13],
      ],
      -0.42,
      -0.1,
      {
        bottom: true,
      },
    );
    for (const e of [-0.045, 0.045]) {
      out2.tube(
        [
          [e, -0.11, -0.05],
          [0, 0, 0],
          [e, -0.11, 0.05],
        ],
        0.003,
        3,
      );
    }
  },
  pack(out) {
    const out2 = out.use({
      surface: 'cloth',
      tint: [52, 56, 66],
    });
    const fn = (e, t) => [
      [-e, t],
      [-e * 0.7, t * 1.25],
      [e * 0.7, t * 1.25],
      [e, t],
      [e, -0.02],
      [-e, -0.02],
    ];
    out2.prism(fn(0.145, 0.11), -0.3, 0.06, {
      bottom: true,
      top: false,
    });
    out2.prism(fn(0.145, 0.11), 0.06, 0.14, {
      taper: 0.3,
    });
    out2.prism(fn(0.11, 0.155), -0.27, -0.07, {
      bottom: true,
    });
  },
};
export function makeCarried(ctx) {
  const byKey = new Map();
  for (const [key, build] of Object.entries(carriedTable)) {
    byKey.set(key, {
      set: ctx.props.moving(
        'people.with.' + key,
        makeProp(ctx, 'people.with.' + key, build, [carriedNumber], [0]),
        count,
      ),
      who: [],
      n: 0,
    });
  }
  const vector3 = new Vector3();
  const quaternion = new Quaternion();
  const vector3_2 = new Vector3();
  const quaternion2 = new Quaternion();
  const matrix4 = new Matrix4();
  const vector3_3 = new Vector3(1, 1, 1);
  const vector3_4 = new Vector3(0, 1, 0);
  const list = [16777215, 9080730, 13214330, 8162418, 11037276, 7110560, 5592668, 14735042];
  const setFromAxisAngle = new Quaternion().setFromAxisAngle(vector3_4, Math.PI / 2);
  function fn(e, walker, a = 16777215) {
    const walker2 = byKey.get(e);
    if (walker2.n >= count) {
      return;
    }
    const l = walker2.n++;
    const u = walker.row * 100000 + (walker.who % 100000);
    walker2.set.set(l, matrix4.compose(vector3, quaternion, vector3_3), a);
    if (walker2.who[l] !== u) {
      walker2.who[l] = u;
      walker2.set.jump(l);
    }
  }
  return {
    begin() {
      for (const value of byKey.values()) {
        value.n = 0;
      }
    },
    add(walker, actor, s, f) {
      const position = ctx.camera.position;
      if (!walker.with || walker.shown < 0.5 || (actor.x - position.x) ** 2 + (actor.z - position.z) ** 2 > 1764) {
        return;
      }
      const m = list[(walker.seed >>> 3) % list.length];
      if (walker.with & Carried.Phone && !(walker.with & Carried.Cup) && f > 0.4) {
        s.joint(actor, castTable.HandR, vector3, quaternion);
        vector3.add(vector3_2.set(-0.03, -0.095, -0.012).applyQuaternion(quaternion));
        quaternion.multiply(setFromAxisAngle);
        fn('phone', walker);
      }
      if (walker.with & Carried.Cup && walker.doing !== Pose.Sit) {
        s.joint(actor, castTable.HandR, vector3, quaternion);
        vector3.add(vector3_2.set(-0.045, -0.075, -0.01).applyQuaternion(quaternion));
        vector3.y -= 0.045;
        quaternion.identity();
        fn('cup', walker);
      }
      if (walker.with & (Carried.Tote | Carried.PaperBag) && walker.doing !== Pose.Sit) {
        s.joint(actor, castTable.HandL, vector3, quaternion);
        vector3.add(vector3_2.set(0.015, -0.1, 0).applyQuaternion(quaternion));
        quaternion.setFromAxisAngle(vector3_4, -actor.yaw);
        fn(walker.with & Carried.Tote ? 'tote' : 'bag', walker, walker.with & Carried.Tote ? m : 16777215);
      }
      if (walker.with & Carried.Backpack) {
        s.joint(actor, castTable.Chest, vector3, quaternion);
        vector3.add(vector3_2.set(0, 0.07, 0.125).applyQuaternion(quaternion));
        quaternion.multiply(quaternion2.setFromAxisAngle(vector3_4, Math.PI));
        fn('pack', walker, m);
      }
    },
    end() {
      for (const value of byKey.values()) {
        value.set.count = value.n;
        value.set.commit();
      }
    },
  };
}
