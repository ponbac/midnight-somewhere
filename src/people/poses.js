// Key timing is in 30 fps frames. Hand coordinates are in the rib cage frame,
// relative to the centre of the shoulder line on an adult. +z faces out.
import {gate, mix, mod, ramp} from './crowd.js';
const {sin, cos, PI, max, min, abs, floor} = Math;
const tau = PI * 2;
const limb = () => ({x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0, lock: 0, palm: 0, tx: 0, ty: 0, tz: 0});
export const newPose = () => ({l: limb(), r: limb(), fl: limb(), fr: limb()});

export function reach(h, x, y, z, w = 1) {
  h.x = mix(h.x, x, w);
  h.y = mix(h.y, y, w);
  h.z = mix(h.z, z, w);
}
function reset(h, x, y, z) {
  h.x = x; h.y = y; h.z = z;
  h.pitch = h.yaw = h.roll = h.lock = h.palm = 0;
}
function hand(v, side) { return side < 0 ? v.l : v.r; }
function foot(v, side) { return side < 0 ? v.fl : v.fr; }

export function idle(p, v, s) {
  const f = s * p.rate + p.phase, u = mod(f, 6);
  const a = gate(u, .3, 1.17, 3.19, 4.2) * 2 - 1;
  const drift = .012 * sin(f * 2.7);
  const blink = mod(f, 3.13 + p.phase * .16);
  v.blink = gate(blink, 0, .058, .097, .185);
  v.expr = 'smile'; v.mouth = 0;
  v.dx = .044 * a; v.dz = -.01;
  v.sink = .018 + .012 * (1 - abs(a));
  v.yaw = p.fixed ? p.ff : -.085 * p.gx + .16 * sin(p.phase);
  v.turn = .05 * a; v.roll = .045 * a;
  v.bow = p.old ? .12 : .012;
  v.tilt = -.04 * a + drift;
  v.glance = .12 * sin(f * .83);
  v.nod = -.035 + drift;
  v.eyeX = .21 * sin((f + .12) * .83); v.eyeY = 0;
  reset(v.l, -.338, -.348, .093 + drift);
  reset(v.r, .338, -.353, .081 - drift);
  reset(v.fl, -.022, 0, -.024);
  reset(v.fr, .022, 0, .024);
}

function stride(h, u, step, k, w) {
  const t = mod(u, 1), flight = max(0, 2 * t - 1);
  // One shoe travels backward at the exact speed of the pelvis for half
  // a stride. During recovery its absolute position eases to the next mark.
  const forward = .25 - t + ramp(flight, 0, 1);
  h.z = mix(h.z, step * forward, w);
  h.y = .108 * k * sin(PI * flight) * w;
  h.pitch = (.47 * gate(flight, 0, .28, .37, .82) - .22 * gate(flight, .65, .87, .92, 1)) * w;
}

// Two little steps to turn into a walk, four to turn all the way around.
// The planted shoe keeps its world angle and position while the hips turn.
function pivot(p, v, h, side, turn, length, k) {
  const count = abs(turn) > 1.53 ? 4 : 2;
  const first = side * turn >= 0;
  const step = p.pivot * count - (first ? 0 : 1);
  const a = ramp(step, 0, 1), b = ramp(step, 2, 3);
  const angle = turn * ((count === 4 ? .5 * (a + b) : a) - p.walk);
  const x = side * (p.dims.legX + .022);
  const z = side * mix(.024, -.25 * length, count === 4 ? b : a);
  const lift = sin(PI * (step < 2 ? a : b));
  h.x = cos(angle) * x + sin(angle) * z - side * p.dims.legX;
  h.z = -sin(angle) * x + cos(angle) * z;
  h.y = .071 * k * lift;
  h.yaw = angle;
  h.pitch = .241 * lift;
  v.dx -= side * .044 * lift;
}

