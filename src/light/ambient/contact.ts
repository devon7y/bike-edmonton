// @ts-nocheck
import {
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  Mesh,
  NodeMaterial,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  RenderTarget,
  Scene,
  UnsignedByteType,
  Vector3,
} from 'three/webgpu';
import { attribute, float, max, positionGeometry, texture, uniform, varying, vec3, vec4 } from 'three/tsl';

const color = new Color();
const contactTable = {
  y: 0,
  surface: '',
  kind: 'road',
  nx: 0,
  ny: 1,
  nz: 0,
};
const contactNumber = 112;
const contactNumber2 = 640;
const contactNumber3 = 320;
const contactNumber4 = 1.7;
const contactNumber5 = 40;
const renderTarget = new RenderTarget(contactNumber2, contactNumber2, {
  depthBuffer: false,
  format: RedFormat,
  type: UnsignedByteType,
});
renderTarget.texture.name = 'ambient.contact';
renderTarget.texture.minFilter = renderTarget.texture.magFilter = LinearFilter;
const vector3 = uniform(new Vector3(0, 0, 0));
const contactValue = uniform(0);
export class Contact {
  scene = new Scene();
  camera = new OrthographicCamera(-56, contactNumber / 2, contactNumber / 2, -56, 0, 10);
  where = new InstancedBufferAttribute(new Float32Array(contactNumber3 * 4), 4);
  size = new InstancedBufferAttribute(new Float32Array(contactNumber3 * 4), 4);
  shape = new InstancedBufferGeometry();
  list = [];
  parked = new Map();
  constructor() {
    const planeGeometry = new PlaneGeometry(2, 2);
    const { shape, where, size } = this;
    shape.setAttribute('position', planeGeometry.attributes.position);
    shape.setIndex(planeGeometry.index);
    shape.setAttribute('spot', where);
    shape.setAttribute('bulk', size);
    const material = new NodeMaterial();
    material.name = 'ambient.contact';
    material.depthTest = material.depthWrite = false;
    material.transparent = true;
    material.blending = 5;
    material.blendSrc = 200;
    material.blendDst = 202;
    const attribute2 = attribute('spot', 'vec4');
    const attribute3 = attribute('bulk', 'vec4');
    const xy = positionGeometry.xy.mul(attribute3.xy.add(contactNumber4));
    const varying2 = varying(xy, 'vLocal');
    const varying3 = varying(attribute3, 'vBulk');
    material.positionNode = vec3(
      attribute2.x.add(xy.x.mul(attribute2.z)).add(xy.y.mul(attribute2.w)),
      attribute2.y.add(xy.x.mul(attribute2.w)).sub(xy.y.mul(attribute2.z)).negate(),
      0,
    );
    const d = varying2.abs().sub(varying3.xy);
    const f = max(d, 0).length();
    const p = max(d.x, d.y).min(0).negate();
    const m = varying3.x.min(varying3.y);
    const h = f
      .div(f.mul(f).add(varying3.z.mul(varying3.z)).sqrt())
      .oneMinus()
      .mul(0.5)
      .mul(m.div(m.add(f.mul(0.8))))
      .mul(f.div(contactNumber4).smoothstep(0.5, 1).oneMinus());
    const exp = p.div(varying3.w.mul(1.6).add(0.05)).negate().exp().mul(0.5).oneMinus();
    const _ = p.greaterThan(0).select(exp, h);
    material.fragmentNode = vec4(vec3(_.oneMinus()), 1);
    const mesh = new Mesh(shape, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.scene.userData.waits = true;
    this.camera.position.z = 5;
  }
  tile(tile, t) {
    const car = t === 'out' ? undefined : tile.kept.cars?.[0];
    if (car instanceof Float32Array) {
      this.parked.set(tile, car);
    } else {
      this.parked.delete(tile);
    }
  }
  draw({ renderer, camera, movers, world, eye }) {
    const eye2 = eye ?? camera.position;
    const o = contactNumber / contactNumber2;
    const s = Math.round(eye2.x / o) * o;
    const c = Math.round(eye2.z / o) * o;
    const l = eye2.y - world.groundY(eye2.x, eye2.z) < contactNumber5;
    vector3.value.set(s, +!!l, c);
    if (!l) {
      return;
    }
    const y = (contactValue.value = world.footing(eye2.x, eye2.z, eye2.y, contactTable).y);
    const d = movers.near(s, c, 62, this.list);
    const array = this.where.array;
    const array2 = this.size.array;
    let instanceCount = 0;
    for (let i = 0; i < d && instanceCount < contactNumber3; i++) {
      const list = this.list[i];
      if (
        (!list.solid && list.halfWidth <= 0) ||
        list.height <= 0 ||
        Math.abs(list.y - y) > 2.2 + 0.1 * Math.hypot(list.x - eye2.x, list.z - eye2.z)
      ) {
        continue;
      }
      const n = 4 * instanceCount++;
      const r = list.halfWidth > 0.6;
      const i2 = list.kind === 'rider' || list.kind === 'cyclist';
      array[n] = list.x - s;
      array[n + 1] = list.z - c;
      array[n + 2] = Math.cos(list.yaw);
      array[n + 3] = Math.sin(list.yaw);
      array2[n] = list.halfWidth * (r ? 0.94 : 0.7);
      array2[n + 1] = list.halfLength * (r ? 0.96 : 0.7);
      array2[n + 2] = list.height;
      array2[n + 3] = r ? 0.22 : 0.05;
      if (i2) {
        array2[n] = list.halfWidth * 0.34;
        array2[n + 1] = list.halfLength * 0.85;
        array2[n + 2] = list.height * 0.5;
        array2[n + 3] = 0.4;
      }
    }
    for (const value of this.parked.values()) {
      for (let i = 0; i < value.length && instanceCount < contactNumber3; i += 7) {
        const n = value[i] - s;
        const r = value[i + 1] - c;
        if (Math.abs(n) > 60 || Math.abs(r) > 60) {
          continue;
        }
        const i2 = 4 * instanceCount++;
        array[i2] = n;
        array[i2 + 1] = r;
        array[i2 + 2] = -value[i + 3];
        array[i2 + 3] = value[i + 2];
        array2[i2] = value[i + 4] * 0.94;
        array2[i2 + 1] = value[i + 5] * 0.96;
        array2[i2 + 2] = value[i + 6];
        array2[i2 + 3] = 0.22;
      }
    }
    this.shape.instanceCount = instanceCount;
    this.where.needsUpdate = this.size.needsUpdate = true;
    const renderTarget2 = renderer.getRenderTarget();
    const clearAlpha = renderer.getClearAlpha();
    const clearColor = renderer.getClearColor(color);
    renderer.setRenderTarget(renderTarget);
    renderer.setClearColor(16777215, 1);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(renderTarget2);
    renderer.setClearColor(clearColor, clearAlpha);
  }
}
export function contactOf(positionWorld, height) {
  const slope = positionWorld.xz.sub(vector3.xz).div(contactNumber);
  const r = slope.abs().x.max(slope.abs().y);
  const r2 = texture(renderTarget.texture, slope.add(0.5)).level(float(0)).r;
  const a = r
    .smoothstep(0.42, 0.5)
    .oneMinus()
    .mul(height.smoothstep(0.3, 1.15).oneMinus())
    .mul(vector3.y)
    .mul(
      positionWorld.y
        .sub(contactValue)
        .sub(positionWorld.xz.sub(vector3.xz).length().mul(0.07))
        .smoothstep(1.5, 2.3)
        .oneMinus(),
    );
  return r2.oneMinus().mul(a).oneMinus();
}
