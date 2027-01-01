// Every body on the page skins from one bone texture. A pose is solved in flat
// arrays and lands in its slot, so all the actors cost a single upload per frame
// and none of their bones is part of the scene graph.
import * as T from 'three';
import {BONES} from './rig.js';

const N = BONES.length, width = 1024, perRow = width / 4;
const parents = ['', 'hips', 'waist', 'chest', 'neck', 'chest', 'shoulderL', 'elbowL', 'chest', 'shoulderR', 'elbowR',
  'hips', 'legL', 'kneeL', 'hips', 'legR', 'kneeR'].map(name => BONES.indexOf(name));
export let texture;
let people = 240, data;
const free = [], dirty = new Set();
function allocate(from) {
  const next = new Float32Array(width * 4 * Math.ceil(people * N / perRow));
  if (data) next.set(data);
  data = next;
  texture?.dispose();
  texture = new T.DataTexture(data, width, data.length / width / 4, T.RGBAFormat, T.FloatType);
  texture.needsUpdate = true;
  for (let i = people - 1; i >= from; i--) free.push(i);
}
allocate(0);

export function upload() {
  if (!dirty.size) return;
  for (const row of dirty) texture.addUpdateRange(row * width * 4, width * 4);
  dirty.clear();
  texture.needsUpdate = true;
}
// A slot returns when its owner is disposed of, or collected with a half-built
// scene that nobody waited for.
const lost = new FinalizationRegistry(slot => free.push(slot));
export function claim(owner) {
  if (!free.length) { const from = people; people *= 2; allocate(from); }
  const slot = free.pop(), start = slot * N * 16;
  for (let i = 0; i < N; i++) data[start + i * 16 + 15] = 1;
  lost.register(owner, slot, owner);
  return slot;
}
export function release(owner, slot) {
  if (lost.unregister(owner)) free.push(slot);
}
export const firstBone = slot => slot * N;

// Rest rotations are the identity, so an inverse bind matrix is just an offset.
export function restOf(bones) {
  const rest = new Float32Array(N * 3);
  BONES.forEach((name, i) => {
    const j = parents[i] * 3, {x, y, z} = bones[name].position;
    rest[i * 3] = x + (i ? rest[j] : 0);
    rest[i * 3 + 1] = y + (i ? rest[j + 1] : 0);
    rest[i * 3 + 2] = z + (i ? rest[j + 2] : 0);
  });
  return rest;
}

const m = new Float64Array(N * 12);
export function solve(slot, list, rest) {
  const out = data, first = slot * N;
  for (let i = 0; i < N; i++) {
    const {position: p, quaternion: q, scale: s} = list[i], k = i * 12;
    const x = q._x, y = q._y, z = q._z, w = q._w;
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2, {x: sx, y: sy, z: sz} = s;
    const a = (1 - yy - zz) * sx, b = (xy + wz) * sx, c = (xz - wy) * sx;
    const d = (xy - wz) * sy, e = (1 - xx - zz) * sy, f = (yz + wx) * sy;
    const g = (xz + wy) * sz, h = (yz - wx) * sz, j = (1 - xx - yy) * sz;
    if (i) {
      const o = parents[i] * 12;
      const A = m[o], B = m[o+1], C = m[o+2], D = m[o+3], E = m[o+4], F = m[o+5], G = m[o+6], H = m[o+7], J = m[o+8];
      m[k] = A*a + D*b + G*c; m[k+1] = B*a + E*b + H*c; m[k+2] = C*a + F*b + J*c;
      m[k+3] = A*d + D*e + G*f; m[k+4] = B*d + E*e + H*f; m[k+5] = C*d + F*e + J*f;
      m[k+6] = A*g + D*h + G*j; m[k+7] = B*g + E*h + H*j; m[k+8] = C*g + F*h + J*j;
      m[k+9] = A*p.x + D*p.y + G*p.z + m[o+9];
      m[k+10] = B*p.x + E*p.y + H*p.z + m[o+10];
      m[k+11] = C*p.x + F*p.y + J*p.z + m[o+11];
    } else {
      m[0] = a; m[1] = b; m[2] = c; m[3] = d; m[4] = e; m[5] = f; m[6] = g; m[7] = h; m[8] = j;
      m[9] = p.x; m[10] = p.y; m[11] = p.z;
    }
    const n = (first + i) * 16, rx = rest[i*3], ry = rest[i*3+1], rz = rest[i*3+2];
    out[n] = m[k]; out[n+1] = m[k+1]; out[n+2] = m[k+2];
    out[n+4] = m[k+3]; out[n+5] = m[k+4]; out[n+6] = m[k+5];
    out[n+8] = m[k+6]; out[n+9] = m[k+7]; out[n+10] = m[k+8];
    out[n+12] = m[k+9] - m[k]*rx - m[k+3]*ry - m[k+6]*rz;
    out[n+13] = m[k+10] - m[k+1]*rx - m[k+4]*ry - m[k+7]*rz;
    out[n+14] = m[k+11] - m[k+2]*rx - m[k+5]*ry - m[k+8]*rz;
  }
  dirty.add(Math.floor(first / perRow)); dirty.add(Math.floor((first + N - 1) / perRow));
}
// Only the bones with something in their grip need a matrix of their own.
export function boneMatrix(i, target) {
  const k = i * 12;
  return target.set(m[k], m[k+3], m[k+6], m[k+9], m[k+1], m[k+4], m[k+7], m[k+10], m[k+2], m[k+5], m[k+8], m[k+11], 0, 0, 0, 1);
}
