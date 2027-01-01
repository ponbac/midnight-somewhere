// Lay out the ensemble once. Each walk owns a clear corridor, so a seek directly
// to the middle of a walk is equivalent to playing the entire approach.
import {surfaceAt} from '../kit.js';

function blocked(stage, x, z) {
  if (!stage) return false;
  const surface = surfaceAt(stage, x, z);
  if (surface && (surface.water || surface.h > .19)) return true;
  for (const q of stage.feet) {
    if (q.h > .14 && Math.abs(x - q.x) < q.w + .46 && Math.abs(z - q.z) < q.d + .46) return true;
  }
  return false;
}
const {sin, cos, abs, min, max, hypot, PI} = Math;
export const mod = (x, period) => x - Math.floor(x / period) * period;
export const mix = (a, b, t) => a + (b - a) * t;
export function ramp(x, a, b) {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
export const gate = (x, a, b, c, d) => ramp(x, a, b) * ramp(x, d, c);
const empty = p => !p.o.pl && !p.o.pr;
const drink = p => p.o.pr === 'glass' || p.o.pr === 'cup';
const adult = p => !p.kid && empty(p);

function pair(a, b, kind) {
  a.mate = b;
  b.mate = a;
  a.role = b.role = kind;
  a.cue = b.cue = a.phase * .073;
}

// Keep groups off the silhouettes of soloists and leave aisles between groups.
function block(group, placed, index) {
  const [a, b] = group;
  const span = b ? (a.role === 'toast' ? .92 : a.role === 'hold' ? .94 : 1.135) : 0;
  const x0 = [.15, -2.67, 2.74, -1.03, 4.7, -4.7][index] ?? 0;
  const z0 = [3.98, 1.75, 2.97, 1.19, 1.58, 3.5][index] ?? 2;
  const dz = b ? (a.role === 'toast' ? -.23 : sin(a.phase) * (a.role === 'friends' ? .73 : a.role === 'hold' ? .16 : .43)) : 0;
  let best = Infinity, x, z;
  for (let i = -20; i <= 20; i++) for (let j = 0; j < 13; j++) {
    const cx = i * .29, cz = 1.03 + j * .26;
    let cost = abs(cx - x0) + abs(cz - z0) * 1.25;
    if (cost >= best) continue;
    for (let n = 0; n < group.length; n++) {
      const px = cx + (n - .5) * span, pz = cz + (n - .5) * dz;
      if (pz > 4.32 || blocked(a.stage, px, pz)) cost += 100;
      for (const q of placed) {
        const dx = abs(px - q.gx), d = hypot(dx, pz - q.gz);
        cost += max(0, 1.28 - d) * 35 + max(0, .84 - dx) * 3.36;
      }
    }
    if (cost < best) { best = cost; x = cx; z = cz; }
  }
  for (let i = 0; i < group.length; i++) {
    const p = group[i];
    p.gx = x + (i - .5) * span;
    p.gz = z + (i - .5) * dz;
    placed.push(p);
  }
}

function corridor(p, ps) {
  let best = 0;
  p.dx = p.dz = 0;
  // Sample the candidate against the entire reserved segment of every neighbour.
  for (let n = 0; n < 16; n++) {
    const angle = n * PI / 8 + .09 * sin(p.phase), dx = sin(angle), dz = cos(angle);
    for (let k = 1; k <= 16; k++) {
      const x = p.gx + k * .2 * dx, z = p.gz + k * .2 * dz;
      if (abs(x) > 5.85 || z < 1.26 || z > 4.34 || blocked(p.stage, x, z)) break;
      let clear = true;
      for (const q of ps) if (q !== p) {
        const u = x - q.gx, v = z - q.gz;
        const t = max(0, min(1, (u * q.dx + v * q.dz) / (q.dx ** 2 + q.dz ** 2 || 1)));
        if ((u - t * q.dx) ** 2 + (v - t * q.dz) ** 2 < .87 ** 2) {
          clear = false;
          break;
        }
      }
      if (!clear) break;
      const score = k * (1.1 + .2 * abs(dx) - .12 * dz);
      if (score > best) { best = score; p.dx = x - p.gx; p.dz = z - p.gz; }
    }
  }
  p.distance = hypot(p.dx, p.dz);
  p.walkTime = .32 + p.distance / ((p.kid ? .88 : .94) * p.rate);
  // Whole strides, so that either end can be replayed as a standing pose.
  const length = p.kid ? .52 : .73;
  p.strides = max(1, Math.round(p.distance / (length * p.scale)));
}

// Side-by-side panels share the launch but have their own featured duets.
// The lead is the first reunion after the opening round of greetings.
const direction = {
  tokyo:     {family: 'five', lead: 'hold'},
  seoul:     {family: 'lift', other: 'five', lead: 'five'},
  manila:    {family: 'lift', lead: 'lift', childLeft: true},
  taipei:    {family: 'hold'},
  singapore: {family: 'five', other: 'hug', lead: 'hug'},
  istanbul:  {family: 'lift', other: 'hug', lead: 'hug'},
  nairobi:   {family: 'hold', lead: 'five', childLeft: true},
  athens:    {family: 'hold'},
  capetown:  {family: 'lift', other: 'hold', lead: 'lift', childLeft: true},
  helsinki:  {family: 'five', other: 'hold', lead: 'hold'},
  cairo:     {family: 'hold', mixed: 'friends', childLeft: true},
  stockholm: {family: 'five', lead: 'toast'},
  copenhagen: {lead: 'five'},
  paris:     {family: 'lift', lead: 'hug'},
  london:    {family: 'five', lead: 'toast', childLeft: true},
  lisbon:    {family: 'lift', childLeft: true},
};

export function rehearse(ps) {
  const city = ps[0].o.city, plan = direction[city];
  const variation = Math.floor(ps[0].phase * 53);
  const free = [], placed = [], groups = [];
  const jumpTogether = ps.length > 3 && ps.every(p => p.o.act === 'jump');
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], o = p.o;
    p.index = i;
    p.deck = o.fy ?? (p.fy || 0);
    p.jumpTogether = jumpTogether;
    // Give the instrument its own anchor so both hands can play it. Some
    // stages already supply the instrument as scenery and have empty grips.
    const mounted = o.act === 'guitar' || o.act === 'drum';
    if (mounted && (o.pl === o.act || o.pr === o.act)) {
      const instrument = p.grip[o.pl === o.act ? 'L' : 'R'];
      p.bones.chest.add(instrument);
      if (o.act === 'drum') instrument.position.set(0, -.095, .234);
      else instrument.position.set(-.27, .087, .244);
    }
    p.old = !p.kid && (p.old || o.old || o.age === 'grandparent' || o.age > 60 || /^#(DED7D1|E7E2DC|CFCBC6)/i.test(o.hair));
    p.energy = (p.old ? .5 : p.kid ? 1.2 : .95) * (.93 + .14 * sin(4 * p.phase));
    p.rate = (p.old ? .8 : p.kid ? 1.12 : 1) * (1 + .097 * cos(2 * p.phase));
    p.style = (i + Math.floor(p.phase * 4)) % 4;
    p.side = sin(17 * p.phase) < 0 ? -1 : 1;
    p.dx = p.dz = p.distance = p.walkTime = 0;
    p.strides = 1;
    p.mate = p.left = p.right = null;
    p.cue = p.phase * .073;
    p.role = '';
    if (p.fixed) {
      p.gx = p.fx; p.gz = p.fz;
      placed.push(p);
    } else free.push(p);
  }
  function take(a, b, kind) {
    free.splice(free.indexOf(a), 1);
    if (b) { free.splice(free.indexOf(b), 1); pair(a, b, kind); }
    groups.push(b ? [a, b] : [a]);
  }
  for (const p of placed) {
    if (p.o.act === 'hug') {
      const q = free.find(adult);
      if (q) {
        free.splice(free.indexOf(q), 1);
        pair(p, q, 'hug');
        q.gx = p.gx - Math.sign(p.gx || 1) * .98;
        q.gz = p.gz + .29;
        placed.push(q);
      }
    }
  }
  const drinks = free.filter(drink);
  for (let i = 0; i + 1 < drinks.length; i += 2) take(drinks[i], drinks[i + 1], 'toast');
  const h = free.find(p => p.o.act === 'hug');
  if (h) {
    const other = free.find(q => q !== h && adult(q));
    if (other) take(h, other, 'hug');
  }
  const child = free.find(p => p.kid && empty(p)), parent = free.find(p => adult(p) && !p.old) || free.find(adult);
  if (child && parent) {
    const role = plan?.family ?? (parent.old ? 'hold' : ['lift', 'hold', 'five'][variation % 3]);
    if (plan ? plan.childLeft : variation % 2 === 1) take(child, parent, role);
    else take(parent, child, role);
  }
  while (free.length) {
    const p = free.find(empty) || free[0], q = free.find(v => v !== p && empty(v)) || free.find(v => v !== p);
    const mixed = q && p.kid !== q.kid;
    const greeting = mixed ? (plan?.mixed ?? (plan?.family === 'five' ? 'hold' : 'five')) :
      (plan?.other ?? ['hold', 'five', 'hug'][(p.index + variation) % 3]);
    take(p, q, q && empty(p) && empty(q) ? greeting : 'friends');
  }
  groups.forEach((g, i) => block(g, placed, i));
  const line = ps.filter(p => p.o.act === 'sway').sort((a, b) => a.gx - b.gx);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    if (hypot(a.gx - b.gx, a.gz - b.gz) < 1.1) { a.right = b; b.left = a; }
  }
  // Fold a third voice into a conversation whenever possible.
  const uncast = ps.slice();
  while (uncast.length) {
    const p = uncast.shift(), group = [p];
    uncast.sort((a, b) => hypot(a.gx - p.gx, a.gz - p.gz) - hypot(b.gx - p.gx, b.gz - p.gz));
    if (uncast.includes(p.mate)) group.push(...uncast.splice(uncast.indexOf(p.mate), 1));
    group.push(...uncast.splice(0, (uncast.length + group.length === 4 ? 2 : 3) - group.length));
    for (const q of group) q.voices = group;
  }
  const dancers = ps.filter(p => !p.o.always && !p.left && !p.right &&
    !['drum', 'guitar', 'strike', 'carry', 'still'].includes(p.o.act));
  const priority = p => drink(p) || p.o.act === 'dance' ? 2 : p.o.pr === 'spark' ? -1 :
    p.kid || p.o.act === 'jump' || p.o.pr ? 0 : 1;
  dancers.sort((a, b) => priority(b) - priority(a));
  // Space the quiet phrases evenly. Account for the dancers already in a
  // linked line, and keep enough soloists going to animate half the cast.
  const linked = line.filter(p => p.left || p.right).length;
  const spare = max(0, dancers.length + linked - Math.ceil(ps.length / 2));

  // The reunions after midnight are solos for one pair at a time.
  const duets = ps.filter(p => p.mate && p.index < p.mate.index && p.role !== 'friends' &&
    (p.role !== 'hug' || spare >= 2));
  duets.sort((a, b) => Number(b.role === plan?.lead) - Number(a.role === plan?.lead) || a.phase - b.phase);
  const first = 14.3 + mod(ps[0].phase * 3.71, 6.4);
  duets.forEach((p, i) => { p.encore = p.mate.encore = first + i * 7.24; });

  // One person notices the burst. Their friend watches them, then follows
  // their pointing hand. Keep each reaction independent of the contact cue.
  for (const p of ps) {
    const q = p.mate;
    if (q && p.index > q.index) continue;
    p.points = q ? (empty(p) !== empty(q) ? empty(p) : p.phase > q.phase) :
      p.o.act === 'up' || p.style === 2;
    if (q) q.points = !p.points;
  }
  for (let i = 0; i < dancers.length; i++) {
    const p = dancers[i];
    p.slot = i / dancers.length;
    p.breakShare = min(.244, spare / dancers.length);
    p.lead = i < 2;
    p.favourite = drink(p) ? 'toast' : p.o.pr === 'spark' ? 'spark' : p.lead ? 'dance' :
      p.kid || p.o.act === 'jump' ? 'jump' :
      p.o.act === 'clap' ? 'clap' : p.o.act === 'cheer' || p.style === 1 ? 'cheer' : 'dance';
  }
  for (const p of ps) {
    p.reaction = (p.index + variation) % 3;
    p.lookAtSky = 6.12 + (p.points ? .64 * p.r() : .61 + .71 * p.r());
    p.surprise = .18 + .78 * p.r();
    if (!p.fixed) corridor(p, ps);
    p.delay = abs(p.gx) * .041 + .028 * sin(p.phase);
    p.start = -60 + (4 - p.gz) * 1.45 + p.cue * 1.75;
  }
}

