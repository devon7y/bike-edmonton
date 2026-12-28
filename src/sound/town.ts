// @ts-nocheck
import { lookupOf8 } from '../places/lookup.ts';
import { Talk } from './talk.ts';
import { clamp, gainOf, mathsOf } from './maths.ts';
import { SoundSource } from './sources.ts';
import { passing } from '../spans/elsewhere/system.ts';
import { Voice } from './voice.ts';

const townTable = {
  [SoundSource.Fan]: {
    clip: 'fan',
    level: -45,
    reach: 26,
  },
  [SoundSource.Fountain]: {
    clip: 'fountain',
    level: -32,
    reach: 70,
  },
  [SoundSource.Steam]: {
    clip: 'steam',
    level: -42,
    reach: 30,
  },
  [SoundSource.Cart]: {
    clip: 'fry',
    level: -43,
    reach: 20,
  },
  [SoundSource.Dryer]: {
    clip: 'dryer',
    level: -46,
    reach: 16,
  },
};
const townNumber = 5;
const townNumber2 = 2.5;
const townOf = (sky, t, n) => +(sky.hour >= t && sky.hour < n);
const townList = [
  {
    clips: ['horn.far.0', 'horn.far.1', 'horn.far.2', 'horn.far.3', 'horn.far.4', 'horn.far.5'],
    every: 6,
    level: -13,
    from: 70,
    to: 240,
    wake: 1.6,
    when: (state) => (0.25 + 1.3 * state.cars) * (1 - 0.6 * state.park) * (1 - 0.45 * state.night),
  },
  {
    clips: ['reversing'],
    every: 150,
    level: -24,
    from: 50,
    to: 120,
    wake: 1.3,
    when: (state) => townOf(state, 6, 19) * state.low,
  },
  {
    clips: ['tailgate'],
    every: 75,
    level: -18,
    from: 35,
    to: 130,
    wake: 1.5,
    when: (state) => townOf(state, 6, 20) * state.low * (1 - state.park),
  },
  {
    clips: ['airbrake'],
    every: 45,
    level: -24,
    from: 40,
    to: 130,
    wake: 1.3,
    when: (signals) => signals.cars * signals.low,
  },
  {
    clips: ['car.door'],
    every: 40,
    level: -31,
    from: 12,
    to: 45,
    when: (state) => (1 - state.park) * state.low,
  },
  {
    clips: ['bark.far'],
    every: 70,
    level: -28,
    from: 30,
    to: 110,
    hidden: 1,
    when: (state) => (0.4 + state.park + 0.5 * (1 - state.cars)) * state.low,
  },
  {
    clips: ['church.far', 'church'],
    every: 260,
    level: -17,
    from: 140,
    to: 330,
    up: 30,
    hidden: 0.6,
    wake: 1.6,
    when: (state) => townOf(state, 8, 20),
  },
  {
    clips: ['ferry.far', 'ferry'],
    every: 90,
    level: -10,
    from: 250,
    to: 700,
    wake: 1.4,
    hidden: 0.5,
    when: (e) => mathsOf(e.shore, 650, 100),
  },
  {
    clips: ['gull.0', 'gull.1'],
    every: 16,
    level: -30,
    from: 15,
    to: 70,
    up: 16,
    hidden: 0,
    when: (sky) => mathsOf(sky.shore, 130, 30) * (1 - sky.night),
  },
  {
    clips: ['copter'],
    every: 170,
    level: -19,
    from: 220,
    to: 420,
    up: 190,
    hidden: 0,
    wake: 0.7,
    when: (sky) => 1 - 0.7 * sky.night,
  },
  {
    clips: ['coo'],
    every: 30,
    level: -41,
    from: 5,
    to: 18,
    when: (state) => (state.park * 1.2 + 0.35 * state.feet) * (1 - state.night) * state.low,
  },
  {
    clips: ['wings'],
    every: 50,
    level: -36,
    from: 5,
    to: 20,
    up: 4,
    when: (state) => (0.4 + state.park) * (1 - state.night) * state.low,
  },
  {
    clips: ['bus.kneel'],
    every: 120,
    level: -31,
    from: 35,
    to: 90,
    when: (signals) => signals.cars * signals.low,
  },
  {
    clips: ['manhole.0', 'manhole.1', 'plate.0', 'plate.1', 'plate.2'],
    every: 24,
    level: -27,
    from: 35,
    to: 120,
    wake: 1.2,
    when: (signals) => signals.cars * signals.low,
  },
  {
    clips: ['train.brake'],
    every: 130,
    level: -41,
    from: 15,
    to: 40,
    hidden: 1,
    when: (state) => state.cars * state.low * (1 - state.park),
  },
];
export class Town {
  beds = new Map();
  tiles = new Map();
  slots = [];
  state = {
    cars: 0.4,
    feet: 0.4,
    park: 0,
    shore: 10000,
    trees: 0,
    night: 0,
    hour: 14,
    height: 2,
    low: 1,
  };
  on = {
    edge: -1,
    s: 0,
    offset: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    distance: 0,
  };
  coast = new Float32Array();
  rails = new Float32Array();
  rail;
  people = 0;
  more = new Map();
  asked = null;
  mood = null;
  crowd = 1;
  traffic = 1;
  train = 20;
  below = 8;
  drill = 6;
  ac;
  bank;
  to;
  shots;
  random;
  constructor(ac, bank, to, shots, random) {
    this.ac = ac;
    this.bank = bank;
    this.to = to;
    this.shots = shots;
    this.random = random;
    this.rail = {
      voice: new Voice(ac, to, true),
      roll: null,
      pass: null,
      gain: 0,
      speed: 0,
    };
    this.rail.voice.level = -17;
    this.rail.voice.near = 7;
    this.rail.voice.wake = 1.3;
    for (let i = 0; i < townNumber; i++) {
      const voice = new Voice(ac, to, false);
      voice.wake = 0.3;
      this.slots.push({
        voice,
        node: null,
        kind: -1,
        strong: 1,
        id: 0,
      });
    }
  }
  bed(e, t, n) {
    let bed = this.beds.get(e);
    if (!bed) {
      if (t < -70) {
        return;
      }
      this.beds.set(e, (bed = new Talk(this.ac, this.bank, e, this.to.dry, this.random)));
    }
    bed.set(t + townNumber2 + 3 * (this.more.get(e) ?? 0), n);
  }
  learn(ctx) {
    const { coast, coastPoints, decks, deckPoints } = ctx.world.data.city.t;
    const a = [];
    const o = [];
    for (let i = 0; i < coast.rows; i++) {
      for (let r = coast.point[i] + 1; r < coast.point[i + 1]; r++) {
        doTown(
          a,
          coastPoints.xz[2 * r - 2],
          coastPoints.xz[2 * r - 1],
          coastPoints.xz[2 * r],
          coastPoints.xz[2 * r + 1],
          30,
        );
      }
    }
    this.coast = Float32Array.from(a);
    this.rails = Float32Array.from(o);
  }
  tile(tile, t) {
    const n = tile.tx + ',' + tile.tz;
    const r = t ? tile.kept.sound?.find((e) => e instanceof Float32Array) : undefined;
    if (r) {
      this.tiles.set(n, r);
    } else {
      this.tiles.delete(n);
    }
  }
  count(list, t, n) {
    let r = 0;
    for (let i = 0; i < t; i++) {
      const t = list[i];
      const distance = Math.hypot(t.x - n.x, t.z - n.z);
      if (t.kind === 'person') {
        r += 1 / (1 + (distance / 12) ** 2);
      }
    }
    this.people += (r - this.people) * 0.2;
  }
  settle(ctx, sky) {
    const state = this.state;
    const graph = ctx.world.graph;
    const footing = ctx.rider.footing;
    const edge = graph.nearest(sky.x, sky.z, 90, this.on) ? graph.edges[this.on.edge] : null;
    const extra = lookupOf8(sky.x, sky.z);
    this.mood = extra?.mood?.sounds ?? null;
    this.crowd = extra?.mood?.crowd ?? 1;
    this.traffic = extra?.mood?.traffic ?? 1;
    if (this.asked !== this.mood) {
      this.asked = this.mood;
      this.more.clear();
      for (const e in this.mood ?? {}) {
        this.more.set(this.bank.name(e), clamp(this.mood[e]));
      }
    }
    const s = edge ? 1 - 0.75 * mathsOf(this.on.distance - edge.width / 2, 6, 60) : 0.15;
    const fn = (e, t) => {
      state[e] += (t - state[e]) * 0.3;
    };
    fn('cars', clamp((edge ? edge.cars : 0) * s * (0.6 + 0.4 * this.traffic)));
    fn('feet', clamp((edge ? edge.feet : 0.2) * this.crowd));
    fn(
      'park',
      footing.kind === 'park' || footing.kind === 'grass' || footing.kind === 'path'
        ? 1
        : /^park-/.test(extra?.id ?? '')
          ? 0.8
          : 0,
    );
    state.night = sky.night;
    state.hour = ctx.sky.hour;
    state.height = sky.height;
    state.low = Math.exp(-Math.max(0, sky.height - 6) / 35);
    state.shore = shoreOf(this.coast, sky.x, sky.z);
    fn('trees', this.stand(sky));
    const l = mathsOf(sky.height, 10, 55) * Math.exp(-Math.max(0, sky.height - 150) / 520);
    const u = mathsOf(state.cars, 0.2, 0.75);
    const fn2 = (e, t) => (t < 0.004 ? -99 : e + 20 * Math.log10(t));
    const f = 3.5 * sky.night;
    const p = mathsOf(state.feet, 0.75, 1.3) * mathsOf(this.crowd, 1.2, 1.7);
    this.bed('far', -43 + 2 * sky.night + 8 * l - 3 * u * state.low);
    this.bed('avenue', fn2(-30 - f, u * state.low * (1 - 0.5 * p)));
    this.bed('side', fn2(-36 - f, (1 - 0.75 * u) * state.low * (1 - 0.4 * state.park)));
    this.bed('square', fn2(-31 - f, p * state.low));
    this.bed('roofs', fn2(-31 - f, l));
    this.bed(
      'people',
      fn2(-35, clamp(0.1 * Math.sqrt(this.people) + 0.12 * state.feet * (1 - 0.8 * sky.night) + 0.3 * p) * state.low),
    );
    this.bed(
      'sparrows',
      fn2(
        -41,
        (1 - sky.night) *
          clamp(0.4 * (this.more.get('sparrows') ?? 0) + 0.65 * state.park + 0.35 * state.trees * (1 - 0.7 * u)) *
          state.low,
      ),
    );
    this.bed(
      'leaves',
      fn2(
        -42,
        clamp(0.3 * (this.more.get('leaves') ?? 0) + 0.5 * state.park + 0.5 * state.trees) *
          clamp(0.35 + ctx.sky.wind.length() / 8) *
          state.low,
      ),
    );
    this.bed(
      'river',
      fn2(
        -36,
        Math.max(mathsOf(state.shore, 70, 4), 0.3 * (this.more.get('river') ?? 0)) *
          Math.exp(-Math.max(0, sky.height - 4) / 25),
      ),
    );
    if (this.more.has('tables')) {
      this.bed('tables', fn2(-40, this.more.get('tables') * state.low));
    } else {
      this.beds.get('tables')?.set(-99);
    }
  }
  stand(e) {
    let t = 0;
    const list = [];
    for (const value of this.tiles.values()) {
      for (let i = 0; i < value.length; i += 5) {
        const kind = value[i];
        const x = value[i + 1];
        const z = value[i + 3];
        const distance = Math.hypot(x - e.x, z - e.z);
        if (kind === SoundSource.Tree) {
          if (distance < 48) {
            t += value[i + 4] * (1 - distance / 48);
          }
          continue;
        }
        const l = townTable[kind];
        if (!(!l || distance > l.reach)) {
          list.push({
            kind,
            x,
            y: value[i + 2],
            z,
            strong: value[i + 4],
            id: x * 8191 + z,
            loud: l.level - 20 * Math.log10(Math.max(2, distance)),
          });
        }
      }
    }
    list.sort((a, b) => b.loud - a.loud);
    list.length = Math.min(list.length, townNumber);
    for (const slot of this.slots) {
      if (slot.kind >= 0 && !list.some((buildings) => buildings.id === slot.id)) {
        const node = slot.node;
        slot.kind = -1;
        slot.node = null;
        slot.voice.hush(0.3);
        if (node) {
          node.stop(this.ac.currentTime + 1.5);
          node.onended = () => node.disconnect();
        }
      }
    }
    for (const e of list) {
      if (this.slots.some((slot) => slot.id === e.id && slot.kind >= 0)) {
        continue;
      }
      const slot = this.slots.find((slot) => slot.kind < 0);
      const n = townTable[e.kind];
      if (!slot) {
        break;
      }
      const node = this.bank.round(n.clip, this.random);
      if (node) {
        node.playbackRate.value = (n.rate ?? 1) * (0.92 + 0.16 * this.random());
        node.connect(slot.voice.input);
        slot.node = node;
        slot.kind = e.kind;
        slot.id = e.id;
        slot.strong = e.strong;
        slot.voice.x = e.x;
        slot.voice.y = e.y;
        slot.voice.z = e.z;
        slot.voice.level = n.level;
        slot.voice.near = 1.5;
      }
    }
    return clamp(t / 1.6);
  }
  update(e, ctx, n) {
    for (const slot of this.slots) {
      if (slot.kind >= 0) {
        const t = townTable[slot.kind];
        const r = 1 - mathsOf(Math.hypot(slot.voice.x - n.x, slot.voice.z - n.z), t.reach * 0.55, t.reach);
        this.bank.touch(t.clip);
        slot.voice.aim(n, 0, 0, r * slot.strong * gainOf(-(this.bank.clip(t.clip)?.lufs ?? -26)));
      }
    }
    const state = this.state;
    for (const t of townList) {
      const when = t.when(state);
      if (!(when <= 0 || this.random() > (e * when) / t.every)) {
        this.somewhere(townOf2(t.clips, this.random), t, n);
      }
    }
    if (this.mood) {
      for (const t in this.mood) {
        const name = this.bank.name(t);
        const clip = this.bank.clip(name);
        if (clip && !clip.bed && this.random() < (e / 22) * this.mood[t]) {
          this.shots.play(name, n.x + 50 * (this.random() - 0.5), n.y + 4, n.z + 50 * (this.random() - 0.5), {
            level: -30,
            for: clip.loop ? 6 : undefined,
          });
        }
      }
    }
    this.tracks(e, n);
    this.overhead(e, n);
    this.works(e, n, ctx.sky.hour);
  }
  somewhere(e, voice, n) {
    const r = this.random() * Math.PI * 2;
    const from = voice.from + (voice.to - voice.from) * this.random();
    const a =
      this.on.edge >= 0 && voice.from > 30 && this.random() < 0.6
        ? this.on.yaw + (this.random() < 0.5 ? 0 : Math.PI) + 0.3 * (this.random() - 0.5)
        : r;
    this.shots.play(
      e,
      n.x + Math.sin(a) * from,
      (voice.up ?? 1.5) + n.y - Math.min(n.height, 120),
      n.z - Math.cos(a) * from,
      {
        level: voice.level,
        wake: voice.wake,
        hidden: voice.hidden,
        rate: 0.94 + 0.12 * this.random(),
        near: 4,
      },
    );
  }
  tracks(e, t) {
    this.below -= e;
    this.train -= e;
    if (this.below <= 0) {
      this.below = 1.5;
      let distance = 24;
      let value = null;
      let r = 0;
      for (const value2 of this.tiles.values()) {
        for (let i = 0; i < value2.length; i += 5) {
          if (value2[i] === SoundSource.Grate) {
            const distance2 = Math.hypot(value2[i + 1] - t.x, value2[i + 3] - t.z);
            if (distance2 < distance) {
              distance = distance2;
              value = value2;
              r = i;
            }
          }
        }
      }
      if (value && t.height < 12) {
        this.below = 38 + 50 * this.random();
        this.shots.play('subway.under', value[r + 1], value[r + 2] - 3, value[r + 3], {
          level: -30,
          near: 4,
          hidden: 0,
          wake: 0.4,
          rate: 0.92 + 0.16 * this.random(),
        });
        if (this.random() < 0.4) {
          this.shots.play('train.brake', value[r + 1], value[r + 2] - 3, value[r + 3], {
            level: -42,
            near: 4,
            hidden: 1,
            after: 9,
          });
        }
      }
    }
    if (this.train <= 0 && this.rails.length) {
      this.train = 3;
      const shore = shoreOf(this.rails, t.x, t.z);
      const n = townNumber3;
      if (shore < 90) {
        this.train = 55 + 70 * this.random();
        const e = n + 2 < this.rails.length ? n + 2 : n - 2;
        const distance = Math.hypot(this.rails[e] - this.rails[n], this.rails[e + 1] - this.rails[n + 1]) || 1;
        const i = this.random() < 0.5 ? 11 : -11;
        const vx = ((this.rails[e] - this.rails[n]) / distance) * i;
        const vz = ((this.rails[e + 1] - this.rails[n + 1]) / distance) * i;
        this.shots.play('train.over', this.rails[n] - vx * 4.5, t.y + 8, this.rails[n + 1] - vz * 4.5, {
          level: -20,
          near: 9,
          hidden: 0,
          vx,
          vz,
          wake: 1.2,
          first: true,
        });
      }
    }
  }
  overhead(e, t) {
    const rail = this.rail;
    const voice = rail.voice;
    const currentTime = this.ac.currentTime;
    const a = passing.distance < 170;
    const speed = Math.hypot(passing.vx, passing.vz);
    if (!a) {
      if (rail.roll) {
        voice.hush(0.4);
        for (const node of [rail.roll, rail.pass]) {
          if (node) {
            node.stop(currentTime + 2);
            node.onended = () => node.disconnect();
          }
        }
        rail.roll = rail.pass = null;
        rail.gain = 0;
      }
      return;
    }
    if (!rail.roll) {
      rail.roll = this.bank.round('train.roll', this.random);
      rail.pass = this.bank.round('train.pass', this.random);
      if (!rail.roll) {
        return;
      }
      rail.roll.connect(voice.input);
      rail.pass?.connect(voice.input);
      rail.speed = speed;
    }
    this.bank.touch('train.roll');
    this.bank.touch('train.pass');
    if (rail.speed > 3 && speed < rail.speed - 0.5 * e && speed < 3 && passing.distance < 90) {
      this.shots.play('train.brake', passing.x, passing.y, passing.z, {
        level: -27,
        near: 8,
      });
    }
    rail.speed = speed;
    const s = speed < 0.3 ? 0 : clamp(speed / 12, 0.05, 1.3) ** 1.2 * mathsOf(passing.distance, 170, 100);
    rail.gain += (s - rail.gain) * Math.min(1, e * 3);
    voice.x = passing.x;
    voice.y = passing.y;
    voice.z = passing.z;
    voice.hidden = 0;
    voice.aim(t, passing.vx, passing.vz, rail.gain * gainOf(26) * 0.7);
    for (const bufferSource of [rail.roll, rail.pass]) {
      bufferSource?.playbackRate.setTargetAtTime(clamp(0.45 + speed / 20, 0.4, 1.3) * voice.shift, currentTime, 0.2);
    }
  }
  works(e, t, n) {
    this.drill -= e;
    if (this.drill > 0 || ((this.drill = 2), n < 7.5 || n > 18)) {
      return;
    }
    let distance = 110;
    let value = null;
    let a = 0;
    for (const value2 of this.tiles.values()) {
      for (let i = 0; i < value2.length; i += 5) {
        if (value2[i] === SoundSource.Works) {
          const distance2 = Math.hypot(value2[i + 1] - t.x, value2[i + 3] - t.z);
          if (distance2 > 22 && distance2 < distance) {
            distance = distance2;
            value = value2;
            a = i;
          }
        }
      }
    }
    if (!value) {
      return;
    }
    const o = Math.abs(Math.round(value[a + 1] * 7 + value[a + 3] * 3)) % 3;
    const random = this.random();
    this.drill = 5 + 22 * this.random();
    if (o === 0) {
      this.shots.play('jackhammer', value[a + 1], value[a + 2], value[a + 3], {
        level: -20,
        near: 8,
        for: 1.5 + 5 * random,
        wake: 1.3,
      });
    } else if (o === 1) {
      this.shots.play('saw', value[a + 1], value[a + 2], value[a + 3], {
        level: -27,
        near: 8,
        for: 1 + 2.5 * random,
        rate: 1.05 + 0.2 * random,
        wake: 1.2,
      });
    } else {
      this.shots.play('hammer', value[a + 1], value[a + 2], value[a + 3], {
        level: -23,
        near: 8,
        wake: 1.4,
        rate: 0.9 + 0.2 * random,
      });
    }
  }
  get busy() {
    return this.state.cars;
  }
  get now() {
    return {
      ...this.state,
      people: this.people,
    };
  }
}
const townOf2 = (clips, random) => clips[Math.floor(random() * clips.length)];
let townNumber3 = 0;
function doTown(list, xyz, xyz2, xyz3, xyz4, a) {
  const o = Math.max(1, Math.ceil(Math.hypot(xyz3 - xyz, xyz4 - xyz2) / 100 / a));
  for (let i = 0; i < o; i++) {
    list.push((xyz + ((xyz3 - xyz) * i) / o) / 100, (xyz2 + ((xyz4 - xyz2) * i) / o) / 100);
  }
}
function shoreOf(coast, x, z) {
  let r = Infinity;
  for (let i = 0; i < coast.length; i += 2) {
    const a = coast[i] - x;
    const o = coast[i + 1] - z;
    const s = a * a + o * o;
    if (s < r) {
      r = s;
      townNumber3 = i;
    }
  }
  return Math.sqrt(r);
}
