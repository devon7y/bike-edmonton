// @ts-nocheck
import { streetThingsTable } from './street-things.ts';
import { cafeModelsTable } from './cafe-models.ts';
import { bagsTable } from './bags.ts';
import { cartsTable2 } from './carts.ts';
import { roadWorksTable } from './road-works.ts';

export const allTable = {
  ...bagsTable,
  ...streetThingsTable,
  ...roadWorksTable,
  ...cartsTable2,
  ...cafeModelsTable,
};
