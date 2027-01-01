import {app} from '../app.js';
import {gate, mix, mod, position, ramp, rehearse} from './crowd.js';
import {act, awe, clap, cheer, celebrate, idle, jump, newPose, reach, talk, walk} from './poses.js';
import {partners, line} from './partners.js';
import {rig} from './joints.js';

const {sin, max} = Math;
const v = newPose();

function countdown(p, s, w) {
  const lag = sin(p.phase * 17) * mix(.109, .021, ramp(s, -9, -2));
  const beat = mod(s - lag + .25, 1);
  const call = gate(beat, .141, .25, .389, .58);
  const pump = gate(beat, .036, .239, .36, .74);
  const depth = gate(beat, .46, .74, .82, 1);
  const late = ramp(s, -7, -2);
  const switchAt = p.o.pr || p.o.pl ? -10 : p.style % 2 ? -3.4 : -7.5;
  const fists = ramp(s, switchAt - .22, switchAt + .15);
  if (fists < 1) clap(p, v, beat * 30, w * (1 - fists));
  const lift = (.122 + late * .182) * pump * (p.old ? .62 : 1);
  reach(v.r, .414, -.085 + lift, .204, w * fists);
  reach(v.l, -.397, -.109 + lift * (p.style ? .92 : .24), .192, w * fists);
  v.sink += .061 * depth * p.energy * w;
  v.bow += .112 * depth * w;
  v.eyeY += .73 * w;
  v.nod -= (.16 + .061 * pump) * w;
  if (w > .22) { v.expr = 'talk'; v.mouth = call * w; }
}

function party(p, s, action) {
  const greet = gate(p.meet, 1, 2, 6, 6.85);
  const entry = p.jumpTogether ? ramp(s, 10, 10.83) : ramp(s, 8.45, 9.84);
  const w = entry * (1 - greet) * (1 - p.walk);
  if (p.left || p.right) {
    line(p, v, s, w);
    act(p, v, action, s, w);
    return;
  }
  // Stagger the accents round the cast. During the first three minutes
  // three quarters play an active phrase while the others show a local custom.
  const relaxed = ramp(s, 180, 187);
  const slot = mod(s / 14 + (p.slot || 0), 1);
  const off = p.breakShare || 0;
  const energetic = off ? mix(gate(slot, 0, .055, 1 - off, 1.055 - off), 1, v.cover) : 1;
  const quietBeat = p.lead ? 1 : gate(slot, 0, .06, .16, .21);
  const favourite = p.favourite ? mix(energetic, quietBeat, relaxed) * ramp(s, 9.94, 12.57) : 0;
  const rest = !p.lead && p.favourite ? relaxed * gate(slot, .22, .29, .72, .79) : 0;
  if (rest > 0) talk(p, v, s, rest * w);
  act(p, v, action, s, w * (1 - favourite) * (1 - rest));
  if (favourite) celebrate(p, v, s, w * favourite);
  if (greet > 0) partners(p, v, true);
}

