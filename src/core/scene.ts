// @ts-nocheck
import { Group, Vector3 } from 'three/webgpu';
import { Drawn2, makeDrawn } from './props/drawn.ts';
import { makeRows } from './props/rows.ts';
import { isPhone } from './quality.ts';
import { MovingLoad, movingLoadOf4 } from './props/moving-load.ts';
import { Hand } from './props/hand.ts';
import { propNodesValue, propNodesValue2, vector3, vector3_2 } from './props/prop-nodes.ts';
import { layout, layout2 } from './cull/view.ts';
import { makeMeshes } from './props/meshes.ts';
import { Choose2, chooseNumber2 } from './props/choose.ts';
import { Seen } from './props/seen.ts';
import { nodeFunctionsNumber3 } from './node-functions.ts';

const sceneNumber = 1024;
const sceneNumber2 = 210;
const sceneValue = isPhone() ? 60 : 12;
const sceneNumber3 = 120;
const sceneNumber4 = 4;
const sceneNumber5 = 12;
const sceneNumber6 = 0.4;
const sceneNumber7 = 3;
const sceneNumber8 = 30;
const sceneNumber9 = 15;
const sceneNumber10 = 2;
const sceneOf = (renderer) =>
  renderer.backend.isWebGLBackend === true && new URLSearchParams(location.search).get('lists') !== '0';
const sceneOf2 = (renderer) =>
  renderer.backend.isWebGPUBackend === true && renderer.hasFeature('indirect-first-instance');
