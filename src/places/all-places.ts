// @ts-nocheck
import { place as uofa } from './uofa/place.ts';
import { place as whyte } from './whyte/place.ts';
import { place as jasper } from './jasper/place.ts';
import { place as lrt } from './lrt/place.ts';
import { place as southCampus } from './south-campus/place.ts';
import { place as legislature } from './legislature/place.ts';
import { place as westEdmonton } from './west-edmonton/place.ts';
import { place as campusEdges } from './campus-edges/place.ts';
import { place as downtown } from './downtown/place.ts';
import { place as chains } from './chains/place.ts';
import { place as cityNorth } from './city-north/place.ts';
import { place as citySouth } from './city-south/place.ts';
import { changed } from './landmarks.ts';

changed.push(
  uofa,
  whyte,
  jasper,
  lrt,
  southCampus,
  legislature,
  westEdmonton,
  campusEdges,
  downtown,
  chains,
  cityNorth,
  citySouth,
);
export const allPlacesOf = () => changed;
