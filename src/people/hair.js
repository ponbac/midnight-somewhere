import { mix, cream, tint, clamp } from './clay.js';

// A horseshoe of hair follows the back of the skull, tapering towards the temples.
function thinning(b, c) {
  // The wisps curve forward over each ear and taper to a rounded edge.
  b.loft(
    c,
    [
      [-0.156, 0.234, 0.204, -0.045],
      [-0.137, 0.32, 0.24, -0.054],
      [-0.083, 0.363, 0.262, -0.069],
      [0.026, 0.374, 0.267, -0.066],
      [0.114, 0.35, 0.245, -0.057],
      [0.146, 0.286, 0.2, -0.051],
    ],
    20,
    0.95,
    (x, y, z, col, ao, u, f, j) => {
      const front = clamp(f * 2.7),
        side = Math.abs(u) ** 4;
      y += side * (0.077 - 0.023 * j) + 0.034 * front;
      b.vertex(x * (1 - front * 0.15), y, z - front * 0.113 + side * 0.082, col, j === 0 ? 0.73 : 1);
    },
  );
  for (const s of [-1, 1]) b.oval(c, s * 0.331, 0.013, 0.028, 0.049, 0.101, 0.085, 7, 5, -s * 0.13);
}
function shell(b, c, kind, covered) {
  if (kind === 'bald') return thinning(b, c);
  const close = kind === 'buzz',
    bob = kind === 'bob',
    long = kind === 'long';
  const base = bob ? -0.287 : long ? -0.476 : -0.167,
    r = close ? 0.369 : 0.385;
  const rows = [
    [base, 0.249, 0.219, -0.03],
    [base + 0.012, r - 0.05, 0.293, -0.03],
    [base + 0.069, r, 0.332, -0.03],
    [0.073, r, 0.342, -0.019],
    [0.176, r * 0.941, 0.32, -0.019],
    [0.272, 0.291, 0.267, -0.013],
  ];
  if (!covered) rows.push([0.33, 0.217, 0.193, -0.014], [0.369, 0.122, 0.113, -0.012], [0.391, 0, 0]);
  b.loft(c, rows, 18, 0.91, (x, y, z, col, ao, u, f, j) => {
    const wave = clamp((f + 0.14) / 1.07),
      fringe = 0.138 + 0.02 * u;
    const edge = base + wave * (fringe - base);
    if (j < 3) y = edge + (y - base) * (1 - wave * 0.36);
    else if (j === 3) y = Math.max(y, edge + 0.064);
    else if (j === 4) y = Math.max(y, edge + 0.092);
    if (j >= 3 && close) y *= 0.878;
    if (j < 4) z -= wave * 0.022;
    if (j <= 2 && (bob || long)) {
      y += 0.02 * Math.cos(u * 6) * (1 - wave);
      z -= 0.028;
      if (j === 0) {
        x *= 0.7;
        z -= 0.044;
        y += 0.066 * (1 - wave);
      }
    }
    b.vertex(x, y, z, col, ao * (j === 0 ? 0.58 : covered && y > 0.117 ? 0.7 : 1));
  });
}

