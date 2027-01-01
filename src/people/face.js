import * as T from 'three';
import { color, clamp, ink, mix, tint } from './clay.js';

// More rings around the cheek and lip than around the crown. The face is drawn on
// this surface too, so it remains flush as the character turns into profile.
const head = [
  [-0.306, 0, 0],
  [-0.293, 0.119, 0.122],
  [-0.266, 0.201, 0.19],
  [-0.224, 0.261, 0.241],
  [-0.17, 0.305, 0.278],
  [-0.126, 0.33, 0.298],
  [-0.092, 0.344, 0.304],
  [-0.048, 0.349, 0.307],
  [0.018, 0.35, 0.306],
  [0.089, 0.342, 0.298],
  [0.153, 0.317, 0.279],
  [0.22, 0.263, 0.236],
  [0.269, 0.196, 0.171],
  [0.299, 0.105, 0.094],
  [0.309, 0, 0],
];
const power = 0.92,
  steps = 24;
// A covered crown ends inside the hair. Retain the full dome for a bare scalp.
const cropped = [...head.slice(0, 11), [0.22, 0.263, 0.236], [0.279, 0, 0]];
const arc = Array.from({ length: steps / 4 + 1 }, (_, i) => [
  Math.sin((i * 2 * Math.PI) / steps) ** power,
  Math.cos((i * 2 * Math.PI) / steps) ** power,
]);
const cheekWidth = (y, jaw) => 1 + jaw * clamp((-y - 0.055) * 5.5);
function front(x, y, jaw) {
  let i = 2;
  while (y > head[i + 1][0] && i < head.length - 2) i++;
  const a = head[i],
    q = head[i + 1],
    t = clamp((y - a[0]) / (q[0] - a[0]));
  const u = Math.abs(x) / ((a[1] + (q[1] - a[1]) * t) * cheekWidth(y, jaw));
  let k = 0;
  while (u > arc[k + 1][0] && k < arc.length - 2) k++;
  const v = arc[k][1] + ((arc[k + 1][1] - arc[k][1]) * (u - arc[k][0])) / (arc[k + 1][0] - arc[k][0]);
  return v * (a[2] + (q[2] - a[2]) * t);
}

export function sculptFace(b, v) {
  const { skin, glasses, hat, beard } = v;
  const blush = 0.11 + 0.29 * Math.sqrt(color(skin).r);
  const cheek = mix(skin, '#ed5f50', blush),
    ear = mix(skin, '#df6453', blush * 0.5);
  b.loft(skin, v.cut === 'bald' || v.cut === 'buzz' ? head : cropped, steps, power, (x, y, z, c, ao) => {
    const dx = (Math.abs(x) - 0.19) / 0.082,
      dy = (y + 0.105) / 0.053;
    const flush = z > 0.13 ? Math.exp(-dx * dx - dy * dy) : 0;
    const jaw = clamp((-y - 0.184) * 8),
      hairline = clamp((y - (hat ? 0.061 : 0.096)) * 8);
    b.vertex(
      x * cheekWidth(y, v.jaw),
      y,
      z,
      flush > 0.002 ? mix(c, cheek, flush) : c,
      ao * (1 - 0.3 * jaw - 0.32 * hairline),
    );
  });
  if (!v.o.scarfHead && v.cut !== 'hijab')
    for (const s of [-1, 1]) {
      b.oval(ear, 0.337 * s, v.earY, -0.003, 0.064, 0.079, 0.059, 8, 5, -s * 0.13);
      b.oval(mix(ear, '#a13938', 0.23), 0.364 * s, v.earY - 0.001, 0.042, 0.026, 0.041, 0.013, 6, 3, -s * 0.13, 0, s * 0.24);
    }
  b.oval(mix(tint(skin, 0.91), '#de5338', 0.22), 0, -0.091, 0.304, 0.039 * v.nose, 0.029 * v.nose, 0.035 * v.nose, 9, 5);
  if (glasses) {
    const frame = typeof glasses === 'string' ? glasses : '#302638';
    const square = !v.old && v.eye > 1.006;
    const shape = (x) => (square ? Math.sign(x) * Math.abs(x) ** 0.72 : x);
    for (const s of [-1, 1]) {
      const ring = [];
      for (let j = 0; j <= 16; j++) {
        const a = (j * Math.PI) / 8,
          x = 0.138 * s + 0.093 * shape(Math.sin(a));
        ring.push([x, -0.029 + (square ? 0.079 : 0.088) * shape(Math.cos(a)), 0.333 - 0.59 * x * x]);
      }
      b.line(frame, ring, 0.013, 4);
      b.line(
        frame,
        [
          [s * 0.228, -0.025, 0.302],
          [s * 0.276, -0.018, 0.269],
          [s * 0.338, -0.014, 0.1],
          [s * 0.359, -0.035, 0.007],
        ],
        0.012,
      );
    }
    b.line(
      frame,
      [
        [-0.048, -0.025, 0.33],
        [0, -0.018, 0.338],
        [0.048, -0.025, 0.33],
      ],
      0.012,
    );
  }
  if (beard) {
    const h = typeof beard === 'string' ? beard : v.hair;
    // A continuous jawline with raised temples and an opening below the lips.
    // The top ring curls in against the cheeks to hide the edge in profile.
    b.loft(
      h,
      [
        [-0.343, 0, 0, 0.062],
        [-0.324, 0.152, 0.153, 0.049],
        [-0.288, 0.237, 0.207, 0.04],
        [-0.256, 0.283, 0.239, 0.028],
        [-0.234, 0.306, 0.242, 0.02],
        [-0.221, 0.31, 0.241, 0.015],
        [-0.208, 0.287, 0.227, 0.009],
      ],
      22,
      0.88,
      (x, y, z, c, ao, u, f, j) => {
        const lift = Math.abs(u) ** 2.7 * clamp((j - 1) / 5);
        const outer = clamp((f + 0.36) * 1.6);
        b.vertex(
          (x + u * lift * 0.07) * cheekWidth(y, v.jaw),
          y + lift * (0.093 + outer * 0.146),
          z - Math.min(0, z) * 0.68 + f * lift * 0.083,
          c,
          ao * (j === 6 ? 0.75 : 0.74 + 0.05 * j),
        );
      },
    );
  }
}

