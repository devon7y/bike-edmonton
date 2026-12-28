// @ts-nocheck
import { skyColourOf } from '../sky-colour.ts';
import { Contact } from './contact.ts';
import { Ambient2 } from './ambient.ts';
import { glows, use } from './index.ts';
import { FieldNode, doFieldNode } from './field-node.ts';
import { doSkyLight, makeSkyLight2 } from './sky-light.ts';
import { from } from '../../sky/surroundings.ts';

let field = null;
let systemValue = null;
let systemValue2 = Infinity;
let count = 0;
export const system = {
  name: 'ambient',
  start(ctx) {
    field = new Ambient2(ctx);
    if (ctx.quality.tier !== 'low' && ctx.quality.tier !== 'phone') {
      systemValue = new Contact();
    }
    const reader = makeSkyLight2(field);
    use(reader);
    doFieldNode(ctx.renderer);
    const n = new FieldNode(reader, (reflect, t) => skyColourOf(reflect, t.mul(t).mul(61).max(1).log2()));
    n.userData.field = field;
    ctx.scene.add(n);
  },
  frame(e, ctx) {
    doSystem(ctx);
    const eye = ctx.eye ?? ctx.camera.position;
    field.follow(eye.x, eye.z, e, e === 0);
    systemValue?.draw(ctx);
  },
  tile(e, t) {
    systemValue?.tile(e, t);
  },
  ready: () => field?.settled ?? true,
};
function doSystem(ctx) {
  const { sky } = ctx;
  let n =
    sky.sunDir.x +
    3 * sky.sunDir.y +
    7 * sky.sunDir.z +
    11 * sky.sunColour.r +
    13 * sky.sunColour.g +
    17 * sky.sunColour.b +
    19 * sky.night;
  for (let i = 0; i < 6; i++) {
    n += (i + 2) * (from[i].r + 5 * from[i].g + 7 * from[i].b);
  }
  if (!(Math.abs(n - systemValue2) < 0.001 && (glows.length === count || sky.night < 0.01))) {
    if (glows.length !== count) {
      count = glows.length;
      field.setScreens(
        Float32Array.from(
          glows.flatMap((glow) => [glow.x, glow.y, glow.z, glow.nx, glow.nz, glow.w, glow.h, ...glow.colour]),
        ),
      );
    }
    systemValue2 = n;
    doSkyLight(from, sky.sunColour, sky.sunDir.y);
    field.setDay({
      dir: [sky.sunDir.x, sky.sunDir.y, sky.sunDir.z],
      sun: [sky.sunColour.r, sky.sunColour.g, sky.sunColour.b],
      sky: from.flatMap((sunDir) => sunDir.toArray()),
      night: sky.night,
    });
  }
}