export function walk(p, v) {
  const w = p.walk, phase = p.step, k = p.kid ? .61 : 1;
  const shift = sin(tau * phase), swing = cos(tau * phase);
  const length = p.distance / (p.strides * p.scale);
  const angle = p.heading - v.yaw;
  const turn = Math.atan2(sin(angle), cos(angle));
  v.yaw += turn * w;
  v.glance *= 1 - w; v.eyeX *= 1 - w; v.tilt *= 1 - w;
  v.dx = mix(v.dx, -.055 * shift, w);
  v.dz = mix(v.dz, 0, w);
  v.bow = mix(v.bow, .092, w);
  v.turn = mix(v.turn, -.18 * swing, w);
  v.roll = mix(v.roll, -.053 * shift, w);
  v.sink = mix(v.sink, .049 + .033 * cos(tau * (phase * 2 - .11)), w);
  if (p.pivot < 1) {
    const t = p.leaving ? p.pivot : 1 - p.pivot;
    const look = max(-1, min(1, turn)) * (p.leaving ? 1 : -1);
    v.eyeX += look * gate(t, 0, .14, .44, .93);
    v.glance += look * .49 * gate(t, .11, .38, .56, .98);
    v.turn += look * .17 * gate(t, .19, .45, .68, 1);
    pivot(p, v, v.fl, -1, turn, length, k);
    pivot(p, v, v.fr, 1, turn, length, k);
  } else {
    stride(v.fl, phase, length, k, w);
    stride(v.fr, phase + .5, length, k, w);
  }
  const beat = cos(tau * (phase - .045));
  reach(v.l, -.32, -.292 + .041 * abs(beat), .064 - beat * .242, w);
  reach(v.r, .32, -.292 + .041 * abs(beat), .064 + beat * .242, w);
  v.l.pitch = .17 * beat * w; v.r.pitch = -.17 * beat * w;
}

export function talk(p, v, s, w) {
  const group = p.voices, base = s + group[0].phase;
  const t = mod(base, 2.56), slot = mod(floor(base / 2.56), group.length);
  const who = group[slot], active = who === p;
  const other = active ? group[(slot + 1) % group.length] : who;
  // Nobody returns to camera between sentences. A listener shifts from
  // the previous speaker to the next, with a personal response delay.
  const last = group[mod(slot - 1, group.length)];
  const prev = last === p ? who : last;
  const lag = active ? 0 : .085 * (1 + sin(p.phase * 4));
  const eye = ramp(t, lag, lag + .11), neck = ramp(t, lag + .11, lag + .42);
  const body = gate(t, .24, .62, 2.12, 2.56);
  const beat = gate(t, .35, .63, .93, 1.32) + .66 * gate(t, 1.24, 1.45, 1.57, 1.96);
  const listen = t - lag;
  const answer = gate(listen, .87, 1.01, 1.06, 1.27) + .8 * gate(listen, 1.74, 1.95, 1.99, 2.2);
  const from = max(-.61, min(.61, Math.atan2(prev.x - p.x, prev.z - p.z) - v.yaw));
  const to = max(-.61, min(.61, Math.atan2(other.x - p.x, other.z - p.z) - v.yaw));
  const side = mix(prev.x > p.x ? 1 : -1, other.x > p.x ? 1 : -1, neck);
  v.turn += mix(from, to, ramp(t, lag + .24, lag + .62)) * (.5 + .22 * body) * w;
  v.eyeX = mix(v.eyeX, mix(prev.x > p.x ? 1 : -1, other.x > p.x ? 1 : -1, eye) * .92, w);
  v.eyeY += (p.kid - mix(prev.kid, other.kid, eye)) * w;
  v.glance += mix(from, to, neck) * .85 * w;
  v.nod += ((mix(prev.kid, other.kid, neck) - p.kid) * .28 + (active ? -.11 * beat : .18 * answer)) * w;
  v.bow += .067 * body * w;
  v.tilt -= side * .09 * w;
  if (active) {
    const gesture = hand(v, p.side);
    reach(gesture, p.side * (.32 + beat * .084), -.166 + .255 * beat, .27, body * w);
    gesture.roll = p.side * .4 * beat * w;
    reach(hand(v, -p.side), -p.side * .272, -.21, .22, w * beat);
    if (w > .29) v.expr = 'talk';
    v.mouth = gate(t, .25, .48, 1.85, 2.11) * (.15 + .85 * abs(sin(12 * t + sin(t * 11)))) * w;
  } else if (answer > .4) {
    v.expr = 'laugh'; v.mouth = answer * .43 * w;
  }
}

