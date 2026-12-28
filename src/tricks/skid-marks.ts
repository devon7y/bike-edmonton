// @ts-nocheck
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, cameraPosition, positionWorld, smoothstep, uniform } from 'three/tsl';
import { runner } from './moves.ts';
import { shot } from './shot.ts';

const skidMarksNumber = 640;
const skidMarksNumber2 = 0.021;
const skidMarksNumber3 = 0.11;
const skidMarksNumber4 = 0.006;
export class SkidMarks {
  ctx;
  at = new BufferAttribute(new Float32Array(skidMarksNumber * 12), 3);
  ink = new BufferAttribute(new Float32Array(skidMarksNumber * 8), 2);
  laid = uniform(0);
  next = 0;
  total = 0;
  on = false;
  x = 0;
  y = 0;
  z = 0;
  dark = 0;
  mesh;
  constructor(ctx) {
    this.ctx = ctx;
    const bufferGeometry = new BufferGeometry();
    const table = new Uint16Array(skidMarksNumber * 6);
    const list = new Float32Array(skidMarksNumber * 12);
    for (let i = 0; i < skidMarksNumber; i++) {
      const t = i * 4;
      table.set([t, t + 1, t + 2, t + 2, t + 1, t + 3], i * 6);
    }
    for (let i = 1; i < list.length; i += 3) {
      list[i] = 1;
    }
    this.at.setUsage(DynamicDrawUsage);
    this.ink.setUsage(DynamicDrawUsage);
    bufferGeometry
      .setAttribute('position', this.at)
      .setAttribute('normal', new BufferAttribute(list, 3))
      .setAttribute('ink', this.ink)
      .setIndex(new BufferAttribute(table, 1));
    ctx.materials.make('tricks.rubber', () => {
      const meshStandardMaterial = new MeshStandardNodeMaterial({
        color: 657931,
        roughness: 0.62,
        metalness: 0,
        transparent: true,
        depthWrite: false,
      });
      const attribute2 = attribute('ink', 'vec2');
      const n = this.laid.sub(attribute2.y).div(skidMarksNumber);
      meshStandardMaterial.opacityNode = attribute2.x
        .mul(smoothstep(1, 0.6, n))
        .mul(smoothstep(45, 18, positionWorld.distance(cameraPosition)));
      return meshStandardMaterial;
    });
    this.mesh = new Mesh(bufferGeometry, ctx.materials.get('tricks.rubber'));
    this.mesh.name = 'tricks.rubber';
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.renderOrder = 2;
    ctx.scene.add(this.mesh);
  }
  step() {
    const { rider, world } = this.ctx;
    if (rider.state !== 'riding' || rider.airborne || rider.skid < 0.3) {
      this.on = false;
      return;
    }
    const yaw = rider.yaw + shot.now.slip;
    const x = rider.at.x - Math.sin(yaw) * runner.rear;
    const z = rider.at.z + Math.cos(yaw) * runner.rear;
    const y = world.footing(x, z, rider.at.y, skidMarksTable).y + skidMarksNumber4;
    const dark = 0.3 + 0.4 * rider.skid;
    if (!this.on) {
      this.on = true;
      this.x = x;
      this.y = y;
      this.z = z;
      this.dark = 0;
      return;
    }
    const x2 = x - this.x;
    const z2 = z - this.z;
    const distance = Math.hypot(x2, z2);
    if (!(distance < skidMarksNumber3)) {
      if (distance < 2 && Math.abs(y - this.y) < 0.12) {
        const e = Math.abs(Math.cos(yaw) * x2 + Math.sin(yaw) * z2) / distance;
        const t = skidMarksNumber2 * (1 + e);
        const u = (-z2 / distance) * t;
        const d = (x2 / distance) * t;
        const next = this.next * 12;
        const next2 = this.next * 8;
        const array = this.at.array;
        const array2 = this.ink.array;
        array[next] = this.x + u;
        array[next + 1] = this.y;
        array[next + 2] = this.z + d;
        array[next + 3] = x + u;
        array[next + 4] = y;
        array[next + 5] = z + d;
        array[next + 6] = this.x - u;
        array[next + 7] = this.y;
        array[next + 8] = this.z - d;
        array[next + 9] = x - u;
        array[next + 10] = y;
        array[next + 11] = z - d;
        this.total++;
        array2[next2] = array2[next2 + 4] = this.dark;
        array2[next2 + 2] = array2[next2 + 6] = dark;
        array2[next2 + 1] = array2[next2 + 3] = array2[next2 + 5] = array2[next2 + 7] = this.total;
        this.at.addUpdateRange(next, 12);
        this.ink.addUpdateRange(next2, 8);
        this.at.needsUpdate = true;
        this.ink.needsUpdate = true;
        this.next = (this.next + 1) % skidMarksNumber;
        this.laid.value = this.total;
        this.mesh.visible = true;
      }
      this.x = x;
      this.y = y;
      this.z = z;
      this.dark = dark;
    }
  }
}
const skidMarksTable = {
  y: 0,
  surface: 'ground.asphalt',
  kind: 'road',
  nx: 0,
  ny: 1,
  nz: 0,
};
