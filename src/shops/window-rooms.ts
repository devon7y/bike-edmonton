// @ts-nocheck
import { homeOf, namesValue } from '../surfaces/rooms/names.ts';

export const windowRoomsOf = (e) => homeOf(namesValue.includes(e) ? e : 'shop');