export function awe(p, v, t, w, pointing) {
  const eyes = gate(t, 0, .12, 2.5, 2.8), chin = gate(t, .1, .48, 2.32, 2.8);
  const ribs = gate(t, .28, .68, 2.1, 2.8), side = p.gx > 0 ? -1 : 1;
  const height = p.reaction === 0 ? .43 : p.reaction === 1 ? .29 : .19;
  v.eyeX = mix(v.eyeX, side * .48, eyes * w);
  v.eyeY += eyes * w;
  v.nod -= height * chin * w;
  v.glance += side * (p.o.back ? .52 : .28) * chin * w;
  v.tilt += p.side * .118 * ribs * w;
  v.bow -= height * .23 * ribs * w;
  v.turn += (p.o.back ? .62 : .1) * side * ribs * w;
  if (pointing) {
    // A hand carrying something stays down while its owner points with the other one.
    const arm = p.o.pr ? -1 : p.o.pl ? 1 : side;
    reach(hand(v, arm), .421 * arm, .248, .214, ribs * w);
  }
  const beat = t - p.surprise;
  if (p.reaction === 0 && beat >= 0 && beat < .6 && w > .4) {
    v.expr = 'awe'; v.mouth = .6 * w;
  } else if (p.reaction !== 2 && beat > (p.reaction === 0 ? .59 : -.21) && chin * w > .35) {
    v.expr = 'laugh'; v.mouth = (.69 + .17 * sin(beat * 11)) * w;
  }
}

export function clap(p, v, f, w) {
  const t = mod(f, 15);
  const snap = min(1, max(0, (t - 3.8) / 3.2));
  const contact = snap * snap * (1 - ramp(t, 8.3, 12.35));
  const recoil = gate(t, 8.3, 10.1, 10.5, 13);
  const height = -.059 + .068 * sin(tau * f / 45 + p.phase);
  // Shorter arms also have a narrower shoulder line. Leave one mitten
  // radius either side of the centre when the palms meet.
  const x = mix(.354 + .047 * sin(tau * t / 15), p.kid ? .059 : .087, contact);
  if (p.o.pr || p.o.pl) {
    // When carrying something, punch the air with the free hand on the beat.
    const side = p.o.pr ? -1 : 1;
    const accent = gate(t, 2, 7, 8, 14);
    reach(hand(v, side), side * .403, height + .293 * accent, .213, w);
  } else {
    v.l.palm = v.r.palm = w * contact;
    reach(v.l, -x, height + .014, .255 + .128 * contact, w);
    reach(v.r, x, height - .014, .255 + .128 * contact, w);
    v.l.roll = .19 * w * contact; v.r.roll = -.19 * w * contact;
  }
  v.sink += .032 * recoil * w;
  v.bow += .058 * contact * w;
  v.nod -= .089 * recoil * w;
  v.turn += .095 * sin(tau * f / 30) * w;
}

export function cheer(p, v, f, w) {
  const t = mod(f, 56);
  const active = gate(t, .3, 6, 43, 52) * w * (p.old ? .75 : 1);
  const left = .5 + .5 * cos(PI * t / 10) * p.side, right = 1 - left;
  const dip = .5 - .5 * cos(PI * t / 5);
  reach(v.l, -.51 + .09 * left, .077 + .25 * left, .102, active);
  reach(v.r, .51 - .09 * right, .077 + .25 * right, .102, active);
  v.roll += (left - right) * .115 * active;
  v.dx += (right - left) * .051 * active;
  v.sink += .062 * dip * active * p.energy;
  v.bow -= .1 * active;
  v.nod -= .13 * active;
  v.l.roll = -.35 * left * active; v.r.roll = .35 * right * active;
  if (active > .4) { v.expr = 'laugh'; v.mouth = active * (.66 + .33 * left); }
  v.blink = max(v.blink, active * gate(t, 9, 10, 13, 16));
}

