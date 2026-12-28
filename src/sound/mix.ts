// @ts-nocheck
import { randomOf } from '../core/random.ts';
import { inSlices } from '../core/work.ts';
import { Bike } from './bike.ts';
import { clamp, gainOf, mathsOf } from './maths.ts';
import { Shots } from './shots.ts';
import { Sirens } from './sirens.ts';
import { Town } from './town.ts';
import { Traffic } from './traffic.ts';

export const mixList = [
  'avenue',
  'side',
  'far',
  'people',
  'roll.asphalt',
  'tyres',
  'car.drive',
  'car.idle',
  'chain',
  'pedal',
  'pawls',
  'clunk',
  'click',
  'bell.0',
  'bell.1',
  'thump.1',
  'thump.3',
  'horn.0',
  'horn.4',
  'horn.8',
  'roofs',
];
const mixTable = {
  'bell.other': [-29, 2],
  applause: [-22, 4],
  church: [-16, 30],
  'church.far': [-22, 30],
  ferry: [-10, 40],
  'ferry.far': [-14, 60],
  flock: [-24, 4],
  wings: [-33, 2],
  'train.over': [-20, 9],
  'subway.under': [-27, 4],
  'steam.burst': [-28, 3],
  steam: [-36, 2],
  bark: [-24, 2],
  'bark.big': [-22, 2],
  hooves: [-32, 2],
  alarm: [-17, 5],
  copter: [-16, 40],
  jackhammer: [-18, 8],
  water: [-32, 2],
  coin: [-34, 1],
  keys: [-33, 1],
  switch: [-34, 1],
  stick: [-28, 2],
  rope: [-34, 2],
  chirp: [-33, 3],
  relay: [-27, 3],
  'thud.soft': [-32, 2],
  can: [-28, 2],
  squeak: [-31, 2],
  crackle: [-40, 1],
  whoosh: [-31, 2],
};
const mixText = 'say_';
const mixNumber = -23;
export class Mix {
  master;
  street;
  door;
  duck;
  walls = [];
  ring;
  ride;
  rideBack;
  shots;
  voices;
  indoors;
  traffic;
  sirens;
  town;
  bike;
  near = [];
  far = [];
  nearIn = 0;
  farIn = 0;
  placeIn = 0;
  talks = 0;
  honked = -9;
  ac;
  bank;
  ears;
  random;
  constructor(ac, bank, ears, ctx, random, a) {
    this.ac = ac;
    this.bank = bank;
    this.ears = ears;
    this.random = random;
    const fn = (value = 1) => {
      const gain = ac.createGain();
      gain.gain.value = value;
      return gain;
    };
    const dynamicsCompressor = ac.createDynamicsCompressor();
    const gain = fn(gainOf(-4.5));
    const waveShaper = ac.createWaveShaper();
    dynamicsCompressor.threshold.value = -14;
    dynamicsCompressor.knee.value = 10;
    dynamicsCompressor.ratio.value = 5;
    dynamicsCompressor.attack.value = 0.004;
    dynamicsCompressor.release.value = 0.22;
    const u = ctx.options.get('stem')?.split(',') ?? null;
    if (u) {
      dynamicsCompressor.ratio.value = 1;
      dynamicsCompressor.threshold.value = 0;
      dynamicsCompressor.knee.value = 0;
      gain.gain.value = gainOf(0.5);
    }
    waveShaper.curve = getCurve();
    this.master = fn(0);
    this.master.connect(dynamicsCompressor).connect(gain).connect(waveShaper).connect(ac.destination);
    this.street = fn();
    this.door = ac.createBiquadFilter();
    this.door.type = 'lowpass';
    this.door.Q.value = 0.3;
    this.door.frequency.value = 20000;
    this.duck = fn();
    this.street.connect(this.door).connect(this.duck).connect(this.master);
    const d = fn();
    const convolver = ac.createConvolver();
    inSlices(mixOf(ac)).then((buffer) => {
      convolver.buffer = buffer;
    });
    this.ring = fn(0.4);
    d.connect(convolver).connect(this.ring).connect(this.door);
    for (const value of [-0.8, 0.8]) {
      const delay = ac.createDelay(0.5);
      const biquadFilter = ac.createBiquadFilter();
      const gain = fn(0);
      const stereoPanner = ac.createStereoPanner();
      biquadFilter.type = 'lowpass';
      biquadFilter.frequency.value = 3800;
      stereoPanner.pan.value = value;
      delay.delayTime.value = 0.08;
      d.connect(delay).connect(biquadFilter).connect(gain).connect(stereoPanner).connect(this.door);
      this.walls.push({
        delay,
        gain,
      });
    }
    const fn2 = (e, t) => {
      const n = !u || u.includes(e) ? 1 : 0;
      const dry = fn(n);
      const echo = fn(n);
      dry.connect(t);
      echo.connect(d);
      return {
        dry,
        echo,
      };
    };
    const to = fn2('events', this.street);
    this.shots = new Shots(ac, bank, to, ears, () => ctx.world, a ? 18 : 12, a);
    this.traffic = new Traffic(ac, bank, fn2('traffic', this.street), this.shots, random, a ? 9 : 5, a);
    this.sirens = new Sirens(ac, bank, fn2('sirens', this.street), this.shots, random, a);
    this.town = new Town(ac, bank, fn2('beds', this.street), this.shots, random);
    this.ride = fn();
    this.rideBack = fn(0);
    const h = fn2('ride', this.master);
    this.ride.connect(h.dry);
    this.ride.connect(this.rideBack).connect(h.echo);
    this.bike = new Bike(ac, bank, this.ride, random);
    this.voices = new Shots(ac, bank, fn2('voices', this.master), ears, () => ctx.world, 3, true);
    const dry = fn();
    const convolver2 = ac.createConvolver();
    const echo = fn(0.5);
    inSlices(mixOf2(ac)).then((buffer) => {
      convolver2.buffer = buffer;
    });
    const y = fn2('shops', this.master);
    dry.connect(y.dry);
    echo.connect(convolver2).connect(y.dry);
    this.indoors = new Shots(
      ac,
      bank,
      {
        dry,
        echo,
      },
      ears,
      () => ctx.world,
      6,
      true,
    );
    this.town.learn(ctx);
  }
  volume(e, t = 0.25) {
    this.master.gain.setTargetAtTime(e, this.ac.currentTime, t);
  }
  tile(e, t) {
    this.town.tile(e, t);
  }
  update(e, ctx) {
    const ears = this.ears;
    const currentTime = this.ac.currentTime;
    this.nearIn -= e;
    this.farIn -= e;
    this.placeIn -= e;
    if (this.nearIn <= 0) {
      this.nearIn = 0.2;
      const length = ctx.movers.near(ears.x, ears.z, 75, this.near);
      this.near.length = length;
      this.traffic.choose(this.near, length, ears);
      this.town.count(this.near, length, ears);
    }
    if (this.farIn <= 0) {
      this.farIn = 0.9;
      const e = ctx.movers.near(ears.x, ears.z, 650, this.far);
      this.sirens.scan(this.far, e, ears);
    }
    if (this.placeIn <= 0) {
      this.placeIn = 0.5;
      this.town.settle(ctx, ears);
    }
    this.traffic.update(e, ears, ctx.world);
    this.sirens.update(e, ears, ctx.world, this.town.busy);
    this.shots.update(e);
    this.voices.update(e);
    this.indoors.update(e);
    this.town.update(e, ctx, ears);
    this.bike.update(e, ctx.rider, ears, ctx.sky.wind.x, ctx.sky.wind.z);
    ears.outside = 1;
    const i = 1 - ears.outside;
    this.door.frequency.setTargetAtTime(20000 * (620 / 20000) ** i, currentTime, 0.15);
    this.street.gain.setTargetAtTime(1 - 0.62 * i, currentTime, 0.15);
    this.ring.gain.setTargetAtTime(0.16 + 0.34 * ears.walls + 0.5 * ears.under, currentTime, 0.3);
    this.rideBack.gain.setTargetAtTime(0.05 * ears.walls + 0.4 * ears.under, currentTime, 0.3);
    for (let i = 0; i < 2; i++) {
      const wall = this.walls[i];
      const right = i ? ears.right : ears.left;
      wall.delay.delayTime.setTargetAtTime(clamp((2 * right) / 343, 0.012, 0.45), currentTime, 0.5);
      wall.gain.gain.setTargetAtTime(0.42 * mathsOf(right, 60, 6), currentTime, 0.3);
    }
    this.talks -= e;
    this.duck.gain.setTargetAtTime(this.talks > 0 ? gainOf(-5) : 1, currentTime, this.talks > 0 ? 0.08 : 0.5);
  }
  sound(e) {
    const name = this.bank.name(e.clip);
    if (name.startsWith(mixText)) {
      const duration = this.bank.get(name)?.duration ?? 2.5;
      if (
        this.voices.play(name, e.x, e.y, e.z, {
          level: mixNumber + 20 * Math.log10(Math.max(0.05, e.level ?? 1)),
          rate: e.rate,
          near: 2.5,
          wake: 0.5,
          first: true,
        }) &&
        Math.hypot(e.x - this.ears.x, e.z - this.ears.z) < 35
      ) {
        this.talks = Math.max(this.talks, duration);
      }
      return;
    }
    const [n, near] = mixTable[name] ?? (name.startsWith('horn') ? [-17, 4] : [-27, 2]);
    (pattern.test(name) && this.ears.outside < 0.7 ? this.indoors : this.shots).play(name, e.x, e.y, e.z, {
      level: n + 20 * Math.log10(Math.max(0.02, e.level ?? 1)),
      rate: e.rate,
      near,
      wake: 1,
      first: true,
    });
  }
  horn(mover, t) {
    const honked = this.ac.currentTime;
    if (honked - this.honked < 0.15 || Math.hypot(mover.x - this.ears.x, mover.z - this.ears.z) > 300) {
      return;
    }
    this.honked = honked;
    const r = mover.kind === 'bus' || mover.kind === 'truck' || mover.kind === 'emergency';
    const list = r ? mixList4 : t ? mixList3 : mixList2;
    const a =
      Math.abs(Math.round(mover.halfLength * 977 + mover.halfWidth * 3511 + mover.height * 131)) +
      Math.floor(this.random() * 2);
    this.shots.play(list[a % list.length], mover.x, mover.y + 0.8, mover.z, {
      level: r ? -13 : -15,
      near: 4,
      rate: 0.97 + 0.06 * ((a * 0.618) % 1),
      wake: 1.2,
      vx: Math.sin(mover.yaw) * mover.speed,
      vz: -Math.cos(mover.yaw) * mover.speed,
      first: true,
    });
  }
  bell() {
    this.bike.once(this.random() < 0.75 ? 'bell.0' : 'bell.1', -22, 0.985 + 0.03 * this.random());
  }
  bump(e) {
    this.bike.bump(e);
  }
  shift() {
    this.bike.once('shift', -37);
  }
  dock(e) {
    this.bike.once('clunk', -27, e ? 1.06 : 0.9);
    this.bike.once('click', -29, 0.85, 0.12);
    this.beep(e ? [1480, 1980] : [1980, 1480]);
  }
  beep(list) {
    const currentTime = this.ac.currentTime + 0.32;
    list.forEach((value, index) => {
      const oscillator = this.ac.createOscillator();
      const gain = this.ac.createGain();
      const currentTime2 = currentTime + index * 0.13;
      oscillator.type = 'sine';
      oscillator.frequency.value = value;
      gain.gain.setValueAtTime(0, currentTime2);
      gain.gain.linearRampToValueAtTime(gainOf(-31), currentTime2 + 0.006);
      gain.gain.setValueAtTime(gainOf(-31), currentTime2 + 0.09);
      gain.gain.linearRampToValueAtTime(0, currentTime2 + 0.11);
      oscillator.connect(gain).connect(this.ride);
      oscillator.start(currentTime2);
      oscillator.stop(currentTime2 + 0.13);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    });
  }
  trick(last) {
    if (last.trick === 'hop' && last.phase === 'start') {
      this.bike.once('whoosh', -37, 1.15);
      this.bike.once('click', -36, 0.7);
    } else if ((last.trick === 'flip' || last.trick === 'spin') && last.phase === 'start') {
      this.bike.once('whoosh', -31, 0.85 + 0.1 * this.random());
    } else if (last.trick === 'air' && last.phase === 'end') {
      this.bike.land(last.amount, last.clean);
    } else if (last.trick === 'grind' && last.phase === 'start') {
      this.bike.once('clunk', -26, 1.1);
    } else if (last.trick === 'nearmiss') {
      this.bike.once('whoosh', -33, 1.25);
    } else if (last.trick === 'wallride' && last.phase === 'start') {
      this.bike.once('thump.2', -28, 1.1);
    }
  }
  jumped() {
    this.nearIn = this.farIn = this.placeIn = 0;
  }
  stats() {
    return {
      ...this.town.now,
      engines: this.traffic.voices,
      shots: this.shots.busy,
      walls: this.ears.walls,
      under: this.ears.under,
      outside: this.ears.outside,
      unpacked: this.bank.seconds,
    };
  }
}
const mixList2 = ['horn.0', 'horn.2', 'horn.4', 'horn.8', 'horn.9', 'horn.10', 'horn.7'];
const mixList3 = ['horn.1', 'horn.3', 'horn.5', 'horn.6', 'horn.7', 'horn.11'];
const mixList4 = ['horn.big.0', 'horn.big.1'];
const pattern = /^(coin|keys|glass|cup|cutlery|till|scissors|door\.bell|printer|thud|switch)/;
function getCurve() {
  const e = 2049;
  const list = new Float32Array(e);
  const n = 0.66;
  for (let i = 0; i < e; i++) {
    const e = (i / 2048) * 2 - 1;
    const i2 = Math.abs(e);
    list[i] = Math.sign(e) * (i2 < n ? i2 : n + 0.30999999999999994 * Math.tanh((i2 - n) / 0.30999999999999994));
  }
  return list;
}
function* mixOf(device) {
  const fn = randomOf('sound.street', 1);
  const n = Math.round(1.9 * device.sampleRate);
  const buffer = device.createBuffer(2, n, device.sampleRate);
  for (let i = 0; i < 2; i++) {
    const channelData = buffer.getChannelData(i);
    let o = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 2047) == 2047) {
        yield;
      }
      const height = i / device.sampleRate;
      const i2 = mathsOf(height, 0.015, 0.11);
      const clamp2 = clamp(0.55 * Math.exp(-height * 2.6), 0.05, 1);
      o += clamp2 * (fn() * 2 - 1 - o);
      channelData[i] = o * i2 * Math.exp(-height * 4.1) * 0.5;
    }
    for (let i = 0; i < 9; i++) {
      const n = Math.round((0.03 + 0.33 * fn() ** 1.3) * device.sampleRate);
      const r = (fn() < 0.5 ? -1 : 1) * 0.8 * Math.exp((-n / device.sampleRate) * 5);
      for (let i = 0; i < 60; i++) {
        channelData[n + i] += r * (fn() * 2 - 1) * Math.exp(-i / 14);
      }
    }
  }
  return buffer;
}
function* mixOf2(device) {
  const fn = randomOf('sound.shop', 1);
  const n = Math.round(0.45 * device.sampleRate);
  const buffer = device.createBuffer(2, n, device.sampleRate);
  for (let i = 0; i < 2; i++) {
    const channelData = buffer.getChannelData(i);
    let o = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 2047) == 2047) {
        yield;
      }
      const height = i / device.sampleRate;
      o += 0.45 * (fn() * 2 - 1 - o);
      channelData[i] = o * Math.exp(-height * 13) * mathsOf(height, 0.001, 0.008);
    }
  }
  return buffer;
}