// Trim all hair, including braids and curls, to the inside of a hat. The lower
// boundary follows the pitched brim so strands still show below the front edge.
function underBrim(b, v, start) {
  const pos = b.p,
    mat = b.matrix.elements;
  const cap = v.hat === 'cap',
    straw = v.hat === 'boater' || v.hat === 'sun';
  for (let i = start; i < b.count * 3; i += 3) {
    const x = (pos[i] - mat[12]) / mat[0],
      y = (pos[i + 1] - mat[13]) / mat[5],
      z = (pos[i + 2] - mat[14]) / mat[10];
    const tilt = (cap ? 0.047 : straw ? 0.073 : -0.082) * x - (cap ? 0.08 : straw ? 0.086 : 0.118) * z;
    const h = y - tilt - (cap ? 0.157 : straw ? 0.165 : 0.156);
    if (h < -0.055) continue;
    const t = clamp((h + 0.055) * 20);
    const radius = Math.max(0.44, 1 - 0.94 * Math.max(h, 0));
    const scale = Math.min(1, radius / Math.hypot(x / 0.354, (z + 0.022) / 0.306));
    const f = 1 + (scale - 1) * t;
    pos[i] = mat[12] + x * f * mat[0];
    pos[i + 1] = mat[13] + Math.min(y, 0.286 + tilt) * mat[5];
    pos[i + 2] = mat[14] + ((z + 0.022) * f - 0.022) * mat[10];
  }
}
function afro(b, c) {
  // The curls share one continuous crown. Scalloping follows the hairline
  // up over the ears and gets gradually softer towards the top.
  const rows = [
    [-0.186, 0.226, 0.183],
    [-0.181, 0.323, 0.284],
    [-0.136, 0.393, 0.366],
    [-0.062, 0.436, 0.389],
    [0.061, 0.466, 0.419],
    [0.196, 0.461, 0.422],
    [0.302, 0.425, 0.383],
    [0.397, 0.354, 0.318],
    [0.47, 0.242, 0.226],
    [0.508, 0.138, 0.119],
    [0.514, 0, 0],
  ];
  b.loft(c, rows, 40, 0.96, (x, y, z, col, ao, u, f, j, i) => {
    const a = (i * Math.PI) / 20,
      front = clamp((f + 0.26) / 1.26);
    const lift = 0.327 * front * clamp((8 - j) / 7);
    const wave = Math.cos(a * 9 - j * 0.42 + 0.3 * Math.sin(a * 3)) + 0.41 * Math.sin(a * 5 + j * 0.79);
    const ripple = (0.032 - 0.0019 * j) * wave;
    const edge = clamp((6 - j) / 4);
    b.vertex(
      x + u * ripple,
      y + lift - edge * wave * 0.027 + 0.013 * Math.sin(i + j * 2),
      z - 0.029 + f * ripple,
      col,
      ao * (0.9 + 0.144 * wave),
    );
  });
}
function curls(b, v) {
  const { hair, cut, hat } = v,
    cap = hat && hat !== 'party';
  if (!cap && cut === 'afro') return afro(b, hair);
  const count = cap ? 7 : 9;
  shell(b, hair, 'buzz', cap);
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      f = Math.cos(a),
      wave = Math.sin(i * 3.97);
    const r = (cap ? 0.101 : 0.135) + wave * 0.015,
      y = (cap ? 0.122 : 0.212) + wave * 0.018 - 0.096 * (1 - f);
    b.oval(
      tint(hair, 1 + 0.11 * wave),
      Math.sin(a) * 0.287,
      y,
      f * 0.244 - 0.015,
      r,
      cap ? 0.081 : r * 0.94,
      r,
      cap ? 7 : 8,
      cap ? 4 : 5,
      a,
    );
  }
  if (!cap) {
    b.oval(hair, -0.124, 0.276, 0.051, 0.23, 0.159, 0.218, 9, 5, 0.26);
    b.oval(hair, 0.109, 0.297, -0.016, 0.226, 0.176, 0.222, 9, 5, -0.26);
  }
}
function braids(b, v) {
  const { hair, cut, trim } = v;
  if (cut === 'locs') {
    for (let i = -4; i <= 4; i++) {
      const t = i * 0.46,
        x = Math.sin(t),
        z = -Math.cos(t);
      const end = -0.395 + 0.076 * Math.sin(i * 7.7);
      b.loft(
        tint(hair, 1 + 0.08 * (i % 3)),
        [
          [end, 0, 0, z * 0.346, x * 0.359],
          [end + 0.025, 0.046, 0.048, z * 0.346, x * 0.359],
          [end + 0.087, 0.059, 0.06, z * 0.351, x * 0.362],
          [-0.099, 0.071, 0.074, z * 0.346, x * 0.36],
          [0.076, 0.084, 0.093, z * 0.286, x * 0.318],
          [0.192, 0.076, 0.085, z * 0.251, x * 0.236],
        ],
        7,
        0.86,
      );
    }
  } else {
    for (const s of [-1, 1]) {
      for (const strand of [-1, 1]) {
        const rows = [];
        for (let j = 0; j <= 10; j++) {
          const t = j / 10,
            a = t * Math.PI * 4;
          const radius = 0.041 + t * 0.023;
          rows.push([
            -0.428 + t * 0.414,
            radius,
            radius,
            0.14 - t * 0.16 + strand * Math.cos(a) * 0.025,
            s * (0.318 + 0.021 * Math.sin(t * Math.PI) + strand * 0.036 * Math.sin(a)),
          ]);
        }
        b.loft(tint(hair, strand === 1 ? 1.12 : 0.9), rows, 6, 0.86);
      }
      b.oval(trim, 0.319 * s, -0.422, 0.134, 0.078, 0.032, 0.078, 8, 5);
      b.oval(hair, 0.312 * s, -0.476, 0.151, 0.062, 0.07, 0.059, 7, 4);
    }
  }
}