export function jump(p, v, f, w, fly = true) {
  const hero = p.kid && p.style !== 1, side = p.o.pr ? 1 : p.side;
  const oneArm = hero || p.o.pr || p.style === 1;
  const amplitude = p.old ? .65 : 1;
  const duration = hero ? 16 : 12;
  const squat = gate(f, -10, -3.2, -2.94, .24);
  const flight = min(1, max(0, f / duration));
  const arc = 4 * flight * (1 - flight);
  const land = gate(f - duration, -.34, 3, 3.3, 12);
  const lift = gate(f, -3, hero ? 8 : 4, duration - 1, duration + 9) * amplitude;
  const punch = gate(f, -2, hero ? 11 : 6, duration - 1, duration + 5);
  const fold = gate(f, .6, 5, duration - 3, duration + 2);
  const power = fly && !p.old ? p.energy : 0;
  p.air += w * arc * (hero ? .32 : .214) * power;
  v.dx = mix(v.dx, side * (.047 * squat - .064 * arc), w);
  v.dz -= .075 * (squat + land) * w;
  v.sink = mix(v.sink, .014 + .126 * squat + .108 * land - .014 * arc, w * min(1, p.energy));
  v.bow += (.27 * squat - .16 * arc + .18 * land) * w;
  v.nod += (.16 * squat - .181 * lift + .124 * land) * w;
  v.roll += side * (hero ? -.18 : -.085) * arc * w;
  const fist = hand(v, side), free = hand(v, -side);
  reach(fist, side * .36, -.27, -.183, w * squat);
  reach(free, -side * .36, -.27, -.183, w * squat);
  reach(fist, side * (.56 - .109 * punch), .12 + .226 * punch, .11, lift * w);
  reach(free, -side * (oneArm ? .417 : .485), oneArm ? -.154 : .226, hero ? -.103 : .126, lift * w);
  if (!fly && p.style === 0) {
    reach(free, -side * .243, -.068, .29, lift * w);
    reach(fist, side * .248, .027, .315, lift * w);
    v.tilt += side * .167 * lift * w;
  }
  reach(fist, side * .318, -.207, .19, w * land);
  reach(free, -side * .318, -.207, .19, w * land);
  const knee = foot(v, side), toe = foot(v, -side);
  knee.y += (hero ? .119 : .088) * fold * w * power;
  knee.z += (hero ? .075 : -.081) * fold * w * power;
  knee.pitch += .71 * fold * w * power;
  toe.pitch += .32 * arc * w * power;
  toe.y += .032 * arc * w * power;
  if (lift * w > .24) { v.expr = 'laugh'; v.mouth = lift * w; }
  // Some flinch at takeoff, others at landing. Even during the seven
  // shared leaps each partner keeps watching the other through one accent.
  const recoil = f - .84 * sin(p.phase * 4);
  const eyelids = p.points ? gate(recoil, -5, -3.5, -2.6, -.2) : gate(recoil - duration, 1, 2, 4, 6);
  v.blink = mix(v.blink, eyelids, w);
}

