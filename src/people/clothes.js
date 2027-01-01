import {bands, printKit, shirtColor, shirtPattern} from './shirts.js';
import { BONES } from './rig.js';
import { cream, mix, tint, clamp, color } from './clay.js';

function torso(b, d, v) {
  const { top, trim, skin, scarf, coat, dress, width, o } = v;
  const h = (d.neck - d.hip) / 0.57,
    knit = v.style === 'cardigan',
    quilt = v.style === 'puffer';
  const long = dress && (o.scarfHead || v.style === 'long' || v.style === 'kurta');
  const low = long ? -0.257 : dress ? -0.14 : quilt ? -0.058 : coat ? -0.096 : knit ? -0.033 : -0.006;
  const hem = long ? 0.345 : dress ? 0.316 : quilt ? 0.283 : coat ? 0.29 : 0.232;
  const depth = long ? 0.249 : dress ? 0.235 : coat ? 0.216 : 0.185;
  const shade = tint(top, 0.71),
    edge = mix(top, cream, 0.11);
  b.blend(
    ['hips', 'waist', 'chest'],
    [
      [d.hip, d.waist + 0.05],
      [d.waist + 0.05, d.chest + 0.05],
    ],
  );
  if (dress || coat) {
    // Let a skirt travel with the thighs below the hip, fading to the middle
    // of the hem so a long walking stride doesn't pull a crease across it.
    const torsoWeights = b.weights,
      left = BONES.indexOf('legL'),
      right = BONES.indexOf('legR');
    b.weights = (y, x) => {
      if (y >= d.hip) return torsoWeights(y);
      const f = clamp((d.hip - y) / (0.15 * h)) * 0.41;
      const side = clamp(0.5 + x / (0.29 * width));
      b.skin(0, left, (1 - side) * f, right, side * f);
    };
  }
  b.at(0, d.hip, 0, { sx: width, sz: width, sy: h }, () => {
    b.loft(
      skin,
      [
        [0.45, 0.11, 0.105],
        [0.57, 0.108, 0.11],
        [0.67, 0.121, 0.113],
      ],
      10,
    );
    if (!dress && !coat)
      b.loft(
        v.legs,
        [
          [-0.088, 0],
          [-0.062, 0.204, 0.155],
          [0.053, 0.212, 0.157],
          [0.083, 0.158, 0.131],
        ],
        12,
      );
    const rows = [
      [low - 0.018, 0],
      [low - 0.014, hem * 0.87, depth * 0.9, 0, 0, shade],
      [low, hem - 0.008, depth - 0.006],
      [low + 0.023, hem, depth],
      [low + 0.055, hem - 0.003, depth - 0.003],
    ];
    if (long) {
      rows[3][5] = trim;
      rows.push([-0.175, 0.33, 0.239], [-0.053, 0.302, 0.227, 0, 0, top]);
    }
    if (quilt) {
      for (let j = 0; j < 3; j++) {
        const y = 0.04 + j * 0.144,
          w = 0.288 - j * 0.012,
          z = 0.225 - j * 0.009;
        rows.push(
          [y, w, z],
          [y + 0.044, w - 0.008, z - 0.008],
          [y + 0.064, w - 0.027, z - 0.023, 0, 0, shade],
          [y + 0.09, w - 0.006, z - 0.006],
        );
      }
    } else
      rows.push(
        [0.125, dress ? 0.246 : hem - 0.008, dress ? 0.193 : depth - 0.006],
        [0.266, dress ? 0.209 : hem - 0.015, dress ? 0.158 : depth - 0.011],
        [0.396, coat ? 0.243 : 0.223, coat ? 0.187 : 0.172],
      );
    rows.push([0.472, 0.217, 0.16], [0.54, 0.166, 0.126], [0.57, 0.113, 0.104], [0.57, 0]);
    function section(y) {
      let i = 1;
      while (i < rows.length - 2 && rows[i + 1][0] < y) i++;
      const a = rows[i],
        q = rows[i + 1],
        t = clamp((y - a[0]) / (q[0] - a[0]));
      return [y, a[1] + t * (q[1] - a[1]), a[2] + t * (q[2] - a[2])];
    }
    function front(x, y) {
      const [, w, z] = section(y);
      return z * Math.max(0, 1 - Math.abs(x / w) ** 2.44) ** 0.41;
    }
    // Insert the colour breaks in the fabric itself, even on a flared skirt.
    const fabric = rows.slice();
    const breaks = bands(o);
    for (const [start,end] of breaks) {
      for (const yy of [start-.002,start,end,end+.002]) fabric.push(section(yy));
    }
    if (breaks.length) fabric.sort((a,b) => a[0]-b[0]);
    b.loft(top, fabric, o.kit ? 96 : o.print || o.tie ? 40 : 14, 0.82, (x, y, z, c, ao, u) => {
      if (o.kit) c = shirtColor(o,x,y,c);
      if (breaks.length && breaks.some(([start,end]) => y>=start && y<=end)) c = color(o.kit?.alt || o.print || o.stripe);
      const pit = clamp((Math.abs(u) - 0.56) * 2.4) * clamp(1 - Math.abs(y - 0.333) * 5);
      b.vertex(x, y, z, c, ao * (1 - 0.37 * pit - 0.4 * clamp((y - 0.41) * 6)));
    });
    if (o.kit) printKit(b,v,front);
    else if (o.tie || o.print) shirtPattern(b,o,front);
    if (o.dots) {
      // Printed dots sit against the cloth and follow the same skin weights.
      const dot = color(o.dots);
      for (let i = 0; i < 12; i++) {
        const x = ((i % 3) - 1) * 0.122 + (i % 2 ? 0.022 : -0.022),
          y = 0.055 + Math.floor(i / 3) * 0.116;
        const k = b.count;
        b.vertex(x, y, front(x, y) + 0.003, dot);
        for (let j = 0; j < 8; j++) {
          const t = (j * Math.PI) / 4,
            u = x + 0.024 * Math.cos(t),
            h = y + 0.025 * Math.sin(t);
          b.vertex(u, h, front(u, h) + 0.003, dot);
          b.triangle(k, k + j + 1, k + ((j + 1) % 8) + 1);
        }
      }
    }
    if (coat || knit) {
      const seam = rows.slice(2, knit ? -5 : -2).map(([y, , z]) => [0.005, y, z + 0.004]);
      b.line(shade, seam, 0.009, 4);
      if (knit && !o.stripe) {
        // A triangular glimpse of the shirt behind the V of the cardigan.
        b.loft(
          cream,
          [
            [0.307, 0, 0, front(0, 0.307) + 0.003],
            [0.396, 0.065, 0.016, 0.166],
            [0.466, 0.101, 0.021, 0.146],
            [0.53, 0.125, 0.02, 0.113],
            [0.548, 0.104, 0.018, 0.104],
          ],
          10,
          0.74,
        );
        for (const s of [-1, 1])
          b.line(
            edge,
            [
              [0, 0.305, 0.178],
              [0.065 * s, 0.396, 0.171],
              [0.111 * s, 0.476, 0.152],
              [0.12 * s, 0.536, 0.106],
            ],
            0.016,
          );
      }
      for (const s of [-1, 1]) {
        const pocket = [
          [0.125, 0.057],
          [0.144, 0.087],
          [0.176, 0.133],
          [0.189, 0.152],
        ].map(([x, y], j) => [s * x, y, front(x, y) + 0.003, j === 0 || j === 3 ? 0.008 : 0.018]);
        b.line(edge, pocket, 0.017, 5);
      }
    }
    if (!dress && v.style !== 'tee' && !o.dots) {
      for (const y of coat || knit ? [0.052, 0.186, 0.32] : [0.302, 0.39]) {
        if (v.style === 'duffel') b.oval('#f5bf7c', 0, y, front(0, y) + 0.012, 0.063, 0.017, 0.016, 7, 4);
        else b.oval(cream, 0.005, y, front(0, y) + 0.009, 0.021, 0.022, 0.012, 6, 4);
      }
    }
    if (!scarf) {
      if (v.style === 'kurta') {
        b.line(
          trim,
          [
            [0, 0.295, 0.171],
            [0, 0.39, 0.18],
            [0, 0.484, 0.154],
            [0, 0.546, 0.118],
          ],
          0.018,
        );
      } else if (v.style === 'tee' || dress) {
        b.loft(
          trim,
          [
            [0.508, 0.184, 0.146],
            [0.514, 0.193, 0.153],
            [0.542, 0.174, 0.144],
            [0.569, 0.145, 0.132],
            [0.574, 0.105, 0.108],
          ],
          14,
          0.82,
        );
      } else if (!knit) {
        for (const s of [-1, 1])
          b.at(0.078 * s, 0.482, 0.133, { rz: -s * 0.38, rx: -0.42, ry: s * 0.36 }, () => {
            b.loft(
              coat ? edge : cream,
              [
                [-0.081, 0, 0, 0, 0.014 * s],
                [-0.064, 0.027, 0.02, 0, 0.011 * s],
                [-0.016, 0.063, 0.029],
                [0.045, 0.066, 0.03],
                [0.067, 0.042, 0.022],
                [0.073, 0],
              ],
              8,
              0.67,
            );
          });
      }
    } else {
      // Two offset folds of knit and a tail that lies against the coat.
      b.at(0, 0.554, 0.01, { rz: -0.078 }, () =>
        b.loft(
          scarf,
          [
            [-0.076, 0.164, 0.133],
            [-0.06, 0.228, 0.2],
            [-0.031, 0.252, 0.225],
            [-0.012, 0.244, 0.22],
            [0.002, 0.231, 0.213, 0, 0, tint(scarf, 0.76)],
            [0.026, 0.251, 0.229],
            [0.063, 0.227, 0.211],
            [0.078, 0.158, 0.15],
            [0.071, 0.11, 0.11],
          ],
          14,
          0.84,
          (x, y, z, c, ao) => b.vertex(x, y, z, c, ao * (1 - 0.32 * clamp((y + 0.012) * 13))),
        ),
      );
      const stripe = mix(scarf, cream, 0.43);
      b.loft(
        scarf,
        [
          [0.169, 0.048, 0.015, 0.228, -0.143],
          [0.18, 0.062, 0.025, 0.233, -0.141],
          [0.211, 0.068, 0.032, 0.233, -0.136],
          [0.217, 0.068, 0.032, 0.232, -0.135, stripe],
          [0.239, 0.068, 0.033, 0.231, -0.131, stripe],
          [0.245, 0.067, 0.034, 0.23, -0.127],
          [0.347, 0.065, 0.037, 0.219, -0.102],
          [0.455, 0.066, 0.036, 0.204, -0.089],
          [0.514, 0.061, 0.03, 0.2, -0.092],
          [0.54, 0, 0, 0.199, -0.091],
        ],
        8,
        0.6,
      );
    }
  });
}

