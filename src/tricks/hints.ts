// @ts-nocheck
import { noteShown, timesMade, timesShown } from '../ui/elements.ts';

const hintsList = [
  {
    id: 'hop',
    say: 'Hold {hop}, let go to jump',
    thumbs: 'Flick up to hop',
    when: (e) => e.fast > 6 && e.straight > 2,
  },
  {
    id: 'skid',
    say: 'Hold {skid} and steer to slide the back wheel out',
    thumbs: 'Pull a second thumb down to slide the back wheel out',
    when: (rider) => rider.braking > 0.2 && rider.fast > 4,
  },
  {
    id: 'wheelie',
    say: 'Hold {wheelie} to lift the front wheel, let go for a moment before it tips',
    thumbs: 'Slide a second thumb up and hold it for a wheelie',
    when: (e) => e.fast > 5 && e.straight > 3,
  },
  {
    id: 'trackstand',
    say: 'Hold {wheelie} to balance without a foot down',
    when: (make) => make.still > 1.5 && make.still < 12,
  },
  {
    id: 'pose',
    say: 'Hold {hands} to take your hands off',
    when: (e) => e.fast > 7 && e.straight > 4,
  },
  {
    id: 'stoppie',
    say: 'Hold {stoppie} to stand on the front wheel',
    thumbs: 'One thumb down, the other up: on to the front wheel',
    after: 'wheelie',
    when: (rider) => rider.braking > 0.2 && rider.fast > 5,
  },
  {
    id: 'spin',
    say: '{hop}, then hold {skid} and steer to spin',
    thumbs: 'Flick up, then swipe to a side to spin',
    after: 'hop',
    when: (e) => e.fast > 6 && e.straight > 3,
  },
  {
    id: 'manual',
    say: 'Hold {wheelie} as you land to link the next trick',
    after: 'wheelie',
    when: (e) => e.landed > 0 && e.landed < 0.5 && e.fast > 4,
  },
  {
    id: 'grind',
    say: '{hop} onto a low wall or a bench to ride along its top',
    thumbs: 'Hop onto a low wall or a bench to ride along its top',
    after: 'spin',
    when: (e) => e.fast > 6 && e.straight > 5,
  },
  {
    id: 'wallride',
    say: '{hop} at a wall at a shallow angle to ride up it',
    thumbs: 'Hop at a wall at a shallow angle to ride up it',
    after: 'grind',
    when: (e) => e.fast > 7 && e.straight > 5,
  },
  {
    id: 'flip',
    say: 'Hold {skid} {brake} to flip over backwards',
    thumbs: 'Swipe down to flip over backwards',
    after: 'spin',
    when: (e) => e.high > 0.75,
  },
];
const hintsNumber = 20;
const wait = 38;
const hintsNumber2 = 2;
export class Hints {
  wait = hintsNumber;
  m = {
    fast: 0,
    straight: 0,
    still: 0,
    braking: 0,
    landed: 0,
    high: 0,
  };
  ridden = 0;
  last = 0;
  next(e, rider, leader) {
    const m = this.m;
    const last = Math.abs(rider.speed);
    const a = e > 0 ? (this.last - last) / e : 0;
    this.last = last;
    const o = leader.live !== null || leader.mode !== 'ground';
    m.fast = last;
    m.straight = !o && Math.abs(rider.steer) < 0.12 && last > 3 ? m.straight + e : 0;
    if (last > 3) {
      this.ridden += e;
    }
    m.still = last < 0.3 && this.ridden > 5 ? m.still + e : 0;
    m.braking = a > 2.5 ? m.braking + e : 0;
    m.landed = leader.mode === 'air' ? 0 : m.landed + e;
    m.high = leader.timeInAir;
    this.wait -= e;
    if (this.wait > 0 || (o && m.high < 0.75)) {
      return null;
    }
    for (const e of hintsList) {
      if (!(
        timesMade(e.id) ||
        timesShown(e.id) >= hintsNumber2 ||
        (e.after && !timesMade(e.after)) ||
        (rider.using === 'touch' && !e.thumbs) ||
        !e.when(m)
      )) {
        noteShown(e.id);
        this.wait = wait;
        return e;
      }
    }
    return null;
  }
}
