// @ts-nocheck
import { bagsTable2 } from './bags.ts';
import { lampsTable } from './lamps.ts';
import { signsTable2 } from './signs.ts';
import { benchesTable4 } from './benches.ts';
import { sheltersTable2 } from './shelters.ts';
import { signalsTable2 } from './signals.ts';
import { streetTable } from './street.ts';
import { metersTable } from './meters.ts';
import { subwayTable2 } from './subway.ts';

export const allTable = {
  ...lampsTable,
  ...signalsTable2,
  ...signsTable2,
  ...streetTable,
  ...bagsTable2,
  ...benchesTable4,
  ...sheltersTable2,
  ...metersTable,
  ...subwayTable2,
};