function dance(p, v, f, w) {
  const t = mod(f, 60), beat = mod(f, 30);
  const lean = 2 * gate(t, 0, 14, 30, 44) - 1;
  const dip = 1 - gate(beat, 0, 12, 18, 30);
  const lift = gate(beat, 3, 10, 17, 25);
  const side = t < 30 ? 1 : -1;
  const loaded = hand(v, side), loose = hand(v, -side);
  const weight = min(1, w * p.energy);
  v.dx = mix(v.dx, .097 * lean, weight);
  v.sink += .081 * dip * weight;
  v.roll += .178 * lean * weight;
  v.turn += .23 * sin(t * PI / 15) * weight;
  v.tilt -= .104 * cos((t - 4) * PI / 15) * weight;
  v.nod -= .105 * lift * weight;
  const toe = foot(v, -side);
  toe.y += (.085 + .031 * p.kid) * lift * weight;
  toe.x -= side * .065 * lift * weight;
  toe.z += .074 * lift * weight;
  toe.pitch = .31 * lift * weight;
  if (p.style === 0) { // Disco reach and collect
    reach(loaded, .453 * side, .283, .149, lift * w);
    reach(loose, -.265 * side, -.253, .154, lift * w);
    loaded.roll = side * lift * .3;
  } else if (p.style === 1) { // Twist, hands on the same side
    const a = .204 * sin((t - 3) * PI / 15);
    reach(v.l, -.22 + a, -.122 + .099 * dip, .271, w);
    reach(v.r, .22 + a, -.122 + .099 * dip, .271, w);
    v.turn += .261 * lean * w;
    v.roll -= .25 * lean * w;
  } else if (p.style === 2) { // Heel kick, elbows pulled back
    toe.z -= .224 * lift * weight;
    toe.pitch += .55 * lift * weight;
    reach(loaded, side * .24, -.07, .302, lift * w);
    reach(loose, -side * .446, -.23, -.152, lift * w);
    v.bow += .169 * lift * w;
  } else { // Two-step with a rolling overhead flourish
    const a = sin((t - 2) * PI / 15);
    reach(v.l, -.46 + .08 * a, .171 + .136 * a, .14, w);
    reach(v.r, .46 + .08 * a, .171 - .136 * a, .14, w);
    v.l.roll = .38 * a * w; v.r.roll = -.38 * a * w;
    v.bow -= .131 * lift * w;
  }
  if (lift * w > .6) { v.expr = 'laugh'; v.mouth = .66 * lift; }
}

