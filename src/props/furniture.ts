// @ts-nocheck
import {
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Float32BufferAttribute,
  LinearMipmapLinearFilter,
  Matrix4,
  MeshBasicNodeMaterial,
  Quaternion,
  Vector3,
} from 'three/webgpu';
import { float, floor, fract, mix, step, texture, uv, vec2, vec3 } from 'three/tsl';
import { x, y } from '../core/props/prop-nodes.ts';
import { SignalPhase } from './rows.ts';
import { bay, shot } from './signal-shapes.ts';

const furnitureNumber = 16720918;
const furnitureNumber2 = 16752656;
const furnitureNumber3 = 1638308;
const furnitureNumber4 = 8;
const count = 1200;
const furnitureNumber5 = 64;
function furnitureOf() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d', {
    willReadFrequently: true,
  });
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = context.fillStyle = '#fff';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  const fn = (e, fn) => {
    context.save();
    context.translate((e % 8) * furnitureNumber5, Math.floor(e / 8) * furnitureNumber5);
    context.scale(furnitureNumber5 / 100, furnitureNumber5 / 100);
    fn();
    context.restore();
  };
  const fn2 = (lineWidth, ...list) => {
    context.lineWidth = lineWidth;
    context.beginPath();
    context.moveTo(list[0], list[1]);
    for (let i = 2; i < list.length; i += 2) {
      context.lineTo(list[i], list[i + 1]);
    }
    context.stroke();
  };
  const list = [
    [28, 12, 72, 12],
    [72, 12, 72, 50],
    [72, 50, 72, 88],
    [28, 88, 72, 88],
    [28, 50, 28, 88],
    [28, 12, 28, 50],
    [28, 50, 72, 50],
  ];
  ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'].forEach((e, index) =>
    fn(index, () => {
      for (const property of e) {
        fn2(14, ...list[property.charCodeAt(0) - 97]);
      }
    }),
  );
  fn(10, () => {
    for (const [e, t, n] of [
      [33, 22, 60],
      [46, 12, 60],
      [59, 14, 60],
      [71, 24, 60],
    ]) {
      fn2(10.5, e, t, e, n);
    }
    fn2(11, 84, 46, 74, 68);
    context.beginPath();
    context.moveTo(27.5, 54);
    context.lineTo(76.5, 54);
    context.lineTo(80, 70);
    context.quadraticCurveTo(72, 92, 56, 93);
    context.quadraticCurveTo(32, 93, 27.5, 70);
    context.fill();
  });
  fn(11, () => {
    context.beginPath();
    context.arc(55, 14, 9, 0, 7);
    context.fill();
    fn2(17, 52, 33, 48, 56);
    fn2(8, 47, 31, 34, 42, 30, 56);
    fn2(8, 57, 32, 66, 46, 78, 50);
    fn2(10, 46, 58, 42, 74, 28, 92);
    fn2(10, 51, 58, 62, 72, 66, 93);
  });
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  for (let i = 0; i < canvas.height; i++) {
    for (let i2 = 0; i2 < canvas.width; i2++) {
      const r = (i * canvas.width + i2) * 4;
      const i3 = (i2 % 3) - 1;
      const a = (i % 3) - 1;
      data[r + 1] = data[r] * (i3 === 0 && a === 0 ? 1 : i3 === 0 || a === 0 ? 0.8 : 0.35);
    }
  }
  context.putImageData(imageData, 0, 0);
  const canvasTexture = new CanvasTexture(canvas);
  canvasTexture.minFilter = LinearMipmapLinearFilter;
  canvasTexture.anisotropy = 8;
  return canvasTexture;
}
function furnitureOf2(night) {
  const meshBasicMaterial = new MeshBasicNodeMaterial();
  meshBasicMaterial.name = 'furniture.lens';
  meshBasicMaterial.fog = true;
  const n = uv().sub(0.5).length().mul(2);
  meshBasicMaterial.colorNode = vec3(mix(float(1), float(0.45), n.pow(3))).mul(mix(float(9), float(3), night));
  return meshBasicMaterial;
}
function furnitureOf3(night) {
  const meshBasicMaterial = new MeshBasicNodeMaterial();
  const uv2 = uv();
  const texture2 = texture(furnitureOf());
  meshBasicMaterial.name = 'furniture.face';
  meshBasicMaterial.fog = true;
  const fn = (shown, t, i, a, o) => {
    const float2 = uv2.x.sub(t).div(i - t);
    const float3 = uv2.y.sub(a).div(o - a);
    const fract2 = fract(shown.div(8)).mul(8);
    const floor2 = floor(shown.div(8));
    const d = step(0, float2).mul(step(float2, 1)).mul(step(0, float3)).mul(step(float3, 1));
    const float4 = float2.clamp(0.02, 0.98);
    const float5 = float3.clamp(0.02, 0.98);
    return texture2
      .sample(vec2(fract2.add(float4).div(8), float(1).sub(floor2.add(float(1).sub(float5)).div(2))))
      .g.mul(d);
  };
  const step2 = step(x, 1.5);
  const step3 = step(0.5, x);
  const step4 = step(0, y);
  const floor2 = floor(y.add(0.01).div(10));
  const l = y.sub(floor2.mul(10)).add(0.01).floor();
  const u = fn(mix(float(10), float(11), step2), 0, 0.56, 0.2, 0.86).mul(step3);
  const d = fn(floor2, 0.53, 0.8, 0.26, 0.78)
    .mul(step(1, floor2))
    .add(fn(l, 0.75, 1.02, 0.26, 0.78))
    .mul(step4);
  const vec3_2 = vec3(1, 0.24, 0.03);
  const vec3_3 = vec3(0.95, 1, 0.92);
  meshBasicMaterial.colorNode = mix(vec3_2, vec3_3, step2)
    .mul(u)
    .add(vec3_2.mul(d))
    .mul(mix(float(6), float(1.6), night))
    .add(vec3(mix(float(0.004), float(0.0004), night)));
  return meshBasicMaterial;
}
export function makeFurniture(ctx) {
  const circleGeometry = new CircleGeometry(shot.lens * 0.97, 20);
  const circleGeometry2 = new CircleGeometry(shot.lens * 1.25, 10);
  const circleGeometry3 = new CircleGeometry(shot.lens * 2, 8);
  for (const e of [circleGeometry, circleGeometry2, circleGeometry3]) {
    e.rotateY(Math.PI);
  }
  const material = furnitureOf2(ctx.sky.nodes.night);
  const material2 = furnitureOf3(ctx.sky.nodes.night);
  const open = ctx.props.moving(
    'furniture.lens',
    [
      {
        to: 70,
        parts: [
          {
            geometry: circleGeometry,
            material,
            shadow: 'none',
          },
        ],
      },
      {
        to: 170,
        parts: [
          {
            geometry: circleGeometry2,
            material,
            shadow: 'none',
          },
        ],
      },
      {
        to: 480,
        parts: [
          {
            geometry: circleGeometry3,
            material,
            shadow: 'none',
          },
        ],
      },
    ],
    count,
  );
  const open2 = ctx.props.moving(
    'furniture.face',
    [
      {
        to: 110,
        parts: [
          {
            geometry: geometryOf(bay.width - 0.03, bay.height - 0.03),
            material: material2,
            shadow: 'none',
          },
        ],
      },
    ],
    count,
  );
  const byKey = new Map();
  const list = [];
  const signals = ctx.world.signals;
  const matrix4 = new Matrix4();
  const quaternion = new Quaternion();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3(1, 1, 1);
  const vector3_3 = new Vector3(0, 1, 0);
  let g = false;
  let now = -1;
  function fn(t, n, r) {
    const { nodes, edges } = ctx.world.graph;
    let edge = -1;
    let cos = -2;
    for (const edge2 of nodes[t]?.edges ?? []) {
      const points = edges[edge2].points;
      const c = edges[edge2].from === t;
      const l = c ? 0 : points.length - 3;
      const u = c ? 3 : points.length - 6;
      const cos2 = Math.cos(Math.atan2(points[u] - points[l], -(points[u + 2] - points[l + 2])) - n);
      const cos3 = r ? -Math.abs(cos2) : cos2 > 0.6 ? cos2 + 1 : Math.abs(cos2);
      if (cos3 > cos) {
        cos = cos3;
        edge = edge2;
      }
    }
    return edge;
  }
  function fn2() {
    g = false;
    list.length = 0;
    let e = 0;
    let t = 0;
    for (const value of byKey.values()) {
      for (const list2 of value) {
        for (let i = 0; i < list2.length; i += 7) {
          const kind = list2[i + 4];
          const i2 = kind === SignalPhase.Walk ? t++ : e++;
          if (!(i2 >= count)) {
            list.push({
              x: list2[i],
              y: list2[i + 1],
              z: list2[i + 2],
              yaw: list2[i + 3],
              kind,
              node: list2[i + 5],
              edge: fn(list2[i + 5], list2[i + 3], kind === SignalPhase.Walk),
              i: i2,
              shown: -1,
              number: -1,
            });
          }
        }
      }
    }
    open.count = Math.min(count, e);
    open2.count = Math.min(count, t);
    now = -1;
  }
  function fn3(table, prev, n, r, i, a, o, across = 0) {
    quaternion.setFromAxisAngle(vector3_3, -prev.yaw);
    table.set(
      prev.i,
      matrix4.compose(
        vector3.set(
          prev.x + Math.sin(prev.yaw) * r + Math.cos(prev.yaw) * across,
          prev.y + n,
          prev.z - Math.cos(prev.yaw) * r + Math.sin(prev.yaw) * across,
        ),
        quaternion,
        vector3_2,
      ),
      i,
      a,
      o,
    );
  }
  function fn4(e) {
    for (const entry of list) {
      if (entry.kind !== SignalPhase.Walk) {
        const lying = entry.kind === SignalPhase.Across;
        const e = entry.edge < 0 ? 'stop' : signals.cars(entry.node, entry.edge);
        const shown = e === 'stop' ? 0 : e === 'amber' ? 1 : 2;
        if (shown === entry.shown) {
          continue;
        }
        entry.shown = shown;
        fn3(
          open,
          entry,
          lying ? 0 : -shot.first - shown * shot.step,
          shot.front + 0.02,
          shown === 0 ? furnitureNumber : shown === 1 ? furnitureNumber2 : furnitureNumber3,
          0,
          0,
          lying ? (1 - shown) * shot.step : 0,
        );
        open.jump(entry.i);
      } else {
        const n = entry.edge < 0 ? 'stop' : signals.walk(entry.node, entry.edge);
        const number2 = n === 'amber' ? Math.ceil(signals.left?.(entry.node, entry.edge) ?? -1) : -1;
        const shown = n === 'go' ? 1 : n === 'stop' || e % 1 < 0.55 ? 2 : 0;
        if (shown === entry.shown && number2 === entry.number) {
          continue;
        }
        entry.shown = shown;
        entry.number = number2;
        fn3(open2, entry, 0, bay.front + 0.004, 16777215, shown, number2 < 0 ? -1 : Math.min(99, number2));
      }
    }
    open.commit();
    open2.commit();
  }
  return {
    tile(tile, t) {
      const n = tile.tx + ',' + tile.tz;
      const furniture = (tile.kept.furniture ?? []).filter((e) => e instanceof Float64Array);
      if (t === 'out' || !furniture.length) {
        if (!byKey.delete(n)) {
          return;
        }
      } else {
        byKey.set(n, furniture);
      }
      g = true;
    },
    frame() {
      if (g) {
        fn2();
      }
      const now2 = Math.floor(ctx.clock.now * furnitureNumber4);
      if (now2 !== now) {
        now = now2;
        fn4(ctx.clock.now);
      }
    },
  };
}
function geometryOf(width, height) {
  const geometry = new BufferGeometry();
  const width2 = width / 2;
  const height2 = height / 2;
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute([width2, -height2, 0, -width2, -height2, 0, -width2, height2, 0, width2, height2, 0], 3),
  );
  geometry.setAttribute('normal', new Float32BufferAttribute([0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  geometry.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}
