import {arcY} from '../kit.js';
import {gate, mix} from './crowd.js';
import {reach} from './poses.js';
const {sin, cos, atan2, max, min} = Math;

function target(h, x, y, z, w) {
  h.tx = x; h.ty = y; h.tz = z; h.lock = w;
}

function link(p, q, h, side, w, sway) {
  const x = (p.x + q.x) / 2;
  const middle = arcY(x) + (p.fy + q.fy) * .5;
  const y = p.kid !== q.kid ? .718 * min(p.scale, q.scale) :
    min(p.dims.shoulderY * p.scale, q.dims.shoulderY * q.scale) - .132;
  const child = p.kid ? p : q;
  const cx = p.kid !== q.kid ? mix(x, child.x, .073) : x;
  const cz = p.kid !== q.kid ? mix((p.z + q.z) * .5, child.z, .18) : (p.z + q.z) * .5;
  target(h, cx - side * .069, middle + y, cz + .107 + .045 * sway, w);
}

export function line(p, v, s, w) {
  const sway = sin(s * 2.35);
  if (p.left) link(p, p.left, v.l, -1, w, sway);
  if (p.right) link(p, p.right, v.r, 1, w, sway);
}

// Turn in two small steps. Each landing stays in stage coordinates until
// that foot steps again. A separate pair of steps closes the last few inches.
function plant(p, v, h, sign, t, base, face) {
  const first = sign === Math.sign(face - base);
  const pivot = first ? gate(t, 1.46, 1.94, 6.15, 6.62) : gate(t, 1.94, 2.42, 5.68, 6.15);
  const step = first ? gate(t, 2.15, 2.79, 6.08, 6.62) : gate(t, 2.79, 3.42, 5.54, 6.08);
  const yaw = mix(base, face, pivot) - v.yaw;
  const x = h.x + sign * p.dims.legX, z = h.z;
  const shift = (step - p.near) / p.scale;
  const dx = p.closeX * shift, dz = p.closeZ * shift;
  h.x += (cos(yaw) - 1) * x + sin(yaw) * z + cos(v.yaw) * dx - sin(v.yaw) * dz;
  h.z += (cos(yaw) - 1) * z - sin(yaw) * x + sin(v.yaw) * dx + cos(v.yaw) * dz;
  h.yaw = yaw;
  const toe = Math.min(1, Math.abs(face - base)) * sin(Math.PI * pivot);
  const lift = (p.closeX || p.closeZ) ? sin(Math.PI * step) : 0;
  h.y += (toe * .049 + lift * .081) * (p.kid ? .72 : 1);
  h.pitch += .26 * lift;
  v.dx -= sign * (.036 * toe + .052 * lift);
}

