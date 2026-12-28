// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { clamp } from './springs.ts';

const length = 20;
const movesFileNumber = 83;
const movesFileList = [0, 1, 2, 3, 4, 5];
const movesFileList2 = [6, 10];
const movesFileList3 = [7, 11];
const movesFileList4 = [8, 12];
const movesFileList5 = [9, 13];
const movesFileList6 = [14, 17];
const movesFileList7 = [15, 18];
const movesFileList8 = [16, 19];
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const quaternion = new Quaternion();
const quaternion2 = new Quaternion();
class MovesFile {
  rows;
  first;
  frames;
  fps;
  start;
  loop;
  length;
  turns = Array.from(
    {
      length,
    },
    () => new Quaternion(),
  );
  easy = Array.from(
    {
      length,
    },
    () => new Quaternion(),
  );
  hips = new Vector3();
  tall;
  constructor(rows, first, frames, fps, start, loop) {
    this.rows = rows;
    this.first = first;
    this.frames = frames;
    this.fps = fps;
    this.start = start;
    this.loop = loop;
    this.length = frames / fps;
    for (let i = 0; i < length; i++) {
      this.read(first, i, this.easy[i]);
    }
    this.tall = rows[first * movesFileNumber + 1] / 1000;
  }
  read(e, t, table) {
    const r = e * movesFileNumber + 3 + t * 4;
    const rows = this.rows;
    return table.set(rows[r] / 32767, rows[r + 1] / 32767, rows[r + 2] / 32767, rows[r + 3] / 32767);
  }
  at(e) {
    const t = (e - this.start) * this.fps;
    const frames = this.frames;
    const clamp2 = this.loop ? ((t % frames) + frames) % frames : clamp(t, 0, frames - 1.001);
    const clamp3 = Math.floor(clamp2);
    const clamp4 = clamp2 - clamp3;
    const o = this.first + 1 + clamp3;
    const s = this.first + 1 + (clamp3 + 1 < frames ? clamp3 + 1 : this.loop ? 0 : clamp3);
    for (let i = 0; i < length; i++) {
      this.read(o, i, this.turns[i]).slerp(this.read(s, i, quaternion), clamp4);
    }
    const c = o * movesFileNumber;
    const l = s * movesFileNumber;
    const rows = this.rows;
    this.hips
      .set(
        rows[c] * (1 - clamp4) + rows[l] * clamp4,
        rows[c + 1] * (1 - clamp4) + rows[l + 1] * clamp4,
        rows[c + 2] * (1 - clamp4) + rows[l + 2] * clamp4,
      )
      .multiplyScalar(1 / 1000);
    return this;
  }
  path(e, t) {
    return t.copy(this.hips).multiplyScalar(this.scale(e)).setY(0);
  }
  place(stance, t) {
    const scale = this.scale(stance);
    t.copy(this.hips).multiplyScalar(scale);
    t.y = stance.body.rest[stance.trunk[0]].y - 0.006 + (this.hips.y - this.tall) * scale;
    return t;
  }
  scale(stance) {
    return stance.body.rest[stance.trunk[0]].y / this.tall;
  }
  away(e, t) {
    return t.copy(this.turns[e]).multiply(quaternion2.copy(this.easy[e]).invert());
  }
  stance(stance, stance2) {
    const rest = stance.body.rest;
    this.place(stance, stance2.hips);
    for (let i = 0; i < 6; i++) {
      this.away(movesFileList[i], stance2.trunk[i]);
    }
    for (let i = 0; i < 2; i++) {
      const arm = stance.arms[i];
      const leg = stance.legs[i];
      const hand = stance2.hands[i];
      const foot = stance2.feet[i];
      this.away(movesFileList2[i], stance2.collar[i]);
      vector3.copy(stance2.hips);
      for (let i = 1; i < 4; i++) {
        vector3.add(
          vector3_2
            .copy(rest[stance.trunk[i]])
            .sub(rest[stance.trunk[i - 1]])
            .applyQuaternion(stance2.trunk[i - 1]),
        );
      }
      vector3.add(vector3_2.copy(rest[stance.collar[i]]).sub(rest[stance.trunk[3]]).applyQuaternion(stance2.trunk[3]));
      vector3.add(vector3_2.copy(rest[arm.a]).sub(rest[stance.collar[i]]).applyQuaternion(stance2.collar[i]));
      const turn = this.turns[movesFileList3[i]];
      const turn2 = this.turns[movesFileList4[i]];
      hand.pole.set(0, 0, 1).applyQuaternion(turn);
      hand.at
        .copy(vector3)
        .add(vector3_2.copy(rest[arm.b]).sub(rest[arm.a]).applyQuaternion(turn))
        .add(vector3_2.copy(rest[arm.c]).sub(rest[arm.b]).applyQuaternion(turn2));
      hand.turn.copy(this.turns[movesFileList5[i]]);
      hand.open = 0.45;
      hand.two = 0.1;
      hand.thumb = 0.3;
      hand.toes = 0;
      hand.give = 0;
      hand.soft = 1;
      vector3
        .copy(stance2.hips)
        .add(vector3_2.copy(rest[leg.a]).sub(rest[stance.trunk[0]]).applyQuaternion(stance2.trunk[0]));
      const turn3 = this.turns[movesFileList6[i]];
      const turn4 = this.turns[movesFileList7[i]];
      foot.pole.set(0, 0, -1).applyQuaternion(turn3);
      foot.at
        .copy(vector3)
        .add(vector3_2.copy(rest[leg.b]).sub(rest[leg.a]).applyQuaternion(turn3))
        .add(vector3_2.copy(rest[leg.c]).sub(rest[leg.b]).applyQuaternion(turn4));
      this.away(movesFileList8[i], foot.turn);
      foot.toes = 0;
      foot.soft = 0.4;
    }
    return stance2;
  }
  carriage(stance) {
    for (let i = 0; i < 6; i++) {
      this.away(movesFileList[i], stance.trunk[i]);
    }
    for (let i = 0; i < 2; i++) {
      this.away(movesFileList2[i], stance.collar[i]);
    }
    return stance;
  }
}
export function takesOf(bytes) {
  const t = new DataView(bytes).getUint32(0, true);
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, t)));
  if (parse.joints.length !== length) {
    throw Error('moves.bin is of another make');
  }
  const rows = new Int16Array(bytes, 4 + t);
  return Object.fromEntries(
    parse.clips.map((clip) => [
      clip.name,
      new MovesFile(rows, clip.first, clip.frames, parse.fps, clip.start, clip.loop),
    ]),
  );
}