function arm(b, d, v, s, S) {
  const { top, skin, short, hand, trim } = v,
    w = d.shoulderX / 0.225;
  const wrist = d.shoulderY - d.upper - d.lower,
    elbow = d.shoulderY - d.upper;
  b.blend(
    ['hand' + S, 'elbow' + S, 'shoulder' + S],
    [
      [wrist - 0.027 * w, wrist + 0.04 * w],
      [elbow - 0.073 * w, elbow + 0.073 * w],
    ],
  );
  // One continuous sleeve, cuff and mitten. Even at full wrist flex the
  // coloured bands share their boundary rings with the palm and forearm.
  const length = d.upper + d.lower;
  const rows = [
    [-length - 0.16 * w, 0],
    [-length - 0.154 * w, 0.039, 0.043],
    [-length - 0.134 * w, 0.069, 0.069],
    [-length - 0.092 * w, 0.082, 0.084],
    [-length - 0.046 * w, 0.081, 0.082],
    [-length - 0.012 * w, 0.068, 0.066],
  ];
  const segment = (fraction, r, c, depth = r) => rows.push([-length * fraction, r, depth, 0, 0, c]);
  if (short) {
    segment(0.933, 0.064, skin);
    segment(0.69, 0.077, skin);
    segment(0.514, 0.074, skin);
    segment(0.489, 0.077, skin);
    segment(0.484, 0.099, trim);
    segment(0.47, 0.109, trim);
    segment(0.384, 0.109, trim);
    segment(0.374, 0.105, top);
  } else {
    segment(0.998, 0.068, hand);
    segment(0.984, 0.078, trim);
    segment(0.962, 0.087, trim);
    segment(0.857, 0.088, trim);
    segment(0.845, 0.084, top);
    segment(0.791, 0.098, top);
    segment(0.663, 0.103, top, 0.096);
    segment(0.515, 0.097, top);
    segment(0.398, 0.101, top, 0.099);
  }
  segment(0.193, 0.11, top, 0.109);
  segment(0.046, 0.109, top, 0.106);
  segment(-0.08, 0.099, top, 0.096);
  segment(-0.175, 0.07, top, 0.073);
  segment(-0.224, 0.035, top);
  segment(-0.238, 0, top);
  b.at(s * d.shoulderX, d.shoulderY, 0, { sx: w, sz: w }, () => {
    b.loft(hand, rows, 10, 0.94, (x, y, z, c, ao, u) => {
      const kit = v.o.kit;
      if (kit && y > -length * (short ? .38 : .85)) {
        if (kit.pattern === 'sleeves' || (kit.pattern === 'halves' && s > 0)) c = color(kit.alt);
      }
      const pit = clamp(-u * s) * clamp(1 - Math.abs(y / length + 0.31) * 2.1);
      b.vertex(x, y, z, c, ao * (1 - 0.35 * pit));
    });
  });
  b.at(s * d.shoulderX, wrist, 0, { s: w }, () => {
    b.oval(hand, -s * 0.058, -0.064, 0.053, 0.044, 0.055, 0.042, 8, 5, 0.32 * s, 0.29);
  });
}

