// @ts-nocheck
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three/webgpu';
import { decodeBarePicture, decodePicture } from '../core/turns.ts';
import { blocksOf, getCtx } from '../core/gpu-blocks.ts';
import { listPictureForms, makePictureForms, pictureFormsOf5 } from '../core/picture-forms.ts';
import { bodyFileOf } from './body-file.ts';

const length = 2;
const heroesFilesNumber = 4;
const listHeroesFiles = (e) =>
  Array.from(
    {
      length,
    },
    (_, index) => `people/heroes-${e}-${index}.avif`,
  );
[...listHeroesFiles('colour'), ...listHeroesFiles('relief')];
export async function makeHeroesFiles(files, webgpu, n = webgpu ? 1 : 2) {
  const members = await bodyFileOf(await files.bytes('people/heroes.bin'));
  if (webgpu) {
    const t = await heroesFilesOf(files, members.length);
    if (t) {
      return {
        members,
        ...t,
      };
    }
  }
  const [colour, relief] = await Promise.all([
    heroesFilesOf2(files, 'colour', members.length, 2048 / n, 1, (e, table) => {
      table.set(e);
    }),
    heroesFilesOf2(files, 'relief', members.length, 1024 / n, 2, (list, list2, n) => {
      const r = n * 2;
      const i = r * n;
      for (let i2 = 0, o = 0; i2 < n; i2++) {
        for (let s = 0, c = i2 * r; s < n; s++, c++) {
          list2[o++] =
            (list[c] & 255) |
            ((list[c + n] & 255) << 8) |
            ((list[c + i] & 255) << 16) |
            ((list[c + i + n] & 255) << 24);
        }
      }
    }),
  ]);
  return {
    members,
    colour,
    relief,
  };
}
async function heroesFilesOf(files, layers) {
  const ctx = getCtx();
  if (!ctx || !blocksOf(ctx.renderer)) {
    return null;
  }
  const [r, i] = await Promise.all(
    ['colour', 'relief'].map(async (t) =>
      decodeBarePicture(await files.bytes(listHeroesFiles(t)[0]), false, t === 'relief'),
    ),
  );
  const width = r.width;
  const width2 = i.width / 2;
  const { texture, card, wide } = makePictureForms(ctx.renderer, {
    name: 'people.heroes.colour',
    wide: width,
    high: width,
    layers,
    form: 'bc7',
    srgb: true,
    coarse: true,
  });
  const fn = (e) => Math.min(heroesFilesNumber, layers - e * heroesFilesNumber);
  const [relief] = await Promise.all([
    pictureFormsOf5(
      'people.heroes.relief',
      width2,
      width2,
      listHeroesFiles('relief').map((t, index) => ({
        picture: () => (index ? files.bytes(t) : Promise.resolve(i)),
        greys: Array.from(
          {
            length: fn(index),
          },
          (_, index2) => {
            const h = 1 / (2 * fn(index));
            const fn2 = (e, n) => ({
              of: 0,
              x: e / 2,
              y: (2 * index2 + n) * h,
              w: 0.5,
              h,
              channel: 0,
            });
            return [fn2(0, 0), fn2(1, 0), fn2(0, 1), fn2(1, 1)];
          },
        ),
      })),
      {
        flip: false,
        array: true,
      },
    ),
    ...listHeroesFiles('colour').map((t, index) =>
      ctx.press.make(
        [() => (index ? files.bytes(t) : Promise.resolve(r))],
        Array.from(
          {
            length: fn(index),
          },
          (_, index2) => ({
            to: card,
            layer: index * heroesFilesNumber + index2,
            wide,
            high: wide,
            form: 'bc7',
            spots:
              wide === width
                ? {
                    of: 0,
                    x: 0,
                    y: index2 * width,
                  }
                : listPictureForms(index2, fn(index)),
            flip: false,
            light: true,
          }),
        ),
        {
          wish: {
            rank: 1,
          },
        },
      ),
    ),
  ]);
  return {
    colour: texture,
    relief,
  };
}
async function heroesFilesOf2(files, t, count, r, i, fn) {
  const o = r * i;
  const s = new Uint32Array(r * r * count);
  await Promise.all(
    listHeroesFiles(t).map(async (t, index) => {
      const c = await decodePicture(await files.bytes(t));
      const context = new OffscreenCanvas(o, o).getContext('2d', {
        willReadFrequently: true,
      });
      const width = c.width;
      for (let i = 0; i < heroesFilesNumber && index * heroesFilesNumber + i < count; i++) {
        const t = index * heroesFilesNumber + i;
        context.drawImage(c, 0, i * width, width, width, 0, 0, o, o);
        fn(new Uint32Array(context.getImageData(0, 0, o, o).data.buffer), s.subarray(t * r * r, (t + 1) * r * r), r);
      }
      c.close();
    }),
  );
  const dataArrayTexture = new DataArrayTexture(new Uint8Array(s.buffer), r, r, count);
  dataArrayTexture.name = 'people.heroes.' + t;
  dataArrayTexture.magFilter = LinearFilter;
  dataArrayTexture.minFilter = LinearMipmapLinearFilter;
  dataArrayTexture.generateMipmaps = true;
  dataArrayTexture.anisotropy = 8;
  if (t === 'colour') {
    dataArrayTexture.colorSpace = SRGBColorSpace;
  }
  return files.send(dataArrayTexture);
}
