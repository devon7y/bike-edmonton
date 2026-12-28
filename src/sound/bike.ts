// @ts-nocheck
import { clamp, gainOf, mathsOf } from './maths.ts';

const bikeList = ['roll.asphalt', 'roll.setts', 'roll.gravel', 'roll.boards', 'tyres.wet'];
const bikeTable = {
  mix: {
    'roll.asphalt': 0,
  },
};
const bikeTable2 = {
  'ground.asphalt': bikeTable,
  'ground.asphaltOld': {
    mix: {
      'roll.asphalt': 1.5,
      'roll.boards': -13,
    },
  },
  'ground.asphaltPatch': {
    mix: {
      'roll.asphalt': 1,
      'roll.boards': -15,
    },
  },
  'ground.setts': {
    mix: {
      'roll.setts': 3,
      'roll.asphalt': -4,
    },
  },
  'ground.granite': {
    mix: {
      'roll.asphalt': -1,
      'roll.boards': -9,
    },
    joints: 1.2,
    knock: -9,
  },
  'ground.brick': {
    mix: {
      'roll.setts': -3,
      'roll.asphalt': -3,
    },
  },
  'ground.hex': {
    mix: {
      'roll.boards': -6,
      'roll.asphalt': -1,
    },
  },
  'ground.concrete': {
    mix: {
      'roll.asphalt': -1.5,
    },
    joints: 1.5,
    knock: -8,
  },
  'ground.flags': {
    mix: {
      'roll.asphalt': -1,
    },
    joints: 1.2,
    knock: -6,
  },
  'ground.bluestone': {
    mix: {
      'roll.asphalt': -1,
    },
    joints: 1.4,
    knock: -5,
  },
  'ground.gravel': {
    mix: {
      'roll.gravel': 3,
    },
  },
  'ground.dirt': {
    mix: {
      'roll.gravel': -5,
      'roll.asphalt': -9,
    },
  },
  'ground.grass': {
    mix: {
      'roll.gravel': -11,
      'roll.asphalt': -10,
    },
  },
  'ground.leaves': {
    mix: {
      'roll.gravel': -2,
    },
  },
  'ground.sand': {
    mix: {
      'roll.gravel': -5,
    },
  },
  'ground.mulch': {
    mix: {
      'roll.gravel': -6,
    },
  },
  'ground.timber': {
    mix: {
      'roll.boards': 3,
    },
    joints: 0.9,
    knock: -8,
  },
  'wood.planks': {
    mix: {
      'roll.boards': 3,
    },
    joints: 0.9,
    knock: -8,
  },
  'ground.steelDeck': {
    mix: {
      'roll.boards': 2,
      'roll.setts': -5,
    },
    joints: 6,
    knock: -1,
  },
  'ground.tactile': {
    mix: {
      'roll.setts': 1,
    },
  },
};
const bikeNumber = 21;
const bikeNumber2 = 1 / 2.07;
const bikeList2 = [9, 22, 52, 120];
export class Bike {
  out;
  ac;
  bank;
  random;
  loops = new Map();
  wind = [];
  hum;
  claws = [];
  crank = 0;
  turning = 0;
  speed = 0;
  slowing = 0;
  joint = 0;
  stride = 0;
  squealed = 0;
  aloft = 0;
  gust = 0;
  constructor(ac, bank, ride, random) {
    this.ac = ac;
    this.bank = bank;
    this.random = random;
    this.out = ac.createGain();
    this.out.connect(ride);
    const buffer = bikeOf(ac, 11, random);
    for (const value of [-0.9, 0.9]) {
      const bufferSource = ac.createBufferSource();
      const biquadFilter = ac.createBiquadFilter();
      const gain = ac.createGain();
      const stereoPanner = ac.createStereoPanner();
      bufferSource.buffer = buffer;
      bufferSource.loop = true;
      bufferSource.playbackRate.value = value < 0 ? 0.94 : 1.05;
      biquadFilter.type = 'lowpass';
      biquadFilter.Q.value = 0.3;
      biquadFilter.frequency.value = 300;
      gain.gain.value = 0;
      stereoPanner.pan.value = value;
      bufferSource.connect(biquadFilter).connect(gain).connect(stereoPanner).connect(this.out);
      bufferSource.start(0, random() * 10);
      this.wind.push({
        node: bufferSource,
        low: biquadFilter,
        gain,
      });
    }
    const oscillator = ac.createOscillator();
    const oscillator2 = ac.createOscillator();
    const biquadFilter = ac.createBiquadFilter();
    const gain = ac.createGain();
    oscillator.type = 'triangle';
    oscillator2.type = 'sawtooth';
    oscillator2.detune.value = 9;
    biquadFilter.type = 'bandpass';
    biquadFilter.Q.value = 2.2;
    gain.gain.value = 0;
    oscillator.connect(biquadFilter);
    oscillator2.connect(biquadFilter);
    biquadFilter.connect(gain).connect(this.out);
    oscillator.start();
    oscillator2.start();
    this.hum = {
      a: oscillator,
      b: oscillator2,
      band: biquadFilter,
      gain,
    };
  }
  loop(e, t, n, r = 0.07) {
    let loop = this.loops.get(e);
    if (!loop) {
      const gain = this.ac.createGain();
      gain.gain.value = 0;
      gain.connect(this.out);
      this.loops.set(
        e,
        (loop = {
          node: null,
          gain,
          want: 0,
        }),
      );
    }
    const want = t < -68 ? 0 : gainOf(t - (this.bank.clip(e)?.lufs ?? -26));
    const currentTime = this.ac.currentTime;
    if (want > 0) {
      if (!loop.node) {
        loop.node = this.bank.round(e, this.random);
        if (!loop.node) {
          return;
        }
        loop.node.connect(loop.gain);
      }
      this.bank.touch(e);
      loop.node.playbackRate.setTargetAtTime(n, currentTime, 0.08);
    }
    if (want !== loop.want) {
      loop.want = want;
      loop.gain.gain.setTargetAtTime(want, currentTime, r);
    }
  }
  once(e, t, value = 1, r = 0) {
    const name = this.bank.name(e);
    this.bank.soon(name, 0.25, (buffer) => {
      const bufferSource = this.ac.createBufferSource();
      const gain = this.ac.createGain();
      bufferSource.buffer = buffer;
      bufferSource.playbackRate.value = value;
      gain.gain.value = gainOf(t - (this.bank.clip(name)?.lufs ?? -20));
      bufferSource.connect(gain).connect(this.out);
      bufferSource.start(this.ac.currentTime + r);
      bufferSource.onended = () => {
        bufferSource.disconnect();
        gain.disconnect();
      };
    });
  }
  update(e, rider, ears, r, i) {
    const currentTime = this.ac.currentTime;
    const o = rider.state === 'riding';
    const speed = o ? Math.abs(rider.speed) : 0;
    let crank = rider.crank - this.crank;
    this.crank = rider.crank;
    crank = Math.atan2(Math.sin(crank), Math.cos(crank));
    this.turning += (Math.abs(crank) / e - this.turning) * Math.min(1, e * 6);
    this.slowing += ((this.speed - speed) / e - this.slowing) * Math.min(1, e * 6);
    this.speed = speed;
    const l = o && !rider.airborne;
    const clamp2 = clamp(speed / 11);
    const parse = bikeTable2[rider.footing.surface] ?? bikeTable;
    const f = -42 + 13.5 * clamp2 ** 0.7;
    const p = 0.62 + 0.5 * clamp2;
    for (const e of bikeList) {
      let r = -99;
      if (l && speed > 0.25) {
        r =
          e === 'tyres.wet'
            ? ears.wet > 0.15
              ? f - 3 + 5 * ears.wet
              : -99
            : f + (parse.mix[e] ?? -99) - 3 * rider.wheelie;
        r -= 14 * (1 - mathsOf(speed, 0, 2));
      }
      this.loop(e, r, e === 'roll.setts' ? 0.55 + 0.75 * clamp2 : p);
    }
    if (l && parse.joints && speed > 0.8 && ((this.joint += speed * e), this.joint > parse.joints)) {
      this.joint = 0;
      const e = -37 + (parse.knock ?? -6) + 10 * clamp2;
      const t = this.random() < 0.5 ? 1 : 3;
      this.once('thump.' + t, e, 1.25 + 0.2 * this.random());
      this.once('thump.' + t, e - 2, 1.1 + 0.2 * this.random(), 1.08 / speed);
    }
    const pedalling = o && rider.pedalling && this.turning > 0.6;
    this.loop('chain', pedalling ? -47 + 7 * clamp(this.turning / 9) : -99, 0.7 + 0.5 * clamp(this.turning / 9));
    this.loop('pedal', pedalling ? -50 + 7 * clamp(this.turning / 9) : -99, 0.6 + 0.55 * clamp(this.turning / 9));
    const h = o && !pedalling && speed > 0.35 ? speed * bikeNumber2 * bikeNumber : 0;
    this.click(h, -43 + 7 * (1 - clamp2));
    const hum = this.hum;
    const _ = 62 + 34 * speed;
    hum.a.frequency.setTargetAtTime(_, currentTime, 0.05);
    hum.b.frequency.setTargetAtTime(_ * 2, currentTime, 0.05);
    hum.band.frequency.setTargetAtTime(_ * 2.2, currentTime, 0.05);
    hum.gain.gain.setTargetAtTime(
      pedalling && speed > 0.6 ? gainOf(-45 + 6 * clamp2) : 0,
      currentTime,
      pedalling ? 0.25 : 0.12,
    );
    const braking = l && speed > 0.6 ? rider.braking : 0;
    this.loop('brake', braking > 0.08 ? -47 + 13 * braking + 4 * clamp2 : -99, 0.8 + 0.5 * clamp2);
    this.squealed -= e;
    if (braking > 0.55 && speed < 3.2 && this.slowing > 1.4 && this.squealed <= 0) {
      this.squealed = 8 + 10 * this.random();
      if (this.random() < 0.55) {
        this.once('brake.squeal', -35, 0.92 + 0.16 * this.random());
      }
    }
    this.loop('skid', rider.skid > 0.05 && l ? -38 + 14 * clamp(rider.skid) : -99, 0.75 + 0.35 * clamp2, 0.03);
    this.loop('grind', rider.grind > 0.05 ? -33 + 7 * clamp(rider.grind) : -99, 0.8 + 0.4 * clamp2, 0.03);
    const y = rider.state === 'above' ? 0.13 : 1;
    const b = ears.vx * y - r;
    const x = ears.vz * y - i;
    const distance = Math.min(y < 1 ? 13 : 60, Math.hypot(b, ears.vy * y, x));
    this.gust += e * (0.5 + 0.06 * distance);
    const C = 1 + 0.16 * Math.sin(this.gust * 1.7) + 0.12 * Math.sin(this.gust * 3.1 + 1.3);
    const w = mathsOf(ears.height, 25, 160);
    const angle = Math.atan2(b, -x) - ears.yaw;
    const E = (distance < 1 ? -80 : -58 + 29 * Math.log10(1 + distance * 0.9)) - 3 * (1 - w) + (y < 1 ? -9 : 5) * w;
    const D = gainOf(Math.min(-25, E) + 24) * C * ears.outside;
    for (let i = 0; i < 2; i++) {
      const wind = this.wind[i];
      const sin = Math.sin(angle) * (i ? 1 : -1);
      wind.gain.gain.setTargetAtTime(D * (1 + 0.35 * sin), currentTime, 0.15);
      wind.low.frequency.setTargetAtTime(260 + 95 * distance * C * (1 + 0.25 * sin), currentTime, 0.15);
    }
    if ((rider.state === 'walking' || rider.state === 'inside') && rider.speed > 0.3) {
      this.stride += rider.speed * e;
      if (this.stride > 0.74) {
        this.stride = 0;
        this.once(
          'step.' + Math.floor(8 * this.random()),
          rider.state === 'inside' ? -39 : -36,
          0.92 + 0.16 * this.random(),
        );
      }
    }
    this.aloft = rider.airborne ? this.aloft + e : 0;
  }
  click(e, t) {
    if (this.claws.length < bikeList2.length) {
      const clip = this.bank.clip('pawls');
      const buffer = this.bank.get('pawls');
      if (!clip?.n || !buffer) {
        return;
      }
      const pace = bikeList2[this.claws.length];
      const bufferSource = this.ac.createBufferSource();
      const gain = this.ac.createGain();
      bufferSource.buffer = bufferOf(this.ac, buffer, clip.n, pace, this.random);
      bufferSource.loop = true;
      gain.gain.value = 0;
      bufferSource.connect(gain).connect(this.out);
      bufferSource.start();
      this.claws.push({
        pace,
        gain,
        node: bufferSource,
      });
      return;
    }
    const currentTime = this.ac.currentTime;
    for (let i = 0; i < this.claws.length; i++) {
      const claw = this.claws[i];
      const a = e > 0 ? Math.log(e / claw.pace) / Math.log(2.35) : 9;
      const o = (i === 0 && a < 0) || (i === this.claws.length - 1 && a > 0) ? 1 : Math.max(0, 1 - Math.abs(a));
      claw.gain.gain.setTargetAtTime(e > 0 ? gainOf(t + 24) * Math.sqrt(o) : 0, currentTime, 0.05);
      if (e > 0) {
        claw.node.playbackRate.setTargetAtTime(clamp(e / claw.pace, 0.35, 1.9), currentTime, 0.05);
      }
    }
  }
  bump(e) {
    this.once('thump.' + Math.floor(4 * this.random()), -36 + 13 * clamp(e / 4), 0.9 + 0.2 * this.random());
    if (e > 2.5) {
      this.once('clunk', -34, 0.9);
    }
  }
  land(e, t) {
    const clamp2 = clamp(e / 0.9);
    this.once('thump.0', -31 + 11 * clamp2, 0.85 + 0.1 * this.random());
    this.once('thump.1', -33 + 9 * clamp2, 1, 0.05);
    if (!t) {
      this.once('crash', -23, 1);
    }
  }
}
function bikeOf(device, t, random) {
  const r = Math.round(t * device.sampleRate);
  const channelData = device.createBuffer(1, r, device.sampleRate).getChannelData(0);
  let a = 0;
  let o = 0;
  let s = 0;
  let c = 0;
  let l = 0;
  const sampleRate = Math.round(device.sampleRate * 0.07);
  const d = 1 / (device.sampleRate * 0.06);
  for (let sampleRate2 = -device.sampleRate; sampleRate2 < r; sampleRate2++) {
    const e = random() * 2 - 1;
    a += 0.004 * (e - a);
    o += 0.03 * (e - o);
    s += 0.22 * (e - s);
    if (sampleRate2 % sampleRate === 0) {
      l = random() ** 2;
    }
    c += (l - c) * d;
    if (sampleRate2 >= 0) {
      channelData[sampleRate2] = (a * 1.5 + o * 1.8 + s * 0.6) * (0.5 + 1.1 * c);
    }
  }
  const sampleRate2 = Math.round(device.sampleRate * 0.5);
  for (let i = 0; i < sampleRate2; i++) {
    const t = i / sampleRate2;
    channelData[i] = channelData[i] * Math.sqrt(t) + channelData[r - sampleRate2 + i] * Math.sqrt(1 - t);
  }
  const buffer = device.createBuffer(1, r - sampleRate2, device.sampleRate);
  const channelData2 = buffer.getChannelData(0);
  let h = 0;
  for (let i = 0; i < channelData2.length; i++) {
    channelData2[i] = channelData[i];
    h += channelData[i] * channelData[i];
  }
  const g = 0.09 / Math.sqrt(h / channelData2.length);
  for (let i = 0; i < channelData2.length; i++) {
    channelData2[i] *= g;
  }
  return buffer;
}
function bufferOf(device, buffer, n, pace, random) {
  const pace2 = Math.round(pace * 2);
  const o = Math.round((pace2 / pace) * device.sampleRate);
  const buffer2 = device.createBuffer(1, o, device.sampleRate);
  const channelData = buffer2.getChannelData(0);
  const channelData2 = buffer.getChannelData(0);
  const u = Math.floor(channelData2.length / n);
  for (let i = 0; i < pace2; i++) {
    const a = Math.round(((i + 0.08 * (random() - 0.5)) / pace) * device.sampleRate);
    const s = Math.floor(random() * n) * u;
    const d = 0.75 + 0.35 * random();
    for (let i = 0; i < u; i++) {
      channelData[(a + i + o) % o] += d * (channelData2[s + i] ?? 0);
    }
  }
  let d = 0;
  for (let i = 0; i < o; i++) {
    d += channelData[i] * channelData[i];
  }
  const f = 0.063 / Math.sqrt(d / o);
  for (let i = 0; i < o; i++) {
    channelData[i] = clamp(channelData[i] * f, -0.95, 0.95);
  }
  return buffer2;
}