function direct(p, s, quiet) {
  const o = p.o, own = o.act || 'chat';
  const musician = own === 'drum' || own === 'guitar';
  if (!quiet && (musician || o.always || own === 'strike')) {
    if (p.left || p.right) line(p, v, s, 1);
    const first = p.stage?.bell?.from ?? -1800;
    const ready = own === 'strike' && o.pre && o.pre !== own ? ramp(s, first - 3.8, first - 2.4) : 1;
    if (ready < 1) act(p, v, o.pre, s, 1 - ready);
    act(p, v, own, s, ready);
    return;
  }
  if (quiet || s < -10) {
    const pre = o.pre || (quiet && o.act) || (o.pr === 'phone' ? 'phone' : 'chat');
    const t = mod(s + p.phase, 14);
    const watch = quiet ? 0 : gate(t, 6.4, 7.3, 10.7, 11.6) * ramp(s, -46, -49);
    const intent = quiet ? 0 : ramp(s, -49, -47);
    if (watch) awe(p, v, (t - 6.4) * .538, watch, false);
    act(p, v, pre, s, (1 - p.walk) * (1 - watch) * (1 - intent));
    if (!quiet && s >= -49) {
      const a = gate(s - p.cue, -44, -43, -39, -37);
      const b = gate(s - p.cue, -26, -24, -23, -21);
      const c = gate(s - p.gx * .25, -19, -17, -15, -13);
      talk(p, v, s, intent * (1 - max(a, b, c)) * ramp(s, -10, -11.3));
      if (a) awe(p, v, (s + 44 - p.cue) * .4, a, p.points);
      if (b) act(p, v, o.pr === 'spark' ? 'spark' : 'wave', s, b);
      if (c) clap(p, v, s * 30 + p.gx, c);
      v.eyeY += gate(s, -13, -11, -10.52, -10);
      v.nod -= .135 * gate(s, -12.8, -11, -10.52, -10);
    }
    return;
  }
  const f = (s - p.delay) * 30;
  if (f < 62) {
    const burst = gate(f, -15, -8, 24, 43);
    countdown(p, s, ramp(s, -10, -9.48) * (1 - ramp(f, -15, -8)));
    const takeOff = p.kid || own === 'jump' || (!o.pr && p.style === 2);
    if (burst) jump(p, v, f, burst, takeOff);
    if (f > 19) {
      const after = gate(f, 19, 34, 41, 62);
      if (p.style === 3 && !o.pr) clap(p, v, f - 23, after);
      else cheer(p, v, (f - 19) * p.rate + p.phase, after);
    }
  }
  if (p.jumpTogether && s > 1 && s < 10) {
    // First leap on zero, six answering waves, then catch a breath.
    const follow = (s - p.delay) * 30;
    if (follow >= 34) jump(p, v, mod(follow + 11, 45) - 11, gate(follow, 34, 39, 288, 298));
    return;
  }
  if (s > 1 && s < 7.65) {
    if (p.mate) {
      if (p.role === 'friends' && o.pr !== 'grapes') act(p, v, own, s, gate(s, 1.8, 2.71, 5.48, 6.67));
      partners(p, v);
    } else if (own === 'throw') act(p, v, own, s, gate(s, 1, 1.25, 5.57, 6.95));
    else if (o.pr !== 'grapes') act(p, v, own, s, gate(s, 1.65, 2.44, 5.57, 6.95));
  }
  if (s > 6 && s < 10.3) {
    const t = s - p.lookAtSky;
    if (p.mate && !p.points) {
      const side = p.mate.x > p.x ? 1 : -1;
      const glance = gate(t, -1.02, -.68, -.17, .24) * ramp(s, 6, 6.48);
      v.eyeX = mix(v.eyeX, side * .86, glance);
      v.glance += side * .42 * glance;
      v.nod += (p.mate.kid - p.kid) * .25 * glance;
      if (glance > .32) { v.expr = 'laugh'; v.mouth = .63 * glance; }
    }
    if (t > 0) awe(p, v, t, 1, p.points);
    if (p.mate) {
      // The first witness blinks in the flash, the second on the way back.
      const flash = t - (p.points ? .59 : 1.53) - p.surprise * .51;
      v.blink = mix(v.blink, gate(flash, 0, .053, .104, .19), gate(s, 6, 6.33, 9.91, 10.3));
    }
  }
  // The Madrid cast keeps time with the clock even after the dances start.
  const grapes = o.pr === 'grapes' && s < (p.stage?.bell?.to ?? 35) + 1;
  if (s > 8.45) party(p, s, grapes ? 'chat' : own);
  if (grapes && s > .2) act(p, v, 'eat', s, ramp(s, .2, .47));
}

function props(p) {
  const o = p.o;
  if (o.pl === 'tray' || o.pr === 'tray' || o.pl === 'fruit' || o.pr === 'fruit') {
    reach(v.l, -.192, -.195, .324);
    reach(v.r, .192, -.195, .324);
  }
  if (o.pl === 'bowl') reach(v.l, -.143, -.197, .312);
  if (o.pr === 'bowl') reach(v.r, .143, -.197, .312);
  if (o.pr === 'bag') reach(v.r, .366, -.336, .06);
  if (o.pr === 'glass' || o.pr === 'cup' || o.pr === 'phone' || o.pr === 'horn' || o.pr === 'spark') {
    v.r.y = max(v.r.y, -.223);
    v.r.z = max(v.r.z, .19);
    v.r.x = max(v.r.x, o.pr === 'cup' || o.pr === 'horn' ? .08 : .226);
    if (o.pr === 'glass' || o.pr === 'cup') v.r.roll = v.r.pitch = 0;
  }
}

// No elapsed-time state. A seek, tab waking up, and uninterrupted playback all
// sample the same pose. First place everyone, then solve shared contacts.
export function live(ps, s, t, dt, cfg) {
  if (!ps.length) return;
  const quiet = !!cfg?.quiet;
  if (!ps[0].voices) rehearse(ps);
  // Keep the large leading panel at full speed. In the small ones sample
  // at 30 Hz, with neighbouring cities half a frame apart. Rounding the
  // clock itself keeps pairs in sync and seeking deterministic.
  if (app.panels.length >= 4 && cfg?.i != null && app.panels[0].k !== cfg.i) {
    const offset = (cfg.i & 1) * .5;
    const frame = Math.floor(s * 30 + offset) - offset;
    if (frame === ps[0].sampleFrame) return;
    ps[0].sampleFrame = frame;
    s = frame / 30;
  } else ps[0].sampleFrame = null;
  v.cover = 0;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    position(p, s, quiet);
    // A couple stepping out to hug cues the others to pick up the beat.
    if (p.role === 'hug') v.cover = max(v.cover, gate(p.meet, .47, 1, 6.85, 7.42));
  }
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    if (p.resting(s, quiet, v.cover, perform)) continue;
    perform(p, s, quiet);
  }
}
function perform(p, s, quiet, cover = v.cover) {
  v.cover = cover;
  idle(p, v, s);
  direct(p, s, quiet);
  if (p.walk) walk(p, v);
  if (p.o.pr || p.o.pl) props(p);
  rig(p, v, s, quiet);
}
