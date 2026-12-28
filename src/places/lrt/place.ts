// @ts-nocheck

import * as k from './kit.ts';

const PLAT = 0.95;
const flat = (z0, z1, h) => [
  [z0, h],
  [z1, h],
];
const names = (o, xs, z, y, text, wide) => xs.forEach((x) => k.board(o, x, z, y, text, wide));

const coliseum = k.station({
  id: 'coliseum',
  name: 'Coliseum Station',
  at: [2126.3, -2928.5],
  yaw: Math.atan2(0.8328, -0.5535),
  rail: 62.51,
  replaces: [435895, 415376, 399882],
  draw(o) {
    for (const [a, b, top] of [
      [-8.4, -3.7, 7.65],
      [-3.7, 1.4, 7.3],
      [1.4, 6.5, 7.6],
    ])
      k.canopy(
        o,
        [
          [-42, k.arch(a, b, 5.7, top)],
          [7.5, k.arch(a, b, 5.7, top)],
        ],
        { skin: k.teal, soffit: k.white, rim: k.teal, thick: 0.16 },
      );
    for (const [z, turn] of [
      [-8.4, Math.PI],
      [6.5, 0],
    ]) {
      const wall = o.at(turn ? 7.5 : -42, 0, z, turn);
      for (const both of [0, 1]) {
        const w = both ? wall.at(49.5, 0, 0, Math.PI) : wall;
        w.use(k.white).wall(0, 49.5, 4.3, 5.75, []);
        w.use(k.teal).wall(0, 49.5, 0, 1.1, []);
        w.use(k.white).curtain(0, 49.5, 1.1, 4.3, 1.65, 1.6, {
          spandrel: 0.02,
          frame: k.white,
          glass: { room: 'lobby', mirror: 0.15 },
          mullion: 0.1,
        });
      }
    }
    for (const x of k.spread(-41, 6.5, 8)) for (const z of [-3.7, 1.4]) k.post(o, x, z, PLAT, 5.7, 0.3, k.white);
    for (const [a, b] of [
      [-64, -48],
      [37, 52],
    ]) {
      k.canopy(
        o,
        [
          [a, k.arch(-3, 1.6, 3.6, 4.75, 6)],
          [b, k.arch(-3, 1.6, 3.6, 4.75, 6)],
        ],
        { skin: k.teal, soffit: k.white, rim: k.teal, thick: 0.12 },
      );
      k.shelter(o, a + 0.6, b - 0.6, -2.7, 1.3, PLAT, 3.6, k.white);
    }
    names(o, [-30, -8], -1.1, 4.1, 'Coliseum');
  },
});

const kingsway = k.station({
  id: 'kingsway',
  name: 'Kingsway / Royal Alex Station',
  at: [-680.6, -1476.6],
  yaw: Math.atan2(0.6642, 0.7476),
  rail: 61.63,
  replaces: [231942],
  draw(o) {
    const wing = [
      [-4.4, 7.3],
      [-2, 6.45],
      [0, 5.8],
      [2, 6.35],
      [4.6, 7.3],
    ];
    k.canopy(
      o,
      [
        [-61, wing],
        [38, wing],
      ],
      { skin: k.white, soffit: k.timber, rim: k.dark, thick: 0.45 },
    );
    k.ribs(o, k.spread(-60, 37, 4.2), wing, { cover: k.timber, drop: 0.45, deep: 0.3 });
    for (const x of k.spread(-56, 33, 8.4)) k.post(o, x, 0, PLAT, 5.4, 0.45, k.dark);
    for (const [a, b] of [
      [-46, -34],
      [-12, 4],
      [18, 28],
    ])
      k.shelter(o, a, b, -2, 2, PLAT, 3.7, k.dark);
    names(o, [-52, -24, 11], 0, 4.2, 'Kingsway/Royal Alex', 4);
  },
});

