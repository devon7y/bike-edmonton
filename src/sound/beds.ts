// @ts-nocheck
import { isPhone } from '../core/quality.ts';

const bedsTable = {
  bell_0: 'bell.0',
  bell_1: 'bell.other',
  church_bell: 'church',
  ferry_horn: 'ferry',
  bed_crowd: 'people',
  bed_avenue: 'avenue',
  bed_side: 'side',
  bed_birds: 'sparrows',
  bed_distant: 'far',
  crowd: 'people',
  murmur: 'tables',
  birds: 'sparrows',
  water: 'water',
  subway: 'subway.under',
  pigeons: 'coo',
  horn: 'horn.0',
  train: 'train.over',
  gulls: 'gull.0',
  bells: 'church.far',
  chime: 'bell.other',
  vent: 'fan',
  waves: 'river',
  bed_water: 'river',
  bed_harbour: 'river',
  harbour: 'river',
  distant: 'far',
  market: 'people',
  shops: 'tables',
  horses: 'hooves',
  horse: 'neigh',
  ship: 'ferry',
  horn_train: 'horn.train',
  bell: 'bell.other',
  'bell.bike': 'bell.other',
  neon: 'fridge',
  thump_0: 'thump.0',
  'wood.knock': 'knock',
  seal: 'bark.far',
};
const bedsNumber = 75;
const bedsNumber2 = 3;
const bedsText = 'audio/';
const length = 6;
export class Beds {
  packed = new Map();
  open = new Map();
  opening = new Set();
  index = {
    slack: 0,
    clips: {},
  };
  swept = 0;
  ac;
  constructor(ac) {
    this.ac = ac;
  }
  async load(files, list) {
    this.index = await files.json('audio/bank.json');
    const n = list.filter((e) => e in this.index.clips);
    const r = Object.keys(this.index.clips).filter((key) => !n.includes(key));
    await this.fetch(files, n);
    for (const e of n) {
      this.unpack(e);
    }
    this.fetch(files, r);
  }
  async fetch(e, list) {
    let n = 0;
    await Promise.all(
      Array.from(
        {
          length,
        },
        async () => {
          while (n < list.length) {
            const r = list[n++];
            try {
              this.packed.set(r, await e.bytes(bedsText + r + '.mp3'));
            } catch (error) {
              console.warn('A sound is missing: ' + r, error);
            }
          }
        },
      ),
    );
  }
  async add(e, list) {
    await this.fetch(
      e,
      list.filter((e) => !this.packed.has(e)),
    );
    for (const e of list) {
      this.unpack(e);
    }
  }
  name(e) {
    return e in this.index.clips || this.packed.has(e) ? e : (bedsTable[e] ?? e);
  }
  has(e) {
    return this.packed.has(e);
  }
  clip(e) {
    return this.index.clips[e];
  }
  get slack() {
    return this.index.slack;
  }
  unpack(e) {
    const list = this.packed.get(e);
    if (!(!list || this.opening.has(e) || this.open.has(e))) {
      this.opening.add(e);
      this.decode(list.slice(0), (this.index.clips[e]?.s ?? 0) > bedsNumber2)
        .then(
          (buffer) => {
            this.open.set(e, {
              buffer,
              used: this.ac.currentTime,
            });
          },
          (t) => {
            this.packed.delete(e);
            console.warn('A sound could not be read: ' + e, t);
          },
        )
        .finally(() => this.opening.delete(e));
    }
  }
  async decode(list, t) {
    if (isPhone() && t) {
      try {
        return await (this.half ??= new OfflineAudioContext(1, 1, 24000)).decodeAudioData(list.slice(0));
      } catch {}
    }
    return this.ac.decodeAudioData(list);
  }
  half = null;
  get(e) {
    const t = this.open.get(e);
    if (t) {
      t.used = this.ac.currentTime;
      return t.buffer;
    }
    this.unpack(e);
    return null;
  }
  ready(e) {
    return this.get(e) !== null;
  }
  soon(e, t, fn) {
    const r = this.get(e);
    const currentTime = this.ac.currentTime + t;
    if (r) {
      fn(r);
      return;
    }
    if (!this.packed.has(e)) {
      return;
    }
    const a = () => {
      const t = this.get(e);
      if (t) {
        fn(t);
      } else if (this.ac.currentTime < currentTime && this.packed.has(e)) {
        setTimeout(a, 25);
      }
    };
    setTimeout(a, 15);
  }
  sweep() {
    const swept = this.ac.currentTime;
    if (!(swept - this.swept < 10)) {
      this.swept = swept;
      for (const [t, n] of this.open) {
        if (n.buffer.duration > bedsNumber2 && swept - n.used > bedsNumber) {
          this.open.delete(t);
        }
      }
    }
  }
  round(e, fn) {
    const buffer = this.get(e);
    const clip = this.index.clips[e];
    if (!buffer || !clip) {
      return null;
    }
    const bufferSource = this.ac.createBufferSource();
    const slack = this.index.slack;
    bufferSource.buffer = buffer;
    bufferSource.loop = true;
    bufferSource.loopStart = slack;
    bufferSource.loopEnd = slack + clip.s;
    bufferSource.start(0, slack + fn() * clip.s);
    return bufferSource;
  }
  get seconds() {
    let e = 0;
    for (const value of this.open.values()) {
      e += value.buffer.duration;
    }
    return Math.round(e);
  }
  touch(e) {
    const t = this.open.get(e);
    if (t) {
      t.used = this.ac.currentTime;
    }
  }
}