export function makeScene({ scene, camera, quality, renderer, city = null }) {
  const group = new Group();
  group.name = 'props';
  group.matrixAutoUpdate = false;
  scene.add(group);
  const o = new Seen();
  const vector3_3 = new Vector3();
  const vector3_4 = new Vector3();
  const vector3_5 = new Vector3();
  const fn = (e, t) => p.wants(e, o.at, t) || p.wants(e, vector3_5, t);
  const drawer = city
    ? makeDrawn(city, group)
    : renderer && sceneOf2(renderer)
      ? makeRows(group)
      : renderer && sceneOf(renderer)
        ? makeRows(group, true, quality.tier === 'phone' ? renderer : null)
        : makeMeshes(group);
  const f = isPhone() && (!!city || (!!renderer && !sceneOf2(renderer) && sceneOf(renderer)));
  const p = city
    ? new Drawn2(drawer, () => new Seen(), city)
    : new Choose2(drawer, () => new Seen(), quality.tier === 'phone');
  const byKey = new Map();
  const list = [];
  const prop = {
    copies: 0,
    triangles: 0,
    stood: 0,
  };
  let v = false;
  let y = 0;
  let now = NaN;
  let x = 0;
  let S = null;
  const list2 = [];
  const seen = new Set();
  function fn2(making, for2, wanted) {
    if (!making.waits && (!isPhone() || wanted())) {
      do {
        if (making.step()) {
          return;
        }
      } while (!making.bare);
    }
    list2.push({
      making,
      for: for2,
      wanted,
    });
  }
  const fn3 = (e) => {
    const index = list2.findIndex(e);
    if (index >= 0) {
      list2.splice(index, 1);
    }
  };
  let D = 0;
  const byKey2 = new Map();
  const byKey3 = new Map();
  let now2 = 0;
  function fn4(seen) {
    for (const [prop, side] of byKey3) {
      if (prop.count) {
        side.seen = seen;
      }
      if (!(seen - side.seen < sceneNumber9 * 1000)) {
        byKey3.delete(prop);
        for (const awning of prop.drawn) {
          awning.drop();
        }
        prop.give([]);
        side.start();
      }
    }
    for (const [e, t] of byKey2) {
      if (!(fn(e, t.far + sceneNumber8) || list2.some((shot) => !shot.for && shot.making.name === e))) {
        byKey2.delete(e);
        p.undefine(e);
        t.start();
      }
    }
  }
  let M = false;
  const fn5 = () => !M || x > 3;
  let now3 = 0;
  function fn6(ctx) {
    if (!list2.length) {
      now3 = performance.now();
      return;
    }
    const t = fn5();
    const n = !p.opened || ctx.rider.state === 'above';
    const now = performance.now();
    const now2 = Math.min(600, now - now3);
    const now4 = now + (n ? (isPhone() ? Math.max(sceneNumber5, now2 * sceneNumber6) : sceneNumber4) : 0);
    now3 = now;
    let o = t ? 0 : D % list2.length;
    for (
      let count = t ? list2.length : Math.min(isPhone() && n ? sceneNumber3 : sceneValue, list2.length);
      count > 0 && list2.length;
      count--
    ) {
      if (o >= list2.length) {
        o = 0;
      }
      const { making, wanted } = list2[o];
      if (!wanted()) {
        o++;
        continue;
      }
      const bare = making.bare;
      let i = making.step();
      while (t && !i && !making.bare) {
        i = making.step();
      }
      if (i) {
        list2.splice(o, 1);
      } else {
        o++;
      }
      if (!t && !bare && performance.now() >= now4) {
        D = o;
        return;
      }
    }
    D = o;
    if (t || ctx.rider.state !== 'above' || isPhone()) {
      return;
    }
    const now5 = performance.now() + sceneNumber10;
    for (let e = 0; e < list2.length && performance.now() < now5;) {
      if (list2[e].making.step(false)) {
        list2.splice(e, 1);
      } else if (list2[e].making.bare) {
        e++;
      }
    }
  }
  return {
    define(e, levels) {
      seen.add(e);
      const n = isPhone() && e !== 'warm';
      const [levels2, from] = n ? movingLoadOf4(levels) : [levels, 0];
      fn3((shot) => !shot.for && shot.making.name === e);
      const far = (levels2.at(-1)?.to ?? 0) * 1.2 + 40;
      const start = () =>
        fn2(
          new MovingLoad(
            e,
            levels2,
            (t) => {
              p.define(e, t);
              if (n && f) {
                for (const level of levels2) {
                  level.forget?.();
                }
                byKey2.set(e, {
                  far,
                  start,
                });
              }
            },
            drawer.shaped && ((e) => drawer.shaped(e, layout)),
            from,
          ),
          null,
          () => e === 'warm' || fn(e, far),
        );
      byKey2.delete(e);
      start();
    },
    has: (e) => seen.has(e),
    moving(text, levels, count) {
      const hand = new Hand(text, count, drawer);
      const prop = byKey.get(text);
      const [levels2, from] = isPhone() && text !== 'warm' ? movingLoadOf4(levels) : [levels, 0];
      seen.add(text);
      const start = () =>
        fn2(
          new MovingLoad(
            text,
            levels2,
            (t) => {
              hand.give(t);
              if (f && text !== 'warm') {
                for (const level of levels2) {
                  level.forget?.();
                }
                byKey3.set(hand, {
                  seen: performance.now(),
                  start,
                });
              }
            },
            drawer.shaped && ((e) => drawer.shaped(e, layout2)),
            from,
          ),
          hand,
          () => text === 'warm' || hand.count > 0,
        );
      start();
      if (prop) {
        byKey3.delete(prop);
        fn3((shot) => shot.for === prop);
        for (const awning of prop.drawn) {
          awning.drop();
        }
        list.splice(list.indexOf(prop), 1);
      }
      byKey.set(text, hand);
      list.push(hand);
      return hand;
    },
    tile: (e, t) => {
      p.tile(e, t);
    },
    frame(ctx) {
      if (!S) {
        S = ctx.bus.on('jump', () => {
          p.opened = false;
          y += nodeFunctionsNumber3;
          now2 = 0;
        });
        ctx.bus.on('shown', () => {
          M = true;
        });
      }
      x = ctx.clock.now === now && !ctx.clock.paused ? x + 1 : 0;
      now = ctx.clock.now;
      if (x > 3) {
        p.opened = false;
        if (p.busyUntil > p.time) {
          y += nodeFunctionsNumber3;
        }
      } else if (!p.opened && ctx.world.settled()) {
        p.opened = true;
      }
      p.atOnce = fn5();
      o.set(camera, ctx.sky.sunDir, quality.props / sceneNumber2, chooseNumber2);
      vector3_5.copy(ctx.eye ?? (ctx.rider.state === 'above' ? ctx.rider.at : o.at));
      if (byKey2.size && performance.now() > now2 + sceneNumber7 * 1000) {
        now2 = performance.now();
        fn4(now2);
      }
      fn6(ctx);
      vector3_4.copy(vector3_3);
      let r = false;
      if (!v || Math.abs(o.at.x - vector3_3.x) > sceneNumber || Math.abs(o.at.z - vector3_3.z) > sceneNumber) {
        vector3_3.set(
          Math.round(o.at.x / sceneNumber) * sceneNumber,
          0,
          Math.round(o.at.z / sceneNumber) * sceneNumber,
        );
        if (v) {
          p.shift(vector3_3.x - vector3_4.x, vector3_3.y - vector3_4.y, vector3_3.z - vector3_4.z);
        } else {
          vector3_4.copy(vector3_3);
          p.all();
        }
        v = r = true;
        group.matrix.makeTranslation(vector3_3);
        group.matrixWorldNeedsUpdate = true;
        group.updateMatrixWorld(true);
      }
      vector3_2.value.subVectors(vector3_3, vector3_4);
      vector3.value.subVectors(o.at, vector3_3);
      propNodesValue.value = o.reach;
      propNodesValue2.value = p.time = ctx.clock.now + y;
      p.frame(o, vector3_3.x, vector3_3.y, vector3_3.z);
      for (const e of list) {
        e.frame(o, quality.shadowReach, vector3_3.x, vector3_3.y, vector3_3.z, vector3_4.x, vector3_4.y, vector3_4.z);
      }
      drawer.flush();
      if (r) {
        drawer.touch();
      }
    },
    ready: () => v && p.settled() && !list2.some((e) => e.wanted()),
    stats() {
      prop.copies = prop.triangles = prop.stood = 0;
      p.count(prop);
      for (const prop2 of list) {
        for (const extra of prop2.drawn) {
          prop.copies += extra.seen;
          prop.triangles += extra.seen * extra.weight;
        }
      }
      return {
        props: prop.copies,
        propsStood: prop.stood,
        propDraws: drawer.draws(),
        propTriangles: prop.triangles,
      };
    },
    pending: () => list2.filter((e) => e.wanted()).map(({ making }) => making.name + ' ' + making.state),
    makeAll: () =>
      list2
        .splice(0)
        .map(({ making }) => {
          while (!making.step() && !making.bare) {}
          return [making.name, Math.round(making.longest * 10) / 10];
        })
        .sort((a, b) => b[1] - a[1]),
    weigh: () =>
      [...p.runs(), ...list.flatMap((prop) => prop.drawn)]
        .filter((side) => side.seen + side.shades)
        .map((extra) => ({
          name: extra.name,
          to: extra.level.to,
          each: Math.round(extra.weight),
          view: extra.seen,
          shades: extra.shades,
          triangles: Math.round(extra.weight * (extra.seen + extra.shades)),
        }))
        .sort((a, b) => b.triangles - a.triangles),
  };
}