const macewan = k.station({
  id: 'macewan',
  name: 'MacEwan Station',
  at: [-523.2, -369.5],
  yaw: Math.atan2(0.1048, 0.9945),
  rail: 61.21,
  replaces: [232357, 232352],
  draw(o) {
    k.canopy(
      o,
      [
        [-45, flat(-4.4, 5.4, 5.6)],
        [-25, flat(-4.4, 5.4, 5.85)],
        [15, flat(-4.4, 5.4, 7.4)],
      ],
      { skin: k.white, soffit: k.timber, rim: k.grey, thick: 0.4 },
    );
    k.canopy(
      o,
      [
        [15.5, flat(-4.4, 5.4, 8.9)],
        [61, flat(-4.4, 5.4, 10.7)],
      ],
      { skin: k.white, soffit: k.timber, rim: k.grey, thick: 0.4 },
    );
    for (const x of k.spread(-41, 57, 9.8)) {
      const top = x < 15 ? (x < -25 ? 5.4 : 5.45 + ((x + 25) * 1.55) / 40) : 8.5 + ((x - 15.5) * 1.8) / 45.5;
      for (const z of [-2.2, 2.6]) k.post(o, x, z, PLAT, top, 0.3, k.grey);
    }
    for (const [a, b] of [
      [-36, -22],
      [-8, 8],
      [24, 38],
    ])
      k.shelter(o, a, b, -1.7, 2.2, PLAT, 3.7);
    names(o, [-15, 16, 46], 0.3, 4.2, 'MacEwan');
  },
});

const healthSciences = k.station({
  id: 'health-sciences',
  name: 'Health Sciences / Jubilee Station',
  at: [-2302, 2723.3],
  yaw: Math.atan2(0.9999, 0.0116),
  rail: 73.12,
  replaces: [413800, 409908, 88933],
  draw(o) {
    const wing = (d) => [
      [-5.4, 5.45 + d],
      [-3, 5.25 + d],
      [-1, 5.1 + d],
      [1, 5.25 + d],
      [3.6, 5.5 + d],
    ];
    for (const [a, b, d] of [
      [-53, -44, 0],
      [-42.5, -5, 0.1],
      [-2, 36, 0.35],
    ]) {
      k.canopy(
        o,
        [
          [a, wing(d)],
          [b, wing(d)],
        ],
        { skin: k.white, soffit: k.look('paint.matt', [226, 228, 218]), rim: k.steel, thick: 0.2 },
      );
      k.ribs(o, k.spread(a + 0.4, b - 0.4, 4.5), wing(d), { cover: k.steel, drop: 0.2, deep: 0.25 });
      for (const x of k.spread(a + 1.5, b - 1.5, 9))
        for (const s of [-0.28, 0, 0.28]) k.post(o, x, -1 + s, PLAT, 4.9 + d, 0.16);
    }
    for (const [a, b] of [
      [-38, -26],
      [-20, -8],
      [4, 18],
    ])
      k.shelter(o, a, b, -3, 1, PLAT, 3.7);
    names(o, [-22.5, 1, 26], -1, 4.1, 'Health Sciences/Jubilee', 4.6);
    k.pylon(o, 57, -1, 'HEALTH SCIENCES');
  },
});

const mckernan = k.station({
  id: 'mckernan',
  name: 'McKernan / Belgravia Station',
  at: [-2314.9, 3503.9],
  yaw: Math.atan2(1, 0.0092),
  rail: 68.5,
  replaces: [427930, 404555],
  draw(o) {
    for (const [a, b, turn] of [
      [-19, -11, 0],
      [-11, -3, 1],
      [27, 36, 0],
      [36, 45, 1],
    ]) {
      const lean = turn
        ? [
            [-2.5, 5.9],
            [1.8, 4.2],
          ]
        : [
            [-3.4, 4.2],
            [0.9, 5.9],
          ];
      k.canopy(
        o,
        [
          [a, lean],
          [b, lean],
        ],
        { skin: k.grey, soffit: k.steel, rim: k.steel, thick: 0.16 },
      );
      k.ribs(o, k.spread(a + 0.3, b - 0.3, 2.8), lean, { cover: k.steel, drop: 0.16, deep: 0.2, wide: 0.1 });
      for (const z of [-2.2, 0.7]) {
        const top = k.level(lean, z) - 0.2;
        k.screen(o, a + 0.4, b - 0.4, z, PLAT, top, { rails: [0, 0.45, 1] });
        for (const x of k.spread(a + 0.4, b - 0.4, 3.8)) k.post(o, x, z, PLAT, top, 0.2);
      }
    }
    for (const x of [-19, -3, 27, 45]) k.gable(o, x === -19 || x === 27 ? x + 0.4 : x - 0.4, -2.2, 0.7, PLAT, 3.8);
    names(o, [-26, 8, 20], -0.7, 4.0, 'McKernan/Belgravia', 4);
    k.pylon(o, 58, -0.7, 'McKERNAN BELGRAVIA');
  },
});

