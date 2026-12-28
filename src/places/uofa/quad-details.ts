// @ts-nocheck
import { patch, walk } from './campus-walk.ts';

const hex = { surface: 'ground.hex', tint: [236, 232, 234], wear: 0.55 };
const mulch = { surface: 'ground.mulch', tint: [232, 250, 255], wear: 0.5 };
const black = { surface: 'steel.painted', tint: [32, 32, 34], wear: 0.3 };
const seat = { surface: 'concrete', tint: [236, 232, 226], wear: 0.4 };
const board = { surface: 'wood.weathered', tint: [225, 214, 202], wear: 0.7 };
const bin = { surface: 'concrete', tint: [150, 128, 108], wear: 0.5 };
const rock = { surface: 'stone.graniteDark', tint: [70, 70, 74], wear: 0.4 };

function slab(out, ground, x, z, yaw, long, top = seat) {
  const o = out.at(x, ground(x, z), z, yaw);
  o.use(top).box(0, 0.36, 0, long, 0.12, 0.5);
  for (const e of [-1, 1]) o.use(seat).box(e * (long / 2 - 0.35), -0.1, 0, 0.28, 0.46, 0.4);
  o.stop(
    [
      [-long / 2, 0],
      [long / 2, 0],
    ],
    0.5,
    0.25,
  );
}

function litter(out, ground, x, z) {
  const o = out.at(x, ground(x, z), z);
  o.use(bin).lathe(
    0,
    0,
    0,
    [
      [0.27, -0.1],
      [0.3, 0.85],
      [0.31, 0.9],
    ],
    out.lod ? 8 : 14,
  );
  o.use(black).lathe(
    0,
    0.9,
    0,
    [
      [0.31, 0],
      [0.24, 0.16],
      [0, 0.2],
    ],
    out.lod ? 8 : 14,
  );
  o.stop(
    [
      [0, 0],
      [0, 0],
    ],
    1,
    0.28,
  );
}

const business = walk('business', 'Slabs before the School of Business', [-2056, 1940], (out, ground) => {
  patch(out, ground, hex, [
    [-2064, 1924],
    [-2048, 1924],
    [-2048, 1944],
    [-2051.5, 1948],
    [-2053, 1953],
    [-2053.5, 1958.1],
    [-2057.5, 1958.1],
    [-2060, 1955],
    [-2064, 1950],
  ]);
  litter(out, ground, -2051.3, 1946.4);
  litter(out, ground, -2050.7, 1947.1);
});

const businessEast = walk('business-east', 'Slabs before the School of Business', [-2036, 1940], (out, ground) => {
  patch(out, ground, hex, [
    [-2048, 1924],
    [-2022, 1924],
    [-2022, 1928],
    [-2034, 1932],
    [-2042, 1938],
    [-2048, 1944],
  ]);
});

const grove = walk('grove', 'Pine grove north of Rutherford Library', [-2004, 2006], (out, ground) => {
  patch(out, ground, mulch, [
    [-2014, 1990.5],
    [-2005, 2004.5],
    [-2000, 2011.3],
    [-2008, 2016],
    [-2022, 2010],
    [-2023.5, 2000],
  ]);
  patch(out, ground, mulch, [
    [-2006, 1998.5],
    [-2001.4, 2006.1],
    [-1996.6, 2010.6],
    [-1990, 2010],
    [-1991, 2001],
    [-1998, 1999],
  ]);
  for (let i = 0; i < 4; i++) slab(out, ground, -1994 - i * 2.75, 2002.6 + i * 0.35, 0.13, 2.1);
});

const bench = walk('bent-bench', 'Bent bench by Assiniboia Hall', [-2326, 1948], (out, ground) => {
  for (const [x, z, yaw] of [
    [-2329, 1945.6, -0.55],
    [-2326.2, 1946.7, -0.15],
    [-2323.2, 1946.7, 0.2],
  ])
    slab(out, ground, x, z, yaw, 2.7, board);
});

const circle = walk('circle', 'Rail round the Engineering circle', [-2426, 1935], (out, ground) => {
  const [cx, cz, r] = [-2420.4, 1931.2, 7.4];
  const on = (a) => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  const steps = [2.2, 2.42, 2.64, 2.86];
  for (let i = 0; i < steps.length; i++) {
    const [x, z] = on(steps[i]);
    out.use(black).box(x, ground(x, z) - 0.1, z, 0.3, 0.6, 0.3);
    if (!i) continue;
    const [x0, z0] = on(steps[i - 1]);
    out.use(black).tube(
      [
        [x0, ground(x0, z0) + 0.42, z0],
        [x, ground(x, z) + 0.42, z],
      ],
      0.045,
      5,
    );
  }
  out.stop(steps.map(on), 0.6, 0.15);
});

const boulder = walk('boulder', 'Boulder by Rutherford South', [-2011, 2174], (out, ground) => {
  const o = out.at(-2011.2, ground(-2011.2, 2175) - 0.1, 2175, 0.7);
  o.use(rock).lathe(
    0,
    0,
    0,
    [
      [0.62, 0],
      [0.74, 0.25],
      [0.66, 0.7],
      [0.4, 0.92],
      [0, 0.98],
    ],
    5,
  );
  o.at(0.42, -0.05, 0.22, 0.9)
    .turn(0.25, 0, -0.2)
    .use(rock)
    .lathe(
      0,
      0,
      0,
      [
        [0.5, 0],
        [0.6, 0.3],
        [0.42, 0.68],
        [0, 0.74],
      ],
      6,
    );
  o.stop(
    [
      [0, 0],
      [0, 0],
    ],
    1.1,
    0.8,
  );
  litter(out, ground, -2008.5, 2175.4);
});

export const quadDetails = [business, businessEast, grove, bench, circle, boulder];
