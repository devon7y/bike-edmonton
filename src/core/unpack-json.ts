// @ts-nocheck
import { inflateSync, strFromU8 } from 'fflate';

export const unpackJson = (text) =>
  JSON.parse(strFromU8(inflateSync(Uint8Array.from(atob(text), (property) => property.charCodeAt(0)))));