const southCampus = k.station({
  id: 'south-campus',
  name: 'South Campus / Fort Edmonton Park Station',
  at: [-2459, 4659.5],
  yaw: Math.atan2(1, 0.0063),
  rail: 67.93,
  long: 165,
  replaces: [89980, 89979],
  draw(o) {
    const rise = (d) => [
      [-5.4, 5.2 + d],
      [-4, 5.8 + d],
      [-2, 6.35 + d],
      [0, 6.7 + d],
      [2, 6.8 + d],
      [3.6, 6.7 + d],
    ];
    const fall = [
      [-5.4, 6.45],
      [-4, 6.7],
      [-2, 6.9],
      [0, 6.7],
      [2, 6.3],
      [3.6, 5.75],
    ];
    const looks = { skin: k.white, soffit: k.look('paint.matt', [232, 224, 206]), rim: k.grey, thick: 0.14 };
    k.canopy(
      o,
      [
        [-79, rise(-0.75)],
        [-62, rise(-0.3)],
        [-43, rise(0)],
        [-24, rise(0.1)],
      ],
      looks,
    );
    k.canopy(
      o,
      [
        [-18, fall],
        [57, fall],
      ],
      looks,
    );
    k.ribs(o, k.spread(-61, -24.4, 4.6), rise(-0.05), { drop: 0.14, deep: 0.42 });
    k.ribs(o, k.spread(-17.6, 56.6, 4.6), fall, { drop: 0.14, deep: 0.42 });
    for (const x of [...k.spread(-72, -30, 9.2), ...k.spread(-13, 52, 9.2)]) {
      const roof = x < -21 ? rise(x < -62 ? -0.5 : -0.05) : fall;
      k.post(o, x, -0.9, x < -61 ? 0 : PLAT, k.level(roof, -0.9) - 0.5, 0.42, k.concrete, 0.7);
      if (!o.lod)
        for (const [z, dx] of [
          [-4.2, 1.6],
          [2.6, 1.6],
          [-4.2, -1.6],
          [2.6, -1.6],
        ])
          o.use(k.timber).tube(
            [
              [x, 4.3, -0.9],
              [x + dx, k.level(roof, z) - 0.5, z],
            ],
            0.09,
            6,
          );
    }
    for (const [a, b] of [
      [-48, -31],
      [-10, 8],
      [26, 44],
    ]) {
      k.shelter(o, a, b, -3, 1.2, PLAT, 4.3);
      if (o.lod < 2) o.use(k.brick).box(b + 1.4, PLAT, -0.9, 1.8, 2.5, 3.2, ['bottom']);
    }
    names(o, [-24, 17, 50], -0.9, 3.9, 'South Campus');
    k.pylon(o, 68, -0.9, 'SOUTH CAMPUS');
  },
});

const southCampusBuses = k.station({
  id: 'south-campus-buses',
  name: 'South Campus Transit Centre',
  at: [-2487.7, 4627.8],
  yaw: Math.PI / 2,
  rail: 67.9,
  long: 66,
  replaces: [89981],
  draw(o) {
    const bow = [
      [-6.6, 3.7],
      [-4, 4.5],
      [-1, 4.95],
      [2, 4.9],
      [5, 4.3],
      [6.6, 3.7],
    ];
    k.canopy(
      o,
      [
        [-34, bow],
        [34, bow],
      ],
      { skin: k.white, soffit: k.look('paint.matt', [232, 224, 206]), rim: k.grey, thick: 0.14 },
    );
    k.ribs(o, k.spread(-33.4, 33.4, 4.45), bow, { drop: 0.14, deep: 0.36 });
    for (const [z, turn] of [
      [4, 0],
      [-4, Math.PI],
    ]) {
      const w = o.at(turn ? 21 : -21, 0, z, turn);
      w.use(k.brick).wall(0, 42, 0, 1, []);
      w.use(k.white).curtain(0, 42, 1, 3.1, 1.5, 2.1, {
        spandrel: 0.02,
        frame: k.white,
        glass: { room: 'lobby', mirror: 0.15 },
        mullion: 0.08,
      });
      w.use(k.timber).wall(0, 42, 3.1, 4.2, []);
    }
    for (const [x, turn] of [
      [-21, Math.PI / 2],
      [21, -Math.PI / 2],
    ])
      o.at(x, 0, turn > 0 ? -4 : 4, turn)
        .use(k.brick)
        .wall(0, 8, 0, 4.3, []);
    for (const x of [-31, -25.5, 25.5, 31])
      for (const z of [-4, 4]) k.post(o, x, z, 0, k.level(bow, z) - 0.4, 0.3, k.concrete);
    k.board(o, 0, 5.2, 3.2, 'South Campus', 3.4);
  },
});

