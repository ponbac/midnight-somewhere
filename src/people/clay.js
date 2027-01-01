// Indexed cross sections shared by bodies, accessories and the animated face.
import * as T from 'three';
import { BONES } from './rig.js';
import { leanLight } from '../light.js';

export const cream = '#fff2d6',
  ink = '#281a2a';
const colors = new Map(),
  sections = new Map(),
  profiles = new Map();
export function color(c) {
  if (c.isColor) return c;
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
}
export const mix = (a, b, f) => color(a).clone().lerp(color(b), f);
export const tint = (a, f) => color(a).clone().multiplyScalar(f);
export const clamp = (x) => Math.max(0, Math.min(1, x));

function section(n, power) {
  const key = n + power * 0.5;
  if (!sections.has(key)) {
    const pow = (x) => Math.sign(x) * Math.abs(x) ** power;
    const ring = Array.from({ length: n }, (_, i) => {
      const t = (i * Math.PI * 2) / n;
      return [pow(Math.sin(t)), pow(Math.cos(t))];
    });
    sections.set(key, ring);
  }
  return sections.get(key);
}

export const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
function finish(shader, receives) {
  leanLight(shader, receives);
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float edge = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
    // Coloured bounce keeps the shadow side of clay readable under a brim.
    outgoingLight += diffuseColor.rgb * vec3(.23,.19,.16);
    outgoingLight += vec3(.085,.041,.025) * edge*edge*edge;
    #include <opaque_fragment>`,
  );
}
clay.onBeforeCompile = (shader) => finish(shader);

// Keep the skinned and unskinned programs separate when three sorts opaque draws.
// The drawn face is part of the body mesh. The unused fourth bone of its vertices is a
// flag that keeps cast shadows off the eyes and mouth.
export const bodyClay = clay.clone();
bodyClay.onBeforeCompile = (shader) => {
  finish(shader, '(receiveShadow && drawn < .5)');
  shader.vertexShader = 'varying float drawn;\n' +
    shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n  drawn = skinIndex.w;');
  shader.fragmentShader = 'varying float drawn;\n' + shader.fragmentShader;
};

