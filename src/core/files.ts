// @ts-nocheck
import fileManifest from './file-manifest.js';
import {
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three/webgpu';
import { textureOf, texturesOf } from './textures.ts';
import { fileCacheOf, makeFileCache2 } from './file-cache.ts';
import { makePictureLoader } from './picture-loader.ts';
import { buildersHold, decodeBarePicture, decodePicture, releaseBuilders, streetsTurn } from './turns.ts';
import { isPhone } from './quality.ts';
import { pictureSizeOf } from './picture-size.ts';
import { getCtx } from './gpu-blocks.ts';
import { doPictureForms, pictureFormsOf4, pictureFormsOf6 } from './picture-forms.ts';
import { patienceOf } from './patience.ts';
import { heldBack, isForPhone, letHeldBackGo, phoneFiles } from './phone.ts';

const pattern = /^(world\/(p|walk)|(tex|people|cars|rider|bike|green|rooms|signs|audio|props|places)\/)/;
const filesNumber = 400000;
export function makeFiles(e = false) {
  const byKey = new Map();
  const n = fileManifest;
  const list = n && phoneFiles(n, e);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const room = list && !local ? makeFileCache2() : null;
  if (e) {
    room?.write();
  }
  const byKey2 = new Map();
  let s = 0;
  let c = 0;
  const fn = (e) => new URL(e, document.baseURI).href;
  function url(t) {
    if (list?.[t]?.[4]) {
      console.error(t + ' has no address of its own in a release: ask for its bytes');
    }
    if (list && !list[t]) {
      console.error(t + " is no file of this release: addresses can't be put together from folders");
    }
    return fn(list?.[t]?.[0] ?? './' + t + (e ? '?phone' : ''));
  }
  async function fn2(text, t, n, reload = false) {
    let r = 0;
    const { ok, type, body } = await patienceOf(
      t,
      byKey2.get(text) ?? 'auto',
      !reload && !(await room?.works),
      n < 500000
        ? null
        : (e) => {
            const t = Math.max(-r, Math.min(e, n - r));
            r += t;
            c += t;
          },
    );
    c -= r;
    if (!ok || (!text.endsWith('.html') && type.startsWith('text/html'))) {
      throw Error('missing file ' + text);
    }
    return body;
  }
  let f = 0;
  let p = false;
  const fn3 = () => {
    if (p && !f) {
      releaseBuilders();
    }
  };
  const fn4 = (e) => byKey2.get(e) === 'high' || (byKey2.get(e) !== 'low' && !pattern.test(e));
  async function fn5(t) {
    if (e) {
      await heldBack(t);
    }
    if (!fn4(t)) {
      await buildersHold();
      return fn6(t);
    }
    f++;
    try {
      return await fn6(t);
    } finally {
      f--;
      fn3();
    }
  }
  const byKey3 = new Map();
  const byKey4 = new Map();
  if (list) {
    for (const value of Object.values(list)) {
      if (value[4]) {
        byKey4.set(value[1], (byKey4.get(value[1]) ?? 0) + 1);
      }
    }
  }
  async function fn6(e) {
    if (list && !list[e]) {
      throw Error('missing file ' + e);
    }
    const [t, n, i = filesNumber, a = 0, o] = list?.[e] ?? [];
    if (!o) {
      return fn7(e, t ? fn(t) : url(e), n, i);
    }
    let look = byKey3.get(n);
    if (!look) {
      byKey3.set(
        n,
        (look = {
          body: fn7(e, fn(t), n, o),
          left: byKey4.get(n),
        }),
      );
    }
    look.left--;
    try {
      return (await look.body).slice(a, a + i);
    } catch (error) {
      byKey3.delete(n);
      throw error;
    } finally {
      if (look.left <= 0) {
        byKey3.delete(n);
      }
    }
  }
  async function fn7(e, t, n, r) {
    s += r;
    try {
      const take = n && (await room?.take(n));
      if (take) {
        return take;
      }
      let o = await fn2(e, t, r);
      if (n) {
        if ((await fileCacheOf(o)) !== n) {
          o = await fn2(e, t, r, true);
          if ((await fileCacheOf(o)) !== n) throw Error('invalid asset: ' + e);
        }
        room?.put(n, o);
      }
      return o;
    } finally {
      c += r;
    }
  }
  const byKey5 = new Map();
  function fn8(e) {
    return new Promise((resolve, reject) => {
      const list = byKey5.get(e);
      if (list) {
        list.push({
          done: resolve,
          failed: reject,
        });
        return;
      }
      const list2 = [
        {
          done: resolve,
          failed: reject,
        },
      ];
      byKey5.set(e, list2);
      const fn = () => {
        byKey5.delete(e);
        return list2;
      };
      fn5(e).then(
        (list) => {
          fn().forEach((shaders, index) => {
            shaders.done(index < list2.length - 1 ? list.slice(0) : list);
          });
        },
        (e) => {
          for (const slot of fn()) {
            slot.failed(e);
          }
        },
      );
    });
  }
  function ahead(n, r) {
    for (const i of n) {
      if (byKey.has(i) || (e && !isForPhone(i))) {
        continue;
      }
      if (r) {
        byKey2.set(i, r);
      }
      const n = fn8(i);
      n.catch(() => {});
      byKey.set(i, n);
    }
  }
  function bytes(e) {
    const n = byKey.get(e);
    if (n) {
      byKey.delete(e);
      return n;
    }
    return fn8(e);
  }
  if (list) {
    const fn = (pattern) => Object.keys(list).filter((key) => pattern.test(key));
    const list2 = fn(/^world\/(manifest|city)/);
    ahead(list2, 'high');
    Promise.all(list2.map((e) => byKey.get(e))).then(
      () => {
        ahead(fn(e ? /^world\/(far|shore-\d)/ : /^world\/(far|shore)/), 'high');
      },
      () => {},
    );
  }
  let renderer = null;
  async function send(wide) {
    if (renderer) {
      await texturesOf(renderer, wide);
      return wide;
    }
    textureOf(wide).needsUpdate = true;
    return wide;
  }
  return {
    url,
    bytes,
    send,
    has: (e) => !list || e in list,
    through(renderer2) {
      renderer = renderer2;
      doPictureForms(renderer2);
    },
    openingAsked() {
      p = true;
      fn3();
    },
    ahead,
    share: () => (s ? c / s : 1),
    tidy() {
      letHeldBackGo();
      room?.write();
      setTimeout(() => byKey3.clear(), e ? 20000 : 120000);
      if (room) {
        room.keepOnly(Object.values(list).map((value) => value[1]));
      }
    },
    json: async (e) => JSON.parse(new TextDecoder().decode(await bytes(e))),
    async texture(need, event = {}) {
      const bytes2 = await bytes(need);
      if (getCtx()) {
        const r = await pictureFormsOf4(
          (isPhone() && pictureSizeOf(bytes2, !event.layers)) || (await decodeBarePicture(bytes2, !event.layers)),
          {
            name: need,
            srgb: event.srgb,
            repeat: event.repeat,
            layers: event.layers,
            sort: event.cover ? 'cover' : 'fine',
          },
        );
        if (r) {
          return r;
        }
      }
      const r = isPhone()
        ? await pictureFormsOf6(bytes2, {
            name: need,
            turned: !event.layers,
            srgb: event.srgb,
            repeat: event.repeat,
            layers: event.layers,
            sort: event.cover ? 'cover' : 'fine',
          })
        : null;
      if (r) {
        return send(r);
      }
      if (event.layers) {
        await streetsTurn;
      }
      const texture = event.layers
        ? await makePictureLoader(bytes2, event.layers)
        : new Texture(await decodePicture(bytes2, true));
      texture.flipY = false;
      texture.name = need;
      texture.colorSpace = event.srgb ? SRGBColorSpace : '';
      texture.wrapS = texture.wrapT = event.repeat ? RepeatWrapping : ClampToEdgeWrapping;
      texture.magFilter = LinearFilter;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = 8;
      return send(texture);
    },
  };
}