export function partners(p, v, encore = false) {
  const q = p.mate;
  if (!q) return;
  const t = p.meet;
  const w = gate(t, 1.14, 2.32, 5.85, 6.72);
  if (w === 0) return;
  const side = q.x > p.x ? 1 : -1;
  const dx = q.x - p.x, dz = q.z - p.z, toward = atan2(dx, dz);
  const x = (p.x + q.x) * .5, z = (p.z + q.z) * .5;
  const floor = arcY(x) + (p.fy + q.fy) * .5;
  const inner = side < 0 ? v.l : v.r;
  const a = gate(t, 1.46, 2.42, 5.68, 6.62);
  const base = v.yaw;
  const face = p.role === 'toast' ? side === 1 ? .59 : -1.445 :
    p.role === 'hug' ? toward - side * .13 : p.role === 'lift' ? toward - side * .23 :
    side * (p.role === 'hold' ? .14 : p.role === 'five' ? .32 : .62);
  const look = gate(t, 1.27, 1.82, 5.75, 6.7);
  const scale = min(p.scale, q.scale);
  v.eyeX = mix(v.eyeX, side * .9, w);
  v.glance = mix(v.glance, side * .42, look);
  v.nod = mix(v.nod, (q.kid - p.kid) * .27, look);
  v.turn = mix(v.turn, side * .1, a);
  v.yaw = mix(base, face, a);
  v.dx *= 1 - a;
  plant(p, v, v.fl, -1, t, base, face);
  plant(p, v, v.fr, 1, t, base, face);
  // Shared hand contacts have individual face takes. One smiles first,
  // the other laughs back, then settles before the hands part.
  const reaction = t - (p.points ? 0 : .49) - .16 * p.surprise;
  if (p.role === 'five' || p.role === 'hug' || p.role === 'toast') v.blink *= 1 - w;
  if (v.expr === 'smile' && reaction > 2.35 && reaction < 5.18 && p.reaction !== 2) {
    v.expr = 'laugh'; v.mouth = .7 + .18 * sin(9 * reaction);
  }
  if (encore && (p.role === 'five' || p.role === 'hold')) {
    // Stay linked through a two-person dance, leaving the inside hand
    // free to meet the other palm on the fourth beat.
    const pulse = .5 + .5 * cos((t - 3.49) * 2 * Math.PI);
    const outer = side < 0 ? v.r : v.l;
    reach(outer, -side * .453, .014 + .256 * pulse, .149, w);
    v.roll += side * .105 * sin((t - 3.49) * Math.PI) * w;
    v.sink += .067 * (1 - pulse) * w * p.energy;
    v.nod -= .082 * pulse * w;
  }
  if (p.role === 'toast') {
    // Both glasses are held on the +x hand. The guest on the right turns
    // further in, letting the two rims meet in front of their silhouettes.
    const chin = gate(t, 3.09, 3.29, 3.76, 4.06);
    const tap = gate(t, 3.02, 3.61, 3.75, 4.08);
    const show = gate(t, 2.32, 3.08, 4.9, 5.98);
    v.glance = mix(v.glance, side === 1 ? .206 : .32, a);
    v.eyeY -= .63 * chin; v.nod += .108 * chin;
    const delight = gate(t, 3.78, 3.9, 4.12, 4.26);
    v.blink = max(v.blink, gate(reaction, 3.78, 3.87, 3.97, 4.09));
    v.tilt += side * .136 * delight;
    reach(v.r, .303, .064 + .115 * gate(t, 3.86, 4.22, 4.46, 4.9), .218, show);
    // The socket is .049 in front and .07 below the wrist. Subtract
    // both offsets as well as the actual height of this vessel.
    const cup = p.o.pr === 'cup', radius = cup ? .078 : .069;
    const dx = (radius * side + sin(v.yaw) * .049) * p.scale;
    const rim = floor + 1.087 * scale;
    target(v.r, x - dx, rim - (cup ? .057 : .161) * p.scale,
      z + .126 - cos(v.yaw) * .049 * p.scale, tap);
    v.sink += .025 * gate(t, 3.6, 3.8, 3.86, 4.26);
  } else if (p.role === 'hug') {
    const wrap = gate(t - (side < 0 ? .13 : 0), 2.72, 3.58, 5.38, 6.17);
    const squeeze = gate(t, 3.6, 3.96, 4.99, 5.41);
    v.turn *= 1 - a; v.glance *= 1 - a;
    // Both lean to their own left to pass cheek to cheek. Keep the two
    // arm heights complementary, leaving room for the returning embrace.
    v.roll += .363 * p.near; v.tilt += .191 * p.near;
    v.glance -= .28 * p.near;
    v.nod += .082 * p.near; v.bow -= .082 * p.near;
    v.sink += .039 * squeeze;
    reach(v.l, -.525, -.063, .193, a);
    reach(v.r, .525, -.063, .193, a);
    const shoulder = floor + q.dims.shoulderY * q.scale - .099;
    const spread = q.dims.shoulderX * q.scale;
    target(v.l, q.x - cos(toward) * spread, shoulder - .087, q.z + sin(toward) * spread, wrap);
    target(v.r, q.x + cos(toward) * spread, shoulder + .087, q.z - sin(toward) * spread, wrap);
    const shut = gate(reaction, 3.68, 3.82, 4.02, 4.14);
    if (shut > .85) { v.expr = 'squeeze'; v.mouth = .77; }
    v.blink = max(v.blink, shut);
  } else if (p.role === 'five') {
    const palm = gate(t, 3.16, 3.45, 3.57, 3.85);
    const high = gate(t, 2.24, 2.91, 4.08, 4.78);
    const height = p.kid || q.kid ? .805 : 1.159;
    v.turn *= 1 - a;
    reach(inner, side * .306, .176, .192, high);
    const child = p.kid ? p : q;
    const cx = p.kid !== q.kid ? mix(x, child.x, .086) : x;
    const cz = p.kid !== q.kid ? mix(z, child.z, .51) : z;
    target(inner, cx - side * (p.kid ? .061 : .08), floor + scale * height, cz + .045, palm);
    v.roll += side * .119 * (high - palm);
    v.sink += .072 * gate(t, 3.43, 3.67, 3.79, 4.28);
    v.blink = max(v.blink, gate(reaction, 3.37, 3.46, 3.54, 3.66));
  } else if (p.role === 'hold') {
    // Rock together on linked hands. The child answers half a beat later.
    const sway = sin(t * 2.35);
    link(p, q, inner, side, p.near, sway);
    if (!encore) {
      const beat = t - (p.kid ? .36 : 0);
      const lift = gate(beat, 2.78, 3.64, 4.19, 5.36);
      const outer = side < 0 ? v.r : v.l;
      reach(outer, -side * .448, .136 + .119 * sway, .17, lift);
      v.roll += .128 * sway * p.near;
      v.dx -= .061 * sway * p.near;
      v.sink += .039 * (1 - cos(beat * 4.7)) * p.near * p.energy;
      v.nod -= .148 * lift;
      if (p.o.act === 'sing' && lift > .35) {
        v.expr = 'sing';
        v.mouth = .6 + .3 * sway;
      }
    }
  } else if (p.role === 'lift') {
    v.turn *= 1 - a; v.glance *= 1 - a;
    if (p.kid) {
      v.nod = mix(v.nod, -.224 + .28 * p.lift, a);
      v.tilt += .17 * p.near;
      v.fl.y += p.lift * .045; v.fr.y += p.lift * .063;
      v.fl.z -= .077 * p.lift; v.fr.z -= .113 * p.lift;
      v.fr.pitch += .66 * p.lift; v.fl.pitch += .43 * p.lift;
      reach(v.l, -.41, .188, .23, a);
      reach(v.r, .41, .188, .23, a);
    } else {
      const catchChild = gate(t, 2.55, 3.42, 5.55, 6.3);
      v.sink += .142 * (p.near - p.lift);
      v.bow += .202 * (p.near - p.lift) - .071 * p.lift;
      v.nod -= .32 * p.lift;
      v.tilt += .2 * p.near;
      const y = arcY(q.x) + q.fy + q.air + q.scale * .549;
      const cx = q.x - sin(toward) * .139, cz = q.z - cos(toward) * .139;
      target(v.l, cx - cos(toward) * .194, y, cz + sin(toward) * .194, catchChild);
      target(v.r, cx + cos(toward) * .194, y, cz - sin(toward) * .194, catchChild);
    }
  }
}
