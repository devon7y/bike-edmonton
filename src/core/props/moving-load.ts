// @ts-nocheck
import { BufferAttribute } from 'three/webgpu';
import { pieceOf } from '../../surfaces/piece.ts';

export const text = 'warm';
const movingLoadOf = ({ userData: { channel, worn } }, n) => !channel || pieceOf(channel, worn, n);
const movingLoadNumber = 2;
const movingLoadNumber2 = 20;
const movingLoadOf2 = (level) => level.parts.some((part) => part.geometry.getAttribute('position')?.count);
const isMovingLoad = (piece) => !!Object.getOwnPropertyDescriptor(piece, 'parts')?.get;
export class MovingLoad {
  name;
  waits;
  levels;
  from;
  give;
  shaped;
  at = 0;
  longest = 0;
  constructor(name, levels, give, shaped, from = 0) {
    this.shaped = shaped;
    this.name = name;
    this.levels = levels;
    this.give = give;
    this.at = this.from = from;
    this.waits = levels.some(isMovingLoad);
  }
  bare = false;
  get state() {
    return this.at + '/' + this.levels.length + (this.bare ? ' bare' : '');
  }
  step(e = true) {
    try {
      const now = performance.now();
      this.bare = false;
      if (this.at < this.levels.length) {
        let e = true;
        for (let at = this.at; at < this.levels.length; at++) {
          const level = this.levels[at];
          if (level.come && !level.come() && at === this.at) {
            e = false;
          }
        }
        if (!e) {
          this.bare = true;
          return false;
        }
        this.levels[this.at++].parts;
      }
      this.longest = Math.max(this.longest, performance.now() - now);
      if (this.at < this.levels.length) {
        return false;
      }
      if (this.from && !movingLoadOf2(this.levels[this.from])) {
        const level = this.levels[this.from - 1];
        if (level.come && !level.come()) {
          this.bare = true;
          return false;
        }
        this.from--;
        level.parts;
        return false;
      }
      const filled = this.filled();
      let r =
        this.name === 'warm' || filled.every((piece) => piece.parts.every((part) => movingLoadOf(part.geometry, e)));
      for (const e of filled) {
        if (this.shaped) {
          const now = performance.now();
          if (!this.shaped(e)) {
            r = false;
          }
          if (performance.now() - now > 1) {
            r = false;
            break;
          }
        }
      }
      if ((this.bare = !r)) {
        return false;
      }
      this.give(filled);
    } catch (error) {
      console.error('the prop ' + this.name + ' could not be made', error);
    }
    return true;
  }
  filled() {
    const levels = this.levels.slice(this.from);
    let count = levels.length;
    while (count > 1 && !movingLoadOf2(levels[count - 1])) {
      count--;
    }
    if (!levels.some((level) => level.parts.length)) {
      console.warn('the prop ' + this.name + ' has nothing in it');
    }
    return levels.slice(0, count);
  }
}
export function makeMovingLoad(to, fn, come, r) {
  let i = null;
  return {
    to,
    get parts() {
      return (i ??= fn());
    },
    forget() {
      i = null;
      r?.();
    },
    ...(come
      ? {
          come,
        }
      : {}),
  };
}
function movingLoadOf3(levels) {
  let t = 0;
  const fn = (piece) => !isMovingLoad(piece) && !piece.parts.length;
  while (t < levels.length - 1 && levels[t].to <= movingLoadNumber) {
    t++;
  }
  if (t < levels.length - 1 && levels[t].to <= movingLoadNumber2 && !fn(levels[t])) {
    t++;
  }
  return t;
}
export function movingLoadOf4(levels) {
  const t = movingLoadOf3(levels);
  for (const level of levels.slice(t)) {
    if (!isMovingLoad(level)) {
      for (const { geometry } of level.parts) {
        const index = geometry.getIndex();
        const { count } = geometry.getAttribute('position') ?? {
          count: 0,
        };
        if (index?.array instanceof Uint32Array && count <= 65536) {
          geometry.setIndex(new BufferAttribute(Uint16Array.from(index.array), 1));
        }
      }
    }
  }
  return t && !levels.slice(0, t + 1).some(isMovingLoad) && movingLoadOf2(levels[t])
    ? [levels.slice(t), 0]
    : [levels, t];
}