const clareview = k.station({
  id: 'clareview',
  name: 'Clareview Station',
  at: [5214.4, -6424.8],
  yaw: Math.atan2(0.7294, -0.6841),
  rail: 51.32,
  replaces: [332423],
  draw(o) {
    const bow = [
      [-9.4, 6.35],
      [-7, 7.0],
      [-4, 7.65],
      [-1, 7.9],
      [2, 7.75],
      [5, 7.2],
      [7.6, 6.3],
    ];
    k.canopy(
      o,
      [
        [-55, bow],
        [54, bow],
      ],
      { skin: k.grey, soffit: k.white, rim: k.blue, thick: 0.35 },
    );
    k.canopy(
      o,
      [
        [
          -52,
          [
            [-3, 7.85],
            [-0.9, 9.2],
            [1.2, 7.85],
          ],
        ],
        [
          51,
          [
            [-3, 7.85],
            [-0.9, 9.2],
            [1.2, 7.85],
          ],
        ],
      ],
      { skin: k.look('panel.metal', [186, 206, 212]), soffit: k.white, thick: 0.05 },
    );
    k.ribs(o, k.spread(-54, 53, 8.2), bow, { cover: k.white, drop: 0.35, deep: 0.4, wide: 0.24 });
    for (const x of k.spread(-54, 53, 8.2)) {
      for (const z of [-9.1, 7.3]) k.post(o, x, z, 0, 6, 0.32, k.white);
      for (const z of [-2.9, 1.1]) k.post(o, x, z, PLAT, 7.3, 0.26, k.white);
    }
    for (const z of [-9.1, 7.3])
      k.screen(o, -54, 53, z, 1.4, 5.6, { step: 4.1, frame: k.white, rails: [0, 0.4, 0.8, 1] });
    for (const [a, b] of [
      [-30, -16],
      [12, 26],
    ])
      k.shelter(o, a, b, -2.9, 1.1, PLAT, 3.7, k.white);
    names(o, [-40, 0, 38], -0.9, 4.2, 'Clareview');
  },
});

const belvedere = k.station({
  id: 'belvedere',
  name: 'Belvedere Station',
  at: [3812.1, -4926.7],
  yaw: Math.atan2(0.7267, -0.687),
  rail: 56.46,
  replaces: [322011],
  draw(o) {
    const [cover, soffit] = [k.look('panel.metal', [128, 164, 142]), k.look('paint.matt', [206, 200, 188])];
    k.canopy(
      o,
      [
        [
          -37,
          [
            [-10.2, 6.1],
            [-5, 7.7],
          ],
        ],
        [
          61,
          [
            [-10.2, 6.1],
            [-5, 7.7],
          ],
        ],
      ],
      { skin: cover, soffit, thick: 0.3 },
    );
    k.canopy(
      o,
      [
        [
          -37,
          [
            [2.9, 7.7],
            [8, 6.1],
          ],
        ],
        [
          61,
          [
            [2.9, 7.7],
            [8, 6.1],
          ],
        ],
      ],
      { skin: cover, soffit, thick: 0.3 },
    );
    const gable = [
      [-5.6, 9.75],
      [-1, 11.05],
      [3.5, 9.75],
    ];
    k.canopy(
      o,
      [
        [-37, gable],
        [61, gable],
      ],
      { skin: cover, soffit, thick: 0.3 },
    );
    for (const z of [-5, 2.9]) k.screen(o, -37, 61, z, 7.7, 9.8, { step: 2.45, frame: k.white });
    for (const x of k.spread(-36, 60, 8)) {
      for (const z of [-9.8, 7.6]) k.post(o, x, z, 0, 5.9, 0.34, k.look('steel.painted', [40, 104, 138]));
      for (const z of [-5, 2.9]) k.post(o, x, z, 0, 7.5, 0.34, k.concrete);
    }
    for (const z of [-9.8, 7.6]) {
      o.use(k.look('concrete.precast', [196, 168, 146])).box(12, 0, z, 96, 1.7, 0.3, ['bottom']);
      k.screen(o, -36, 60, z, 1.7, 5.9, { step: 2, frame: k.dark, rails: [0, 0.33, 0.66, 1] });
    }
    for (const [a, b] of [
      [-20, -8],
      [20, 32],
    ])
      k.shelter(o, a, b, -3, 1, PLAT, 3.7, k.white);
    names(o, [-28, 6, 42], -1, 4.2, 'Belvedere');
  },
});

