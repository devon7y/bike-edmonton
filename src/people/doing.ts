// @ts-nocheck
import { Pose } from './pose.ts';

export const Doing = {
  Walk: 0,
  Wait: 1,
  Pause: 2,
  Spot: 3,
  Part: 4,
  Visit: 5,
};
export class Doing2 {
  row;
  mover;
  here = false;
  who = 0;
  body = 0;
  seed = 0;
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  px = 0;
  py = 0;
  pz = 0;
  pyaw = 0;
  walked = 0;
  pwalked = 0;
  gait = 0;
  pgait = 0;
  pace = 0;
  doing = Pose.Stand;
  since = 0;
  look = 0;
  plook = 0;
  nod = 0;
  pnod = 0;
  gesture = 0;
  aim = 0;
  with = 0;
  seat = 0;
  speaks = 0;
  shown = 0;
  mode = Doing.Walk;
  way = -1;
  forward = true;
  s = 0;
  lane = 0;
  next = -1;
  nextForward = true;
  want = 1.4;
  habit = Pose.Stand;
  leader = null;
  beside = 0;
  behind = 0;
  mate = null;
  until = 0;
  kerb = null;
  place = -1;
  spot = null;
  door = null;
  part = null;
  lent = null;
  steer = 0;
  leapUntil = 0;
  leapX = 0;
  leapZ = 0;
  watchUntil = 0;
  watchX = 0;
  watchZ = 0;
  cheers = false;
  away = 0;
  stuck = 0;
  leaving = false;
  constructor(row, mover) {
    this.row = row;
    this.mover = mover;
  }
}
