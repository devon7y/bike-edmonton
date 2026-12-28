// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { clamp, easeShare, wrapAngle } from '../core/maths.ts';

const onFootNumber = 1.45;
const high = 2.5;
const onFootNumber2 = 1.9;
const onFootNumber3 = 0.24;
export class OnFoot {
  world;
  posts;
  at = new Vector3();
  yaw = 0;
  speed = 0;
  was = {
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
  };
  under = {
    y: 0,
    surface: 'ground.concrete',
    kind: 'walk',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  turning = 0;
  reach = {
    reach: 0.25,
    except: undefined,
  };
  constructor(world, except, posts) {
    this.world = world;
    this.posts = posts;
    this.reach.except = except;
  }
  stand(thing, x, z, y = this.world.groundY(thing, x) + 0.3) {
    this.world.footing(thing, x, y, this.under);
    this.at.set(thing, this.under.y, x);
    this.yaw = wrapAngle(z);
    this.speed = this.turning = 0;
    this.keep();
  }
  keep() {
    this.was.x = this.at.x;
    this.was.y = this.at.y;
    this.was.z = this.at.z;
    this.was.yaw = this.yaw;
  }
  step(e, out) {
    this.keep();
    this.turning += (out.steer * onFootNumber2 - this.turning) * easeShare(0.07, e);
    this.yaw = wrapAngle(this.yaw + this.turning * e);
    const go = out.brake > 0.1 ? -0.95 * out.brake : out.go * (out.stand ? high : onFootNumber);
    this.speed += (go - this.speed) * easeShare(0.12, e);
    const { at } = this;
    const x = at.x;
    const z = at.z;
    at.x += Math.sin(this.yaw) * this.speed * e;
    at.z -= Math.cos(this.yaw) * this.speed * e;
    this.world.push(at, onFootNumber3, this.reach);
    this.posts(at, onFootNumber3);
    this.world.footing(at.x, at.z, at.y, this.under);
    if (this.under.kind === 'water' || this.under.y < at.y - 0.9) {
      at.x = x;
      at.z = z;
      this.world.footing(x, z, at.y, this.under);
      this.speed = 0;
    }
    const y = this.under.y - at.y;
    at.y += y * easeShare(0.05, e);
    if (Math.abs(y) > 0.6) {
      at.y = this.under.y;
    }
    this.speed = clamp(this.speed, -0.95, high);
  }
}