export function position(p, s, quiet) {
  let travel = 0, away = 0, walking = 0;
  if (p.distance > .4 && (quiet || s < p.start + p.walkTime + .74 || s > 180 && !p.lead)) {
    const duration = p.walkTime, cycle = max(19 + p.phase * 1.3, 4 * (duration + .76));
    const t = quiet ? mod(s + p.phase * 2, cycle) - cycle / 2 : s < 0 ?
      mod(s - p.start + cycle / 2, cycle) - cycle / 2 : mod(s - 180.76 - p.phase * .45 + cycle, cycle) - cycle / 2;
    // Out for an errand, a pause, then the return to the same group.
    away = abs(t) > cycle / 4;
    const u = away ? t - Math.sign(t) * cycle / 2 : t;
    // The integral of a trapezoid gives steady steps through the middle.
    const a = min(.32, duration / 2), x = max(0, min(duration, u));
    const progress = x < a ? x * x / (2 * a * (duration - a)) :
      x > duration - a ? 1 - (duration - x) ** 2 / (2 * a * (duration - a)) :
        (x - a / 2) / (duration - a);
    travel = away ? progress : 1 - progress;
    p.pivot = max(0, min(1, 1 + min(u, duration - u) / .72));
    p.leaving = u < 0;
    walking = ramp(p.pivot, 0, 1);
  }
  p.x = p.gx + travel * p.dx;
  p.z = p.gz + travel * p.dz;
  p.fy = p.deck || (p.stage && surfaceAt(p.stage, p.x, p.z)?.h || 0);
  p.walk = walking;
  p.step = (away ? travel : 1 - travel) * p.strides;
  p.heading = Math.atan2(away ? p.dx : -p.dx, away ? p.dz : -p.dz);
  p.air = p.near = p.lift = p.closeX = p.closeZ = 0;
  p.meet = -10;
  if (quiet || !p.mate || s > 180 || p.jumpTogether && s < 12) return;
  if (s >= 9 && (p.encore === undefined || s < p.encore || s - mod(s - p.encore, 35) > 172)) return;
  const u = p.meet = (s < 9 ? s : mod(s - p.encore, 35)) - p.cue;
  p.near = gate(u, 2.15, 3.42, 5.54, 6.62);
  if (!p.near || p.fixed) return;
  const q = p.mate, dx = q.gx - p.gx, dz = q.gz - p.gz, d = hypot(dx, dz);
  // A child's shorter reach needs the same half step for a handhold as for a high five.
  const touch = p.role === 'five' || (p.role === 'hold' && p.kid !== q.kid);
  const target = p.role === 'hug' ? .461 : p.role === 'lift' ? .575 : touch ? .831 : d;
  const approach = (1 - target / d) * (q.fixed ? 1 : .5);
  p.closeX = dx * approach;
  p.closeZ = dz * approach;
  p.x += p.closeX * p.near;
  p.z += p.closeZ * p.near;
  if (p.stage && !p.deck) p.fy = surfaceAt(p.stage, p.x, p.z)?.h || 0;
  if (p.role === 'lift') {
    p.lift = gate(u, 3.47, 4.1, 4.83, 5.49) + .069 * gate(u, 3.9, 4.07, 4.12, 4.36);
    if (p.kid) p.air = .48 * p.lift;
  }
}
