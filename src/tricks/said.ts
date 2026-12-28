// @ts-nocheck
import { Hints } from './hints.ts';
import { makeElement, noteMade, toggleClass } from '../ui/elements.ts';
import { shaders } from '../ride/controls.ts';
import { controlNamesOf } from '../ui/control-names.ts';

const saidText = `
.tricks-said { position: absolute; left: 0; right: 0; bottom: 43%; display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; text-shadow: var(--lift); opacity: 0; transition: opacity .45s ease; pointer-events: none; }
.tricks-said.on { opacity: 1; transition-duration: .12s; }
.tricks-said p { margin: 0; max-width: 88vw; font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -.004em; }
.tricks-said p.hint { font-size: 15px; font-weight: 500; }
.tricks-said p + p { font-size: 14px; font-weight: 500; }
.tricks-said .key { margin: 0 3px; }
.tricks-said p:empty { display: none; }
.tricks-said.far { bottom: 68%; }
@media (max-height: 480px) { .tricks-said:not(.far) { bottom: 50%; } }
@media (prefers-reduced-motion: reduce) { .tricks-said, .tricks-said.on { transition: none; } }`;
const saidNumber = 3.281;
const saidNumber2 = 39.37;
const saidOf = (amount) => amount.toFixed(1) + ' s';
const saidOf2 = (amount) => Math.max(1, Math.round(amount * saidNumber)) + ' ft';
const saidOf3 = (e) => e.charAt(0).toUpperCase() + e.slice(1);
const saidList = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const promise = new Set([
  'air',
  'spin',
  'wheelie',
  'manual',
  'stoppie',
  'skid',
  'trackstand',
  'grind',
  'wallride',
  'pose',
  'draft',
]);
export class Said {
  ctx;
  moves;
  passing;
  main = makeElement('p', '');
  before = makeElement('p', '');
  box = makeElement('div', 'tricks-said', this.main, this.before);
  hints = new Hints();
  left = 0;
  on = false;
  told;
  ended;
  tenth = -1;
  live = {
    trick: 'hop',
    amount: 0,
    how: '',
  };
  constructor(ctx, moves, passing) {
    this.ctx = ctx;
    this.moves = moves;
    this.passing = passing;
    this.box.setAttribute('aria-live', 'polite');
    ctx.ui.append(makeElement('style', '', saidText), makeElement('div', 'ride', this.box));
    this.told = moves.line.told;
    this.ended = moves.line.ended;
  }
  frame(e) {
    const { rider, clock } = this.ctx;
    const { line } = this.moves;
    const i = e / Math.max(0.05, clock.rate);
    if (rider.state === 'riding') {
      this.left -= i;
      if (line.told === this.told) {
        if (line.ended === this.ended) {
          if (!(this.running() || shaders.clear || shaders.telling)) {
            this.hint(i);
          }
        } else {
          this.ended = line.ended;
          this.tellLine(line.finished);
        }
      } else {
        this.told = line.told;
        this.tell();
      }
      this.display(this.left > 0 && !shaders.clear);
    } else {
      this.left = 0;
      this.told = line.told;
      this.ended = line.ended;
      this.display(false);
    }
  }
  running() {
    const moves = this.moves;
    const live = moves.live ?? (this.passing.lee > 1 ? 'draft' : null);
    if (!live || live === 'wallride') {
      this.tenth = -1;
      return false;
    }
    const liveFor = moves.live ? moves.liveFor : this.passing.lee;
    if (liveFor < 0.7) {
      return false;
    }
    const tenth = Math.floor(liveFor * (live === 'skid' ? 3 : 10));
    this.left = Math.max(this.left, 0.25);
    if (tenth === this.tenth) {
      return true;
    }
    this.tenth = tenth;
    this.live.trick = live;
    this.live.amount = Math.floor(liveFor * 10) / 10;
    this.live.how = live === 'grind' && Math.abs(moves.look.now.slip) > 0.5 ? 'across' : '';
    const [i, a] = saidOf4(this.live);
    this.write(i + ' ' + a, this.strung(moves.line.length));
    return true;
  }
  tell() {
    const line = this.moves.line;
    const last = line.last;
    const [n, r] = saidOf4(last);
    const i = noteMade(last.trick, last.amount) && promise.has(last.trick) && r !== '';
    if (!(last.trick === 'hop' && line.length < 2)) {
      this.tenth = -1;
      this.write(saidOf3(n) + (r ? ' ' + r : ''), this.strung(line.length - 1) || (i ? 'your best' : ''));
      this.left = 1.9;
    }
  }
  tellLine(amount) {
    const t = noteMade('line', amount);
    this.write('A line of ' + (saidList[amount] ?? amount), t ? 'your longest' : '');
    this.left = 2.4;
  }
  strung(e) {
    const { moves } = this.moves.line;
    let n = e > 5 ? '… ' : '';
    for (let r = Math.max(0, e - 5); r < e; r++) {
      n += (r > Math.max(0, e - 5) ? ' · ' : '') + saidOf3(saidOf4(moves[r])[0]);
    }
    return n;
  }
  hint(e) {
    const { rider } = this.ctx;
    const next = this.left > 0 ? null : this.hints.next(e, rider, this.moves);
    if (!next) {
      return;
    }
    const list = controlNamesOf(rider.using);
    this.write('', '');
    this.main.className = 'hint';
    for (const e of (rider.using === 'touch' ? (next.thumbs ?? next.say) : next.say).split(/[{}]/)) {
      const list2 = list[e];
      if (list2) {
        this.main.append(...list2.map((e) => makeElement('span', 'key', e)));
      } else {
        this.main.append(e);
      }
    }
    this.left = 6.5;
  }
  write(textContent, textContent2) {
    if (this.main.className) {
      this.main.className = '';
    }
    this.main.textContent = textContent;
    if (this.before.textContent !== textContent2) {
      this.before.textContent = textContent2;
    }
  }
  display(on) {
    toggleClass(this.box, 'far', this.ctx.rider.view === 'chase');
    if (on !== this.on) {
      this.on = on;
      this.box.classList.toggle('on', on);
    }
  }
}
function saidOf4(last) {
  switch (last.trick) {
    case 'hop':
      return ['Hop', ''];
    case 'air':
      return ['Air', saidOf(last.amount)];
    case 'spin':
      return [String(last.amount), ''];
    case 'flip':
      return [(last.amount > 1 ? 'Double ' : '') + (last.how === 'front' ? 'front flip' : 'backflip'), ''];
    case 'pose':
      return last.how === 'table' ? ['Tabletop', ''] : ['No hands', last.amount ? saidOf(last.amount) : ''];
    case 'wheelie':
      return ['Wheelie', saidOf(last.amount)];
    case 'manual':
      return ['Manual', saidOf(last.amount)];
    case 'stoppie':
      return last.how ? ['Nose turn', ''] : ['Stoppie', saidOf(last.amount)];
    case 'skid':
      return ['Skid', saidOf2(last.amount)];
    case 'trackstand':
      return ['Trackstand', saidOf(last.amount)];
    case 'grind':
      return [last.how ? 'Slide' : 'Ledge ride', saidOf(last.amount)];
    case 'wallride':
      return ['Wall ride', saidOf(last.amount)];
    case 'nearmiss':
      return ['Close one', Math.max(1, Math.round(last.amount * saidNumber2)) + ' in'];
    case 'draft':
      return ['Slipstream', saidOf(last.amount)];
    default:
      return ['', ''];
  }
}
