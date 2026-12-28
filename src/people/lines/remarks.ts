// @ts-nocheck
import { edmonton } from '../../cities/edmonton.ts';
import { wordsOf, wordsTable } from './words.ts';
import { Pose } from '../pose.ts';
import { ctx } from './places.ts';
import { Scenes, clamp, scenesNumber3, yawTo } from './scenes.ts';

const moves = {
  answer: 7,
  early: 26,
  late: 58,
  earlyFor: 150,
  line: 420,
  cause: 40,
};
const remarksNumber = 0.3;
const remarksOf = (clamp, distance, n) => Math.max(0, 1 - Math.abs(distance - clamp) / n);
const remarksOf2 = (level, look, distance, r, i) =>
  Math.abs(r) > 13 || distance < 0
    ? 0
    : Math.max(0, remarksOf(clamp(level.v * i * 0.6, 4, 24), distance, 14) * remarksOf(3, Math.abs(r), 11) - 0.2);
const doRemarks = (lent, ctx) => {
  lent.watch();
  lent.faceTo(ctx.rider.at.x, ctx.rider.at.z);
};
const doRemarks2 = (e, t) => {
  e.act(Pose.Call, t > 0 ? 0.5 : 0);
};
const remarksList = [
  {
    line: 'say_watch',
    lead: 0.12,
    when: (e) => e.ago(e.cues.bump) < 0.8 || e.ago(e.cues.miss) < 0.7,
    who: (member, walker, n, r) => (member.female(walker) || n < -7 ? 0 : remarksOf(0, Math.hypot(n, r), 7)),
    play(lent, ctx, n) {
      doRemarks(lent, ctx);
      lent.act(Pose.Shrug, n < 1.6 ? 1 : 0.2);
    },
  },
  {
    line: 'say_nice',
    lead: 0.25,
    when: (e) => e.ago(e.cues.trick) > 0.3 && e.ago(e.cues.trick) < 2 && e.cues.trick.size >= 1,
    who: (member, walker, distance, r) => (member.female(walker) || Math.abs(r) > 12 ? 0 : remarksOf(7, distance, 14)),
    play(lent, ctx, n) {
      doRemarks(lent, ctx);
      lent.act(n > 0 && n < 0.9 ? Pose.Point : n < 2.2 ? Pose.Wave : Pose.Stand, 0.6);
    },
  },
  {
    line: 'say_heard',
    lead: 0.22,
    when: (e) => e.ago(e.cues.bell) < 0.9,
    who: (member, walker, distance, r) =>
      member.female(walker) || distance < 1 ? 0 : remarksOf(1, Math.abs(r), 6) * remarksOf(7, distance, 13),
    play(e, t, n) {
      e.watch();
      e.act(n < 0.5 ? Pose.Back : Pose.Shrug, 0.7);
    },
  },
  {
    line: 'say_movin',
    lead: 0.15,
    when: (e) => e.ago(e.cues.bell) < 0.9,
    who: (member, walker, distance, r) =>
      !member.female(walker) || distance < 1 ? 0 : remarksOf(1, Math.abs(r), 6) * remarksOf(7, distance, 13),
    play(lent, view, n) {
      lent.watch();
      lent.act(Pose.Back, 0.5);
      const walker = lent.walker;
      if (n < 0 && walker) {
        const n = Math.sign(view.aside(walker.x, walker.z)) || 1;
        lent.go(walker.x - view.fz * n * 1.2, walker.z + view.fx * n * 1.2, 1.9);
      }
    },
  },
  {
    line: 'say_honk',
    when: (e) => {
      const horn = e.cues.horn;
      const ago = e.ago(horn);
      return (
        ago > 0.6 &&
        ago < 2.2 &&
        e.far(horn.x, horn.z) < 32 &&
        e.mover(
          horn.x,
          horn.z,
          22,
          (e) => (e.kind === 'truck' || e.kind === 'van' || e.kind === 'bus') && e.speed < 0.5,
        ) !== null
      );
    },
    who: (member, walker, distance, r) => (member.female(walker) ? 0 : remarksOf2(member, walker, distance, r, 2)),
    play(e, t, n) {
      const horn = t.cues.horn;
      e.look(horn.x, horn.z);
      e.faceTo(horn.x, horn.z);
      e.act(n < 2 ? Pose.Shrug : Pose.Stand, 0.9);
    },
  },
  {
    line: 'say_light',
    when: (e) => {
      const horn = e.cues.horn;
      const ago = e.ago(horn);
      return ago > 0.5 && ago < 2 && e.far(horn.x, horn.z) < 32 && (horn.mover?.speed ?? 9) < 2.5;
    },
    who: (member, walker, distance, r) => (member.female(walker) ? remarksOf2(member, walker, distance, r, 2.5) : 0),
    play(e, t, n) {
      const horn = t.cues.horn;
      e.look(horn.x, horn.z);
      e.act(Pose.Talk, +(n > 0));
    },
  },
  {
    line: 'say_lost',
    lead: 0.5,
    when: (make) => (make.still > 3 && make.ago(make.cues.map) < 12) || make.still > 14,
    who: (member, walker, n, r) => (member.female(walker) ? remarksOf(3, Math.hypot(n, r), 9) : 0),
    play(lent, ctx, n) {
      const walker = lent.walker;
      if (walker) {
        if (n < 0.75 || n > 2.9) {
          doRemarks(lent, ctx);
          lent.act(n > 3.2 ? Pose.Nod : Pose.Stand);
        } else {
          lent.look(walker.x + Math.sin(scenesNumber3) * 30, walker.z - Math.cos(scenesNumber3) * 30);
          lent.act(Pose.Point);
        }
      }
    },
  },
  {
    line: 'say_waiting',
    lead: 0.3,
    when: (make) => make.still > 6.5 && make.still < 13 && make.road.edge >= 0 && !remarksOf3(make),
    who: (member, walker, n, r) => (member.female(walker) ? 0 : remarksOf(3, Math.hypot(n, r), 10)),
    play(lent, ctx, n) {
      doRemarks(lent, ctx);
      lent.act(n < 2.2 ? Pose.Shrug : Pose.Stand, 0.8);
    },
  },
  {
    line: 'say_pigeon',
    lead: 0.3,
    when: (e) => e.ago(e.cues.birds) > 0.9 && e.ago(e.cues.birds) < 4,
    who: (member, walker, distance, r) =>
      member.female(walker) || member.far(walker.x, walker.z) > 26 ? 0 : remarksOf2(member, walker, distance, r, 2.8),
    play(lent, t, n) {
      const birds = t.cues.birds;
      const walker = lent.walker;
      if (walker) {
        lent.look(birds.x + (birds.x - walker.x) * 2, birds.z + (birds.z - walker.z) * 2);
      }
      lent.act(n < 0 ? Pose.Stand : n < 1.3 ? Pose.Point : Pose.Shrug, 1);
    },
  },
];
const remarksList2 = [
  {
    line: 'say_taxi',
    lead: 0.7,
    when: (level) => level.road.edge >= 0 && level.v > 1.5 && level.ctx.world.graph.edges[level.road.edge].cars > 0.25,
    who(e, walker, distance, r) {
      return e.female(walker) ||
        distance < 9 ||
        distance > 30 ||
        Math.abs(r) > 12 ||
        e.under(walker.x, walker.z) !== 'walk'
        ? 0
        : remarksOf(17, distance, 14) * (e.mover(walker.x, walker.z, 40, (e) => e.kind === 'taxi') ? 1 : 0.45);
    },
    play(lent, view, n) {
      const walker = lent.walker;
      if (!walker) {
        return;
      }
      const mover = view.mover(walker.x, walker.z, 45, (e) => e.kind === 'taxi');
      if (mover) {
        lent.look(mover.x, mover.z);
        lent.faceTo(mover.x, mover.z);
      } else {
        lent.lookAway();
        lent.face(yawTo(-view.fx, -view.fz));
      }
      lent.act(n < 2.6 ? Pose.Hail : Pose.Stand);
    },
  },
  {
    line: 'say_cheese',
    lead: 0.4,
    when: (level) => level.v < 9,
    who(member, walker, distance, r) {
      return member.spots.find([ctx.deli, ctx.cart], (e) => 6 - Math.hypot(e.x - walker.x, e.z - walker.z)) &&
        !member.female(walker)
        ? 1.6 * remarksOf2(member, walker, distance, r, 3.8)
        : 0;
    },
    play(lent, plate, n) {
      const walker = lent.walker;
      if (!walker) {
        return;
      }
      const spot = plate.spots.find([ctx.deli, ctx.cart], (e) => 9 - Math.hypot(e.x - walker.x, e.z - walker.z));
      if (spot) {
        lent.faceTo(spot.x, spot.z);
        lent.look(spot.x, spot.z);
      }
      lent.act(Pose.Talk, n > 0 && n < 3.6 ? 0.8 : 0);
    },
  },
  {
    line: 'say_studio',
    passing: true,
    when: () => true,
    who(member, walker, distance, r) {
      return !member.female(walker) || !member.can(walker, 'Phone')
        ? 0
        : remarksOf2(member, walker, distance, r, 2.8) *
            (member.spots.find([ctx.home, ctx.doorman], (e) => 14 - Math.hypot(e.x - walker.x, e.z - walker.z))
              ? 1.2
              : 0.5);
    },
    play(e, t, n) {
      doRemarks2(e, n);
    },
  },
  {
    line: 'say_corner',
    passing: true,
    when: (level) => level.road.edge >= 0,
    who(member, walker, distance, r) {
      if (!member.female(walker) || !member.can(walker, 'Phone')) {
        return 0;
      }
      const edge = member.ctx.world.graph.edges[member.road.edge];
      const node = member.ctx.world.graph.nodes[edge.from];
      const node2 = member.ctx.world.graph.nodes[edge.to];
      const distance2 = Math.min(
        Math.hypot(walker.x - node.x, walker.z - node.z),
        Math.hypot(walker.x - node2.x, walker.z - node2.z),
      );
      return remarksOf2(member, walker, distance, r, 2.5) * (distance2 < 24 ? 1.3 : 0.25);
    },
    play(e, t, n) {
      doRemarks2(e, n);
    },
  },
  {
    line: 'say_hangon',
    passing: true,
    when: (level) => level.v < 7,
    who(member, walker, distance, distance2) {
      return !member.female(walker) || !member.can(walker, 'Phone') || walker.gait < 0.5 || distance < 3
        ? 0
        : member.under(walker.x, walker.z) === 'road'
          ? 2 * remarksOf(10, distance, 16) * remarksOf(0, distance2, 12)
          : 0;
    },
    play(e, t, n) {
      doRemarks2(e, n);
      if (n > 0.2 && n < 1.4) {
        e.watch();
      } else {
        e.lookAway();
      }
    },
  },
  {
    line: 'say_train',
    passing: true,
    when: () => true,
    who(member, walker, distance, r) {
      if (member.female(walker)) {
        return 0;
      }
      const company = member.company(walker, 1.7);
      return company ? remarksOf2(member, walker, distance, r, 2.7) * (company < 4 ? 1.1 : 0.6) : 0;
    },
    play(lent, list, n) {
      const walker = lent.walker;
      const walker2 = walker && list.find((e) => (e === walker ? 0 : 2.5 - Math.hypot(e.x - walker.x, e.z - walker.z)));
      if (walker2) {
        lent.look(walker2.x, walker2.z);
      }
      lent.act(Pose.Talk, n > 0 && n < 2.5 ? 0.7 : 0);
    },
  },
];
for (const list of [remarksList, remarksList2]) {
  const heard = list.filter((e) => !edmonton.leaveOut.lines.includes(e.line));
  list.splice(0, list.length, ...heard);
}
function remarksOf3(make) {
  const edge = make.ctx.world.graph.edges[make.road.edge];
  if (!edge) {
    return false;
  }
  const n = Math.sin(make.road.yaw) * make.fx - Math.cos(make.road.yaw) * make.fz > 0;
  const to = n ? edge.to : edge.from;
  return (n ? edge.length - make.road.s : make.road.s) < 22 && make.ctx.world.signals.cars(to, edge.index) !== 'go';
}
function makeRemarks(driver, lent, plate) {
  const lead = driver.lead ?? remarksNumber;
  const seconds = wordsTable[driver.line].seconds;
  let lead2 = -lead;
  let o = false;
  return {
    step(r) {
      if (!lent.walker) {
        return !lent.lost;
      }
      lead2 += r;
      driver.play(lent, plate, o ? lead2 : Math.min(lead2, -0.01));
      if (!o && lead2 >= 0) {
        if (!lent.say(driver.line)) {
          return lead2 < 0.6;
        }
        o = true;
        lead2 = 0;
      }
      return lead2 < seconds + 0.9;
    },
    end() {
      lent.act(undefined);
      lent.lookAway();
      lent.end();
    },
  };
}
export function makeRemarks2(plate) {
  const byKey = new Map();
  let n = null;
  let r = 20;
  let i = 0;
  let a = null;
  const { voice } = plate;
  const fn = (moves2) => plate.now - voice.heardAt(moves2.line) > moves.line;
  const fn2 = (t, walker) => Scenes.of(plate, walker, t.passing || walker.gait < 0.5 ? 'keep' : 'near');
  function fn3(driver) {
    const v = plate.v * (driver.lead ?? remarksNumber);
    const i = plate.find((n, index, a) => driver.who(plate, n, index - v, a));
    if (i) {
      n = makeRemarks(driver, fn2(driver, i), plate);
      return true;
    }
    return false;
  }
  const fn4 = (list) =>
    list
      .map((r) => ({
        r,
        key: voice.heard(r.line) + plate.rng() * 0.9,
      }))
      .sort((a, b) => a.key - b.key);
  return {
    get busy() {
      return n !== null;
    },
    ask(line, x, z) {
      if (wordsOf(line)) {
        a = {
          line,
          x,
          z,
          at: plate.now,
        };
      }
    },
    step(d) {
      if (n) {
        if (!n.step(d)) {
          n.end();
          n = null;
        }
        return;
      }
      const now = plate.now;
      const now2 = now - voice.endedAt;
      if (a) {
        const { line, x, z, at } = a;
        const driver = [...remarksList, ...remarksList2].find((moves) => moves.line === line);
        if (now - at > 2 || !driver) {
          a = null;
          return;
        }
        if (now2 < 0.4) {
          return;
        }
        const l = plate.find((walker) =>
          plate.female(walker) === wordsTable[line].female ? 12 - Math.hypot(walker.x - x, walker.z - z) : 0,
        );
        if (l) {
          n = makeRemarks(driver, fn2(driver, l), plate);
          a = null;
        }
      } else if (!(plate.rider.state !== 'riding' || now2 < moves.answer)) {
        for (const { r } of fn4(remarksList.filter((t) => t.when(plate)))) {
          if (
            !(
              now - (byKey.get(r.line) ?? -1000000000) < moves.cause ||
              (voice.heard(r.line) > 0 && now - voice.heardAt(r.line) < moves.line / 3)
            ) &&
            fn3(r)
          ) {
            byKey.set(r.line, now);
            return;
          }
        }
        if (!(now2 < r || plate.moved < 20 || (i -= d) > 0)) {
          i = 0.25;
          for (const { r: r2 } of fn4(remarksList2.filter((t) => fn(t) && t.when(plate)))) {
            if (fn3(r2)) {
              r = (plate.rode < moves.earlyFor ? moves.early : moves.late) * plate.between(0.8, 1.35);
              return;
            }
          }
        }
      }
    },
    drop() {
      n?.end();
      n = null;
      a = null;
    },
  };
}