export class Clay {
  constructor(skinned = false) {
    this.matrix = new T.Matrix4();
    this.skinned = skinned;
    this.reserve(skinned ? 4096 : 512);
    this.reset();
  }
  reset() {
    this.count = this.indexCount = 0;
    this.bone = 0;
    this.weights = null;
    this.drawn = 0;
    this.matrix.identity();
    return this;
  }
  reserve(size) {
    const grow = (Type, width, prev) => {
      const buffer = new Type(size * width);
      if (prev) buffer.set(prev);
      return buffer;
    };
    this.ix = grow(Uint16Array, 6, this.ix);
    this.p = grow(Float32Array, 3, this.p);
    this.c = grow(Float32Array, 3, this.c);
    if (this.skinned) {
      this.bi = grow(Uint16Array, 4, this.bi);
      this.bw = grow(Float32Array, 4, this.bw);
    }
    this.capacity = size;
  }
  // All surfaces here are open strips or closed shells, at most two
  // triangles per vertex. Reserve the index buffer alongside the points.
  triangle(a, b, c) {
    this.ix[this.indexCount++] = a;
    this.ix[this.indexCount++] = b;
    this.ix[this.indexCount++] = c;
  }
  bind(name) {
    this.bone = BONES.indexOf(name);
    this.weights = null;
  }
  // Segment boundaries are in rest coordinates. Blend across a short interval at each joint.
  blend(names, bands) {
    const slots = names.map((name) => BONES.indexOf(name));
    this.weights = (y) => {
      let i = 0;
      while (i < bands.length && y > bands[i][1]) i++;
      const amount = i === bands.length ? 0 : clamp((y - bands[i][0]) / (bands[i][1] - bands[i][0]));
      this.skin(slots[i], slots[i + 1] ?? 0, amount);
    };
  }
  skin(a, b, f, c = 0, g = 0) {
    const k = this.count * 4;
    this.bi[k] = a;
    this.bi[k + 1] = b;
    this.bi[k + 2] = c;
    this.bi[k + 3] = this.drawn;
    this.bw[k] = 1 - f - g;
    this.bw[k + 1] = f;
    this.bw[k + 2] = g;
  }
  at(x, y, z, opts, fn) {
    const prev = this.matrix,
      { rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1 } = opts;
    const mat = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz));
    mat.scale(new T.Vector3(s * sx, s * sy, s * sz)).setPosition(x, y, z);
    this.matrix = prev.clone().multiply(mat);
    fn();
    this.matrix = prev;
  }
  vertex(x, y, z, c, ao = 1) {
    const m = this.matrix.elements;
    const yy = m[1] * x + m[5] * y + m[9] * z + m[13];
    if (this.count === this.capacity) this.reserve(this.count * 2);
    const k = this.count * 3;
    this.p[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
    this.p[k + 1] = yy;
    this.p[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    this.c[k] = c.r * ao;
    this.c[k + 1] = c.g * ao;
    this.c[k + 2] = c.b * ao;
    if (this.skinned) {
      if (this.weights) this.weights(yy, this.p[k]);
      else this.skin(this.bone, 0, 0);
    }
    this.count++;
  }
  // Rows ascend [y, radiusX, radiusZ, centreZ, centreX, color, occlusion].
  loft(c, rows, n = 12, power = 0.85, sculpt) {
    const ring = section(n, power);
    let previous;
    for (let j = 0; j < rows.length; j++) {
      const [y, w, d = w, z = 0, x = 0, col = c, ao = 1] = rows[j];
      const rgb = color(col),
        start = this.count;
      for (let i = 0; i < (w ? n : 1); i++) {
        const [u, v] = ring[i];
        if (sculpt) sculpt(x + w * u, y, z + d * v, rgb, ao, u, v, j, i);
        else this.vertex(x + w * u, y, z + d * v, rgb, ao);
      }
      // A single pole gives a smooth normal at the crown and tip.
      if (j)
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n,
            bottom = rows[j - 1][1];
          if (bottom) this.triangle(previous + i, previous + k, start + (w ? i : 0));
          if (w) this.triangle(start + i, previous + (bottom ? k : 0), start + k);
        }
      previous = start;
    }
  }
  oval(c, x, y, z, w, h, d, n = 8, m = 5, rz = 0, rx = 0, ry = 0) {
    // Scale a cached unit profile. Ears, curls, buttons and thumbs all
    // use a handful of resolutions and need no new ring arrays.
    if (!profiles.has(m)) {
      const rows = [];
      for (let i = 0; i <= m; i++) {
        const angle = (i * Math.PI) / m;
        rows.push([-Math.cos(angle), i === m ? 0 : Math.sin(angle)]);
      }
      profiles.set(m, rows);
    }
    this.at(x, y, z, { rz, rx, ry, sx: w, sy: h, sz: d }, () => this.loft(c, profiles.get(m), n, 1));
  }
  // Sweep a circular cross-section perpendicular to the tangent of the stroke.
  line(c, points, width, n = 5) {
    const ring = section(n, 1),
      rgb = color(c);
    for (let j = 0; j < points.length; j++) {
      const [x, y, z, r = width] = points[j];
      const a = points[j - 1] || points[j],
        b = points[j + 1] || points[j];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      const xy = Math.hypot(dx, dy),
        length = Math.hypot(xy, dz) || 1;
      const ux = xy ? dy / xy : 1,
        uy = xy ? -dx / xy : 0;
      const start = this.count;
      for (let i = 0; i < n; i++) {
        const [u, v] = ring[i],
          q = (v * dz) / length;
        this.vertex(x + r * (ux * u + uy * q), y + r * (uy * u - ux * q), z + (r * v * xy) / length, rgb);
        if (!j) continue;
        const k = start + i,
          l = start + ((i + 1) % n);
        this.triangle(k - n, l - n, k);
        this.triangle(k, l - n, l);
      }
    }
  }
  // Area-weighted, like computeVertexNormals.
  normals() {
    const { p, ix } = this,
      n = new Float32Array(this.count * 3);
    for (let i = 0; i < this.indexCount; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
      const ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2];
      const vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      n[a] += x; n[a + 1] += y; n[a + 2] += z;
      n[b] += x; n[b + 1] += y; n[b + 2] += z;
      n[c] += x; n[c + 1] += y; n[c + 2] += z;
    }
    for (let i = 0; i < n.length; i += 3) {
      const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1;
      n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
    }
    return n;
  }
  // Draw the last surfaces first: hats and hair hide the head, sleeves the coat. What they
  // cover is then never shaded.
  outsideIn() {
    const { ix } = this;
    for (let i = 0, j = this.indexCount - 3; i < j; i += 3, j -= 3) {
      for (let k = 0; k < 3; k++) {
        const keep = ix[i + k];
        ix[i + k] = ix[j + k];
        ix[j + k] = keep;
      }
    }
  }
  geometry(firstBone = 0) {
    const g = new T.BufferGeometry(),
      cut = (array, width) => new T.BufferAttribute(array.slice(0, this.count * width), width);
    g.setAttribute('position', cut(this.p, 3));
    g.setAttribute('color', cut(this.c, 3));
    if (this.skinned) {
      const bones = cut(this.bi, 4);
      for (let i = 0; i < bones.array.length; i += 4) {
        bones.array[i] += firstBone;
        bones.array[i + 1] += firstBone;
        bones.array[i + 2] += firstBone;
      }
      g.setAttribute('skinIndex', bones);
      g.setAttribute('skinWeight', cut(this.bw, 4));
    }
    g.setIndex(new T.BufferAttribute(this.ix.slice(0, this.indexCount), 1));
    g.setAttribute('normal', new T.BufferAttribute(this.normals(), 3));
    return g;
  }
}
