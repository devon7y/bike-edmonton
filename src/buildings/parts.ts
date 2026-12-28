// @ts-nocheck
import * as claim from '../shops/claim.ts';
import * as roofs from './roofs/index.ts';
import * as escapes from './escapes/index.ts';

let assign = {};
let assign2 = {};
let assign3 = {};
try {
  assign = Object.assign({
    '../shops/claim.ts': claim,
  });
  assign2 = Object.assign({
    './roofs/index.ts': roofs,
  });
  assign3 = Object.assign({
    './escapes/index.ts': escapes,
  });
} catch {}
const partsOf = (assign) => Object.values(assign)[0] ?? {};
export const shopTop = partsOf(assign).shopTop ?? (() => 0);
export const drawRoof = partsOf(assign2).drawRoof;
export const drawBack = partsOf(assign2).drawBack ?? partsOf(assign3).drawBack;
export const drawEscape = partsOf(assign3).drawEscape;
