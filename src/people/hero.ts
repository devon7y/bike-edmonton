// @ts-nocheck
import { makeCarried } from './carried.ts';
import { Carried, Pose } from './pose.ts';
import { Showing } from './showing.ts';

const shows = {
  [Pose.Sit]: 'sit',
  [Pose.Lean]: 'lean',
  [Pose.Talk]: 'talk',
  [Pose.Phone]: 'phone',
  [Pose.Call]: 'call',
  [Pose.Eat]: 'eat',
  [Pose.Look]: 'look',
  [Pose.Tend]: 'tend',
  [Pose.Cheer]: 'cheer',
  [Pose.Wave]: 'wave',
  [Pose.Leap]: 'leap',
  [Pose.Shrug]: 'shrug',
  [Pose.Film]: 'film',
  [Pose.Play]: 'play',
  [Pose.Dance]: 'dance',
  [Pose.Point]: 'point',
  [Pose.Hail]: 'hail',
  [Pose.Back]: 'back',
};
const heroTable = {
  ...shows,
  [Pose.Phone]: 'ease.phone',
  [Pose.Call]: 'ease.phone',
  [Pose.Cheer]: 'film',
  [Pose.Wave]: 'talk',
  [Pose.Hail]: 'talk',
  [Pose.Point]: 'talk',
  [Pose.Leap]: 'back',
  [Pose.Dance]: 'talk',
};
const heroTable2 = {
  ...heroTable,
  [Pose.Phone]: 'ease.read',
  [Pose.Call]: 'ease.read',
};
const promise = new Set([Pose.Phone, Pose.Call, Pose.Eat, Pose.Wave, Pose.Film, Pose.Hail, Pose.Point]);
const heroList = ['phone', 'call', 'film', 'ease.phone', 'ease.read', 'sit.phone'];
const heroList2 = [
  'stand.neutral',
  'stand.handsinpockets',
  'stand.armsfolded',
  'stand.neutral',
  'stand.akimbo',
  'stand.armsbehindback',
  'stand.handsinpockets',
];
const heroList3 = [
  'walk.neutral',
  'walk.armsbyside',
  'walk.swingshoulders',
  'walk.proud',
  'walk.handsinpockets',
  'walk.neutral',
  'walk.armsbyside',
];
const heroList4 = ['walk.neutral', 'walk.gracefularms', 'walk.proud', 'walk.armsbyside'];
const heroNumber = 1.95;
const heroNumber2 = 1.6;
const heroNumber3 = 0.6;
const mix = (from, to, share) => from + (to - from) * share;
const yawOf = (pyaw, yaw, share) => pyaw + Math.atan2(Math.sin(yaw - pyaw), Math.cos(yaw - pyaw)) * share;
const heroOf = (seed, t) => {
  let n = Math.imul((seed | 0) ^ Math.imul(t + 1, 2654435761), 2246822507);
  n ^= n >>> 13;
  n = Math.imul(n, 3266489909);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export function makeHero(ctx, list, crowd) {
  const list2 = [];
  const actor = {
    clip: '',
    second: '',
    arms: 0,
    legs: 0,
  };
  const fn = (walker) => {
    const walker2 = list[walker.body % list.length];
    const { stage } = walker2;
    const walker3 =
      list2[walker.row] ??
      (list2[walker.row] = {
        actor: stage.actor(),
        stage,
        shows,
        who: -1,
        gait: '',
        stance: '',
        showing: new Showing(),
        hurried: -1,
        lift: 0,
      });
    if (walker3.who !== walker.who) {
      walker3.who = walker.who;
      walker3.shows = walker2.coat ? heroTable2 : walker2.calm ? heroTable : shows;
      if (walker3.stage !== stage) {
        walker3.stage.drop(walker3.actor);
        walker3.stage = stage;
        walker3.actor = stage.actor();
      }
      const member = walker2.member;
      const r = heroOf(walker.seed, 3);
      const list = stage.cast.members[member].female ? heroList4 : heroList3;
      walker3.gait = walker2.gait ?? list[Math.floor(r * list.length)];
      walker3.stance = walker2.stance ?? heroList2[Math.floor(heroOf(walker.seed, 4) * heroList2.length)];
      walker3.hurried = -1;
      walker3.showing.reset(heroOf(walker.seed, 9), heroOf(walker.seed, 5) * 60);
      walker3.actor.member = member;
      walker3.actor.look = Math.floor(heroOf(walker.seed, 6) * 32);
      walker3.actor.jumped = true;
    }
    return walker3;
  };
  const stream = makeCarried(ctx);
  return () => {
    stream.begin();
    const now = ctx.clock.now;
    for (const walker of crowd.walkers) {
      if (!walker.here) {
        const stage = list2[walker.row];
        if (stage) {
          stage.actor.here = false;
        }
        continue;
      }
      if (!list.length) {
        return;
      }
      const stage = fn(walker);
      const actor2 = stage.actor;
      const { stage: stage2, showing } = stage;
      const { legs } = stage2.poses;
      const share = crowd.blend(walker);
      const mix2 = mix(walker.pgait, walker.gait, share);
      actor2.here = true;
      actor2.shown = walker.shown;
      actor2.x = mix(walker.px, walker.x, share);
      actor2.y = mix(walker.py, walker.y, share);
      actor2.z = mix(walker.pz, walker.z, share);
      actor2.yaw = yawOf(walker.pyaw, walker.yaw, share);
      actor2.look2 = mix(walker.plook, walker.look, share);
      actor2.nod = -mix(walker.pnod, walker.nod, share);
      if (walker.doing === Pose.Nod) {
        actor2.nod +=
          Math.max(0, Math.sin((now - walker.since) * 7)) * 0.28 * Math.max(0, 1 - (now - walker.since) / 1.4);
      }
      const h = (walker.with & Carried.Cup) !== 0 && walker.doing !== Pose.Sit;
      const g = !h && promise.has(walker.doing);
      const _ = mix2 > 0.08;
      const second = h
        ? stage.shows === heroTable
          ? 'ease.cup'
          : 'hold'
        : walker.doing === Pose.Sit && walker.with & Carried.Phone
          ? 'sit.phone'
          : (stage.shows[walker.doing] ?? stage.stance);
      if (
        stage.hurried < 0 ? walker.pace > heroNumber : walker.pace < heroNumber2 && now - stage.hurried > heroNumber3
      ) {
        stage.hurried = stage.hurried < 0 ? now : -1;
      }
      actor.at = actor.once = undefined;
      if (_) {
        actor.clip = stage.hurried >= 0 && !h && !g ? 'walk.rushed' : stage.gait;
        actor.second = second;
        actor.legs = 1 - mix2;
        actor.arms = g ? 1 : h ? 0.8 : 1 - mix2;
        if (g || h) {
          actor.at = 0.3;
        }
      } else {
        actor.clip = second;
        actor.second = stage.stance;
        actor.legs = actor.arms = 0;
        if (second === 'leap') {
          actor.once = Math.min(0.999, (now - walker.since) / stage2.clip(second).seconds);
        }
        if (second === 'talk') {
          actor.arms = 1 - walker.gesture;
          actor.at = 0.2;
        }
      }
      const y =
        stage2.clip(_ ? actor.clip : stage.gait).stride * legs[actor2.member] * mix(0.94, 1.1, heroOf(walker.seed, 8));
      showing.show(actor2, stage2, actor, now, mix(walker.pwalked, walker.walked, share), y);
      if (walker.doing === Pose.Sit) {
        stage.lift = walker.seat - (0.57 / 0.8696) * legs[actor2.member] + 0.1;
      }
      actor2.y += stage.lift * (showing.share('sit', 'legs') + showing.share('sit.phone', 'legs'));
      stream.add(walker, actor2, stage2, Math.max(...heroList.map((e) => showing.share(e, 'arms'))));
    }
    stream.end();
  };
}
