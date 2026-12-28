// @ts-nocheck
import { Matrix4, Vector3 } from 'three/webgpu';
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { from } from '../../cars/mover.ts';

const cabArmList = [58, 74, 96];
const cabArmList2 = [150, 108, 82];
const length = 3;
const cabArmNumber = 2.9;
const out = {
  at: -1,
};
function drawCabArm(out, list, n) {
  const list2 = [];
  list.forEach(([y, a, o, s = 0], index) => {
    const [l, u] = list[Math.min(index + 1, list.length - 1)];
    const [d, f] = list[Math.max(index - 1, 0)];
    const p = (f - u) / Math.max(0.001, l - d);
    const list3 = [];
    for (let i = 0; i <= n; i++) {
      const r = (i / n) * Math.PI * 2;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      const cos2 = cos * o;
      const sin2 = sin * a;
      const distance = Math.hypot(cos2, sin2) || 1;
      const distance2 = Math.hypot(1, p);
      list3.push(
        out.vertex(
          s + cos * a,
          y,
          sin * o,
          cos2 / distance / distance2,
          p / distance2,
          sin2 / distance / distance2,
          (i / n) * (a + o) * 3,
          y,
        ),
      );
    }
    list2.push(list3);
  });
  for (let i = 0; i + 1 < list2.length; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      out.quad(list2[i][i2 + 1], list2[i][i2], list2[i + 1][i2], list2[i + 1][i2 + 1]);
    }
  }
}
function drawScenesArm(out, t) {
  const n = t === 0 ? 14 : 7;
  drawCabArm(
    out
      .use({
        surface: 'cloth',
        wear: 0.2,
      })
      .pen('solid', {
        shadow: 'near',
      })
      .tint(...cabArmList)
      .data(0, 0, 0, 0.3),
    [
      [-0.05, 0.006, 0.006],
      [-0.045, 0.034, 0.036],
      [0, 0.053, 0.055],
      [0.08, 0.05, 0.051],
      [0.17, 0.043, 0.043],
      [0.215, 0.04, 0.038],
      [0.222, 0.042, 0.04],
      [0.245, 0.04, 0.037],
      [0.246, 0.03, 0.024],
    ],
    n,
  );
  const out2 = out
    .use({
      surface: 'paint.matt',
      wear: 0,
      gloss: -0.1,
    })
    .pen('solid', {
      shadow: 'near',
    })
    .tint(...cabArmList2)
    .data(0, 0, 0, 0.6);
  drawCabArm(
    out2,
    [
      [0.235, 0.029, 0.023],
      [0.275, 0.028, 0.021],
      [0.3, 0.034, 0.02],
      [0.335, 0.042, 0.018],
      [0.37, 0.043, 0.016],
      [0.383, 0.04, 0.012],
      [0.389, 0.03, 0.003],
    ],
    n,
  );
  if (t > 0) {
    drawCabArm(
      out2,
      [
        [0.375, 0.04, 0.01],
        [0.455, 0.034, 0.008],
        [0.47, 0.01, 0.003],
      ],
      5,
    );
  } else {
    [
      [-0.031, 0.076, -0.1],
      [-0.0105, 0.087, -0.03],
      [0.0105, 0.082, 0.04],
      [0.0305, 0.064, 0.13],
    ].forEach(([x, n, r]) => {
      drawCabArm(
        out
          .at(x, 0.374, 0.002)
          .turn(0, -0.14, -r)
          .use({
            surface: 'paint.matt',
            wear: 0,
            gloss: -0.1,
          })
          .pen('solid', {
            shadow: 'none',
          })
          .tint(...cabArmList2)
          .data(0, 0, 0, 0.6),
        [
          [-0.006, 0.0088, 0.0084],
          [n * 0.5, 0.0084, 0.008],
          [n * 0.86, 0.0074, 0.007],
          [n * 0.97, 0.005, 0.0045],
          [n, 0.0008, 0.0008],
        ],
        7,
      );
    });
    drawCabArm(
      out
        .at(-0.03, 0.305, 0.006)
        .turn(0, -0.25, 0.85)
        .use({
          surface: 'paint.matt',
          wear: 0,
          gloss: -0.1,
        })
        .pen('solid', {
          shadow: 'none',
        })
        .tint(...cabArmList2)
        .data(0, 0, 0, 0.6),
      [
        [-0.01, 0.013, 0.012],
        [0.035, 0.0105, 0.0098],
        [0.062, 0.0085, 0.008],
        [0.072, 0.001, 0.001],
      ],
      7,
    );
  }
}
export function makeCabArm(plate) {
  const { ctx, rider } = plate;
  const from2 = Array.from(
    {
      length,
    },
    () => null,
  );
  const i = ctx.props.moving('scenes.arm', makeProp(ctx, 'scenes.arm', drawScenesArm, [9, 42], [0, 1]), length);
  const matrix4 = new Matrix4();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3();
  const vector3_3 = new Vector3();
  const vector3_4 = new Vector3();
  return {
    offer() {
      const index = from2.indexOf(null);
      if (index < 0) {
        return false;
      }
      for (const cab of from) {
        const mover = cab.mover;
        if (!mover || mover.kind !== 'taxi' || Math.abs(mover.speed - plate.v) > 3.5 || mover.speed > 7) {
          continue;
        }
        const x = rider.at.x - cab.x;
        const z = rider.at.z - cab.z;
        const distance = Math.hypot(x, z);
        const sin = Math.sin(cab.yaw);
        const cos = -Math.cos(cab.yaw);
        const f = x * cos - z * sin;
        const p = x * sin + z * cos;
        if (
          !(distance > 13 || f < 1.5 || p < -5 || p > 9 || plate.ahead(cab.x, cab.z) < -1) &&
          !from2.some((e) => e?.cab === cab)
        ) {
          from2[index] = {
            cab,
            turn: cab.turn,
            since: 0,
          };
          i.jump(index);
          out.at = plate.now;
          return true;
        }
      }
      return false;
    },
    frame(e) {
      let count = 0;
      for (let i2 = 0; i2 < length; i2++) {
        const from = from2[i2];
        if (from) {
          from.since += e;
          if (from.since > cabArmNumber || !from.cab.mover || from.cab.turn !== from.turn) {
            from2[i2] = null;
          }
        }
        if (!from2[i2]) {
          i.set(i2, matrix4.makeScale(0, 0, 0));
          continue;
        }
        count = i2 + 1;
        const cab = from.cab;
        const since = from.since;
        const sin = Math.sin(cab.yaw);
        const cos = -Math.cos(cab.yaw);
        const cos2 = cos;
        const sin2 = -sin;
        let since2 = Math.min(1, since / 0.45, (cabArmNumber - since) / 0.45);
        since2 = since2 * since2 * (3 - 2 * since2);
        const y = Math.sin((since - 0.4) * 9.5) * 0.34 * since2;
        const halfWidth = cab.mover.halfWidth;
        const x = 0.5 * since2;
        const S = 0.16 + 0.84 * since2;
        const C = (1 - since2) * 0.9 + y;
        vector3.set(cos2 * x + sin * C, S, sin2 * x + cos * C).normalize();
        vector3_2.set(rider.at.x - cab.x, 0.2, rider.at.z - cab.z).normalize();
        vector3_3.crossVectors(vector3_2, vector3).normalize();
        vector3_2.crossVectors(vector3, vector3_3);
        const w = halfWidth - 0.2 + 0.19 * since2;
        const T = 0.4 - 0.12 * (1 - since2);
        const height = cab.mover.height * 0.655;
        vector3_4.set(cab.x + cos2 * w + sin * T, cab.y + height - 0.05 + 0.05 * since2, cab.z + sin2 * w + cos * T);
        matrix4.makeBasis(vector3_3, vector3, vector3_2.negate()).setPosition(vector3_4);
        i.set(i2, matrix4);
      }
      i.count = count;
      i.commit();
    },
    drop() {
      from2.fill(null);
      i.count = 0;
    },
  };
}
