// @ts-nocheck
import { makeElement, setText, store, stored, toggleClass } from './elements.ts';

const streetNamesNumber = 0.35;
const streetNamesNumber2 = 2.2;
const streetNamesNumber3 = 7;
const streetNamesNumber4 = 0.62;
const streetNamesNumber5 = 5;
export function makeStreetNames(ctx, fn) {
  const n = makeElement('b', '');
  const r = makeElement('span', '');
  const line = makeElement('div', 'line', n, r);
  const seen = new Set(stored('places', []));
  let o = 0;
  let s = 0;
  let name = '';
  let id = '';
  let text = '';
  let d = 0;
  let f = true;
  let p = 0;
  let m = '';
  const on = {
    edge: 0,
    s: 0,
    offset: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    distance: 0,
  };
  const g = (e) => e.name === m;
  function fn2(t) {
    const { at, yaw } = ctx.rider;
    m = t;
    return !ctx.world.graph.nearest(at.x, at.z, 60, on, g) || Math.abs(Math.cos(yaw - on.yaw)) > streetNamesNumber4;
  }
  function fn3(name2, id2) {
    if (!name2) {
      return;
    }
    if (name2 === name) {
      text = '';
      d = 0;
      f = false;
      return;
    }
    if (name2 !== text) {
      text = name2;
      d = 0;
    }
    d += streetNamesNumber;
    if (d < streetNamesNumber2 && !f) {
      return;
    }
    name = name2;
    id = id2;
    text = '';
    const i = !seen.has(name2);
    if (i) {
      seen.add(name2);
      store('places', [...seen]);
    }
    ctx.bus.send('place', {
      id: id2,
      name: name2,
    });
    fn(name2, i);
    f = false;
  }
  return {
    line,
    get street() {
      return n.textContent ?? '';
    },
    get place() {
      return name;
    },
    get placeId() {
      return id;
    },
    update(t) {
      s += t;
      toggleClass(line, 'old', s > streetNamesNumber3);
      if ((o -= t) > 0) {
        return;
      }
      o = streetNamesNumber;
      const whereabouts = ctx.world.whereabouts(ctx.rider.at.x, ctx.rider.at.z);
      const l = f;
      fn3(whereabouts.place, whereabouts.placeId);
      const textContent = n.textContent ?? '';
      if (
        !l &&
        whereabouts.street !== textContent &&
        textContent !== '' &&
        whereabouts.street !== '' &&
        !fn2(whereabouts.street) &&
        (p += streetNamesNumber) < streetNamesNumber5
      ) {
        whereabouts.cross = whereabouts.street;
        whereabouts.street = textContent;
      } else {
        p = 0;
      }
      const street = whereabouts.street || name;
      const m = whereabouts.cross && whereabouts.street ? 'at ' + whereabouts.cross : '';
      const name2 = whereabouts.street ? name : '';
      const textContent2 = m && name2 ? m + ', ' + name2 : m || name2;
      if (street !== n.textContent) {
        s = 0;
      }
      setText(n, street);
      setText(r, textContent2);
    },
    afresh() {
      o = 0;
      f = true;
      text = '';
      s = 0;
    },
  };
}
