// @ts-nocheck
export const edmontonPlaces = [
  { file: './downtown/place.ts', box: [-14, -8, 9, 7], fetch: () => import('./downtown/place.ts') },
  { file: './chains/place.ts', box: [-150, -160, 150, 150], fetch: () => import('./chains/place.ts') },
  { file: './city-north/place.ts', box: [-150, -160, 150, 22], fetch: () => import('./city-north/place.ts') },
  { file: './city-south/place.ts', box: [-150, 10, 150, 150], fetch: () => import('./city-south/place.ts') },
  { file: './legislature/place.ts', box: [-13, 4, -4, 12], fetch: () => import('./legislature/place.ts') },
  { file: './west-edmonton/place.ts', box: [-76, 14, -61, 24], fetch: () => import('./west-edmonton/place.ts') },
  { file: './campus-edges/place.ts', box: [-23, 11, -12, 25], fetch: () => import('./campus-edges/place.ts') },
  { file: './south-campus/place.ts', box: [-24, 31, -16, 38], fetch: () => import('./south-campus/place.ts') },
  { file: './lrt/place.ts', box: [-20, -52, 42, 77], fetch: () => import('./lrt/place.ts') },
  { file: './uofa/place.ts', box: [-23, 11, -12, 25], fetch: () => import('./uofa/place.ts') },
  { file: './whyte/place.ts', box: [-13, 17, 1, 25], fetch: () => import('./whyte/place.ts') },
  { file: './jasper/place.ts', box: [-21, -4, 4, 5], fetch: () => import('./jasper/place.ts') },
];

export const edmontonFilesOf = (tx, tz) =>
  edmontonPlaces.filter(({ box }) => tx >= box[0] && tz >= box[1] && tx <= box[2] && tz <= box[3]);

export const edmontonPlots = {
  227329: [
    [-1980.6, 1920],
    [-1950.8, 1920],
    [-1949.3, 2050],
    [-1947.74, 2183.49],
    [-1977.68, 2183.79],
  ],
};