const southgate = k.station({
  id: 'southgate',
  name: 'Southgate Station',
  at: [-1672.2, 6541.4],
  yaw: Math.PI / 2,
  rail: 72.24,
  replaces: [210161, 422934, 424729],
  draw(o) {
    const tray = [
      [-5.3, 6.3],
      [-4.6, 6.1],
      [3.7, 6.1],
      [4.4, 6.3],
    ];
    for (const [a, b] of [
      [-50, -4],
      [42, 51],
    ]) {
      k.canopy(
        o,
        [
          [a, tray],
          [b, tray],
        ],
        { skin: k.white, soffit: k.grey, rim: k.steel, thick: 0.35 },
      );
      for (const x of k.spread(a + 3, b - 2, 8)) k.post(o, x, -0.5, PLAT, 5.8, 0.42, k.steel);
    }
    k.canopy(
      o,
      [
        [-4, flat(-3, 1.6, 5)],
        [2, flat(-3, 1.6, 5)],
      ],
      { skin: k.grey, soffit: k.grey, thick: 0.25 },
    );
    k.hall(o, 2, 37, -8.2, 6.6, 5.4, 11.9, { metal: k.white, sill: 2.4, head: 1.4 });
    if (o.lod < 2)
      for (const [z, turn] of [
        [6.75, 0],
        [-8.35, Math.PI],
      ])
        o.at(19, 0, z, turn).sign(9, 11.1, 0, 4, 1.2, {
          text: 'ETS',
          letters: 'grotesk.bold',
          board: null,
          ink: [40, 44, 48],
          raised: 0.05,
        });
    for (const x of k.spread(3, 36, 11)) for (const z of [-7.6, -2.6, 1.6, 6]) k.post(o, x, z, 0, 5.4, 0.5, k.concrete);
    k.screen(o, 6, 33, -3, PLAT, 5.4);
    k.screen(o, 6, 33, 2, PLAT, 5.4);
    for (const [a, b] of [
      [-44, -30],
      [-22, -10],
    ])
      k.shelter(o, a, b, -2.6, 1.6, PLAT, 3.7);
    names(o, [-47, -26, 46], -0.5, 4.2, 'Southgate');
    k.pylon(o, 57, -0.5, 'SOUTHGATE');
  },
});

const centuryPark = k.station({
  id: 'century-park',
  name: 'Century Park Station',
  at: [-1622.2, 9688.5],
  yaw: Math.atan2(1, 0.0111),
  rail: 75.98,
  replaces: [423551],
  draw(o) {
    k.canopy(
      o,
      [
        [-58, flat(-5.3, 4.3, 5.15)],
        [41, flat(-5.3, 4.3, 4.95)],
      ],
      { skin: k.white, soffit: k.grey, rim: k.steel, thick: 0.35 },
    );
    for (const x of k.spread(-55, 38, 8.4)) k.post(o, x, -0.5, PLAT, 4.7, 0.42, k.steel);
    k.hall(o, -52, -32, -4.3, 3, 5.2, 10.8);
    k.hall(o, -17, 2, -4.3, 3, 5.2, 10.8);
    k.hall(o, -32, -17, -11, 10, 5.4, 11.9);
    for (const x of [-31, -18]) for (const z of [-10.3, 9.3]) k.post(o, x, z, 0, 5.4, 0.6, k.concrete);
    for (const [a, b] of [
      [-48, -36],
      [-12, 2],
      [16, 30],
    ])
      k.shelter(o, a, b, -2.6, 1.6, PLAT, 3.7);
    names(o, [-24, 9, 36], -0.5, 4.0, 'Century Park');
    k.pylon(o, 56, -0.5, 'CENTURY PARK');
  },
});

function sidePlatforms({ id, name, sides, rail, foot, replaces, draw, over }) {
  const mid = [0, 1].map((i) => sides.reduce((s, p) => s + p.at[i], 0) / sides.length);
  return k.station({
    id,
    name,
    at: mid,
    yaw: 0,
    rail,
    long: 125,
    replaces,
    draw(o) {
      sides.forEach(({ at, yaw, away }, i) =>
        draw(
          o.at(at[0] - mid[0], 0, at[1] - mid[1], yaw + (away < 0 ? Math.PI : 0)),
          foot,
          name.replace(/ (Stop|Station)$/, ''),
          i,
        ),
      );
      over?.(o.at(0, 0, 0, sides[0].yaw));
    },
  });
}

