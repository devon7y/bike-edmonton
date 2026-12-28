// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { Ground } from '../world/schema.ts';
import { inSlices } from '../core/work.ts';
import { groundHeight } from '../street/ground-height.ts';
import { makeWalking } from './walking.ts';
import { seatsOf, seatsOf2 } from './seats.ts';
import { makeWays, stepOf } from './ways.ts';
import { Pose } from './pose.ts';
import { makeBusy3 } from './busy.ts';

let crowdLifeValue;
const crowdLifeNumber = 0.5;
const crowdLifeNumber2 = 3;
const crowdLifeNumber3 = 30;
const crowdLifeNumber4 = 165;
const crowdLifeNumber5 = 9;
const crowdLifeNumber6 = 140;
export const crowdLifeOf = (ctx) => (crowdLifeValue ??= crowdLifeOf2(ctx));
async function crowdLifeOf2(ctx) {
  const world = ctx.world;
  const ways = await inSlices(makeBusy3(await world.data.walked(), world.graph, world.groundY));
  const survey = makeWays(world, ways);
  const people = Math.min(400, ctx.quality.people);
  const doors = [];
  const spots = [];
  const byKey = new Map();
  const byKey2 = new Map();
  const l = [];
  const posts = [];
  const d = makeWalking(
    {
      world,
      movers: ctx.movers,
      rider: ctx.rider,
      random: ctx.random('crowd'),
      ways,
      survey,
      spots,
      doors,
      posts,
    },
    people,
  );
  const step = d.step;
  const list = new Int32Array(8000);
  const list2 = new Int32Array(8000);
  const vector3 = new Vector3();
  let x = 0;
  let z = 0;
  let v = ctx.options.shot === null;
  let y = 0;
  let b = false;
  let now = -1;
  let S = true;
  let now2 = -1;
  let left = 0;
  let T = 1;
  let measured = 0;
  let prev = null;
  ctx.bus.on('jump', () => {
    b = false;
    now2 = -1;
  });
  ctx.bus.on('shown', () => {
    S = false;
  });
  ctx.bus.on('trick', (last) => {
    if (
      last.phase === 'start' &&
      last.trick !== 'skid' &&
      last.trick !== 'nearmiss' &&
      last.trick !== 'draft' &&
      last.trick !== 'bump'
    ) {
      d.notice(ctx.rider.at.x, ctx.rider.at.z, 24, 2.8, last.trick === 'hop' ? 0.05 : 0.4);
    }
  });
  ctx.bus.on('bell', () => {
    d.ring();
    d.notice(ctx.rider.at.x, ctx.rider.at.z, 13, 1.3);
  });
  function fn() {
    const eye = ctx.eye ?? ctx.camera.position;
    const view = d.view;
    view.x = eye.x;
    view.y = eye.y;
    view.z = eye.z;
    ctx.camera.getWorldDirection(vector3);
    const distance = Math.hypot(vector3.x, vector3.z);
    if (distance > 0.05) {
      view.fx = vector3.x / distance;
      view.fz = vector3.z / distance;
    }
    return eye;
  }
  function fn2(e, i) {
    left = 0;
    for (const a of [crowdLifeNumber4, 55]) {
      const o = ways.near(e, i, a, list);
      for (let i = 0; i < o && left < list2.length; i++) {
        const i2 = list[i];
        const from = ways.from[i2];
        if (survey.stale(i2) && world.tileData(Math.floor(ways.x[from] / 128), Math.floor(ways.z[from] / 128))) {
          list2[left++] = i2;
        }
      }
    }
  }
  return Object.assign(d, {
    blend: (t) => Math.min(1, (d.late(t.row) + ctx.clock.blend) / 4),
    step() {
      if (b && T) {
        d.set(
          ctx.clock.now,
          v ? crowdLifeNumber5 : people,
          ctx.sky.hour,
          ctx.rider.state !== 'above' && ctx.rider.state !== 'inside',
        );
        step();
      }
    },
    frame() {
      const n = fn();
      const state = ctx.rider.state;
      if (state === 'riding') {
        v = false;
      } else if (state === 'above' && ctx.options.shot === null) {
        v = true;
      }
      d.sparse(v);
      if (Math.hypot(n.x - x, n.z - z) > 45) {
        b = false;
      }
      x = n.x;
      z = n.z;
      const o = n.y - world.groundY(n.x, n.z) > crowdLifeNumber6;
      T = +!o;
      if (o) {
        if (!b) {
          return;
        }
        b = false;
        d.empty();
        return;
      }
      const now3 = performance.now() + (S ? crowdLifeNumber3 : b ? crowdLifeNumber : crowdLifeNumber2);
      while ((prev || l.length) && performance.now() < now3) {
        prev ??= fn6(l.pop());
        if (prev.next().done) {
          prev = null;
        }
      }
      if (now2 < 0 || ctx.clock.now - now2 > 0.5 || (left === 0 && !b)) {
        fn2(n.x, n.z);
        now2 = ctx.clock.now;
      }
      while (left > 0 && performance.now() < now3) {
        const e = list2[--left];
        if (survey.stale(e)) {
          survey.now(e);
          measured++;
        }
      }
      if (b) {
        return;
      }
      const liveTile = world.liveTile(n.x, n.z);
      if (left > 0 || prev || l.length || !world.settled(crowdLifeNumber4)) {
        y = 0;
      } else if (!(!liveTile && world.has(Math.floor(n.x / 128), Math.floor(n.z / 128)) && ++y < 40)) {
        d.set(ctx.clock.now, v ? crowdLifeNumber5 : people, ctx.sky.hour, false);
        d.fill();
        b = true;
        now = ctx.clock.now;
      }
    },
    tile(tile, n) {
      const i = tile.tx + ',' + tile.tz;
      fn3(tile, i, n !== 'out');
      fn4(tile, i, n !== 'out');
      if (n === 'out') {
        const e = byKey.get(i);
        if (!e) {
          return;
        }
        byKey.delete(i);
        for (const runner of e) {
          runner.live = false;
        }
        for (let count = posts.length - 1; count >= 0; count--) {
          if (!posts[count].spot.live) {
            posts.splice(count, 1);
          }
        }
        fn5();
      } else {
        if (tile.lod === 0) {
          survey.changed(tile.x0 + 64, tile.z0 + 64, 92.16, list);
          now2 = -1;
          if (S || ctx.clock.now === now) {
            b = false;
          }
        }
        if (tile.lod < 2 && !byKey.has(i)) {
          byKey.set(i, []);
          l.push({
            tx: tile.tx,
            tz: tile.tz,
          });
        }
      }
    },
    ready: () => b || !T,
    stats: () => ({
      people: d.count(),
      chosen: d.chosen(),
      spots: spots.length,
      doors: doors.length,
      measured,
      left,
    }),
  });
  function fn3(tile, t, n) {
    if (byKey2.delete(t)) {
      doors.length = 0;
      for (const value of byKey2.values()) {
        for (const t of value) {
          doors.push(t);
        }
      }
    }
    if (!n || tile.lod !== 0) {
      return;
    }
    const list = [];
    for (const shop of tile.kept.shops ?? []) {
      const doors = shop?.doors;
      for (let i = 0; doors && i + 3 < doors.length; i += 4) {
        list.push({
          x: doors[i],
          y: doors[i + 1],
          z: doors[i + 2],
          yaw: doors[i + 3],
        });
      }
    }
    if (list.length) {
      byKey2.set(t, list);
      for (const e of list) {
        doors.push(e);
      }
    }
  }
  function fn4(tile, key, n) {
    if (!(tile.lod !== 0 && n)) {
      for (let count = posts.length - 1; count >= 0; count--) {
        if (posts[count].key === key) {
          posts[count].spot.live = false;
          for (const runner of posts[count].line) {
            runner.live = false;
          }
          posts.splice(count, 1);
        }
      }
      fn5();
      if (n) {
        for (const n of tile.kept.clutter ?? []) {
          const keepers = n?.keepers;
          for (let i = 0; keepers && i + 3 < keepers.length; i += 4) {
            const line = seatsOf(keepers[i], keepers[i + 2], keepers[i + 3]);
            for (const e of line) {
              spots.push(e);
            }
            posts.push({
              key,
              line,
              spot: {
                x: keepers[i],
                post: keepers[i + 1],
                z: keepers[i + 2],
                yaw: keepers[i + 3],
                doing: Pose.Tend,
                seat: 0,
                with: null,
                leaves: false,
                taken: false,
                live: true,
              },
            });
          }
        }
      }
    }
  }
  function fn5() {
    let length = 0;
    for (const spot of spots) {
      if (spot.live) {
        spots[length++] = spot;
      }
    }
    spots.length = length;
  }
  function* fn6({ tx, tz }) {
    const r = tx + ',' + tz;
    const tileData = world.tileData(tx, tz);
    if (!tileData || !byKey.has(r)) {
      return;
    }
    yield;
    const list = seatsOf2(tileData);
    for (let i = 0; i < 19; i++) {
      for (let i2 = 0; i2 < 19; i2++) {
        if (!i2) {
          yield;
        }
        const fn = (i3) => stepOf(tx * 400 + i * 20 + i3, tz * 400 + i2);
        const x = (tx + (i + fn(0)) / 19) * 128;
        const z = (tz + (i2 + fn(1)) / 19) * 128;
        if (fn(2) > 0.5) {
          continue;
        }
        const l = groundHeight(tileData, x, z);
        const u = l < 0 ? -1 : tileData.t.areas.kind[l];
        if (u !== Ground.Plaza && u !== Ground.Pier) {
          continue;
        }
        const yaw = fn(3) * Math.PI * 2;
        const f = fn(4);
        const with2 = {
          x,
          z,
          yaw,
          seat: 0,
          with: null,
          leaves: true,
          square: true,
          taken: false,
          live: true,
          doing: f < 0.25 ? Pose.Film : f < 0.45 ? Pose.Phone : f < 0.6 ? Pose.Talk : Pose.Stand,
        };
        list.push(with2);
        if (with2.doing !== Pose.Talk) {
          continue;
        }
        const with3 = {
          ...with2,
          x: x + Math.sin(yaw) * 0.85,
          z: z - Math.cos(yaw) * 0.85,
          yaw: yaw + Math.PI,
          with: with2,
        };
        with2.with = with3;
        list.push(with3);
      }
    }
    if (byKey.has(r)) {
      byKey.set(r, list);
      for (const spot of list) {
        spots.push(spot);
        if (spot.regular) {
          posts.push({
            key: '',
            spot,
            line: [],
          });
        }
      }
    }
  }
}
