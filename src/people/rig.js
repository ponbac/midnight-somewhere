// The one skeleton everybody shares. Body builders skin to it, movement rotates it.
// A person faces +z. L is the -x side, R the +x side (as in the scene files' pl / pr).
// Rest pose: standing, arms straight down. Every bone rests with identity rotation, so
//   rotation.x < 0 swings a limb forward/up, rotation.z spreads it (L: negative = out, R: positive = out).
import * as THREE from 'three';
export const DIMS = {
  // heights of the joints above the ground, and half widths; adult and child are different proportions, not a scale
  adult: {hip: .46, knee: .25, ankle: .07, waist: .56, chest: .76, neck: 1.03, head: 1.06, headH: .62, top: 1.66, shoulderY: .95, shoulderX: .225, upper: .20, lower: .19, hand: .07, legX: .105},
  kid:   {hip: .29, knee: .165, ankle: .055, waist: .37, chest: .50, neck: .69, head: .71, headH: .54, top: 1.24, shoulderY: .63, shoulderX: .175, upper: .135, lower: .13, hand: .055, legX: .085},
};
export const BONES = ['hips', 'waist', 'chest', 'neck', 'head', 'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR', 'legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR'];
export function makeRig(d) {
  const b = {}, at = (name, parent, x, y, z = 0) => { const q = b[name] = new THREE.Bone(); q.name = name; q.position.set(x, y, z); parent?.add(q); return q; };
  at('hips', null, 0, d.hip); at('waist', b.hips, 0, d.waist - d.hip); at('chest', b.waist, 0, d.chest - d.waist); at('neck', b.chest, 0, d.neck - d.chest); at('head', b.neck, 0, d.head - d.neck);
  for (const [S, s] of [['L', -1], ['R', 1]]) {
    at('shoulder' + S, b.chest, s * d.shoulderX, d.shoulderY - d.chest); at('elbow' + S, b['shoulder' + S], 0, -d.upper); at('hand' + S, b['elbow' + S], 0, -d.lower);
    at('leg' + S, b.hips, s * d.legX, 0); at('knee' + S, b['leg' + S], 0, d.knee - d.hip); at('foot' + S, b['knee' + S], 0, d.ankle - d.knee);
  }
  return b;
}
