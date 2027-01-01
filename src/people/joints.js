import {Vector3, Quaternion, Euler} from 'three';
import {arcY, R} from '../kit.js';

const {sin, cos, sqrt, min, max} = Math;
const down = new Vector3(0, -1, 0), direction = new Vector3(), bend = new Vector3();
const q1 = new Quaternion(), q2 = new Quaternion(), inverse = new Quaternion();
const chest = new Vector3(), spine = new Quaternion(), rot = new Euler();
const point = new Vector3(), origin = new Vector3(), ankle = new Vector3();
const orientation = new Quaternion(), waist = new Quaternion();

// Solve in the parent's unrotated frame. Return the combined rotation at the
// wrist/ankle, so props and soles can be level regardless of the two links.
function solve(upper, lower, a, b, delta, px, py, pz) {
  const d = min(a + b - .00005, max(Math.abs(a - b) + .00005, delta.length()));
  direction.copy(delta).normalize();
  bend.set(px, py, pz);
  bend.addScaledVector(direction, -bend.dot(direction)).normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  const height = sqrt(max(0, a * a - along * along));
  bend.multiplyScalar(height).addScaledVector(direction, along);
  direction.multiplyScalar(d).sub(bend).normalize();
  q1.setFromUnitVectors(down, bend.normalize());
  q2.setFromUnitVectors(down, direction);
  upper.quaternion.copy(q1);
  lower.quaternion.copy(q1).invert().multiply(q2);
}

function leg(p, sign, foot, a, b, shoe) {
  const d = p.dims, base = p.bones.hips;
  ankle.set(sign * d.legX + foot.x, d.ankle + foot.y, foot.z);
  point.copy(ankle).sub(base.position).sub(a.position);
  solve(a, b, d.hip - d.knee, d.knee - d.ankle, point, sign * .17, 0, 1);
  orientation.setFromEuler(rot.set(foot.pitch, sign * .095 + foot.yaw, 0, 'YXZ'));
  shoe.quaternion.copy(q2).invert().multiply(orientation);
}

function maxHip(d, h, foot) {
  const reach = d.hip - d.ankle - .0005;
  return d.ankle + foot.y + sqrt(max(.001, reach * reach - (h.x - foot.x) ** 2 - (h.z - foot.z) ** 2));
}

function arm(p, sign, hand, a, b, wrist, prop) {
  const d = p.dims, ratio = (d.upper + d.lower) / .39;
  point.set((hand.x - sign * .225) * ratio, hand.y * ratio, hand.z * ratio);
  if (hand.lock > 0) {
    // Shared stage targets include scale, ground roll, deck and breathing.
    origin.set(hand.tx, hand.ty, hand.tz).sub(p.root.position).divideScalar(p.scale)
      .applyQuaternion(inverse.copy(p.lean.quaternion).invert()).sub(chest)
      .applyQuaternion(inverse.copy(spine).invert()).sub(a.position);
    point.lerp(origin, hand.lock);
  }
  // For palm contacts the mitten is the last part of the forearm. Blend
  // its length into the solve so the centre, rather than the cuff, hits.
  const holding = prop && prop !== 'drum' && prop !== 'guitar';
  const palm = holding ? 0 : max(hand.lock, hand.palm);
  solve(a, b, d.upper, d.lower + palm * d.hand, point, sign * .74, -.88, -.56);
  if (holding) {
    // Counter-rotate the wrist so a drinking glass stays vertical.
    orientation.setFromEuler(rot.set(hand.pitch, hand.yaw, hand.roll, 'YXZ'));
    wrist.quaternion.copy(q2).invert().multiply(inverse.copy(spine).invert()).multiply(orientation);
  } else {
    wrist.rotation.set(hand.pitch * (1 - palm), hand.yaw, hand.roll * (1 - palm));
  }
}

export function rig(p, v, s, quiet) {
  const b = p.bones, d = p.dims, hips = b.hips;
  p.root.position.set(p.x, arcY(p.x) + (p.fy || 0) + p.air, p.z);
  p.lean.rotation.set(0, v.yaw, -p.x / R, 'ZYX');
  const k = (d.hip - d.ankle) / .39;
  hips.position.set(v.dx * k, d.hip - v.sink * k, v.dz * k);
  hips.position.y = min(hips.position.y, maxHip(d, hips.position, v.fl), maxHip(d, hips.position, v.fr));
  leg(p, -1, v.fl, b.legL, b.kneeL, b.footL);
  leg(p, 1, v.fr, b.legR, b.kneeR, b.footR);

  const breath = (.5 + .5 * sin(s * 2.12 * p.rate + p.phase)) * .012;
  b.waist.rotation.set(v.bow * .58, v.turn * .4, v.roll * .56, 'YXZ');
  b.chest.rotation.set(v.bow * .42 - breath, v.turn * .6, v.roll * .44, 'YXZ');
  b.chest.position.y = d.chest - d.waist + breath * k;
  b.chest.scale.set(1 + breath * .45, 1, 1 + breath);
  b.neck.rotation.set(v.nod * .3, v.glance * .32, v.tilt * .3, 'YXZ');
  b.head.rotation.set(v.nod * .7, v.glance * .68, v.tilt * .7, 'YXZ');

  waist.copy(b.waist.quaternion);
  spine.multiplyQuaternions(waist, b.chest.quaternion);
  chest.copy(b.chest.position).applyQuaternion(waist).add(b.waist.position).add(hips.position);
  arm(p, -1, v.l, b.shoulderL, b.elbowL, b.handL, p.o.pl);
  arm(p, 1, v.r, b.shoulderR, b.elbowR, b.handR, p.o.pr);

  p.pose();
  p.face.act(v.expr, v.eyeX, v.eyeY, v.blink, v.mouth);
  if (p.spark) {
    p.spark.visible = s > -30 && !quiet;
    const flame = p.spark.children[0] || p.spark;
    flame.rotation.y = s * 13;
    const f = .89 + .12 * sin(s * 51 + p.phase) + .09 * cos(s * 73);
    flame.scale.set(f, 1, f);
  }
}
