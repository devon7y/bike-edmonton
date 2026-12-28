// @ts-nocheck
import { canopy, store, strip } from './kit.ts';
import { canopies, stores, strips } from './sites.ts';

export const place = {
  id: 'chains',
  name: 'Chain stores and petrol stations',
  landmarks: [...stores.map(store), ...canopies.map(canopy), ...strips.map(strip)],
};
