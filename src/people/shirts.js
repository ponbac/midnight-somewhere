import {color, cream} from './clay.js';

// Five columns per letter, one bit per row. The print is part of the skinned
// mesh, so it bends with the shirt without an extra texture or draw call.
const letters = {
  A: [126, 9, 9, 9, 126],
  B: [127, 73, 73, 73, 54],
  C: [62, 65, 65, 65, 34],
  D: [127, 65, 65, 65, 62],
  E: [127, 73, 73, 73, 65],
  F: [127, 9, 9, 9, 1],
  G: [62, 65, 73, 73, 122],
  H: [127, 8, 8, 8, 127],
  I: [65, 65, 127, 65, 65],
  J: [32, 64, 65, 63, 1],
  K: [127, 8, 20, 34, 65],
  L: [127, 64, 64, 64, 64],
  M: [127, 2, 12, 2, 127],
  N: [127, 4, 8, 16, 127],
  O: [62, 65, 65, 65, 62],
  P: [127, 9, 9, 9, 6],
  R: [127, 9, 25, 41, 70],
  S: [38, 73, 73, 73, 50],
  T: [1, 1, 127, 1, 1],
  U: [63, 64, 64, 64, 63],
  W: [63, 64, 56, 64, 63],
  X: [99, 20, 8, 20, 99],
  Y: [3, 4, 120, 4, 3],
  Z: [97, 81, 73, 69, 67],
  0: [62, 65, 65, 65, 62],
  1: [0, 66, 127, 64, 0],
  7: [1, 113, 9, 5, 3],
};

function lettering(b, front, text, kit, y, back = false) {
  const size = back ? 0.036 : 0.017,
    dx = Math.min(size, 0.346 / (text.length * 6.6 - 1.6));
  const sign = back ? -1 : 1;
  const col = color(kit.print);
  // A small keyline separates the type from alternating colours. Use a
  // second pass so neighbouring strokes share a single continuous border.
  const keyline = col.g > 0.43 ? color('#10182c') : color('#fff9ec');
  const patterned = !['plain', 'sleeves', 'bands'].includes(kit.pattern);
  const border = patterned ? Math.min(dx * 0.39, 0.006) : 0;
  for (const outline of border ? [border, 0] : [0]) {
    for (let i = 0; i < text.length; i++) {
      letters[text[i]].forEach((bits, j) => {
        const x = (6.6 * (i - (text.length - 1) / 2) + j - 2) * dx;
        for (let row = 0; row < 7; row++) {
          if (!(bits & (1 << row))) continue;
          const top = y + (3.68 - row) * size + outline;
          while (bits & (1 << (row + 1))) row++;
          const bottom = y + (2.32 - row) * size - outline;
          const steps = Math.ceil((top - bottom) / 0.04),
            start = b.count;
          for (let k = 0; k <= steps; k++) {
            const h = bottom + ((top - bottom) * k) / steps;
            for (const edge of [-1, 1]) {
              const u = x + (dx * 0.685 + outline) * edge;
              b.vertex(sign * u, h, sign * (front(u, h) + (outline ? 0.004 : 0.007)), outline ? keyline : col);
            }
            if (k) {
              const a = start + 2 * k;
              b.triangle(a - 2, a - 1, a);
              b.triangle(a, a - 1, a + 1);
            }
          }
        }
      });
    }
  }
}

