// @ts-nocheck
import { chalifouxHall } from './chalifoux.ts';
import { aspenHouse, gradBlockOne, gradBlockTwo, mapleHouse, pinecrestHouse, tamarackHouse } from './craftsman.ts';
import { crossCancer } from './cross-cancer.ts';
import { internationalHouse } from './international.ts';
import { lougheedHall } from './lougheed.ts';
import { nipisiyHouse } from './nipisiy.ts';
import { eastParkade, stadiumParkade, westParkade } from './parkades.ts';
import {
  aberhart,
  bloodServices,
  brainAging,
  couttsLibrary,
  humanEcology,
  materialsManagement,
  researchTransition,
} from './small.ts';
import {
  campusCourt,
  franklinHouse,
  garneauCentre,
  garneauTowers,
  newtonPlace,
  universityHeights,
  universityTerrace,
} from './towers.ts';
import { coolingPlant, heatingPlant, southParkade } from './utilities.ts';

export const place = {
  id: 'campus-edges',
  name: 'North Campus, its edges and Garneau',
  landmarks: [
    crossCancer,
    heatingPlant,
    coolingPlant,
    southParkade,
    lougheedHall,
    nipisiyHouse,
    pinecrestHouse,
    tamarackHouse,
    aspenHouse,
    mapleHouse,
    internationalHouse,
    gradBlockOne,
    gradBlockTwo,
    chalifouxHall,
    brainAging,
    couttsLibrary,
    humanEcology,
    bloodServices,
    aberhart,
    researchTransition,
    materialsManagement,
    westParkade,
    eastParkade,
    stadiumParkade,
    garneauTowers,
    newtonPlace,
    franklinHouse,
    campusCourt,
    garneauCentre,
    universityTerrace,
    universityHeights,
  ],
};