function lowStop(p, foot, text) {
  const bow = [
    [-1.9, foot + 3.35],
    [-1.2, foot + 3.7],
    [-0.3, foot + 3.9],
    [0.7, foot + 3.75],
    [1.6, foot + 3.35],
  ];
  for (const x of [-36, -12, 12, 36]) {
    k.canopy(
      p,
      [
        [x - 6, bow],
        [x + 6, bow],
      ],
      { skin: k.grey, soffit: k.copper, rim: k.grey, thick: 0.32 },
    );
    k.ribs(p, [x - 5.4, x, x + 5.4], bow, { cover: k.navy, drop: 0.32, deep: 0.2, wide: 0.2 });
    for (const s of [-5.4, 0, 5.4]) {
      k.post(p, x + s, 1.1, foot, foot + 3.2, 0.34, k.navy);
      if (!p.lod) p.use(k.copper).box(x + s, foot, 1.1, 0.7, 0.4, 0.6, ['bottom']);
    }
    k.shelter(p, x - 4.6, x + 4.6, 1.3, -0.5, foot, foot + 2.7, k.white);
  }
  for (const x of [-24, 24]) k.board(p, x, 0.9, foot + 2.7, text, Math.min(4.2, 1 + text.length * 0.2));
  if (p.lod < 2) for (const x of [-24, 24]) k.post(p, x, 0.9, foot, foot + 2.7, 0.14, k.navy);
}

function glassStop(p, foot, text) {
  const pane = k.look('panel.metal', [112, 158, 148], 0);
  for (const x of [-34, -11, 12, 35]) {
    const lean = [
      [-1.9, foot + 4.05],
      [1.6, foot + 3.55],
    ];
    k.canopy(
      p,
      [
        [x - 7, lean],
        [x + 7, lean],
      ],
      { skin: pane, soffit: pane, rim: k.dark, thick: 0.1 },
    );
    k.ribs(p, k.spread(x - 6.6, x + 6.6, 2.2), lean, { cover: k.dark, drop: 0.1, deep: 0.28, wide: 0.12 });
    for (const s of [-5.6, 0, 5.6]) k.post(p, x + s, 1.0, foot, foot + 3.4, 0.36, k.dark);
    k.shelter(p, x - 5, x + 5, 1.3, -0.3, foot, foot + 2.8, k.dark);
  }
  for (const x of [-22, 24]) k.board(p, x, 0.9, foot + 2.7, text, 2.8);
  if (p.lod < 2) for (const x of [-22, 24]) k.post(p, x, 0.9, foot, foot + 2.7, 0.14, k.dark);
}

function slab(p, x0, x1, z0, z1, y0, y1, cover) {
  p.use(cover).box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, ['bottom']);
  k.plate(
    p,
    k.timber,
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    false,
  );
}

const beside = (at, yaw, track) => ({
  at,
  yaw,
  away: -Math.sign((track[0] - at[0]) * -Math.sin(yaw) + (track[1] - at[1]) * Math.cos(yaw)),
});