export function printKit(b, v, front) {
  const {kit, number} = v.o;
  lettering(b, front, kit.club, kit, 0.232);
  lettering(b, front, number, kit, 0.28, true);
  // A bordered pennant with an inset chevron and a small gold star above.
  const x = 0.112,
    y = 0.391,
    z = front(x, y);
  b.at(x, y, z + 0.006, {ry: 0.34}, () => {
    for (const [s, d, c] of [
      [1, 0, kit.print],
      [0.76, 0.006, v.top],
    ]) {
      b.loft(
        c,
        [
          [-0.055 * s, 0, 0, d],
          [-0.023 * s, 0.043 * s, 0.008, d],
          [0.041 * s, 0.043 * s, 0.008, d],
          [0.041 * s, 0, 0, d],
        ],
        8,
        0.3,
      );
    }
    b.line(
      v.trim,
      [
        [-0.026, 0.018, 0.016],
        [0, -0.006, 0.018],
        [0.026, 0.018, 0.016],
      ],
      0.009,
    );
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      b.line(
        '#ffcf50',
        [
          [0, 0.072, 0.005, 0.011],
          [0.026 * Math.sin(a), 0.072 + 0.026 * Math.cos(a), 0.005, 0.001],
        ],
        0.006,
      );
    }
  });
  // Two short, slanted dashes on the opposite breast.
  for (const u of [-0.136, -0.105])
    b.oval(kit.print, u, 0.393, front(u, 0.393) + 0.004, 0.011, 0.029, 0.006, 8, 4, -0.43, 0, -0.34);
}

export function shirtPattern(b, o, front) {
  if (o.tie) {
    for (const s of [-1, 1]) {
      b.oval(o.tie, 0.047 * s, 0.462, 0.171, 0.053, 0.038, 0.028, 8, 5, s * 0.16);
      b.line(
        '#191924',
        [
          [0, 0.285, 0.18],
          [s * 0.104, 0.464, 0.147],
          [s * 0.131, 0.513, 0.106],
        ],
        0.017,
      );
    }
    b.oval(o.tie, 0, 0.462, 0.184, 0.029, 0.031, 0.023);
  } else if (o.fairIsle) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.076;
      const points = [
        [0, -0.06],
        [0.036, 0],
        [0, 0.06],
        [-0.036, 0],
        [0, -0.06],
      ].map(([u, h]) => [x + u, 0.31 + h, front(x + u, 0.31 + h) + 0.003]);
      b.line(o.print, points, 0.009);
      b.oval(o.print, x, 0.31, front(x, 0.31), 0.011, 0.016, 0.006);
    }
  } else if (o.print) {
    // Stagger the hibiscus blooms around the shirt placket.
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = s * (0.103 + 0.038 * Math.sin(i * 3 + s * 2)),
          y = 0.083 + 0.134 * i + 0.019 * s;
        b.at(x, y, front(x, y) + 0.004, {ry: x * 3.1}, () => {
          for (let j = 0; j < 5; j++) {
            const a = j * Math.PI * 0.4 + i;
            b.oval(o.print, Math.sin(a) * 0.033, Math.cos(a) * 0.033, 0, 0.016, 0.03, 0.008, 6, 4, -a);
          }
          b.oval(cream, 0, 0, 0.009, 0.014, 0.014, 0.008);
        });
      }
  }
}

export function shirtColor(o, x, y, base) {
  const {pattern, alt} = o.kit;
  const u = Math.abs(x);
  if (pattern === 'stripes' && Math.floor((u + 0.036) / 0.072) % 2) return color(alt);
  if (pattern === 'halves' && x > 0) return color(alt);
  if (pattern === 'panel' && u < 0.133) return color(alt);
  if (pattern === 'centre' && u < 0.08) return color(u < 0.057 ? alt : o.trim);
  return base;
}

// Breaks are duplicated at the edge so stripes stay crisp at TV scale.
export function bands(o) {
  if (o.fairIsle)
    return [
      [0.092, 0.121],
      [0.207, 0.229],
      [0.392, 0.414],
    ];
  if (o.kit?.pattern === 'hoops')
    return [
      [0.02, 0.101],
      [0.165, 0.245],
      [0.31, 0.39],
      [0.455, 0.535],
    ];
  if (o.kit?.pattern === 'bands')
    return [
      [0.316, 0.337],
      [0.359, 0.38],
    ];
  return o.stripe
    ? [
        [0.139, 0.192],
        [0.316, 0.369],
      ]
    : [];
}
