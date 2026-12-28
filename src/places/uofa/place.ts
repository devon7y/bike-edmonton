// @ts-nocheck
import { TreeKind } from '../../world/schema.ts';
import { butterdome } from './butterdome.ts';
import { grounds } from './grounds.ts';
import { landmarks as engineering } from './group-engineering.ts';
import { landmarks as quad } from './group-quad.ts';
import { pathLamps } from './path-lamps.ts';
import { quadDetails } from './quad-details.ts';
import { landmarks as south } from './group-south.ts';

export const place = {
  trees: [
    [-2380.98, 2030.28, TreeKind.Maple, 7.4],
    [-2382.94, 2010.82, TreeKind.Maple, 9.2],
    [-2391.4, 2003.35, TreeKind.Elm, 10.5],
    [-2394.8, 2033.4, TreeKind.Maple, 9.6],
    [-2399.9, 2025.65, TreeKind.Elm, 13.1],
    [-2405.3, 2021.27, TreeKind.Pine, 8.2],
    [-2406.8, 2038.13, TreeKind.Linden, 10.4],
    [-2404.1, 2042.92, TreeKind.Pine, 8.6],
    ...[
      [-2012.6, 2000.4, 17],
      [-2010.2, 2008.4, 16.2],
      [-2018.2, 2006.4, 15.7],
      [-1992.6, 2008.6, 15.2],
      [-2003.2, 2012.8, 16.8],
    ].map(([x, z, h]) => [x, z, TreeKind.Pine, h]),
  ],
  id: 'uofa',
  name: 'University of Alberta',
  landmarks: [butterdome, ...quad, ...south, ...engineering, ...grounds, ...pathLamps, ...quadDetails],
};
