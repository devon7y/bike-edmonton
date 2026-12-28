// @ts-nocheck
import { materialsOf3 } from './materials.ts';
import { releaseOwned } from '../let-go.ts';
import { Kinds, doKinds } from './kinds.ts';
import { bytesOf } from './space.ts';

class Whole {
  home;
  groups;
  constructor(home, groups) {
    this.home = home;
    this.groups = groups;
  }
  get city() {
    return this.home();
  }
  get empty() {
    return this.groups.every((group) => !group.runs.length);
  }
  dress(e, t, n) {
    this.share = n === 'plain' ? 1 : n;
    for (const group of this.groups) {
      if (group.runs.length) {
        this.city.show(group, true);
      }
    }
    return true;
  }
  settle() {}
  behind() {}
  get share() {
    return this.groups[0].share;
  }
  set share(e) {
    for (const group of this.groups) {
      this.city.fade(group, e >= 1 ? 1 : e);
    }
  }
  get casts() {
    return this.groups[0].casts;
  }
  set casts(e) {
    for (const group of this.groups) {
      this.city.cast(group, e);
    }
  }
  hide() {
    for (const group of this.groups) {
      this.city.show(group, false);
    }
  }
}
export class Pool {
  whole;
  cells;
  bytes;
  triangles;
  bounds;
  stage = 'uploading';
  parcel = null;
  groups;
  walls = null;
  lod;
  built;
  city;
  constructor(lod, built, x0, z0, city) {
    this.lod = lod;
    this.built = built;
    this.city = city;
    const pack = built.pack;
    materialsOf3(built.worn);
    this.bytes = bytesOf(pack);
    this.triangles = pack.runs.reduce((sum, pack) => sum + pack.triangles, 0);
    this.groups = pack.boxes.map((box, index) => new Kinds(built.group + index, x0, z0, box));
    this.bounds = this.groups.map((group) => [group.box[0], group.box[2], group.box[3], group.box[5]]);
    this.whole = new Whole(city, this.groups);
    this.cells = this.groups.map((group) => new Whole(city, [group]));
  }
  upload(e, t = Infinity) {
    const parcel = (this.parcel ??= this.city().enter(this.built.pack, this.groups));
    if (!parcel) {
      return 0;
    }
    if (!this.bare) {
      do {
        e -= this.city().store.send(parcel);
      } while (parcel.sent < parcel.vertices && e > 0 && --t > 0);
    }
    if (parcel.sent === parcel.vertices && materialsOf3(this.built.worn)) {
      const { pack } = this.built;
      this.stage = 'ready';
      if (pack) {
        releaseOwned(pack.corners, pack.place, pack.uv, pack.key, pack.looks, pack.triangles, pack.clusters);
      }
      this.built.pack = null;
      parcel.pack = null;
    }
    return e;
  }
  get bare() {
    return this.stage === 'uploading' && this.parcel !== null && this.parcel.sent === this.parcel.vertices;
  }
  divide() {
    return true;
  }
  unite() {}
  stands(e) {
    if (e === !!this.walls) {
      return;
    }
    if (this.walls) {
      this.city().unwall(this.walls);
      this.walls = null;
      return;
    }
    const sight = this.built.kept.sight?.[0];
    this.walls = sight?.walls.length
      ? this.city().wall(sight.walls)
      : {
          at: 0,
          n: 0,
        };
  }
  hide() {
    this.whole.hide();
  }
  dispose() {
    this.stands(false);
    if (this.parcel) {
      this.city().leave(this.parcel, this.groups);
    }
    this.parcel = null;
    doKinds(this.built.group);
    return true;
  }
}