function covering(b, v) {
  const c = v.o.scarfHead || v.hatC;
  if (v.hat === 'turban' || v.cut === 'turban') {
    shell(b, v.hair, 'buzz', true);
    b.oval(c, 0, 0.227, -0.042, 0.405, 0.222, 0.368, 16, 8);
    b.at(0, 0.178, -0.042, { rz: 0.124 }, () =>
      b.loft(
        tint(c, 0.86),
        [
          [-0.121, 0.305, 0.229],
          [-0.096, 0.387, 0.301],
          [-0.043, 0.416, 0.342],
          [0.052, 0.399, 0.345],
          [0.121, 0.309, 0.253],
        ],
        16,
        0.92,
      ),
    );
    for (const s of [-1, 1])
      b.oval(s < 0 ? mix(c, cream, 0.08) : c, s * 0.178, 0.231, 0.187, 0.241, 0.104, 0.158, 12, 6, s * 0.423);
    b.oval(mix(c, cream, 0.16), 0, 0.181, 0.306, 0.045, 0.086, 0.038, 8, 5, -0.15);
    return;
  }
  // Loft in depth, from the rear of the hood to its rolled oval opening.
  b.at(0, 0, 0, { rx: Math.PI / 2 }, () => {
    b.loft(
      c,
      [
        [-0.398, 0],
        [-0.356, 0.217, 0.2],
        [-0.266, 0.348, 0.347],
        [-0.106, 0.394, 0.422, 0.014],
        [0.057, 0.402, 0.412, 0.012],
        [0.161, 0.354, 0.342, 0.019],
        [0.222, 0.309, 0.279, 0.029],
        [0.244, 0.28, 0.238, 0.042],
        [0.237, 0.258, 0.22, 0.043],
        [0.192, 0.244, 0.21, 0.041],
      ],
      20,
      0.91,
      (x, y, z, col, ao, u, f, j) => b.vertex(x, y, z, col, j === 8 ? 0.77 : 1),
    );
  });
  b.at(0, -0.268, -0.024, { rz: -0.19 }, () =>
    b.loft(
      c,
      [
        [-0.154, 0],
        [-0.131, 0.217, 0.201],
        [-0.05, 0.319, 0.276],
        [0.069, 0.323, 0.269],
        [0.145, 0.302, 0.232],
        [0.201, 0.207, 0.158],
      ],
      16,
      0.85,
    ),
  );
  b.oval(mix(c, cream, 0.08), 0.09, -0.302, 0.185, 0.202, 0.064, 0.071, 12, 5, 0.42);
}