const LOW = 0.32;
const valley = [
  [
    '102-street',
    '102 Street Stop',
    68.8,
    [[-248.9, 143], -0.0914, [-250.7, 139.6]],
    [[-251.4, 133.3], -0.0874, [-254.1, 136.2]],
  ],
  ['churchill', 'Churchill Stop', 65.8, [[73, 108.7], -0.1113, [73.7, 105.2]], [[71.7, 98.5], -0.1145, [70.3, 102.1]]],
  ['quarters', 'Quarters Stop', 64.29, [[492, -17.1], -0.2918, [494, -14.7]], [[494.4, -7.7], -0.2962, [495.7, -11.3]]],
  [
    'muttart',
    'Muttart Stop',
    21.94,
    [[757.6, 876.3], -0.7284, [761.3, 877.8]],
    [[765.2, 885], -0.7259, [760.4, 884.4]],
  ],
  [
    'strathearn',
    'Strathearn Stop',
    64.58,
    [[1860.6, 1402.6], -0.013, [1856.6, 1399.3]],
    [[1860.5, 1391.3], -0.0104, [1860, 1395.2]],
  ],
  ['holyrood-n', 'Holyrood Stop', 66.12, [[2225.5, 1771.2], -1.5815, [2229.9, 1774]]],
  ['holyrood-s', 'Holyrood Stop', 65.3, [[2239.1, 1901.4], -1.5803, [2235.7, 1905.4]]],
  [
    'bonnie-doon',
    'Bonnie Doon Stop',
    69.1,
    [[2377.4, 2763.3], -1.5541, [2374.1, 2759.6]],
    [[2366.5, 2763.1], -1.5465, [2370, 2765.9]],
  ],
  ['avonmore-n', 'Avonmore Stop', 71.88, [[2406.7, 3807.5], 1.5549, [2403.6, 3810.7]]],
  ['avonmore-s', 'Avonmore Stop', 71.81, [[2397.5, 3952.4], -1.5859, [2401.4, 3953.3]]],
  [
    'millbourne',
    'Millbourne/Woodvale Stop',
    88.09,
    [[3508.7, 7693.5], 1.5025, [3505.4, 7696.7]],
    [[3497.7, 7694.1], 1.5064, [3500.9, 7692.8]],
  ],
  [
    'grey-nuns',
    'Grey Nuns Stop',
    91.7,
    [[3810.1, 9056.4], 1.3542, [3806.2, 9053]],
    [[3799.2, 9058.7], 1.3579, [3801.9, 9055.1]],
  ],
].map(([id, name, rail, ...sides]) =>
  sidePlatforms({
    id,
    name,
    rail,
    foot: LOW,
    draw: id === 'churchill' || id === '102-street' ? glassStop : lowStop,
    sides: sides.map((s) => beside(...s)),
  }),
);

const millWoods = k.station({
  id: 'mill-woods',
  name: 'Mill Woods Stop',
  at: [4098.2, 9536.4],
  yaw: -0.2229,
  rail: 93.22,
  long: 110,
  draw(o) {
    const bow = [
      [-4, 3.7],
      [-2.6, 4.25],
      [-0.9, 4.55],
      [0.9, 4.55],
      [2.6, 4.25],
      [4, 3.7],
    ];
    for (const x of [-34, -11, 12, 35]) {
      k.canopy(
        o,
        [
          [x - 7, bow],
          [x + 7, bow],
        ],
        { skin: k.grey, soffit: k.copper, rim: k.dark, thick: 0.2 },
      );
      k.ribs(o, k.spread(x - 6.6, x + 6.6, 3.3), bow, { cover: k.dark, drop: 0.2, deep: 0.26 });
      for (const s of [-6, 0, 6]) for (const z of [-1.7, 1.7]) k.post(o, x + s, z, LOW, 4.1, 0.26, k.dark);
      k.shelter(o, x - 5, x + 5, -1.3, 1.3, LOW, 3, k.white);
    }
    names(o, [-22, 24], 0, 2.9, 'Mill Woods', 2.8);
  },
});

const charcoal = k.look('panel.metal', [38, 40, 43]);
const slate = k.look('panel.metal', [124, 130, 136]);
const ochre = k.look('paint.matt', [226, 178, 44]);

const market = sidePlatforms({
  id: 'blatchford-market',
  name: 'NAIT/Blatchford Market Station',
  rail: 64.6,
  foot: PLAT,
  sides: [
    beside([-1228.5, -2494.6], 0.8357, [-1228.3, -2500.2]),
    beside([-1219.5, -2502.5], 0.8366, [-1222.9, -2500.7]),
  ],
  draw(p, foot, text) {
    slab(p, -46, 46, -1.7, 2.6, foot + 3.6, foot + 6.2, charcoal);
    for (const x of k.spread(-42, 42, 12)) k.post(p, x, 1.7, foot, foot + 3.6, 0.7, k.grey, 0.5);
    k.screen(p, -40, 40, 2.1, foot, foot + 3.6, { step: 2, frame: k.dark });
    for (const x of [-24, 0, 24]) k.shelter(p, x - 5, x + 5, 2.1, 0, foot, foot + 2.9, k.dark);
    if (p.lod < 2)
      for (const [x, turn] of [
        [-46, -Math.PI / 2],
        [46, Math.PI / 2],
      ]) {
        const end = p.at(x, 0, 0.4, turn);
        end.use(k.dark).box(0, foot + 3.7, 0.06, 1.5, 0.75, 0.12);
        end.sign(0, foot + 4.08, 0.13, 1.2, 0.5, {
          text: 'ETS',
          letters: 'grotesk.bold',
          board: null,
          ink: [246, 247, 248],
          raised: 0.004,
        });
      }
    names(p, [-15, 15], 0.4, foot + 3, text, 4.6);
  },
});

