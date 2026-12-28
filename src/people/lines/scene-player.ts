// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { walker } from '../walker.ts';
import { Carried, Pose } from '../pose.ts';
import { Sheltered } from '../../world/schema.ts';
import '../../places/lookup.ts';
import { makeCabArm } from './cab-arm.ts';
import { ctx } from './places.ts';
import { Scenes, yawTo } from './scenes.ts';
import { data } from '../../places/all-data.ts';

const scenePlayerOf = (level, index) => Math.max(0, 1 - Math.abs(index - 12 - level.v * 1.9) / (8 + level.v * 1.2));
const scenePlayerOf2 = (walker) => walker.doing === Pose.Stand || walker.gait > 0.5;
const scenePlayerList = [
  {
    id: 'across',
    rest: 70,
    begin(plate) {
      if (plate.road.edge < 0) {
        return null;
      }
      const width = plate.ctx.world.graph.edges[plate.road.edge].width / 2;
      const offset = plate.road.offset;
      const r = plate.find((walker, index, a) =>
        scenePlayerOf2(walker) &&
        Math.abs(a) > 2 &&
        Math.abs(a) < width + Math.abs(offset) + 7 &&
        plate.under(walker.x, walker.z) === 'walk'
          ? scenePlayerOf(plate, index)
          : 0,
      );
      if (!r) {
        return null;
      }
      const i = Math.sign(plate.aside(r.x, r.z));
      const a = plate.find((walker, index, o) =>
        walker !== r &&
        scenePlayerOf2(walker) &&
        o * i < -2 &&
        Math.hypot(walker.x - r.x, walker.z - r.z) < width * 2 + 12 &&
        plate.under(walker.x, walker.z) === 'walk'
          ? 40 - Math.hypot(walker.x - r.x, walker.z - r.z)
          : 0,
      );
      if (!a) {
        return null;
      }
      const o = Scenes.of(plate, r);
      const s = Scenes.of(plate, a);
      return makeScenePlayer([o, s], (e) => {
        o.faceTo(a.x, a.z);
        o.look(a.x, a.z);
        o.act(e > 0.15 && e < 2.6 ? Pose.Wave : e > 4.4 && e < 5.2 ? Pose.Nod : Pose.Stand);
        if (e > 0.9) {
          s.look(r.x, r.z);
          s.faceTo(r.x, r.z);
          s.act(e > 1.4 && e < 4 ? Pose.Wave : Pose.Stand);
        }
        return e < 5.4;
      });
    },
  },
  {
    id: 'bus',
    rest: 60,
    begin(e) {
      const spot = e.spots.find([ctx.bus], (t) => {
        const ahead = e.ahead(t.x, t.z);
        return ahead > 8 &&
          ahead < 55 &&
          Math.abs(e.aside(t.x, t.z)) < 22 &&
          e.mover(t.x, t.z, 14, (e) => e.kind === 'bus' && e.speed < 1.2)
          ? 60 - ahead
          : 0;
      });
      const spot2 =
        spot &&
        e.find((walker) => {
          const distance = Math.hypot(walker.x - spot.x, walker.z - spot.z);
          return walker.gait > 0.5 && distance > 10 && distance < 26 && e.open(walker.x, walker.z, spot.x, spot.z)
            ? 30 - distance
            : 0;
        });
      if (!spot || !spot2) {
        return null;
      }
      const patch = Scenes.of(e, spot2);
      return makeScenePlayer([patch], (e) => {
        patch.go(spot.x, spot.z, 3.4);
        patch.look(spot.x, spot.z);
        patch.act(e > 0.6 && e < 3 ? Pose.Hail : undefined);
        return e < 11 && patch.away(spot.x, spot.z) > 1.3;
      });
    },
  },
  {
    id: 'picture',
    rest: 80,
    begin(plate) {
      const t = scenePlayerOf4(plate, 220);
      const n =
        t &&
        plate.find((walker, index, r) =>
          scenePlayerOf2(walker) &&
          Math.abs(r) < 16 &&
          scenePlayerOf(plate, index) > 0 &&
          plate.under(walker.x, walker.z) !== 'road' &&
          plate.company(walker, 2.2) > 0
            ? scenePlayerOf(plate, index)
            : 0,
        );
      const r =
        n &&
        plate.find((walker) =>
          walker !== n && scenePlayerOf2(walker) ? 2.6 - Math.hypot(walker.x - n.x, walker.z - n.z) : 0,
        );
      if (!t || !n || !r) {
        return null;
      }
      const x = t.x - r.x;
      const z = t.z - r.z;
      const distance = Math.hypot(x, z);
      const x2 = r.x - (x / distance) * 2.7;
      const z2 = r.z - (z / distance) * 2.7;
      if (!plate.open(n.x, n.z, x2, z2) || plate.under(x2, z2) === 'road') {
        return null;
      }
      const patch = Scenes.of(plate, n);
      const u = Scenes.of(plate, r);
      let d = 0;
      return makeScenePlayer([patch, u], (e, t) => {
        patch.go(x2, z2, 1.2);
        patch.face(yawTo(r.x - x2, r.z - z2));
        u.faceTo(x2, z2);
        u.look(x2, z2);
        if (patch.away(x2, z2) < 0.4) {
          d += t;
          patch.look(r.x, r.z);
          patch.act(Pose.Film);
          u.act(d > 1 && d < 3.4 ? Pose.Wave : Pose.Stand);
        }
        return e < 14 && d < 5;
      });
    },
  },
  {
    id: 'look',
    rest: 55,
    begin(plate) {
      const t = scenePlayerOf4(plate, 600);
      const n =
        t &&
        plate.find((walker, index, r) =>
          scenePlayerOf2(walker) &&
          Math.abs(r) < 15 &&
          scenePlayerOf(plate, index) > 0 &&
          plate.under(walker.x, walker.z) !== 'road'
            ? scenePlayerOf(plate, index) + (plate.company(walker, 1.8) ? 0.5 : 0)
            : 0,
        );
      if (!t || !n) {
        return null;
      }
      const r = plate.find((walker) =>
        walker !== n && scenePlayerOf2(walker) ? 2 - Math.hypot(walker.x - n.x, walker.z - n.z) : 0,
      );
      const list = [Scenes.of(plate, n)];
      if (r) {
        list.push(Scenes.of(plate, r));
      }
      return makeScenePlayer(list, (e) => {
        list.forEach((n, index) => {
          if (e > index * 0.9) {
            n.look(t.x, t.z);
            n.faceTo(t.x, t.z);
          }
        });
        list[0].act(e > 0.6 && e < 3.2 ? Pose.Point : Pose.Stand);
        return e < 5;
      });
    },
  },
  {
    id: 'wrong way',
    rest: 90,
    begin(plate) {
      const t = plate.find((walker, index, r) =>
        walker.gait < 0.5 || scenePlayerOf(plate, index) <= 0 || Math.abs(r) > 18 || plate.company(walker, 2) > 0
          ? 0
          : plate.spots.find([ctx.subway], (e) => 16 - Math.hypot(e.x - walker.x, e.z - walker.z))
            ? scenePlayerOf(plate, index)
            : 0,
      );
      if (!t) {
        return null;
      }
      const voice = Scenes.of(plate, t);
      const yaw = t.yaw + Math.PI;
      const x = t.x + Math.sin(yaw) * 7;
      const z = t.z - Math.cos(yaw) * 7;
      if (plate.open(t.x, t.z, x, z)) {
        return makeScenePlayer([voice], (e) => {
          if (e < 2.2) {
            voice.stay();
            voice.act(Pose.Phone);
          } else if (e < 3.4) {
            voice.act(Pose.Stand);
            voice.look(t.x + Math.sin(yaw) * 40, t.z - Math.cos(yaw) * 40);
          } else {
            voice.act(undefined);
            voice.go(x, z, 1.7);
            voice.face(yaw);
          }
          return e < 9 && (e < 3.5 || voice.away(x, z) > 0.6);
        });
      }
      voice.end();
      return null;
    },
  },
  {
    id: 'dogs',
    rest: 60,
    begin(plate) {
      const t = plate.find((walker, index, r) =>
        walker.with & Carried.Dog && walker.gait > 0.5 && Math.abs(r) < 16 ? scenePlayerOf(plate, index) : 0,
      );
      const n =
        t &&
        plate.find((walker) =>
          walker !== t && walker.with & Carried.Dog && walker.gait > 0.5
            ? 9 - Math.hypot(walker.x - t.x, walker.z - t.z)
            : 0,
        );
      if (!t || !n) {
        return null;
      }
      const r = (t.x + n.x) / 2;
      const i = (t.z + n.z) / 2;
      const distance = Math.hypot(n.x - t.x, n.z - t.z) || 1;
      const dx = (n.x - t.x) / distance;
      const dz = (n.z - t.z) / distance;
      const out = Scenes.of(plate, t);
      const out2 = Scenes.of(plate, n);
      return makeScenePlayer([out, out2], (e) => {
        out.go(r - dx * 0.95, i - dz * 0.95, 1.1);
        out2.go(r + dx * 0.95, i + dz * 0.95, 1.1);
        out.face(yawTo(dx, dz));
        out2.face(yawTo(-dx, -dz));
        out.look(n.x, n.z);
        out2.look(t.x, t.z);
        out.act(e > 3 && e < 6 ? Pose.Talk : Pose.Stand, 0.5);
        out2.act(e > 5.5 ? Pose.Nod : Pose.Stand);
        return e < 8;
      });
    },
  },
  {
    id: 'seated',
    rest: 40,
    begin(e) {
      const t = e.find((spot, index, r) =>
        spot.doing === Pose.Sit && index > 4 + e.v * 0.6 && Math.abs(r) < 9 ? Math.max(0, 26 + e.v - index) : 0,
      );
      if (!t) {
        return null;
      }
      const n = Scenes.of(e, t, 'keep');
      return makeScenePlayer([n], (e) => {
        n.watch();
        n.act(e > 0.3 && e < 1.5 ? Pose.Wave : undefined);
        return e < 2.4;
      });
    },
  },
  {
    id: 'thanks',
    rest: 14,
    begin(e) {
      if (e.v > 2.2 || e.rode < 4) {
        return null;
      }
      const t = e.find((walker, index, r) =>
        walker.gait > 0.5 && index > 1.5 && index < 9 && Math.abs(r) < 4 && e.under(walker.x, walker.z) === 'road'
          ? 10 - index
          : 0,
      );
      if (!t) {
        return null;
      }
      const n = Scenes.of(e, t, 'keep');
      const chance = e.chance(0.6);
      return makeScenePlayer([n], (e) => {
        n.watch();
        n.act(e < 1.4 ? (chance ? Pose.Wave : Pose.Nod) : undefined);
        return e < 1.8;
      });
    },
  },
];
let scenePlayerValue = null;
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const scenePlayerTable = {
  id: '',
  at: -1,
};
function makeScenePlayer(list, fn) {
  let n = 0;
  return {
    step(r) {
      for (const t of list) {
        if (t.lost) {
          return false;
        }
      }
      if (list.some((lent) => !lent.walker)) {
        return true;
      }
      n += r;
      return fn(n, r);
    },
    end() {
      for (const skin of list) {
        skin.act(undefined);
        skin.lookAway();
        skin.end();
      }
    },
  };
}
function scenePlayerOf3(stage) {
  const { places } = stage.ctx.world.data.city.t;
  const list = [];
  for (const e of data) {
    for (const landmark of e.landmarks ?? []) {
      if (landmark.height > 22) {
        list.push({
          x: landmark.x,
          z: landmark.z,
          deep: landmark.radius,
          up: landmark.height * 0.75,
        });
      }
    }
  }
  for (let i = 0; i < places.rows; i++) {
    if (places.kind[i] === Sheltered.Landmark) {
      const x = places.xz[2 * i] / 100;
      const z = places.xz[2 * i + 1] / 100;
      if (!list.some((e) => Math.hypot(e.x - x, e.z - z) < 60)) {
        list.push({
          x,
          z,
          deep: 40,
          up: 30,
        });
      }
    }
  }
  return list;
}
function scenePlayerOf4(level, t) {
  const { world } = level.ctx;
  const { at } = level.rider;
  let i = null;
  let a = t;
  for (const t of (scenePlayerValue ??= scenePlayerOf3(level))) {
    const o = level.far(t.x, t.z);
    if (!(o >= a || o < t.deep + 12 || level.ahead(t.x, t.z) < 0)) {
      vector3.set(at.x, at.y + 1.7, at.z);
      vector3_2.set(t.x, world.groundY(t.x, t.z) + t.up, t.z);
      if (!(world.sees(vector3, vector3_2) * o < o - t.deep - 10)) {
        a = o;
        i = t;
      }
    }
  }
  return i;
}
function makeScenePlayer2(plate) {
  const byKey = new Map();
  let n = 0;
  const fn = (e) => (e.kind === ctx.doorman ? 4 : 2);
  const fn2 = (e) =>
    e.kind === ctx.doorman ||
    ((e.kind === ctx.shop || e.kind === ctx.deli) &&
      Math.abs(Math.sin(e.x * 12.99 + e.z * 78.23) * 43758.5) % 1 < 0.16);
  return {
    step(a) {
      const at = plate.rider.at;
      for (const [n, walker] of byKey) {
        const walker2 = walker.actor.walker;
        const s = plate.far(walker.spot.x, walker.spot.z);
        if (walker.actor.lost || s > 130 || (plate.rider.state === 'above' && s > 95)) {
          walker.actor.end();
          byKey.delete(n);
          continue;
        }
        if (!walker2) {
          continue;
        }
        walker.since += a;
        const ahead = plate.ahead(walker2.x, walker2.z);
        if (s < 15 && ahead > -1.5 && plate.v > 0.5 && plate.now - walker.greeted > 50) {
          walker.greeted = plate.now;
          walker.wave = plate.ago(plate.cues.bell) < 4 || plate.chance(0.25);
        }
        const now = plate.now - walker.greeted;
        if (now < 2.6) {
          walker.actor.look(at.x, at.z);
          walker.actor.act(
            now > 0.25 && now < (walker.wave ? 1.9 : 1.25) ? (walker.wave ? Pose.Wave : Pose.Nod) : Pose.Stand,
          );
          continue;
        }
        const sin = Math.sin(walker.since * 0.23 + walker.spot.x) * 1.1;
        walker.actor.look(
          walker2.x + Math.sin(walker.spot.yaw + sin) * 12,
          walker2.z - Math.cos(walker.spot.yaw + sin) * 12,
        );
        walker.actor.act(Pose.Stand);
      }
      if ((n -= a) > 0) {
        return;
      }
      n = 0.7;
      const spot = plate.spots.find([ctx.doorman, ctx.shop, ctx.deli], (n) => {
        if (byKey.has(n.key) || !fn2(n)) {
          return 0;
        }
        const r = plate.far(n.x, n.z);
        const position = plate.ctx.camera.position;
        return plate.rider.state !== 'above' &&
          r < 48 &&
          (n.x - position.x) * plate.fx + (n.z - position.z) * plate.fz > -3
          ? 0
          : 95 - r;
      });
      if (!spot) {
        return;
      }
      let c = 0;
      for (const walker of byKey.values()) {
        if ((walker.spot.kind === ctx.doorman) == (spot.kind === ctx.doorman)) {
          c++;
        }
      }
      if (c >= fn(spot)) {
        return;
      }
      const sin = Math.sin(spot.yaw);
      const cos = -Math.cos(spot.yaw);
      const d = Math.min(1.5, spot.wide / 2 - 0.2) * ((spot.x * 7) % 1 < 0.5 ? 1 : -1);
      const y = spot.x + sin * 0.75 - cos * d;
      const z = spot.z + cos * 0.75 + sin * d;
      if (!plate.clear(y, z)) {
        return;
      }
      const actor = Scenes.at(plate, y, z, spot.yaw, {
        doing: Pose.Stand,
        reach: 0.5,
        ...(spot.kind === ctx.doorman
          ? {
              female: false,
              body: walker.body,
              seed: walker.seeds[Math.floor(plate.rng() * walker.seeds.length)],
            }
          : {}),
      });
      byKey.set(spot.key, {
        spot,
        actor,
        greeted: -1000000000,
        since: 0,
        wave: false,
      });
    },
    drop() {
      for (const stage of byKey.values()) {
        stage.actor.end();
      }
      byKey.clear();
    },
  };
}
export function makeScenePlayer3(plate) {
  const awning = makeCabArm(plate);
  const awning2 = makeScenePlayer2(plate);
  const byKey = new Map();
  const list = [];
  const option = plate.ctx.options.get('scene');
  let now = 6;
  let s = 0;
  let c = -1;
  let l = {
    x: 0,
    y: 0,
    z: 0,
  };
  let now2 = -1000000000;
  let now3 = -40;
  let now4 = -1000000000;
  return {
    step(u, f = false) {
      for (let count = list.length - 1; count >= 0; count--) {
        if (!list[count].step(u)) {
          list[count].end();
          list.splice(count, 1);
        }
      }
      awning2.step(u);
      if (c > 0 && (c -= u) <= 0) {
        plate.ctx.bus.send('sound', {
          clip: 'bell_1',
          ...l,
          level: 0.6,
        });
      }
      if (
        plate.rider.state !== 'riding' ||
        (s -= u) > 0 ||
        ((s = 0.4),
        plate.now - now3 > 45 && plate.rode > 8 && awning.offer() && (now3 = plate.now),
        f || plate.now < now || list.length > 1)
      ) {
        return;
      }
      const list2 = scenePlayerList.filter(
        (buildings) =>
          plate.now - (byKey.get(buildings.id) ?? -1000000000) > buildings.rest && (!option || option === buildings.id),
      );
      if (!list2.length) {
        return;
      }
      let stream = list2[0];
      let begin = null;
      for (let t = Math.floor(plate.rng() * list2.length), n = 0; n < list2.length && !begin; n++) {
        stream = list2[(t + n) % list2.length];
        begin = stream.begin(plate);
      }
      if (begin) {
        list.push(begin);
        scenePlayerTable.id = stream.id;
        scenePlayerTable.at = plate.now;
        byKey.set(stream.id, plate.now);
        now = plate.now + (option ? 3 : plate.between(7, 16));
      }
    },
    bell() {
      if (plate.now - now2 < 22) {
        return;
      }
      const mover = plate.mover(plate.rider.at.x, plate.rider.at.z, 26, (e) => e.kind === 'cyclist');
      if (mover) {
        now2 = plate.now;
        c = plate.between(0.45, 0.85);
        l = {
          x: mover.x,
          y: mover.y + 1,
          z: mover.z,
        };
      }
    },
    trick() {
      const at = plate.rider.at;
      let n = 0;
      for (const walker of plate.crowd.walkers) {
        if (walker.here && plate.far(walker.x, walker.z) < 18) {
          n++;
        }
      }
      if (!(n < 4 || plate.now - now4 < 25)) {
        now4 = plate.now;
        plate.ctx.bus.send('sound', {
          clip: 'applause',
          x: at.x + plate.fx * 6,
          y: at.y + 1.4,
          z: at.z + plate.fz * 6,
          level: 0.12 + 0.02 * Math.min(10, n),
        });
      }
    },
    frame(e) {
      awning.frame(e);
    },
    drop() {
      for (const skin of list) {
        skin.end();
      }
      list.length = 0;
      awning2.drop();
      awning.drop();
      c = -1;
    },
  };
}
