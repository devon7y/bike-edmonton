// @ts-nocheck
import { Bone, Group, Vector3 } from 'three/webgpu';
import { Skin } from '../rider/skin.ts';
import { Strands3 } from '../rider/strands.ts';
import { gunzipOf2 } from '../core/gunzip.ts';
import { inSlices } from '../core/work.ts';

const heroesHairText = 'people/heroes-hair.bin';
const d = 11;
const heroesHairNumber = 64;
export async function makeHeroesHair(ctx, stage) {
  const list = await gunzipOf2(await ctx.files.bytes(heroesHairText));
  const r = new DataView(list).getUint32(0, true);
  const i = 4 + r;
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(list, 4, r)));
  const list2 = [];
  await inSlices(
    (function* () {
      for (const [member, member2] of stage.cast.members.entries()) {
        const parse2 = parse[member2.name];
        if (!parse2) {
          continue;
        }
        const { count, at } = parse2;
        const list3 = new Int16Array(list.slice(i + at, i + at + count * 24));
        const list4 = new Uint8Array(list, i + at + count * 24, count * 8);
        const place = new Int16Array(count * 12);
        const look = new Uint8Array(count * 8);
        for (let i = 0; i < 12; i++) {
          for (let i2 = 0; i2 < count; i2++) {
            place[i2 * 12 + i] = list3[i * count + i2] + (i < 3 ? 0 : place[i2 * 12 + i - 3]);
          }
          yield;
        }
        for (let i = 0; i < 8; i++) {
          for (let i2 = 0; i2 < count; i2++) {
            look[i2 * 8 + i] = list4[i * count + i2];
          }
        }
        yield;
        const bone = new Bone();
        const middle = new Vector3(...parse2.middle);
        const skin = new Skin([bone], [middle]);
        const strands = new Strands3(
          {
            count,
            scalp: count,
            place,
            look,
          },
          skin,
          middle,
          null,
        );
        const group = new Group();
        group.name = 'people.hair.' + member2.name;
        group.matrixAutoUpdate = false;
        group.add(strands.meshes[0]);
        ctx.scene.add(group);
        strands.show(false, 1, 1);
        list2.push({
          strands,
          bone,
          bones: skin,
          root: group,
          middle,
          who: null,
          member,
        });
        yield;
      }
    })(),
  );
  const list3 = list2.map(() => ({
    a: null,
    d: 0,
  }));
  return () => {
    const position = ctx.camera.position;
    const r = (2 * Math.tan((ctx.camera.fov * Math.PI) / 360)) / ctx.renderer.domElement.height;
    for (const look of list3) {
      look.a = null;
      look.d = d;
    }
    for (const actor of stage.actors) {
      if (!actor.here || actor.shown < 1) {
        continue;
      }
      const index = list2.findIndex((actor2) => actor2.member === actor.member);
      const distance = Math.hypot(actor.x - position.x, actor.y + 1.6 - position.y, actor.z - position.z);
      if (index >= 0 && distance < list3[index].d) {
        list3[index].a = actor;
        list3[index].d = distance;
      }
    }
    list2.forEach((parse, index) => {
      const { a, d } = list3[index];
      if (!a) {
        if (parse.who) {
          parse.who = null;
          parse.strands.show(false, 1, r);
        }
        return;
      }
      const elements = parse.root.matrix.elements;
      const c = Math.round(a.x / heroesHairNumber) * heroesHairNumber;
      const l = Math.round(a.z / heroesHairNumber) * heroesHairNumber;
      if (parse.who !== a || elements[12] !== c || elements[14] !== l) {
        parse.who = a;
        parse.bones.jump();
        parse.root.matrix.makeTranslation(c, 0, l);
        parse.root.matrixWorldNeedsUpdate = true;
      }
      stage.head(a, parse.middle, parse.bone.matrixWorld, parse.root.matrix);
      parse.bones.take();
      parse.strands.show(true, d, r);
    });
  };
}