const stadium = sidePlatforms({
  id: 'stadium',
  name: 'Stadium Station',
  rail: 62.15,
  foot: PLAT,
  replaces: [425425],
  sides: [beside([1323.6, -1739.2], -0.9793, [1325.6, -1733]), beside([1314.8, -1744.8], -0.9787, [1316.9, -1739.3])],
  draw(p, foot, text, i) {
    slab(p, -44, 30, -2.5, 2.6, foot + 3.7, foot + 4.9, slate);
    for (const x of k.spread(-40, 26, 11)) k.post(p, x, 0.9, foot, foot + 3.7, 0.9, k.dark, 0.4);
    for (const x of [-30, -8, 14]) k.shelter(p, x - 5, x + 5, 1.8, 0, foot, foot + 3, k.white);
    if (i) p.use(ochre).box(20, foot, 1.7, 9, 3.7, 0.3, ['bottom']);
    names(p, [-19, 3, 24], 0.2, foot + 3, text, 2.6);
  },
  over(o) {
    for (const x of k.spread(-52, 52, 13)) {
      if (o.lod < 2) for (const z of [-8.6, 8.6]) o.use(slate).box(x, 0, z, 0.7, 7.2, 0.9, ['bottom']);
      o.use(slate).box(x, 7.2, 0, 0.7, 0.9, 18.1);
    }
  },
});

const davies = k.station({
  id: 'davies',
  name: 'Davies Station',
  at: [3137.8, 4930.4],
  yaw: -2.201 + Math.PI,
  rail: 79.57,
  long: 100,
  replaces: [248738],
  draw(o) {
    const [half, wide] = [46.5, 9.6];
    const vault = k.arch(-wide, wide, 4.3, 7.6, 10);
    k.canopy(
      o,
      [
        [-half - 5, vault],
        [half + 5, vault],
      ],
      { skin: k.white, soffit: k.timber, rim: k.white, thick: 0.4 },
    );
    k.ribs(o, k.spread(-half, half, 5.8), vault, { cover: k.white, drop: 0.4, deep: 0.3, wide: 0.3 });
    for (const side of [-1, 1]) {
      const a = [-half, 0.6, side * (wide - 1.5)],
        b = [half, 0.6, side * (wide - 1.5)];
      const c = [half, 4.2, side * wide],
        d = [-half, 4.2, side * wide];
      const quad = side > 0 ? [a, b, c, d] : [b, a, d, c];
      o.glass(quad, { tint: [120, 186, 190], mirror: 0.25, room: 'lobby' });
      o.glass([...quad].reverse(), { tint: [150, 190, 190], mirror: 0.2, room: 'lobby' });
      if (!o.lod)
        for (const x of k.spread(-half, half, 2.9))
          o.use(k.white).tube(
            [
              [x, 0.6, a[2]],
              [x, 4.3, side * wide],
            ],
            0.09,
            4,
          );
      o.use(k.white).box(0, -1.5, side * (wide - 1.6), half * 2, 2.2, 0.4);
    }
    const ring = [
      [-half + 4, 7],
      [half - 4, 7],
      [half - 4, -7],
      [-half + 4, -7],
    ];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % 4];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = o.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      w.use(k.concrete).wall(0, long, -7.4, -6.8, []);
      w.use(k.white).curtain(0, long, -6.8, -1.8, 2.4, 2.5, {
        spandrel: 0.02,
        frame: k.white,
        glass: { room: 'lobby', mirror: 0.2 },
        mullion: 0.1,
      });
    });
    for (const x of k.spread(-half + 1, half - 1, 15))
      for (const z of [-7.9, 7.9]) o.lod < 2 && o.use(k.concrete).box(x, -7.4, z, 1.5, 6, 1.5, ['bottom']);
    k.shelter(o, -8, 8, -1.8, 1.8, LOW, 3.1, k.white);
    names(o, [-28, 28], 0, 3, 'Davies', 2.2);
  },
});

export const place = {
  id: 'lrt',
  name: 'Light rail stations',
  landmarks: [
    coliseum,
    kingsway,
    macewan,
    healthSciences,
    mckernan,
    southCampus,
    southCampusBuses,
    clareview,
    belvedere,
    southgate,
    centuryPark,
    ...valley,
    millWoods,
    market,
    stadium,
    davies,
  ],
};
