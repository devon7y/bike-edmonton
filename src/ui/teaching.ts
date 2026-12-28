// @ts-nocheck

import { controlNamesOf } from './control-names.ts';
import { controlsOf, doControls2, out, shaders } from '../ride/controls.ts';
import { makeButton, makeElement, store, stored, toggleClass } from './elements.ts';

const fits = (e) => e > 3;
const teachingList = [
  {
    id: 'go',
    says: [
      ['pedal', 'Pedal'],
      ['steer', 'Steer'],
      ['brake', 'Brake'],
    ],
    thumbs: 'Hold anywhere to pedal, slide to steer',
    after: 0,
    stay: 60,
    fits: (e) => e < 1,
  },
  {
    id: 'walk',
    says: [],
    thumbs: 'Slide your thumb to walk and turn',
    after: 0,
    stay: 5,
    fits: () => true,
    indoors: true,
  },
  {
    id: 'brake',
    says: [],
    thumbs: 'Slide down to brake, or hold a second thumb',
    after: 9,
    stay: 5,
    fits,
  },
  {
    id: 'stand',
    says: [['stand', 'Stand up for more speed']],
    after: 14,
    stay: 6,
    fits,
  },
  {
    id: 'look',
    says: [],
    thumbs: 'Slide a second thumb to look round',
    after: 34,
    stay: 5,
    fits,
  },
  {
    id: 'bell',
    says: [['bell', 'Ring the bell']],
    thumbs: 'Tap to ring the bell',
    after: 48,
    stay: 6,
    fits,
  },
  {
    id: 'view',
    says: [['view', 'Look from behind']],
    after: 80,
    stay: 6,
    fits,
  },
  {
    id: 'map',
    says: [['map', 'Fly up and go anywhere']],
    thumbs: 'Tap the small map to fly up and go anywhere',
    after: 150,
    stay: 7,
    fits: () => true,
  },
  {
    id: 'photo',
    says: [['photo', 'Take a photo']],
    after: 210,
    stay: 6,
    fits: (e) => e < 2,
  },
];
const teachingNumber2 = 22;
const teachingTable = {
  pass: '',
  ride: '',
  bell: 'Ring',
  stop: 'Stop',
  look: 'Look',
  trick: 'A trick',
};
const teachingNumber3 = 16;
export function makeTeaching(ctx) {
  const fn = (t) => (controlNamesOf(ctx.rider.using)[t] ?? []).map((e) => makeElement('span', 'key', e));
  const div = makeButton('pill', () => doControls2('use'));
  const element = makeElement('div', 'soft', div);
  const div2 = makeElement('div', 'soft');
  const div3 = makeElement('div', 'soft');
  const box = makeElement('div', 'tell');
  const seen = new Set(stored('knows', []));
  let c = null;
  let using = '';
  let actor = null;
  let using2 = '';
  let stay = 0;
  let p = 0;
  let m = 0;
  let h = 0;
  let shop = null;
  let _ = 0;
  let v = teachingNumber2;
  for (const element2 of [element, div2, div3]) {
    element2.classList.add('one');
    box.append(element2);
  }
  function fn2(shop) {
    const list = ctx.rider.using === 'touch' ? [] : fn('use');
    div.replaceChildren(
      makeElement('i', '', ...list, shop.text),
      ...(shop.at ? [makeElement('small', '', shop.at)] : []),
    );
    toggleClass(div, 'nokey', list.length === 0);
  }
  function fn3(n) {
    const r = makeElement('div', 'pill');
    if (ctx.rider.using === 'touch') {
      r.append(n.thumbs ?? '');
    } else {
      for (const [e, i] of n.says) {
        const list = fn(e);
        if (list.length) {
          r.append(makeElement('i', '', ...list, i));
        }
      }
    }
    div2.replaceChildren(r);
  }
  function fn4(e) {
    const n = e.by === 'bell' ? fn('bell') : [];
    const r = teachingTable[e.by];
    const i = e.text.startsWith(r) ? '' : r;
    div3.replaceChildren(
      makeElement('div', 'nudge', ...(i ? [makeElement('i', '', ...n, i)] : []), makeElement('span', '', e.text)),
    );
  }
  const knows = (e) => {
    if (!seen.has(e)) {
      seen.add(e);
      store('knows', [...seen]);
      if (actor?.id === e) {
        stay = Math.min(stay, 0.6);
      }
    }
  };
  return {
    box,
    knows,
    update(t, n) {
      const { rider } = ctx;
      const using3 = rider.using;
      const w = n ? null : controlsOf();
      if (w && (w !== c || using3 !== using)) {
        c = w;
        using = using3;
        fn2(w);
      }
      const T = rider.state === 'inside' && !n;
      const open = w !== null && rider.speed < 3.5 && !(T && using3 === 'touch' && !seen.has('walk'));
      toggleClass(element, 'on', open);
      const D = rider.state === 'riding' && !n;
      const O = D || T;
      if (actor !== null && actor.indoors !== (T || undefined) && !n) {
        if (actor.indoors) {
          knows(actor.id);
        }
        actor = null;
      }
      if (D) {
        if (rider.speed > 1) {
          p += t;
        }
        m -= t;
        h = rider.speed < 1 ? h + t : 0;
      }
      if (O && actor === null && (m <= 0 || T) && !open) {
        for (const actor2 of teachingList) {
          if (
            !(
              actor2.indoors !== (T || undefined) ||
              seen.has(actor2.id) ||
              p < actor2.after ||
              !actor2.fits(rider.speed) ||
              (actor2.id === 'go' && h < (using3 === 'touch' ? 0.3 : 1.2))
            ) &&
            !(using3 === 'touch' ? !actor2.thumbs : !actor2.says.some(([e]) => controlNamesOf(using3)[e]))
          ) {
            actor = actor2;
            using2 = using3;
            stay = actor2.stay;
            fn3(actor2);
            break;
          }
        }
      }
      if (actor !== null) {
        if (using3 !== using2) {
          using2 = using3;
          fn3(actor);
        }
        if (!n) {
          stay -= t;
        }
        if (actor.id === 'go' && rider.speed > (using3 === 'touch' ? 1.8 : 3)) {
          knows('go');
        }
        if (actor.id === 'brake' && out.brake > 0.5) {
          knows('brake');
        }
        if (actor.id === 'look' && out.looking) {
          knows('look');
        }
        if (stay <= 0) {
          knows(actor.id);
          actor = null;
          m = teachingNumber3;
        }
      }
      const open2 = actor !== null && O && !open;
      toggleClass(div2, 'on', open2);
      shaders.telling = open2 || open;
    },
  };
}
