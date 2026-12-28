// @ts-nocheck
import { DirectionalLight } from 'three/webgpu';
import { LampNode2, doLampNode } from './lamp-node.ts';
import { nightOf, nightOf2, nightOf3, vector3 } from './night.ts';
import { isPhone } from '../core/quality.ts';
import { ambientNodeOf2 } from './ambient-node.ts';
import { getOverrideMaterial } from './chalk.ts';
import { SunShadow } from './sun-shadow.ts';
import { daylightOf } from './daylight.ts';

let shadowNode;
const directionalLight = new DirectionalLight(16777215, 1);
const systemThing = new LampNode2();
const systemTable = {
  y: 0,
  surface: '',
  kind: 'road',
  nx: 0,
  ny: 1,
  nz: 0,
};
let hour = NaN;
export const system = {
  name: 'light',
  start(ctx) {
    const { renderer } = ctx;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = 1;
    directionalLight.name = 'sun';
    directionalLight.castShadow = true;
    shadowNode = new SunShadow(
      directionalLight,
      makeSystem(ctx.quality, ctx.options.get('squares')),
      ctx.camera,
      renderer,
    );
    shadowNode.setBeyond(ambientNodeOf2);
    shadowNode.clock = ctx.sky.nodes.time;
    shadowNode.world = ctx.scene;
    directionalLight.shadow.shadowNode = shadowNode;
    doLampNode(renderer);
    ctx.scene.add(directionalLight, directionalLight.target, systemThing.light, shadowNode.wipe);
    doSystem(ctx);
    ctx.bus.on('jump', () => shadowNode.renew());
    ctx.bus.on('shown', () => {
      shadowNode.covered = false;
      shadowNode.renew();
    });
    if (ctx.options.shot !== null) {
      shadowNode.covered = false;
      shadowNode.hurry = true;
    }
    if (ctx.options.get('chalk') !== null) {
      ctx.scene.overrideMaterial = getOverrideMaterial();
    }
  },
  frame(e, ctx) {
    doSystem(ctx);
    if (isPhone() && ctx.options.shot === null) {
      shadowNode.hurry = ctx.rider.state === 'above' && ctx.world.settled();
    }
    ctx.camera.updateMatrixWorld();
    const { x, y, z } = ctx.camera.position;
    shadowNode.place(Math.max(ctx.world.groundY(x, z), ctx.world.footing(x, z, y, systemTable).y));
    systemThing.frame(ctx);
  },
  ready: () => shadowNode.settled,
  tile: (e, t) => systemThing.tile(e, t),
};
function makeSystem(quality, option) {
  const size = quality.shadowMap;
  if (option) {
    const cascades = option.split(';').map((text) => {
      const [half, ahead, reach] = text.split(',').map(Number);
      return {
        half,
        ahead,
        reach,
      };
    });
    return {
      size,
      near: cascades.length - 1,
      moving: Math.min(3, cascades.length),
      seek: 6,
      read: 14,
      cascades,
    };
  }
  if (quality.cascades < 3) {
    return {
      size,
      near: 1,
      moving: 2,
      seek: 3,
      read: 5,
      cascades: [
        {
          half: 17,
          ahead: 10,
          reach: 30,
        },
        {
          half: quality.shadowReach,
          ahead: quality.shadowReach * 0.5,
          reach: quality.shadowReach * 1.3,
        },
      ],
    };
  }
  if (quality.tier === 'phone') {
    return {
      size,
      near: 2,
      moving: 2,
      brisk: 1,
      seek: 3,
      read: 5,
      window: true,
      cascades: [
        {
          half: 11,
          ahead: 7,
          reach: 24,
        },
        {
          half: 46,
          ahead: 28,
          reach: 64,
        },
        {
          half: 230,
          ahead: 130,
          reach: 320,
        },
      ],
    };
  }
  if (quality.shadowMap > 4096) {
    return {
      size,
      near: 3,
      moving: 3,
      seek: 6,
      read: 14,
      cascades: [
        {
          half: 14,
          ahead: 9,
          reach: 30,
        },
        {
          half: 70,
          ahead: 42,
          reach: 98,
        },
        {
          half: 430,
          ahead: 235,
          reach: 640,
        },
        {
          half: 1400,
          ahead: 640,
          reach: 2000,
        },
      ],
    };
  }
  const half = quality.shadowReach * 0.95;
  return {
    size,
    near: 2,
    moving: 3,
    seek: quality.m3 ? 4 : quality.tier === 'film' ? 6 : 4,
    read: quality.m3 ? 10 : quality.tier === 'film' ? 14 : 8,
    cascades: [
      {
        half: 9.5,
        ahead: 6,
        reach: 20,
      },
      {
        half: 40,
        ahead: 24,
        reach: 56,
      },
      {
        half,
        ahead: half * 0.55,
        reach: quality.shadowReach * 1.4,
      },
      {
        half: 920,
        ahead: 420,
        reach: 1300,
      },
    ],
  };
}
function doSystem(ctx) {
  const { sky } = ctx;
  if (sky.hour === hour) {
    return;
  }
  hour = sky.hour;
  daylightOf(hour, sky.sunDir);
  nightOf2(sky.sunDir, sky.sunColour);
  sky.night = nightOf(sky.sunDir);
  const n = sky.sunDir.y < -0.03;
  const vector3_2 = n ? vector3 : sky.sunDir;
  if (n) {
    nightOf3(sky.sunDir, directionalLight.color);
  } else {
    directionalLight.color.copy(sky.sunColour);
  }
  directionalLight.position.copy(vector3_2);
  shadowNode.frame.set(vector3_2);
  shadowNode.far.value = +!n;
  shadowNode.renew();
}