export function act(p, v, action, s, w) {
  if (w <= 0) return;
  const f = (s * p.rate + p.phase) * 30, side = p.side;
  switch (action) {
    case 'stand': break; // Breathing, weight shift and gaze are already in idle.
    case 'chat': talk(p, v, s, w); break;
    case 'up': awe(p, v, mod(f, 84) / 30, w, p.points); break;
    case 'clap': clap(p, v, f, w); break;
    case 'cheer': cheer(p, v, f, w); break;
    case 'jump': jump(p, v, mod(f, p.kid ? 47 : 56) - 11, w); break;
    case 'dance': dance(p, v, f, w); break;
    case 'wave':
    case 'hug':
    case 'spark':
    case 'torch': {
      const t = mod(f, 74), arm = action === 'wave' || action === 'hug' ? side : 1;
      const lift = gate(t, 1, 11, 53, 65), wave = sin((t - 4) * PI / 8.5);
      const h = hand(v, arm);
      reach(h, (.482 + .106 * wave) * arm, .242 - .121 * wave, .124, w * lift);
      h.roll = arm * .45 * sin((t - 6) * PI / 8.5) * w * lift;
      v.roll -= arm * lift * .073 * w;
      v.tilt += arm * lift * .17 * w;
      v.blink = max(v.blink, gate(t, 15, 17, 23, 26) * w);
      break;
    }
    case 'phone': {
      const a = w * gate(mod(f, 148), 0, 16, 104, 132);
      reach(v.r, .256, .125, .332, a);
      v.glance += .28 * a; v.nod -= .087 * a;
      v.eyeX += .54 * a; v.r.pitch = -.18 * a;
      break;
    }
    case 'toast': {
      const t = mod(f, 83), a = w * gate(t, 5, 21, 35, 61);
      reach(v.r, .348, .204, .279, a);
      v.nod -= .153 * a; v.roll += .101 * a;
      if (a > .6) { v.expr = 'laugh'; v.mouth = .7; }
      break;
    }
    case 'eat':
    case 'horn': {
      const horn = action === 'horn', grape = p.o.pr === 'grapes';
      // Grapes in Madrid, raisins in Lisbon. Leave a breath between bites.
      const bell = p.stage?.bell;
      const chimes = grape || (!horn && bell && p.o.always && !p.o.pr);
      const timed = chimes && s >= 0 && s < (bell?.to ?? 35) + 1;
      const t = timed ? mod(s - .08 + .051 * sin(p.phase), bell?.every || 3) * 42 : mod(f, 82);
      const a = gate(t, 8, 24, horn ? 54 : 31, horn ? 70 : 46) * w;
      const h = p.o.pr === 'bowl' ? v.l : v.r;
      reach(h, h === v.l ? -.083 : .083, grape ? .119 : .172, .302, a);
      h.pitch = (horn ? -.18 : .27) * a;
      v.nod += (horn ? -.174 : .182) * a;
      v.eyeY -= (horn ? 0 : .7) * a;
      const mouth = horn ? .58 * a : w * (gate(t, 19, 23, 26, 30) + .42 * gate(t, 36, 44, 58, 64) * abs(sin(t * .42)));
      if (mouth > .1) { v.expr = horn ? 'awe' : 'talk'; v.mouth = mouth; }
      break;
    }
    case 'sing':
    case 'sway': {
      const t = mod(f, 90), a = gate(t, 1, 10, 44, 54) + gate(t, 56, 61, 79, 89);
      const sway = sin(s * 2.35);
      v.roll += .132 * sway * w; v.dx -= .071 * sway * w;
      v.nod -= .168 * a * w;
      v.bow -= .052 * a * w;
      reach(v.l, -.38, -.265, .17, w);
      reach(v.r, .38, -.265, .17, w);
      v.expr = 'sing'; v.mouth = (.82 + .15 * cos(t * .53)) * a * w;
      break;
    }
    case 'guitar': {
      // The guitar on the African bandstand is strung the other way round.
      const mirrored = !p.o.pl && !p.o.pr && p.o.always;
      const neck = mirrored ? v.r : v.l, pick = mirrored ? v.l : v.r;
      const sign = mirrored ? -1 : 1;
      const beat = cos(s * tau * 2);
      reach(neck, -.308 * sign, -.102, .319, w);
      reach(pick, .09 * sign, -.189 + .088 * beat, .388, w);
      neck.palm = pick.palm = w;
      pick.yaw = .25 * sin(s * tau * 2 - .4) * w;
      v.roll += .073 * sin(s * PI) * w;
      v.nod += .069 * beat * w;
      v.turn *= 1 - w;
      break;
    }
    case 'drum': {
      const t = mod(s, 1) * 30, u = mod(t + 15, 30);
      const l = gate(t, 0, 5, 5.3, 10), r = gate(u, 0, 5, 5.3, 10);
      const spread = p.o.pl || p.o.pr ? .097 : .168;
      reach(v.l, -spread, .026 - .21 * l, .331 + .013 * l, w);
      reach(v.r, spread, .026 - .21 * r, .331 + .013 * r, w);
      v.l.palm = v.r.palm = w;
      v.l.yaw = .31 * l * w; v.r.yaw = -.31 * r * w;
      v.bow += .067 * (l + r) * w;
      v.nod += .132 * (l + r) * w;
      v.turn *= 1 - w;
      break;
    }
    case 'strike': {
      const bell = p.stage?.bell;
      const interval = bell?.every || 6;
      const stroke = Math.round(s / interval) * interval, t = s - stroke;
      const ringing = !bell || (stroke >= bell.from && stroke <= bell.to);
      const pull = !ringing ? 0 : bell?.from < 0 ? gate(t, -1.35, -.75, -.61, 0) : gate(t, -2.35, -1.4, -1.23, -.3);
      const hit = ringing ? gate(t, -.33, .01, .083, .84) : 0;
      const y = -.064 + pull * .046 + hit * .027, z = .304 - pull * .183 + hit * .105;
      reach(v.l, -.183, y, z, w);
      reach(v.r, .183, y, z, w);
      v.turn *= 1 - w;
      v.bow += (hit * .21 - pull * .24) * w;
      v.sink += .084 * pull * w;
      v.nod -= .115 * hit * w;
      v.blink = max(v.blink, w * hit * gate(t, -.11, -.03, .15, .31));
      break;
    }
    case 'throw': {
      const t = mod(s * .45, 1);
      const pull = gate(t, .24, .53, .57, .67), hit = gate(t, .57, .68, .69, .94);
      reach(v.r, .241, -.143 + pull * .452, .225 - pull * .29 + hit * .118, w);
      v.turn += (pull * .41 - hit * .32) * w;
      v.bow += (hit * .31 - pull * .18) * w;
      v.sink += .078 * hit * w;
      break;
    }
    case 'carry':
    case 'still':
      reach(v.l, -.216, -.211, .294, w);
      reach(v.r, .216, -.211, .294, w);
      break;
  }
}