function hat(b, v) {
  const { hat, hatC: c } = v;
  const band = mix(c, cream, 0.24);
  if (hat === 'beanie' || hat === 'fur') {
    const fur = hat === 'fur';
    b.at(0, 0.162, -0.028, { rz: -0.082, rx: 0.114 }, () => {
      b.loft(
        c,
        [
          [0, 0.326, 0.313],
          [0.054, 0.389, 0.353],
          [0.13, 0.377, 0.343, 0, -0.01],
          [0.222, fur ? 0.35 : 0.328, 0.301, 0, -0.023],
          [0.276, fur ? 0.29 : 0.237, fur ? 0.263 : 0.208, 0, -0.039],
          [0.305, 0.131, 0.115, 0, -0.05],
          [0.312, 0, 0, 0, -0.063],
        ],
        18,
        0.94,
      );
      const brim = fur ? tint(c, 0.69) : band;
      b.loft(
        brim,
        [
          [-0.018, 0.31, 0.277],
          [-0.013, 0.39, 0.363],
          [0.012, 0.416, 0.393],
          [0.074, 0.416, 0.392],
          [fur ? 0.113 : 0.094, 0.396, 0.364],
          [0.096, 0.342, 0.317],
        ],
        18,
        0.91,
      );
      if (fur) for (const s of [-1, 1]) b.oval(brim, 0.354 * s, -0.069, -0.051, 0.078, 0.164, 0.156, 8, 5, s * 0.17);
      else b.oval(cream, -0.068, 0.339, -0.017, 0.09, 0.085, 0.084, 10, 6);
    });
  } else if (hat === 'cap') {
    b.at(0, 0.177, -0.02, { rx: 0.08, rz: 0.047 }, () => {
      b.loft(
        c,
        [
          [-0.026, 0.304, 0.286],
          [-0.016, 0.389, 0.351],
          [0.019, 0.399, 0.357],
          [0.092, 0.381, 0.349],
          [0.181, 0.321, 0.299],
          [0.226, 0.216, 0.204],
          [0.249, 0.108, 0.107],
          [0.253, 0],
        ],
        16,
        0.94,
      );
      b.oval(c, 0.017, 0.007, 0.28, 0.321, 0.032, 0.246, 16, 5, 0, 0.055);
      b.oval(band, 0, 0.256, 0, 0.044, 0.024, 0.044);
      b.oval(cream, 0, 0.108, 0.334, 0.059, 0.055, 0.017, 9, 5, 0, -0.42);
    });
  } else if (hat === 'party') {
    const height = v.cut === 'afro' ? 0.461 : v.cut === 'curly' ? 0.392 : 0.327;
    b.at(0.071, height, -0.012, { rz: -0.19 }, () => {
      b.loft(
        c,
        [
          [0, 0],
          [0.005, 0.183],
          [0.059, 0.161],
          [0.067, 0.157, 0.157, 0, 0, cream],
          [0.122, 0.132, 0.132, 0, 0, cream],
          [0.131, 0.128],
          [0.244, 0.079],
          [0.252, 0.075, 0.075, 0, 0, cream],
          [0.293, 0.057, 0.057, 0, 0, cream],
          [0.301, 0.054],
          [0.408, 0],
        ],
        12,
        1,
      );
      b.oval(cream, 0, 0.391, 0, 0.052, 0.056, 0.052);
    });
  } else if (hat === 'sun' || hat === 'boater') {
    const sun = hat === 'sun',
      r = sun ? 0.526 : 0.466,
      straw = v.o.hatC || '#ffd88e';
    b.at(0, 0.18, -0.026, { rz: 0.073, rx: 0.086 }, () => {
      b.loft(
        straw,
        [
          [-0.021, 0.285, 0.283],
          [-0.012, r - 0.013, r - 0.033],
          [0, r, r - 0.02],
          [0.021, r - 0.009, r - 0.029],
          [0.029, 0.369, 0.34],
          [0.151, 0.35, 0.306],
          [0.197, sun ? 0.298 : 0.334, sun ? 0.28 : 0.29],
          [0.22, 0.264, 0.229],
          [0.229, 0],
        ],
        18,
        0.94,
      );
      b.loft(
        sun ? '#ec5d49' : '#333757',
        [
          [0.029, 0.376, 0.341],
          [0.092, 0.364, 0.33],
        ],
        18,
        0.94,
      );
    });
  }
}
export function hair(b, v) {
  const { hair: c, cut } = v;
  if (v.o.scarfHead || cut === 'hijab' || cut === 'turban' || v.hat === 'turban') return covering(b, v);
  const covered = v.hat && v.hat !== 'party',
    start = b.count * 3;
  if (cut === 'curly' || cut === 'afro') curls(b, v);
  else {
    shell(b, c, cut, covered);
    if (cut !== 'bald' && cut !== 'buzz' && cut !== 'locs') {
      const sweep = cut === 'sweep';
      b.oval(c, -0.117, covered ? 0.153 : 0.196, 0.213, 0.216, covered ? 0.057 : 0.096, 0.117, covered ? 9 : 12, 5, 0.31);
      b.oval(
        tint(c, 0.92),
        0.192,
        covered ? 0.157 : 0.182,
        0.187,
        0.144,
        covered ? 0.053 : 0.09,
        0.111,
        covered ? 8 : 10,
        5,
        -0.38,
      );
      if (sweep && !covered) b.oval(c, -0.041, 0.282, 0.088, 0.353, 0.142, 0.27, 14, 7, 0.19);
      for (const s of [-1, 1]) {
        const length = cut === 'long' ? 0.301 : cut === 'bob' ? 0.21 : covered ? 0.097 : 0.121;
        if (cut === 'bob' || cut === 'long') {
          const y = 0.18 - length * 2;
          b.loft(
            c,
            [
              [y, 0, 0, 0.071, 0.29 * s],
              [y + 0.021, 0.058, 0.071, 0.067, 0.307 * s],
              [y + 0.09, 0.08, 0.113, 0.063, 0.316 * s],
              [0.004, 0.073, 0.117, 0.075, 0.325 * s],
              [0.115, 0.068, 0.107, 0.081, 0.303 * s],
              [0.196, 0, 0, 0.062, 0.28 * s],
            ],
            9,
            0.88,
          );
        } else b.oval(c, 0.32 * s, 0.174 - length, 0.087, 0.058, length, 0.104, 8, 5, 0.12 * s);
      }
    }
    if (cut === 'bun' || cut === 'pony') {
      const pony = cut === 'pony' || covered;
      b.oval(c, -0.061, pony ? 0.091 : 0.341, pony ? -0.343 : -0.177, 0.153, pony ? 0.147 : 0.162, 0.164, 10, 6);
      if (pony) b.oval(c, -0.072, -0.086, -0.396, 0.123, 0.241, 0.129, 9, 6, -0.103, 0.174);
    } else if (cut === 'locs' || cut === 'braids') braids(b, v);
  }
  if (covered) underBrim(b, v, start);
  hat(b, v);
}
