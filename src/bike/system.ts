// @ts-nocheck
import { Euler, Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { randomOf2 } from '../core/random.ts';
import { makeSeen, stations } from '../ride/stations.ts';
import { riderPose } from '../rider/pose.ts';
import {
  crank,
  partsList,
  partsList2,
  partsList3,
  partsList4,
  partsList5,
  partsOf2,
  partsTable2,
  tipOf,
} from './parts.ts';
import { doDimensions } from './dimensions.ts';
import { modelOf, modelOf3 } from './model.ts';
import { doMeshes } from './meshes.ts';
import {
  materialOf,
  materialOf2,
  materialTable,
  vector3 as vector3_9,
  vector3_2 as vector3_2_2,
  vector3_3 as vector3_3_2,
} from './material.ts';

let out;
let open;
let open2;
let open3;
const systemList = ['frame', 'steer', 'crank', 'chain', 'pedalR', 'pedalL', 'wheelF', 'wheelR', 'smearF', 'smearR'];
const from = [2.6, 14, 420];
const systemList2 = [1.1, 5.5, 15, 46, 200];
const systemList3 = [3, 9, 28, 200];
const systemList4 = [4, 12, 40, 200];
const count = 900;
const count2 = 700;
const count3 = 40;
let systemFlag = false;
const matrix4 = new Matrix4();
const matrix4_2 = new Matrix4();
const matrix4_3 = new Matrix4();
const matrix4_4 = new Matrix4();
const vector3 = new Vector3();
const quaternion = new Quaternion();
const vector3_2 = new Vector3(1, 1, 1);
const euler = new Euler(0, 0, 0, 'YXZ');
const vector3_3 = new Vector3(...partsList3);
const matrix4_5 = new Matrix4();
const vector3_4 = new Vector3(
  0,
  partsTable2.to[1] - partsTable2.from[1],
  partsTable2.to[2] - partsTable2.from[2],
).normalize();
const link = partsTable2.link;
const systemNumber = 0.072;
const seen = makeSeen();
const systemTable = {
  x: 0,
  z: 0,
  yaw: 0,
};
let version = -1;
let systemNumber2 = 0;
let now = 0;
let systemNumber3 = 0;
let systemNumber4 = -1;
const seen2 = new Set();
let bayX = 0;
const unit = {
  copy: -1,
  since: -9,
};
const systemNumber5 = 1.6;
const systemOf = (e, t) => randomOf2(e + '/' + t) / 4294967296;
const cache = new Map();
const systemNumber6 = 70;
const systemNumber7 = 2;
let systemFlag2 = false;
const systemOf2 = (e) => {
  const t = Math.round(Math.min(1, e) * 255);
  return (t << 16) | (t << 8) | Math.min(255, t + 1);
};
const systemOf3 = (ctx) => {
  const now = ctx.clock.now - unit.since;
  return now < 0 || now > systemNumber5 ? 0.12 : 0.25 + 0.75 * (Math.sin(now * 18) > 0 ? 1 : 0.1);
};
const vector3_5 = new Vector3();
const vector3_6 = new Vector3();
const vector3_7 = new Vector3();
const vector3_8 = new Vector3();
let systemNumber8 = 0;
let y = 0;
export const system = {
  name: 'bike',
  needs: ['bike/bike.bin', 'bike/grain.avif', 'bike/worn.avif', 'bike/map.avif'],
  async start(ctx) {
    const [backend, n, r, i] = await Promise.all([
      modelOf(ctx.files),
      ctx.files.texture('bike/grain.avif', {
        repeat: true,
      }),
      ctx.files.texture('bike/worn.avif', {
        repeat: true,
      }),
      ctx.files.texture('bike/map.avif', {
        srgb: true,
      }),
    ]);
    ctx.materials.make('bike.body', () => materialOf2(ctx, n, r, i));
    ctx.materials.make('bike.smear', materialOf);
    doSystem(ctx, backend);
    doMeshes(backend);
    ctx.bus.on('dock.take', () => {
      doSystem6(ctx);
    });
    ctx.bus.on('dock.return', () => {
      doSystem6(ctx);
    });
    systemFlag = true;
  },
  frame(e, ctx) {
    if (!systemFlag || !stations) {
      return;
    }
    const n = unit.copy >= 0;
    const r = n && ctx.clock.now - unit.since > systemNumber5;
    if (stations.version !== version || n || systemFlag2 || riderPose.bayX !== bayX) {
      version = stations.version;
      bayX = riderPose.bayX;
      if (r) {
        unit.copy = -1;
      }
      doSystem2(ctx);
    }
    doSystem5(ctx);
  },
  ready: () => systemFlag && !systemFlag2,
};
function doSystem(ctx, backend) {
  const material = ctx.materials.get('bike.body');
  const material2 = ctx.materials.get('bike.smear');
  const fn = (geometry, to, material2 = material, shadow = 'all') => ({
    to,
    parts: geometry
      ? [
          {
            geometry,
            material: material2,
            shadow,
          },
        ]
      : [],
  });
  const list = {};
  for (const text of systemList) {
    const s = text.startsWith('smear');
    if (!s) {
      from.forEach((e, index) => Object.assign(backend.get(text + index)?.userData ?? {}, materialTable));
    }
    list[text] = ctx.props.moving(
      'bike.' + text,
      from.map((e, index) => fn(backend.get(text + index), e, s ? material2 : material, s ? 'none' : 'all')),
      1,
    );
  }
  out = list;
  const fn2 = (e, t, n) => new Matrix4().makeTranslation(e, t, n);
  const fn3 = (attribute, t) => attribute.clone().multiply(t).multiply(attribute.clone().invert());
  const fn4 = (e) =>
    fn2(...partsOf2(e, crank, vector3).toArray()).multiply(new Matrix4().makeRotationX(-tipOf(e, crank, 0)));
  const fn5 = (e) =>
    modelOf3([
      [backend.get('frame' + e), null],
      [backend.get('steer' + e), null],
      [backend.get('chain' + e), null],
      [backend.get('crank' + e), fn3(fn2(...partsList5), new Matrix4().makeRotationX(-crank))],
      [backend.get('pedalR' + e), fn4(1)],
      [backend.get('pedalL' + e), fn4(-1)],
      [backend.get('wheelF' + e), fn2(...partsList)],
      [backend.get('wheelR' + e), fn2(...partsList2)],
    ]);
  open = ctx.props.moving(
    'bike.stood',
    systemList2.map((e, index) => fn(index < 3 ? fn5(index) : backend.get('far' + index), e)),
    count2,
  );
  open2 = ctx.props.moving(
    'bike.dock',
    systemList3.map((e, index) => fn(backend.get('dock' + index), e)),
    count,
  );
  open3 = ctx.props.moving(
    'bike.kiosk',
    systemList4.map((e, index) => fn(backend.get('kiosk' + index), e)),
    count3,
  );
}
function systemOf4(station, close) {
  const edge = {
    station,
    close,
    posts: [],
    bikes: [],
    shades: [],
    kiosk: new Matrix4(),
  };
  for (let i = 0, count = stations.count(station); i < count; i++) {
    stations.bay(station, i, seen);
    const r = station.index * 100 + i;
    vector3_2.set(1, 1, 1);
    edge.posts.push(
      new Matrix4().compose(
        vector3.set(seen.x, seen.y, seen.z),
        quaternion.setFromEuler(euler.set(0, -seen.yaw, 0)),
        vector3_2,
      ),
    );
    const i2 = systemOf(r, 2) ** 3 * 0.05;
    const a = (systemOf(r, 3) - 0.5) * 0.05;
    edge.bikes.push(
      new Matrix4().compose(
        vector3.set(seen.x - Math.sin(seen.yaw) * i2, seen.y, seen.z + Math.cos(seen.yaw) * i2),
        quaternion.setFromEuler(euler.set(0, -seen.yaw + (systemOf(r, 4) - 0.5) * 0.03, a)),
        vector3_2,
      ),
    );
    edge.shades.push(systemOf2(0.86 + 0.14 * systemOf(r, 1)), systemOf2(0.8 + 0.2 * systemOf(r, 5)));
  }
  doDimensions(stations, station, systemTable);
  edge.kiosk.compose(
    vector3.set(systemTable.x, stations.ground ? stations.ground(systemTable.x, systemTable.z) : seen.y, systemTable.z),
    quaternion.setFromEuler(euler.set(0, Math.PI - systemTable.yaw, 0)),
    vector3_2,
  );
  return edge;
}
function doSystem2(ctx) {
  let count4 = 0;
  let count5 = 0;
  let count6 = 0;
  let i = 0;
  systemFlag2 = false;
  for (const station of stations.near) {
    const close =
      Math.hypot(station.x - riderPose.at.x, station.z - riderPose.at.z) < systemNumber6 + station.length / 2;
    let edge = cache.get(station.index);
    if (!edge || (close && !edge.close)) {
      if (i >= systemNumber7 && ctx.clock.frame > 2) {
        systemFlag2 = true;
      } else {
        cache.set(station.index, (edge = systemOf4(station, close)));
        i++;
      }
    }
    if (edge) {
      for (let i = 0; i < edge.posts.length; i++) {
        const i2 = station.index * 100 + i;
        const post = edge.posts[i];
        if (count5 < count) {
          open2.set(count5++, post, edge.shades[2 * i], unit.copy === i2 ? systemOf3(ctx) : 0.12, 0);
        }
        if (!(!stations.full(station, i) || count4 >= count2)) {
          if (Math.hypot(post.elements[12] - riderPose.bayX, post.elements[14] - riderPose.bayZ) < 0.2) {
            seen2.add(i2);
          }
          open.set(count4++, seen2.has(i2) ? post : edge.bikes[i], edge.shades[2 * i + 1], 0, 0);
        }
      }
      if (count6 < count3) {
        open3.set(count6++, edge.kiosk, 16777215, 1, +(station.x * 0.485 - station.z * 0.875 > 7800));
      }
    }
  }
  if (cache.size > stations.near.length + 12) {
    for (const key of cache.keys()) {
      if (!stations.near.some((t) => t.index === key)) {
        cache.delete(key);
      }
    }
  }
  doSystem3(open, count4);
  doSystem3(open2, count5);
  doSystem3(open3, count6);
}
function doSystem3(open, count) {
  for (let i = 0, count2 = Math.max(count, open.count); i < count2; i++) {
    open.jump(i);
  }
  open.count = count;
  open.commit();
}
function doSystem4(e, leftOn) {
  vector3_2_2.value.copy(vector3_9.value);
  if (e <= 0) {
    return;
  }
  const n = leftOn || Math.abs(riderPose.at.y - y) > 0.5 ? 0 : (riderPose.at.y - y) / e;
  const r = Math.max(-30, Math.min(30, (n - systemNumber8) / Math.max(e, 1 / 120)));
  y = riderPose.at.y;
  systemNumber8 = n;
  const i = leftOn ? 0 : Math.min(1, Math.abs(riderPose.speed) / 9);
  vector3_8.set(
    -riderPose.yawRate * riderPose.speed * 0.8 - ((riderPose.steer - vector3_7.x) / e) * 0.8,
    -r * 0.7,
    riderPose.accel * 0.9,
  );
  vector3_7.x = riderPose.steer;
  for (let t = Math.ceil(e * 240), n = e / t; t > 0; t--) {
    vector3_6
      .addScaledVector(vector3_8, n)
      .addScaledVector(vector3_5, -900 * n)
      .multiplyScalar(Math.max(0, 1 - 14 * n));
    vector3_5.addScaledVector(vector3_6, n);
  }
  vector3_5.clampLength(0, 0.011);
  const now2 = now * 70;
  vector3_9.value.set(
    vector3_5.x + Math.sin(now2 * 1.31) * 0.0005 * i,
    vector3_5.y + (Math.sin(now2) + 0.6 * Math.sin(now2 * 1.73)) * 0.0007 * i,
    vector3_5.z,
  );
}
function doSystem5(ctx) {
  const shown =
    riderPose.shown &&
    (ctx.rider.state !== 'above' || riderPose.waits) &&
    (ctx.rider.state !== 'inside' || riderPose.leftOn) &&
    (ctx.rider.state !== 'walking' || riderPose.leftOn);
  const leftOn = riderPose.leftOn;
  for (const e of systemList) {
    out[e].count = +!!shown;
  }
  if (!shown) {
    return;
  }
  if (leftOn) {
    quaternion.setFromEuler(euler.set(0, -riderPose.leftYaw, -0.12));
    matrix4.compose(vector3.copy(riderPose.left), quaternion, vector3_2.set(1, 1, 1));
  } else {
    matrix4.compose(riderPose.at, riderPose.turn, vector3_2.set(1, 1, 1));
  }
  const r = Math.min(0.1, Math.max(0, ctx.clock.now - now));
  now = ctx.clock.now;
  const steer = leftOn ? 0.35 : riderPose.steer;
  const a = leftOn ? 0 : Math.abs(riderPose.speed) * 3.6;
  if (Math.abs(a - systemNumber2) > 0.65) {
    systemNumber2 = Math.round(a);
  }
  systemNumber3 += ((leftOn ? 0 : riderPose.effort) - systemNumber3) * Math.min(1, r * 5);
  const o = Math.round(systemNumber3 * 12);
  const s = Math.min(99, systemNumber2) + 100 * o;
  const c = s !== systemNumber4;
  systemNumber4 = s;
  doSystem4(r, leftOn);
  const l = +!leftOn;
  const u = Math.min(1, Math.max(0, (Math.abs(riderPose.speed) - 1.6) / 4.5));
  out.frame.set(0, matrix4, 16777215, l, leftOn ? 0 : ctx.rider.braking);
  matrix4_3.makeRotationAxis(vector3_3, -steer);
  matrix4_2
    .makeTranslation(partsList4[0], partsList4[1], partsList4[2])
    .multiply(matrix4_3)
    .multiply(matrix4_3.makeTranslation(-partsList4[0], -partsList4[1], -partsList4[2]));
  if (c) {
    vector3_3_2.value.copy(ctx.camera.position).applyMatrix4(matrix4_3.copy(matrix4_5).invert());
  }
  const multiplyMatrices = matrix4_4.multiplyMatrices(matrix4, matrix4_2);
  matrix4_5.copy(multiplyMatrices);
  out.steer.set(0, multiplyMatrices, 16777215, l, s + (c ? 2000 : 0));
  out.smearF.set(0, matrix4_2.makeTranslation(...partsList).premultiply(multiplyMatrices), 16777215, u);
  matrix4_2
    .makeTranslation(...partsList)
    .multiply(matrix4_3.makeRotationX(-riderPose.wheelFront))
    .premultiply(multiplyMatrices);
  out.wheelF.set(0, matrix4_2, 16777215, u);
  out.smearR.set(0, matrix4_2.makeTranslation(...partsList2).premultiply(matrix4), 16777215, u);
  matrix4_2
    .makeTranslation(...partsList2)
    .multiply(matrix4_3.makeRotationX(-riderPose.wheelRear))
    .premultiply(matrix4);
  out.wheelR.set(0, matrix4_2, 16777215, u);
  matrix4_2
    .makeTranslation(...partsList5)
    .multiply(matrix4_3.makeRotationX(-riderPose.crank))
    .multiply(matrix4_3.makeTranslation(-partsList5[0], -partsList5[1], -partsList5[2]))
    .premultiply(matrix4);
  out.crank.set(0, matrix4_2);
  const f = (((riderPose.crank * systemNumber) % (2 * link)) + 2 * link) % (2 * link);
  out.chain.set(0, matrix4_2.makeTranslation(vector3.copy(vector3_4).multiplyScalar(f)).premultiply(matrix4));
  for (const e of [1, -1]) {
    partsOf2(e, riderPose.crank, vector3);
    matrix4_2
      .makeTranslation(vector3)
      .multiply(matrix4_3.makeRotationX(-tipOf(e, riderPose.crank, riderPose.effort)))
      .premultiply(matrix4);
    (e > 0 ? out.pedalR : out.pedalL).set(0, matrix4_2);
  }
}
function doSystem6(ctx) {
  let distance = 3;
  const bayX = riderPose.mount >= 0 ? riderPose.bayX : riderPose.at.x;
  const bayZ = riderPose.mount >= 0 ? riderPose.bayZ : riderPose.at.z;
  for (const i of stations.near) {
    if (!(Math.hypot(i.x - bayX, i.z - bayZ) > i.length / 2 + 6)) {
      for (let i2 = 0, count = stations.count(i); i2 < count; i2++) {
        stations.bay(i, i2, seen);
        const distance2 = Math.hypot(seen.x - bayX, seen.z - bayZ);
        if (distance2 < distance) {
          distance = distance2;
          unit.copy = i.index * 100 + i2;
          unit.since = ctx.clock.now;
        }
      }
    }
  }
}
