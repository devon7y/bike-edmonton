// @ts-nocheck
import { doPictures, formOf, isPictures, makeColour, picturesOf, picturesOf3 } from './pictures.ts';
import { isSmallPhone } from '../core/quality.ts';
import { piece } from './piece.ts';
import { names } from './walls.ts';
import { doUpload2 } from './upload.ts';

let solidsValue = null;
export function solidsOf(ctx) {
  if (solidsValue) {
    return solidsValue;
  }
  const t = isPictures(ctx);
  const n = ctx.quality.tier === 'phone';
  const wide = n && (!t || isSmallPhone()) ? 256 : n || ctx.quality.tier === 'low' || !t ? 512 : 1024;
  const i = 'tex/solid';
  const form = formOf(ctx);
  const colour = makeColour(ctx, 'surfaces.colour', wide, names.length, form, {
    srgb: true,
    coarse: true,
  });
  const colour2 = makeColour(ctx, 'surfaces.relief', n ? wide >> 1 : 512, names.length, form, {
    anisotropy: 4,
    coarse: true,
  });
  doUpload2(ctx, colour, colour2);
  const colour3 = makeColour(ctx, 'surfaces.wear', n ? 256 : 512, 1, 'rgba8', {
    anisotropy: 4,
  });
  const hooks = (solidsValue = {
    colour: colour.texture,
    relief: colour2.texture,
    wear: colour3.texture,
    ready: false,
  });
  picturesOf(ctx, i)
    .then((promise) =>
      Promise.all([
        picturesOf3(
          ctx,
          {
            kind: 'wear',
            layer: 'wear',
          },
          promise.has('wear')
            ? {
                detail: i + '/wear.d.avif',
              }
            : {},
          {
            relief: colour3,
          },
          0,
          {
            rank: 0,
          },
        ).then(() => {
          colour3.send();
          hooks.ready = true;
        }),
        doPictures(
          ctx,
          'solid',
          'solid',
          names.map((name, layer) => ({
            name,
            layer,
            wish: piece.wishes[layer],
            there() {
              piece.there[layer] = true;
            },
          })),
          (e) =>
            promise.has(e)
              ? {
                  colour: `${i}/${e}.c.avif`,
                  detail: `${i}/${e}.d.avif`,
                }
              : {},
          {
            colour,
            relief: colour2,
          },
        ),
      ]),
    )
    .then(() => {
      colour.send();
      colour2.send();
      piece.there.fill(true);
      performance.mark('pictures.solid');
    });
  return hooks;
}