// A longer celebration keeps one arm engaged between the big accents. The
// other is free for a prop, a counter-swing or a second answer on the beat.
export function celebrate(p, v, s, w) {
  const f = (s * p.rate + p.phase) * 30;
  const t = mod(f, 60), beat = mod(t, 30);
  const shift = 2 * gate(t, 0, 14, 30, 44) - 1;
  const pulse = gate(beat, 1, 9, 14, 28);
  const side = p.o.pr ? -1 : p.side;
  const h = hand(v, side);
  const energy = p.old ? .68 : 1;
  if (p.favourite === 'toast') {
    // The wrist stays vertical while the elbow opens and the free hand answers.
    reach(v.r, .446 + .046 * shift, .134 + .171 * pulse, .189, w);
    reach(v.l, -.443, -.165 + .235 * (1 - pulse), .207, w);
    v.roll += .134 * shift * w;
    v.dx -= .072 * shift * w;
    v.sink += .052 * (1 - pulse) * w;
    v.nod -= .135 * pulse * w;
  } else if (p.favourite === 'spark') {
    reach(v.r, .472 + .106 * shift, .202 - .131 * shift, .14, w);
    v.r.roll = (-.27 + .42 * shift) * w;
    reach(v.l, -.42, -.162 + .174 * pulse, .202, w);
    v.roll += .154 * shift * w;
    v.dx -= .07 * shift * w;
    v.sink += .073 * pulse * w;
    v.glance += .244 * pulse * w;
    v.nod -= .17 * w;
  } else if (p.favourite === 'clap') {
    // Rock and clap side to side. The two hands share a moving contact plane.
    clap(p, v, f, w);
    const y = (.147 + .08 * shift) * w;
    v.l.y += y; v.r.y += y;
    v.roll += .111 * shift * w;
    v.dx -= .072 * shift * w;
    v.turn += .31 * shift * w;
    v.sink += .054 * pulse * w * energy;
  } else if (p.favourite === 'jump') {
    const u = mod(f, p.kid ? 47 : 56) - 11;
    jump(p, v, u, w);
    const raised = (1 - gate(u, -9, -3, 21, 32)) * w;
    reach(h, side * .481, .128 + .134 * pulse, .128, raised);
    v.tilt += .112 * raised * shift;
  } else {
    if (p.favourite === 'cheer') cheer(p, v, f, w);
    else dance(p, v, f, w);
    // Keep an arm clear of the head even at small panel sizes. Alternate
    // hands through the twist and heel kick instead of lowering both at once.
    if (p.favourite === 'cheer') {
      const t = mod(f, 56);
      const answer = 1 - gate(t, 3, 10, 36, 49);
      reach(h, side * .484, .242 + .08 * shift, .1, answer * w);
    } else if (p.style === 0) {
      const arc = 1 - gate(beat, 4, 10, 16, 23);
      reach(h, side * .486, .248 + .082 * shift, .117, arc * w * energy);
    } else if (p.style === 1 || p.style === 2) {
      const x = .444 + .077 * pulse, y = .172 + .143 * pulse;
      reach(v.l, -x, y, .154, (.5 + .5 * shift) * w * energy);
      reach(v.r, x, y, .154, (.5 - .5 * shift) * w * energy);
    }
  }
  // A glance to the next dancer, followed by the chin, then the ribs.
  if (p.mate) {
    const side = p.mate.x > p.x ? 1 : -1;
    const turn = mod(f, 130);
    v.eyeX += side * .81 * gate(turn, 2, 5, 47, 51) * w;
    v.glance += side * .35 * gate(turn, 5, 14, 43, 52) * w;
    v.turn += side * .187 * gate(turn, 9, 21, 39, 54) * w;
  }
  if (w > .5 && beat > 3 && beat < 21) {
    v.expr = 'laugh'; v.mouth = .6 + .37 * pulse;
  }
}
