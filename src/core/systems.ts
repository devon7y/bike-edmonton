// @ts-nocheck
import * as bike from '../bike/system.ts';
import * as escapes from '../buildings/escapes/system.ts';
import * as rails from '../buildings/rails/system.ts';
import * as roofs from '../buildings/roofs/system.ts';
import * as cars from '../cars/system.ts';
import * as sight from './sight/system.ts';
import * as far from '../far/system.ts';
import * as film from '../film/system.ts';
import * as green from '../green/system.ts';
import * as trees from '../green/trees/system.ts';
import * as ambient from '../light/ambient/system.ts';
import * as light from '../light/system.ts';
import * as map from '../map/system.ts';
import * as crowd from '../people/crowd/system.ts';
import * as lines from '../people/lines/system.ts';
import * as people from '../people/system.ts';
import * as post from '../post/system.ts';
import * as clutter from '../props/clutter/system.ts';
import * as props from '../props/system.ts';
import * as camera from '../ride/camera/system.ts';
import * as ride from '../ride/system.ts';
import * as body from '../rider/body/system.ts';
import * as motion from '../rider/motion/system.ts';
import * as shops from '../shops/system.ts';
import * as signs from '../signs/system.ts';
import * as sky from '../sky/system.ts';
import * as sound from '../sound/system.ts';
import * as lightRail from '../spans/elsewhere/system.ts';
import * as glass from '../surfaces/glass/system.ts';
import * as surfaces from '../surfaces/system.ts';
import * as traffic from '../traffic/system.ts';
import * as tricks from '../tricks/system.ts';
import * as credits from '../ui/credits/system.ts';
import * as ui from '../ui/system.ts';
import * as water from '../water/system.ts';
import { isPhone } from './quality.ts';

const systemsValue =
  'surfaces.signs.ride.tricks.bike.ride/camera.map.film.rider.traffic.cars.people.props.street.green.water.buildings.shops.spans.far.places.eggs..sky.light.light/ambient.sound.ui.post'.split(
    '.',
  );
const systemsList = [
  'surfaces',
  'sky',
  'light',
  'light/ambient',
  'water',
  'far',
  'spans',
  'ui',
  'map',
  'map/boats',
  'post',
];
const systemsList2 = ['surfaces', 'light/ambient'];
const systemsOf = (folder) => isPhone() && folder === 'spans';
const assign = Object.assign({
  '../bike/system.ts': bike,
  '../buildings/escapes/system.ts': escapes,
  '../buildings/rails/system.ts': rails,
  '../buildings/roofs/system.ts': roofs,
  '../cars/system.ts': cars,
  './sight/system.ts': sight,
  '../far/system.ts': far,
  '../film/system.ts': film,
  '../green/system.ts': green,
  '../green/trees/system.ts': trees,
  '../light/ambient/system.ts': ambient,
  '../light/system.ts': light,
  '../map/system.ts': map,
  '../people/crowd/system.ts': crowd,
  '../people/lines/system.ts': lines,
  '../people/system.ts': people,
  '../post/system.ts': post,
  '../props/clutter/system.ts': clutter,
  '../props/system.ts': props,
  '../ride/camera/system.ts': camera,
  '../ride/system.ts': ride,
  '../rider/body/system.ts': body,
  '../rider/motion/system.ts': motion,
  '../shops/system.ts': shops,
  '../signs/system.ts': signs,
  '../sky/system.ts': sky,
  '../sound/system.ts': sound,
  '../spans/elsewhere/system.ts': lightRail,
  '../surfaces/glass/system.ts': glass,
  '../surfaces/system.ts': surfaces,
  '../traffic/system.ts': traffic,
  '../tricks/system.ts': tricks,
  '../ui/credits/system.ts': credits,
  '../ui/system.ts': ui,
  '../water/system.ts': water,
});
const index = systemsValue.indexOf('');
const systemsList3 = ['surfaces', 'sky', 'light', 'post'];
function systemsOf2(folder) {
  for (let folder2 = folder; folder2; folder2 = folder2.slice(0, Math.max(0, folder2.lastIndexOf('/')))) {
    const index = systemsValue.indexOf(folder2);
    if (index >= 0) {
      return index;
    }
  }
  return index;
}
export function listSystems(only, promise) {
  const changed = Object.entries(assign).map(([list, part]) => ({
    folder: list.slice(3, -10),
    systems: part.systems ?? (part.system ? [part.system] : []),
  }));
  changed.sort((a, b) => systemsOf2(a.folder) - systemsOf2(b.folder) || (a.folder < b.folder ? -1 : 1));
  return changed.flatMap(({ folder, systems }) =>
    systems
      .filter((system) => {
        const list = [system.name, folder, folder.split('/')[0]];
        return list.some((e) => promise.has(e))
          ? false
          : !only || systemsList3.includes(folder.split('/')[0]) || list.some((t) => only.has(t));
      })
      .map((system) => ({
        system,
        opening: systemsList.includes(folder),
        shown: systemsList.includes(folder) && !systemsList2.includes(folder) && !systemsOf(folder),
      })),
  );
}
export function makeSystems(parts) {
  const live = [];
  const byKey = new Map();
  const seen = new Set();
  const drop = (e, n, r) => {
    console.error(`${e.name} failed in ${n} and is left out`, r);
    const index = live.indexOf(e);
    if (index >= 0) {
      live.splice(index, 1);
    }
  };
  const strike = (e, t, r) => {
    const a = (byKey.get(e) ?? 0) + 1;
    byKey.set(e, a);
    if (a === 1) {
      console.error(e.name + ' threw in ' + t, r);
    }
    if (a >= 20) {
      drop(e, t, r);
    }
  };
  const fn = (e, t, n) => {
    try {
      e.tile?.(t, n);
    } catch (error) {
      strike(e, 'tile', error);
    }
  };
  return {
    live,
    drop,
    strike,
    crier: {
      name: 'systems',
      start() {},
      tile(e, n) {
        if (n === 'out') {
          seen.delete(e);
        } else {
          seen.add(e);
        }
        for (const r of live) {
          fn(r, e, n);
        }
      },
    },
    admit(n) {
      const fn2 = (t) => parts.findIndex((part) => part.system === t);
      const index = live.findIndex((e) => fn2(e) > fn2(n));
      live.splice(index < 0 ? live.length : index, 0, n);
      for (const e of seen) {
        fn(n, e, 'in');
      }
    },
  };
}
