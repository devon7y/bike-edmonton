// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { makeMapPicture2 } from './map-picture.ts';
import { makeStreetNames } from './street-names.ts';
import { doControls2, doControls4, out, shaders } from '../ride/controls.ts';
import { settingsOf } from './settings.ts';
import { pageOf } from './page.ts';
import { doLooks } from './looks.ts';
import { makeTeaching } from './teaching.ts';
import { makeTouchButtons } from './touch-buttons.ts';
import { doTilt2 } from './tilt.ts';
import { makeButton, makeElement, setText, store, stored, toggleClass } from './elements.ts';

const systemNumber = edmonton.metric ? 3.6 : 2.23694;
const systemText = '<path d="M5 7.5h14M5 12h14M5 16.5h14"/>';
const systemText2 =
  '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3.2"/>';
let systemValue = null;
export const system = {
  name: 'ui',
  start(ctx) {
    doLooks();
    const matches = matchMedia('(pointer: coarse)').matches;
    const element = makeElement('div', matches ? 'ride touching' : 'ride');
    const div = makeElement('div', 'stage');
    ctx.ui.append(element);
    const i = makeElement('b', '');
    const a = makeElement('span', '');
    const element2 = makeElement('div', 'card soft', i, a);
    const s = [];
    let stay = 0;
    let l = 0;
    let on = stored('bare', false);
    const fn = (title, line = '', find = false) => {
      if (!s.some((t) => t.title === title)) {
        if (s.length > 2) {
          s.shift();
        }
        s.push({
          title,
          line,
          find,
          stay: find ? 6 : line ? 5 : 3.6,
        });
      }
    };
    doControls4((e) => fn(e.title, e.line));
    const readiness = makeStreetNames(ctx, (t) => {
      if (ctx.clock.now > 4) {
        fn(t);
      }
    });
    const stream = makeMapPicture2(ctx, () => ctx.bus.send('map.open', undefined));
    const element3 = makeElement('div', 'here soft', stream.box, readiness.line);
    const h = makeElement('b', '', '0');
    const element4 = makeElement('div', 'pace soft', h, makeElement('span', '', edmonton.metric ? 'km/h' : 'mph'));
    const stream2 = makeTeaching(ctx);
    const context = pageOf(ctx, () => [readiness.street, readiness.place].filter(Boolean).join(', ') || edmonton.name);
    const y = settingsOf(ctx, {
      photo: () => context.open(),
      place: () => readiness.place,
      get bare() {
        return on;
      },
      hideAll(on2) {
        on = on2;
        store('bare', on2);
      },
    });
    const element5 = makeElement('div', 'corner soft');
    if (matches) {
      const fn = (e, t, close) => {
        const div = makeButton('', close);
        div.setAttribute('aria-label', e);
        div.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${t}</svg>`;
        return div;
      };
      element5.append(
        fn('Pause', systemText, () => y.show()),
        fn('Change view', systemText2, () => doControls2('view')),
      );
    } else {
      element5.append(makeButton('', () => y.show(), 'Pause'));
    }
    div.append(element3, element2, element4, stream2.box, element5);
    const stream3 = matches ? makeTouchButtons(ctx) : null;
    if (stream3) {
      div.prepend(stream3.box);
      ctx.rider.using = 'touch';
      doTilt2();
    }
    element.append(div, context.box, y.box);
    const fn2 = () => ctx.rider.state !== 'above' && !ctx.ui.classList.contains('aloft');
    window.addEventListener('keydown', (event) => {
      out.on = false;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const t = event.target instanceof HTMLInputElement;
      if (shaders.photo) {
        if (event.code === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
          context.save();
        } else if (event.code === 'KeyP' || event.code === 'Escape') {
          context.close();
        } else {
          return;
        }
      } else if (y.open) {
        if (event.code !== 'Escape' || y.box.style.visibility) {
          return;
        }
        y.hide();
      } else if (!fn2() || t) {
        return;
      } else if (event.code === 'Escape') {
        y.show();
      } else if (event.code === 'KeyP') {
        context.open();
      } else if (event.code === 'KeyH') {
        on = !on;
        store('bare', on);
      } else {
        return;
      }
      event.preventDefault();
    });
    let C = false;
    let w = 0;
    const fn3 = () => {
      const gamepads = navigator.getGamepads?.();
      if (!gamepads) {
        return;
      }
      let t = false;
      for (let i = 0; i < gamepads.length; i++) {
        if (gamepads[i]?.connected && gamepads[i].buttons[9]?.pressed) {
          t = true;
        }
      }
      if (t && !C) {
        if (shaders.photo) {
          context.close();
        } else if (y.open) {
          y.hide();
        } else if (fn2()) {
          y.show();
        }
      }
      C = t;
    };
    if (!matches) {
      window.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'mouse' && event.buttons === 0) {
          w = 2.5;
        }
      });
    }
    const seen = new Set(stored('docks', []));
    const fn4 = (t) => {
      const name = ctx.world.stations[t]?.name ?? '';
      if (name && !seen.has(name)) {
        seen.add(name);
        store('docks', [...seen]);
      }
      return name;
    };
    ctx.bus.on('dock.take', ({ station }) => {
      fn4(station);
    });
    ctx.bus.on('dock.return', ({ station }) => fn('Bike docked', fn4(station)));
    ctx.bus.on('jump', () => {
      readiness.afresh();
      s.length = 0;
      stay = Math.min(stay, 0.2);
    });
    ctx.bus.on('bell', () => stream2.knows('bell'));
    ctx.bus.on('view', () => stream2.knows('view'));
    ctx.bus.on('map.open', () => stream2.knows('map'));
    let now = performance.now();
    let k = 0;
    systemValue = (r) => {
      const now2 = performance.now();
      const C = Math.min(0.1, (now2 - now) / 1000);
      const E = ctx.clock.paused ? C : r;
      now = now2;
      fn3();
      if (y.open) {
        y.pad();
      }
      if (shaders.photo) {
        context.update(E);
      }
      const open = !fn2() || y.open || shaders.photo;
      const { rider } = ctx;
      toggleClass(element, 'away', y.open || shaders.photo);
      toggleClass(element3, 'on', !open && !on);
      shaders.clear = open || on;
      if (open) {
        shaders.telling = false;
      } else {
        readiness.update(E);
        stream3?.update(E);
        if (!on) {
          stream.update();
        }
        k = rider.speed > 0.6 ? 1.5 : k - E;
        setText(h, String(Math.round(Math.abs(rider.speed) * systemNumber)));
        toggleClass(element4, 'on', !on && k > 0 && rider.state === 'riding' && !(matches && rider.view === 'bars'));
        l -= E;
        if (stay > 0 && (stay -= E) <= 0) {
          l = 0.9;
        }
        if (stay <= 0 && l <= 0 && s.length) {
          const e = s.shift();
          setText(i, e.title);
          setText(a, e.line);
          toggleClass(element2, 'find', e.find);
          stay = e.stay;
        }
        toggleClass(element2, 'on', stay > 0 && !on);
        stream2.update(E, on || rider.state === 'mounting' || rider.state === 'docking');
        w -= C;
        toggleClass(element5, 'on', matches || w > 0);
      }
    };
  },
  frame(e) {
    systemValue?.(e);
  },
};