function leg(b, d, v, s, S) {
  const { legs, skin, shoe, shorts, coat } = v;
  const h = d.hip / 0.46,
    w = d.legX / 0.105;
  b.blend(
    ['foot' + S, 'knee' + S, 'leg' + S, 'hips'],
    [
      [h * (coat ? 0.174 : 0.137), h * (coat ? 0.215 : 0.188)],
      [d.knee - 0.036 * h, d.knee + 0.069 * h],
      [d.hip - 0.02, d.hip + 0.061],
    ],
  );
  b.at(s * d.legX, 0, 0, { sx: w, sz: w, sy: h }, () => {
    const c = shorts ? skin : legs;
    const rows = [
      [0.085, 0.072, 0.077],
      [0.152, 0.073, 0.075],
      [0.201, 0.077, 0.081],
      [0.25, 0.091, 0.092],
    ];
    if (shorts) rows.push([0.299, 0.087, 0.088], [0.32, 0.083, 0.086]);
    else rows.push([0.304, 0.095, 0.1], [0.36, 0.097, 0.107], [0.454, 0.104, 0.124], [0.515, 0.084, 0.093], [0.523, 0]);
    b.loft(c, rows, 10, 0.88, (x, y, z, col, ao, u) =>
      b.vertex(x, y, z, col, ao * (1 - 0.29 * clamp(-s * u) - 0.32 * clamp((y - 0.297) * 9))),
    );
    if (shorts)
      b.loft(
        legs,
        [
          [0.273, 0.081, 0.082],
          [0.28, 0.107, 0.115],
          [0.316, 0.108, 0.118],
          [0.325, 0.104, 0.114],
          [0.425, 0.106, 0.129],
          [0.487, 0.101, 0.122],
          [0.49, 0],
        ],
        10,
        0.82,
      );
    else if (!coat)
      b.loft(
        mix(legs, cream, 0.08),
        [
          [0.137, 0.077, 0.077],
          [0.144, 0.093, 0.092],
          [0.186, 0.095, 0.096],
          [0.193, 0.081, 0.084],
        ],
        10,
      );
    b.bind('foot' + S);
    b.loft(
      cream,
      [
        [0, 0, 0, 0.041],
        [0.003, 0.088, 0.138, 0.041],
        [0.013, 0.105, 0.161, 0.041],
        [0.041, 0.106, 0.163, 0.041],
        [0.05, 0.096, 0.155, 0.041],
      ],
      10,
      0.65,
    );
    b.loft(
      shoe,
      [
        [0.041, 0.103, 0.157, 0.041],
        [0.065, 0.104, 0.158, 0.041],
        [0.093, 0.102, 0.151, 0.034],
        [0.115, 0.098, 0.124, 0.019],
        [0.141, 0.092, 0.096],
        [coat ? 0.181 : 0.148, 0.093, 0.092],
        [coat ? 0.188 : 0.154, 0.066, 0.062],
      ],
      10,
      0.73,
    );
    if (coat)
      b.loft(
        mix(shoe, cream, 0.16),
        [
          [0.153, 0.093, 0.093],
          [0.159, 0.103, 0.104],
          [0.193, 0.103, 0.104],
          [0.202, 0.074, 0.076],
        ],
        10,
      );
    else
      for (const y of [0.11, 0.128]) {
        const z = 0.321 - y * 1.5;
        b.line(
          cream,
          [
            [-0.05, y, z - 0.012, 0.005],
            [0, y, z, 0.01],
            [0.05, y, z - 0.012, 0.005],
          ],
          0.009,
          4,
        );
      }
  });
}
export function clothes(b, d, v) {
  torso(b, d, v);
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'L' : 'R';
    arm(b, d, v, s, S);
    leg(b, d, v, s, S);
  }
}