// A fixed topology for all expressions. Each strip has an upper and a lower
// contour, including the moving lid, lid crease and the tongue inside the mouth.
// The strips close the body's index buffer, so that they can be left out of its shadow.
export function faceStrips(b, v) {
  const parts = [],
    first = b.count,
    solid = b.indexCount;
  b.drawn = 1;
  function strip(n, c, offset, depth = 2) {
    const start = b.count,
      rgb = color(c);
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j < depth; j++) {
        const k = start + i * depth + j;
        if (i && j) {
          b.triangle(k - depth - 1, k - 1, k - depth);
          b.triangle(k - depth, k - 1, k);
        }
        b.vertex(0, 0, 0, rgb);
      }
    }
    parts.push({ n, start, offset, depth });
  }
  const brow = mix(v.hair, ink, 0.77);
  for (let i = 0; i < 2; i++) {
    strip(12, ink, 0.006);
    strip(8, '#593633', 0.007);
    strip(7, tint('#fffbea', 2.45), 0.009);
    strip(10, mix(v.skin, '#a63f34', 0.11), 0.009);
    strip(8, mix(v.skin, '#a63f34', 0.07), 0.009);
    strip(10, ink, 0.011);
    strip(9, brow, 0.008);
  }
  const lips = parts.length;
  strip(14, '#431a28', 0.006, 3);
  strip(10, tint('#fe7a70', 1.45), 0.011);
  b.drawn = 0;
  return { parts, lips, first, count: b.count - first, solid };
}
export function animateFace(g, v, { parts, lips, first, count }) {
  const pos = g.attributes.position,
    norm = g.attributes.normal,
    P = pos.array,
    N = norm.array;
  pos.setUsage(T.DynamicDrawUsage);
  norm.setUsage(T.DynamicDrawUsage);
  const { headW: sx, headS: sy } = v,
    middle = v.d.head + v.d.headH * 0.5;
  // One pending range at most, also while nobody draws this body.
  function upload() {
    for (const a of [pos, norm]) {
      if (!a.updateRanges.length) a.addUpdateRange(first * 3, count * 3);
      a.needsUpdate = true;
    }
  }
  let expression = 'smile',
    lookX = 0,
    lookY = 0,
    blink = 0,
    opening = 0.5,
    part;
  const place = (i, x, y, z) => {
    i *= 3;
    P[i] = x * sx;
    P[i + 1] = middle + y * sy;
    P[i + 2] = (front(x, y, v.jaw) + z) * sy;
    N[i] = (x * 2.7) / sx;
    N[i + 1] = (y * 2.9) / sy;
    N[i + 2] = 1 / sy;
  };
  function draw(fn) {
    const { n, start, offset, depth } = parts[part++];
    for (let j = 0; j <= n; j++) {
      const u = (j * 2) / n - 1;
      fn(start + j * depth, u, Math.sqrt(Math.max(0, 1 - u * u)), offset);
    }
  }
  function eyes() {
    part = 0;
    const happy = expression === 'squeeze',
      surprised = expression === 'awe',
      laughing = expression === 'laugh';
    const shut = happy ? 1 : blink,
      wide = surprised ? 1.13 : laughing ? 0.84 : 1;
    const height = 0.049 * wide * Math.sqrt(v.eye),
      radius = 0.033 * v.eye;
    for (const s of [-1, 1]) {
      const cx = v.gap * s + lookX * 0.019,
        cy = v.eyeY + lookY * 0.016;
      // Iris and glint stay put while lids close across them. The dark
      // upper lash becomes a crescent for a squeeze and a soft arc for a blink.
      const seam = (u) => (happy ? cy + 0.022 - 0.033 * u * u : cy - 0.011 + 0.012 * u * u);
      const rim = (u) => height * Math.sqrt(Math.max(0, 1 - u * u));
      const upper = (u) => seam(u) * shut + (cy + rim(u)) * (1 - shut);
      const lower = (u) => seam(u) * shut + (cy - rim(u)) * (1 - shut);
      draw((i, u, r, z) => {
        const x = cx + u * radius;
        place(i, x, lower(u), z);
        place(i + 1, x, upper(u), z);
      });
      const clip = (i, x, y, h, z) => {
        const u = (x - cx) / radius,
          lo = lower(u),
          hi = upper(u);
        place(i, x, Math.min(hi, Math.max(lo, y - h)), z);
        place(i + 1, x, Math.min(hi, Math.max(lo, y + h)), z);
      };
      draw((i, u, r, z) => clip(i, cx + u * radius * 0.67, cy - 0.025, 0.01 * r, z));
      draw((i, u, r, z) => clip(i, cx - 0.009 + u * 0.01, cy + 0.019, 0.011 * r, z));
      draw((i, u, r, z) => {
        const x = cx + u * radius,
          y = upper(u);
        place(i, x, y, z);
        place(i + 1, x, Math.max(y, cy + rim(u)), z);
      });
      draw((i, u, r, z) => {
        const x = cx + u * radius,
          y = lower(u);
        place(i, x, Math.min(y, cy - rim(u)), z);
        place(i + 1, x, y, z);
      });
      draw((i, u, r, z) => {
        const x = cx + u * (radius + 0.012 * shut),
          y = upper(u),
          h = (0.003 + 0.009 * shut) * r;
        place(i, x, y - h, z);
        place(i + 1, x, y + h, z);
      });
      draw((i, u, r, z) => {
        const x = v.gap * s + u * 0.055,
          y =
            0.099 +
            v.eyeY +
            (surprised ? 0.021 : happy ? 0.012 : 0) +
            (expression === 'calm' ? 0.009 * s : expression === 'talk' ? 0.014 * s : 0.002) +
            (0.016 + (surprised ? 0.008 : 0)) * (1 - u * u) -
            s * u * (laughing ? 0.012 : 0.006);
        const h = 0.013 * Math.sqrt(r);
        place(i, x, y - h, z);
        place(i + 1, x, y + h, z);
      });
    }
    upload();
  }
  function mouth() {
    part = lips;
    const laugh = expression === 'laugh' || expression === 'squeeze',
      sing = expression === 'sing',
      talk = expression === 'talk',
      awe = expression === 'awe',
      calm = expression === 'calm';
    const w = laugh ? 0.088 : sing ? 0.052 : awe ? 0.036 : talk ? 0.066 : calm ? 0.046 : 0.067;
    const h = laugh
      ? 0.037 + 0.009 * opening
      : sing
        ? 0.034 + 0.017 * opening
        : awe
          ? 0.038
          : talk
            ? 0.012 + 0.03 * opening
            : 0.011;
    const curve = laugh ? 0.024 : sing || awe ? 0 : calm ? 0.009 : 0.027;
    const center = (u) => -0.163 + curve * u * u + (calm ? 0.006 : 0);
    draw((i, u, r, z) => {
      const x = u * w,
        y = center(u);
      for (let j = 0; j < 3; j++) place(i + j, x, y + h * r * (j - 1), z);
    });
    draw((i, u, r, z) => {
      const x = u * w * 0.635,
        y = center(u * 0.635) - h * 0.53;
      const t = calm || awe || h < 0.02 ? 0 : 0.32 * h * r;
      place(i, x, y - t, z);
      place(i + 1, x, y + t, z);
    });
    upload();
  }
  eyes();
  mouth();
  // Steps for a glance, a lid and a lip. Rounding never moves an edge by more than a fifth
  // of a pixel, and the same time gives the same face whichever way it was reached.
  let detail = 1;
  const round = (v, steps) => Math.round(v * steps * detail) / (steps * detail);
  return {
    pixels(scale) {
      detail = 2 ** -Math.max(0, Math.min(3, Math.floor(Math.log2(630 / scale))));
    },
    act(expr, x, y, lids, mouthful) {
      x = round(Math.max(-1, Math.min(1, x)), 30);
      y = round(Math.max(-1, Math.min(1, y)), 30);
      lids = round(lids, 64);
      mouthful = round(Math.max(0, Math.min(1, mouthful)), 36);
      const changed = expr !== expression, speaks = expr === 'talk' || expr === 'sing' || expr === 'laugh';
      const lipsMove = changed || (speaks && mouthful !== opening);
      expression = expr;
      opening = mouthful;
      if (changed || x !== lookX || y !== lookY || lids !== blink) {
        lookX = x;
        lookY = y;
        blink = lids;
        eyes();
      }
      if (lipsMove) mouth();
    },
    // One at a time, for the costume test.
    set(expr) { this.act(expr, lookX, lookY, blink, opening); },
    look(x, y) { this.act(expression, x, y, blink, opening); },
    blink(v) { this.act(expression, lookX, lookY, v, opening); },
    open(v) { this.act(expression, lookX, lookY, blink, v); },
  };
}
