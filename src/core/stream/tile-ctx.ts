// @ts-nocheck

import { lookupOf8 } from '../../places/lookup.ts';
import { override } from '../../places/found.ts';
import { groundHeightOf2, groundHeightOf6 } from '../../street/ground-height.ts';
import { randomOf3 } from '../random.ts';

export function makeTileCtx(tile, seed) {
  return {
    tx: tile.tx,
    tz: tile.tz,
    x0: tile.x0,
    z0: tile.z0,
    size: 128,
    data: tile,
    ground: (x, z) => groundHeightOf2(tile, x, z),
    street: (ax, az) => groundHeightOf6(tile, ax, az),
    placeAt: (x, z) => lookupOf8(x, z)?.id,
    override,
    random: (n) => randomOf3(typeof n == 'number' ? n : tile.tx + ',' + tile.tz + '/' + n, seed),
  };
}
