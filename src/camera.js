// The globe has a fixed lens. Stage shots are in the local coordinates of one town.
import * as THREE from 'three';
import {app, clamp, query, secs, smooth} from './app.js';
import {cache} from './cache.js';

const rad = Math.PI / 180;
const unit = u => clamp(u, 0, 1);
const quintic = u => u ** 3 * (10 + u * (6 * u - 15));
const lerp = THREE.MathUtils.lerp;
const fixed = [
  {card: 'A', age: 8}, {card: 'D', age: 4}, {card: 'C', age: 0}, {card: 'E', age: 7},
][query.get('shot')];

export function frame(c, asp, o) {
  const req = Math.max(o.hh, o.hw / asp), d = Math.min(25, Math.max(o.d, req / .3));
  c.aspect = asp;
  c.fov = 2 * Math.atan(req / d) / rad;
  c.position.set(o.x || 0, (o.y ?? 2.1) + req * .36, d);
  c.lookAt(o.lx || 0, req - (o.foot ?? 2.5) + (o.ly || 0), 0);
  c.clearViewOffset();
  return req * asp;
}

// Crown of the landmark in stage coordinates. Aim for the centre of a
// roof, not whichever corner is highest, and include moving pieces too.
const crowns = {
  kiritimati: [-3.6,4.9,-3.8], auckland: [-3,6.8,-5.9], suva: [-1.3,4.8,-4.3],
  sydney: [-3.1,5.2,-4.7], adelaide: [2.6,4.6,-5.8], brisbane: [-3.64,5.96,-3.39],
  darwin: [2.8,7.2,-6], tokyo: [4.1,7,-5.3], seoul: [-2.4,6.7,-2.4],
  eucla: [-2.5,5.6,-3.6], manila: [-3.2,7.1,-5.8], taipei: [2.8,7.2,-4.8],
  singapore: [-2.8,5.35,-5.7], bangkok: [-1.6,6.8,-6], jakarta: [-2.5,7.3,-4.1],
  yangon: [-2.7,7.4,-6.4], dhaka: [2.2,5.5,-5], kathmandu: [2.1,6.3,-6],
  kochi: [-2.57,5.6,-1.39], almaty: [-3.5,6.4,-1.9], kabul: [4,6,-6.6],
  dubai: [2.5,7.1,-5.3], tbilisi: [3.5,5,-4.6], tehran: [2.62,5.4,-4.94],
  istanbul: [3,6.8,-5], nairobi: [-4,6.9,-5.7], athens: [-.6,6,-7.8],
  capetown: [-.87,5.1,-5.58], helsinki: [1.98,6.9,-5.07], cairo: [-2.2,5.5,-7.8],
  stockholm: [4.4,7,-5.2], madrid: [-1.7,7.2,-4.1], copenhagen: [2.8,4.9,-5.5],
  paris: [-.18,5.5,-4.68], rome: [2.6,5.5,-3.7], berlin: [1.37,6.6,-4.74],
  amsterdam: [2.7,4.8,-4.6], edinburgh: [-4.3,6.6,-4.4], london: [3.7,6.9,-4.7],
  reykjavik: [-3.3,7,-5.3], lisbon: [3.5,5.7,-4.5], mindelo: [-3.5,5.8,-3.9],
  pontadelgada: [2.2,6.2,-3.7], nuuk: [3.1,5.5,-6.3], noronha: [2.6,5.6,-6.2],
};

function eye(person) {
  const {root, x, z, dims, bones} = person;
  const height = dims ? dims.head + dims.headH * .5 : 1.36;
  const face = new THREE.Vector3(0, (dims?.headH ?? .54) * .5, 0);
  if (bones?.head) {
    for (let b = bones.head; b && b !== root; b = b.parent) {
      face.applyQuaternion(b.quaternion).add(b.position);
    }
  } else face.y = height;
  // Don't inherit a jump or a large nod when the editor cuts on a gesture.
  face.y = clamp(face.y, height - .08, height + .08);
  face.multiply(root.scale).applyQuaternion(root.quaternion);
  return face.add(new THREE.Vector3(x, (person.fy || 0) - x * x / 120, z));
}

// These customs have their own sight lines. Use the fixed participants as
// anchors so a child jumping in the front row never takes over the shot.
function ceremony({meta: {id}, people}) {
  if (id !== 'tokyo' && id !== 'seoul' && id !== 'edinburgh') return;
  const act = id === 'edinburgh' ? 'sway' : 'strike';
  const players = people.filter(q => q.fixed && q.o?.act === act);
  if (!players.length) return;
  const focus = new THREE.Vector3();
  for (const q of players) { focus.x += q.x; focus.z += q.z; }
  focus.divideScalar(players.length);
  focus.y = 1.33;
  if (id === 'seoul') focus.lerp(new THREE.Vector3(-3.65, 1.46, -1.38), .54);
  if (id === 'tokyo') { focus.x += .35; focus.z += 1; }
  return {id, focus};
}

// Freeze the blocking on entry, including each support's reaction. Prefer an
// unobstructed face near the front, with another at conversational distance.
function subjects(scene, take, gathering) {
  const mark = new THREE.Vector3(...(crowns[scene.meta.id] || [0, 3, -4]));
  const s = secs(scene.meta.i);
  const touring = scene.meta.quiet || s < -62 || s > 180;
  const family = scene.meta.id === 'kabul';
  const cast = scene.people.map(person => {
    const at = eye(person);
    // A long reaction may span the whole walk. Frame the middle of its path,
    // preferring a short path or a dancer who stays at the party.
    const path = touring && !(s > 180 && person.lead && !scene.meta.quiet) ? person.distance : 0;
    if (path > .4) {
      at.x = person.gx + person.dx * .5;
      at.z = person.gz + person.dz * .5;
    }
    return {person, at, path};
  });
  for (const actor of cast) {
    const {at, person} = actor;
    const anchored = scene.meta.quiet && person.fixed && (!family || person.fx > 2);
    const obscured = cast.some(q => q !== actor && q.at.z > at.z && Math.abs(q.at.x - at.x) < .57);
    actor.rank = at.z - .32 * Math.abs(at.x) + 1.05 * Math.cos(person.root.rotation.y)
      + (anchored ? 6 : 0) + (person.kid ? 0 : .38) - (obscured ? 5 : 0)
      - (person.mode === 'walk' || person.walk > .2 ? 1 : 0)
      - (touring ? (actor.path || 0) * 1.7 : gathering ? (person.distance || 0) * .75 : 0);
  }
  cast.sort((a, b) => b.rank - a.rank);
  if (!cast.length) {
    const center = new THREE.Vector3(0, 1.4, 3);
    return {mark, face: center, pair: center, front: center, heads: []};
  }
  // A low portrait lens aimed through the front row can end up inside a
  // nearer actor. Rotate among the front row instead of going behind them.
  const nearest = Math.max(...cast.map(q => q.at.z));
  const candidates = touring ? cast.filter(q => q.rank >= cast[0].rank - 1.15)
    : gathering ? cast : cast.filter(q => q.at.z >= nearest - 1.05);
  const hero = candidates[take % Math.min(3, candidates.length)];
  const distance = q => q === hero ? Infinity : q.at.distanceTo(hero.at) - q.rank * .22;
  const partner = cast.find(q => q.person === hero.person.mate && q.at.distanceTo(hero.at) < 1.6);
  const mate = partner ?? cast.reduce((a, b) => distance(a) < distance(b) ? a : b);
  const pair = hero.at.clone();
  if (mate.at.distanceTo(hero.at) < 1.75) pair.lerp(mate.at, .5);
  const front = new THREE.Vector3(clamp(pair.x, -.45, .45), 1.3, clamp(pair.z, 3, 3.65));
  const crossing = hero.path > .4 ? Math.abs(hero.person.dx) : 0;
  // Reserve the peak of lifts and the hops on a raised platform. Tracking
  // the actual jump here would make the lens bounce along with the actor.
  const heads = cast.map(({person, at}) => {
    const lift = person.role === 'lift' && person.kid;
    const rise = lift ? .54 : person.fy > .3 ? .36 : 0;
    return at.clone().setY(at.y + rise);
  });
  // The tin casting is behind the front row. The first pair flank the table.
  let casting;
  if (scene.meta.id === 'helsinki' && !touring) {
    const fixed = cast.filter(q => q.person.fixed);
    if (fixed.length >= 2) casting = fixed[0].at.clone().lerp(fixed[1].at, .5);
  }
  const side = mark.x < -.5 ? -1 : 1;
  const portal = ['paris', 'berlin', 'lisbon', 'pontadelgada'].includes(scene.meta.id);
  return {mark, face: hero.at, pair, front, heads, crossing, side, casting, portal, family,
    ceremony: ceremony(scene)};
}

const crane = new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(0, 3.6, 17), new THREE.Vector3(0, 4.4, 20), new THREE.Vector3(0, 7, 21));
function pose(card, age, pair, face) {
  const u = duration => unit(age / duration);
  switch (card) {
    case 'A': {
      const t = quintic(u(8));
      return {from: [-3 + 3 * t, 9 - 4 * t, 22 - 3 * t], aim: [0, 2.9 + .3 * t, 0], fov: 34, eyes: .66};
    }
    case 'B': {
      const t = smooth(u(6));
      return {from: [0, 3.5 - .8 * t, 16 - 3 * t], aim: [0, 1.8, 2.5], fov: 31, eyes: .56};
    }
    case 'C': {
      const x = -3.2 + 4.6 * smooth(u(6));
      return {from: [x, 2.2, 15], aim: [x / 2, 1.8, 2], fov: 28, eyes: .55};
    }
    case 'D': {
      const t = smooth(unit((age - 1) / .65));
      return {from: [pair.x, 2.3, pair.z + 9], aim: [pair.x, 1.9, pair.z], fov: 25, eyes: .56 - .075 * t};
    }
    case 'E': {
      const a = (-14 + 26 * quintic(u(7))) * rad;
      return {from: [pair.x + 9 * Math.sin(a), 2.9, pair.z + 9 * Math.cos(a)], aim: [pair.x, 1.4, pair.z], fov: 25, eyes: .49};
    }
    case 'F':
      return {from: [face.x + .45, 1.65, face.z + 6.35 + .65 * (1 - u(5)) ** 3],
        aim: [face.x, face.y - .2, face.z], fov: 22, eyes: .42};
    case 'G':
    case 'H': {
      const t = card === 'G' ? 0 : smooth(u(5.82));
      return {from: crane.getPointAt(t).toArray(), aim: [0, 2.65 + 1.25 * t, 1 - t], fov: 32 + 3 * t, eyes: .64 + .065 * t};
    }
  }
}

// A change of a few pixels as a font settles must not reframe a hold.
// Everything below uses the same design pixels as the scaled interface.
function covers(p, width, height, tolerance, reset) {
  const boxes = p.cover || [];
  if (!reset && p.mask?.length === boxes.length && boxes.every(({top, from, to}, i) => {
    const b = p.mask[i];
    return Math.abs(b.top * height - top) < tolerance && Math.abs(b.from * width - from) < tolerance
      && Math.abs(b.to * width - to) < tolerance;
  })) return;
  p.mask = boxes.map(({top, from, to}) => ({top: top / height, from: from / width, to: to / width}));
}

function clockZone(p, cue) {
  if (p.g.title || p.px[1] + p.px[3] < .999) return 0;
  if (!app.calm && (!cue.sky || p.first && (cue.curtain != null || !'GH'.includes(cue.card)))) return 0;
  const span = Math.min(.38, .3 * app.vh / app.vw);
  let h = .22;
  for (const {px: [x,y,w,height]} of app.panels) {
    if (y + height > .999 && x < .5 + span && x + w > .5 - span) h = Math.min(h, .55 * height);
  }
  return h / p.px[3];
}

function shot(p, k, aspect, cue) {
  const unitSize = Math.max(1, Math.min(app.vw / 1440, app.vh / 810));
  const width = p.px[2] * app.vw / unitSize, height = p.px[3] * app.vh / unitSize;
  const support = !p.solo && !p.first;
  const small = !p.solo && (height < 230 || width < 220);
  const compact = height < 260 || width >= 320 && width <= 450 && height < 390;
  const plaque = !p.solo && compact ? (height < 120 ? 24 : 35) / height : 0;
  let {card, age, take = 0} = cue;
  if (app.calm && !(p.solo && fixed)) { card = 'B'; age = 4; take = 0; }
  const sky = !p.solo && cue.sky && !app.calm && (p.first || p.g.ks.indexOf(k) % 2 === 1);
  if (support || small && !sky) {
    card = small || height < 360 || aspect > 1.6 ? 'F' : 'B';
    age = 5;
    take = k % 2;
  }
  const curtain = !support && !app.calm ? cue.curtain : null;
  // Freeze the cast through the jump and through the entire closing crane.
  const takeId = curtain != null ? 'curtain' : card === 'H' ? 'G' : card;
  const key = [k, takeId, take, support, sky].join('/');
  if (!p.solo) covers(p, width * unitSize, height * unitSize, 6 * unitSize, p.shot !== key);
  const clock = p.solo ? 0 : clockZone(p, cue);
  if (p.shot !== key) {
    p.shot = key;
    p.subjects = subjects(cache.get(k), take, card === 'A');
  }
  const wide = 'AGH'.includes(card), portrait = aspect < .8;
  const panoramic = p.solo && height < 500 && !portrait;
  const tv = p.solo && !portrait && !panoramic ? smooth(unit((width - 1100) / 340)) : 0;
  const {face, pair, front, casting} = p.subjects;
  const wideFocus = !sky && (!portrait || pair.z < 1.5) ? front : pair;
  const atTable = !!casting && ('CDE'.includes(card) || support && !small);
  const single = card === 'F' && p.solo && !portrait;
  const focus = wide ? wideFocus : atTable ? casting : single ? face : pair;
  return {card, age, focus, wideFocus, curtain, atTable, sky, wide, small, support,
    portrait, panoramic, tv, width, height, aspect, plaque, unitSize, clock};
}

// Separate the actors from the landmark with parallax. At the back of the
// stage the sight line through the pair should pass to one side of the crown.
function shoulder(focus, mark, depth, offset) {
  const gap = Math.max(3, focus.z - mark.z);
  return (offset * (depth + gap) - (mark.x - focus.x) * depth) / gap;
}

function reaction(s, p, lens) {
  const {focus, aspect, height, small, support, card, age, sky} = s;
  const {mark, pair, crossing = 0, side} = p.subjects;
  const {from} = lens;
  const push = card === 'F' && !support ? (1 - unit(age / 5)) ** 3 : 0;
  const dolly = card === 'B' && !support ? 1 - smooth(unit(age / 6)) : 0;
  const orbit = card === 'E' ? (from[0] - pair.x) / 9 : card === 'C' ? from[0] / 11 : 0;
  const lead = card === 'F' ? 3.65 + push * .52 : 4.65 + dolly * 1.2;
  const span = small || support
    ? Math.max(1.63, crossing * 1.4 / aspect, Math.min(4.65 / aspect, height * .54 / 26, 4.9))
    : Math.max(2.85 / aspect, Math.min(lead, 8.6 / aspect));
  // Under a wide ticket, sight from lower down to bring more of
  // the skyline into the remaining space above the front row.
  let roof = height < 120 ? .22 : sky && !small ? .23 : .12;
  for (const b of p.mask) if (b.to - b.from > .72) roof = Math.max(roof, b.top - .045);
  const depth = 1.7 + .69 * span;
  const gap = Math.max(3, focus.z - mark.z);
  // Leave the bottom label a clear strip even on a short phone panel.
  lens.eyes = clamp(.77 - 24 / height, .49, .665);
  const x = shoulder(focus, mark, depth, side * span * aspect * .3);
  const y = ((lens.eyes - roof) * span * (depth + gap) - (mark.y - focus.y) * depth) / gap;
  from[0] = focus.x + clamp(x, -depth * .66, depth * .66) + orbit * depth * .7;
  from[1] = clamp(focus.y + y, .5, 1.78);
  from[2] = focus.z + depth;
  return span;
}

function adapt(s, p, lens) {
  const {card, focus, wide, small, aspect, sky, portrait, panoramic} = s;
  const {from, aim} = lens, {pair, face} = p.subjects;
  const release = card === 'H' ? (from[2] - 17) / 4 : 0;
  const rise = card === 'H' ? (from[1] - 3.6) / 3.4 : 0;
  let shortSpan;
  if (s.atTable) {
    // Stay inside the aisle, clear of the two actors nearest the lens.
    const arc = card === 'E' ? (from[0] - pair.x) * .17 : card === 'C' ? from[0] * .12 : 0;
    from[0] = focus.x - .6 + arc;
    from[1] = 1.62;
    from[2] = 2.64;
    lens.eyes = .48;
    shortSpan = Math.max(3.56 / aspect, p.solo ? (card === 'C' ? 4.3 : 3.9) : 3.2);
  } else if (!p.solo && !wide) {
    shortSpan = reaction(s, p, lens);
  } else if (sky) {
    from[0] = focus.x;
    from[1] = small ? .64 + rise * .29 : .85 + rise * .62;
    from[2] = focus.z + (small ? 2.45 + release : 5 + release * 1.8);
    shortSpan = small ? 2.48 + release * .62 : 4.4 + release * 1.35;
  } else if (p.solo && portrait && !wide && p.subjects.family) {
    // Look into the bakery from inside the path of the passers-by.
    from[0] = focus.x - .43;
    from[1] = 1.5;
    from[2] = 3.04 - .25 * smooth(unit(s.age / 6));
    shortSpan = 6.85;
  } else if (p.solo && (portrait || panoramic || card === 'G' || card === 'H')) {
    const reveal = card === 'A' ? (from[2] - 19) / 3 : release;
    const dolly = card === 'B' ? (from[2] - 13) / 3 : 0;
    const push = card === 'F' ? (from[2] - face.z - 6.35) / .65 : 0;
    const depth = wide ? 3.45 + 1.4 * reveal : card === 'F' ? 2.45 + push * .36 : 3.2 + dolly;
    const bearing = card === 'C' ? from[0] / 11 : card === 'E' ? (from[0] - pair.x) / 9 : card === 'A' ? -.13 * reveal : 0;
    const distance = depth * (portrait ? 1 : panoramic ? 1.65 : 2.65 - .53 * s.tv);
    from[0] = focus.x + distance * bearing;
    const lift = card === 'A' ? reveal : rise;
    from[1] = wide ? 1.15 + lift * (portrait ? .75 : 1.6) : card === 'C' || portrait ? .78 : 1.03 + dolly * .4;
    from[2] = focus.z + distance;
    shortSpan = wide ? 6.1 + reveal * 1.52 : card === 'B' ? 5 + 1.35 * dolly
      : card === 'C' ? 5.2 : card === 'F' ? 3.42 + push * .44 : 4.25;
    if (portrait) shortSpan = Math.max(2.83 / aspect, shortSpan + .55);
    if (panoramic) shortSpan *= .91;
  }
  if (s.curtain != null && wide) from[1] = small ? .77 : portrait ? 1.14 : 1.47;
  if (shortSpan) {
    aim[0] = focus.x;
    aim[1] = 1.24;
    aim[2] = focus.z;
  }
  return shortSpan;
}

// The bell frames look across the ropes. The singers need just enough
// distance for the linked line, with the castle rising over their shoulders.
function ceremonyLens(c, p, s) {
  const {id, focus} = p.subjects.ceremony;
  const {aspect, height, wide, support, sky, plaque} = s;
  const t = s.card === 'H' ? smooth(unit(s.age / 5.82)) : 0;
  let span, x, y;
  if (id === 'edinburgh' && p.first && !p.open) {
    const narrow = smooth(unit((1.5 - aspect) / .86));
    const push = s.card === 'F' ? .35 * (1 - (1 - unit(s.age / 5)) ** 3) : 0;
    c.position.set(-1.26 + 1.95 * narrow, 1.1 + .21 * t, 5.8 + .34 * t - push);
    span = clamp(height / 82, 2.45, 4) + .25 * t - push;
    x = .47 + .07 * narrow;
    y = .55 + .025 * t;
  } else if (id === 'seoul' && (sky || app.calm) && (support || wide || app.calm)) {
    c.position.set(-3.34, 3.78, 1.64);
    span = Math.max(6.75, 9.98 / aspect);
    s.landmark = bellTop;
    x = .56;
    y = .68 - .025 * smooth(unit((aspect - .63) / .32));
  } else if (id === 'tokyo' && (sky && wide || app.calm)) {
    c.position.set(-2.2, 3.3 + .52 * t, 7.12 + .48 * t);
    span = Math.max(5.72, 6.95 / aspect) + .52 * t;
    s.chin = 1;
    x = .41;
    y = .59 + .025 * t - (plaque || 68 / height) * .32;
  } else return;
  s.focus = focus;
  const tilt = id === 'seoul' ? .22 : 1;
  c.lookAt(focus.x, lerp(c.position.y, focus.y, tilt), focus.z);
  const d = c.position.distanceTo(focus);
  c.fov = 2 * Math.atan(span / (2 * d)) / rad;
  c.aspect = aspect;
  c.clearViewOffset();
  c.updateMatrixWorld();
  const cy = .5 - projected.copy(focus).project(c).y * .5;
  c.setViewOffset(aspect, 1, (.5 - x) * aspect, cy - Math.min(y, 1 - plaque - .52 / span), aspect, 1);
  return span * aspect * .5;
}

const projected = new THREE.Vector3(), bellTop = new THREE.Vector3(-3.65, 2.8, -1.38);
function stageLens(c, p, s) {
  if (!p.solo && !p.g.title && p.subjects.ceremony) {
    const field = ceremonyLens(c, p, s);
    if (field) return field;
  }
  const {card, age, focus, width, height, aspect, portrait, panoramic, wide, sky, small, support, atTable} = s;
  const {pair, face, mark, crossing = 0, side, portal} = p.subjects;
  const lens = pose(card, age, pair, face);
  const shortSpan = adapt(s, p, lens);
  const {from, aim, fov, eyes} = lens;
  const dz = from[2] - focus.z;
  // Bring the landmark over a shoulder. More parallax is needed on narrow tiles.
  if (wide) {
    const pan = clamp((focus.x - mark.x) / Math.max(4, focus.z - mark.z), -.54, .54);
    const bias = panoramic ? .97 : portrait || small ? .76 : mark.x < 0 || p.solo && width < 1280 ? .8 : .29;
    from[0] += bias * pan * dz;
  } else if (p.solo && !atTable && !(portrait && p.subjects.family)) {
    const swing = card === 'E' ? from[0] - pair.x : card === 'C' ? from[0] - (shortSpan ? focus.x : 0) : 0;
    const field = 2 * dz * aspect * Math.tan(fov * rad / 2);
    const spread = portrait ? (portal ? 1.13 : .85) : panoramic ? 1.4 : Math.min(1.7, field * (side > 0 ? .22 : .154));
    const x = shoulder(focus, mark, dz, spread * side);
    from[0] = focus.x + clamp(x, -dz * .72, dz * .72) + swing * (portrait ? .36 : .55);
    from[1] = portrait ? 1.16 : 1.25 + .22 * (from[1] - 1.65);
  }
  c.position.set(...from);
  c.lookAt(...aim);
  c.aspect = aspect;
  // Frame the people first. For reactions the head's size in CSS pixels sets
  // the limit, even if that means a bust crop on the smallest phone cells.
  const d = c.position.distanceTo(focus);
  let span = 2 * d * Math.tan(fov * rad / 2);
  if (wide) span *= p.solo ? .82 : .68;
  if (shortSpan) span = shortSpan;
  else if (p.solo) {
    span = Math.min(span, (wide ? 16.8 : 13.8) / aspect);
    if (!wide) {
      for (const head of p.subjects.heads) span = Math.max(span, (head.y - focus.y) / .31);
    }
  } else span = Math.min(span, (wide ? 11 : 7.6) / aspect);
  if (wide && p.first && aspect > 2 && height < 360) span = Math.min(span, Math.max(2.4, height / 91));
  c.fov = 2 * Math.atan(span / (2 * d)) / rad;
  c.clearViewOffset();
  c.updateMatrixWorld();

  // An off-axis lens reserves room for the interface without pitching the
  // horizon. Compute from the complete pose every frame, never the last lens.
  const {inset} = app;
  const top = p.solo ? inset.top / (height * s.unitSize) : 0;
  const bottom = p.solo ? (inset.bottom || 108) / (height * s.unitSize) : 0;
  const left = p.solo ? inset.left / s.unitSize : 0, right = p.solo ? inset.right / s.unitSize : 0;
  const release = card === 'H' ? smooth(unit(age / 5.82)) : 0;
  const locked = card === 'G' || card === 'H';
  // Reserve the post-midnight greeting before the count. Otherwise adding
  // a line of type nudges the lens on the very frame that should be locked.
  const reserve = portrait ? .265 : panoramic ? .29 : .35;
  const safeTop = p.solo && (locked || app.calm) ? Math.max(top, reserve) : top;
  const eyeLine = wide || atTable ? eyes : .61 + (eyes - .49) * .6;
  let ty = p.solo ? lerp(safeTop, 1 - bottom, eyeLine) : eyes;
  if (sky && wide) ty = (small ? .56 : .63) + .045 * release;

  let fx = projected.copy(focus).project(c).x * .5 + .5;
  let fy = .5 - projected.y * .5;
  let mx = projected.copy(mark).project(c).x * .5 + .5;
  const my = .5 - projected.y * .5;
  const rightEdge = clamp(1 - (panoramic ? 340 : 318) / width, .54, wide ? .722 : portal ? .59 : .645);
  // How much room do we need above the eyes, and between title and ticket?
  const skyline = sky ? (wide ? .21 : .145) : p.solo && portrait ? safeTop + .014 : p.solo && locked ? .27 : .065;
  const headroom = Math.max(0, fy - my);
  const footroom = (focus.y + .08) / span;
  const maxScale = p.solo ? (portrait || panoramic ? 1.65 : 1.38) : wide ? 1.16 : 1.26;
  const sideRoom = p.solo && !portrait && !atTable ? Math.max((fx - mx) / .277, (mx - fx) / (rightEdge - .2)) : 1;
  const whole = wide || atTable ? (headroom + footroom) / Math.max(.28, 1 - bottom - skyline) : 1;
  let scale = clamp(Math.max(sideRoom, whole, headroom / Math.max(.18, ty - skyline)), 1, maxScale);
  // Tighten the final TV frame after the skyline fit. Even on the high
  // establishing shot, keep a sliver of sky above the tallest spires.
  if (wide && s.tv) {
    const gap = locked ? .245 : .04;
    const limit = Math.max(headroom / (ty - gap), (headroom + footroom) / (1 - bottom - gap));
    scale = Math.max(scale * (1 - .105 * s.tv), limit);
  }
  if (scale !== 1) {
    span *= scale;
    c.fov = 2 * Math.atan(span / (2 * d)) / rad;
    fx = .5 + (fx - .5) / scale;
    fy = .5 + (fy - .5) / scale;
    mx = .5 + (mx - .5) / scale;
  }
  if (wide && (!sky || !small && p.first)) ty = Math.min(ty, 1 - bottom - footroom / scale);
  const target = mark.x > focus.x ? .73 : .27;
  const aimX = p.solo && !portrait ? clamp(target, .5, wide ? rightEdge : .6) : target;
  const margin = p.solo && portrait ? .435 : small || portrait ? .32 : .38;
  let tx = clamp(lerp(fx, aimX - (mx - fx), wide || portrait || small ? .77 : .6), margin, 1 - margin);
  if (p.solo && !portrait && !atTable) {
    tx = clamp(clamp(tx, .47 - mx + fx, rightEdge - mx + fx), .2, .75);
    if (!wide) {
      // Raised platforms and seated children can put a second-row face in the
      // title. Keep this correction fixed for the take, using the entry pose.
      for (const point of p.subjects.heads) {
        const pos = projected.copy(point).project(c);
        const x = .5 + .5 * pos.x + tx - fx;
        const title = safeTop * smooth(unit((.47 - x) / .08)) * smooth(unit((x + .03) / .08));
        const ticket = Math.min(safeTop, .26) * smooth(unit((x - rightEdge) / .06)) * smooth(unit((1.03 - x) / .08));
        const needed = Math.max(title, ticket) + .069 + fy - .5 + .5 * pos.y;
        ty = Math.max(ty, Math.min(.7, 1 - bottom - .075, needed));
      }
    }
  }
  if (p.solo && portrait && !atTable) {
    if (wide) tx = clamp(clamp(tx, .1 - mx + fx, .9 - mx + fx), .28, .72);
    else {
      const offset = projected.copy(face).project(c).x * .5 + .5 - fx;
      const opening = .5 + side * (portal ? .316 : .25);
      tx = clamp(clamp(opening - mx + fx, .366, .634), .172 - offset, .828 - offset);
    }
  }
  if (!p.solo && !wide) tx = .5 - side * (portrait ? .055 : .119);
  if (atTable) tx = portrait ? .48 : .415;
  if (support && crossing > 1.8) tx = .5;
  if (s.plaque) ty = Math.min(ty, 1 - s.plaque - .48 / span);
  c.setViewOffset(aspect, 1, (fx - (left + (width - left - right) * tx) / width) * aspect, fy - ty, aspect, 1);
  return span * aspect * .5 * from[2] / dz;
}

// Keep the optical axis level. Find the smallest lens shift that puts the
// landmark and the front row below the print, using only the parts of the
// picture that the print actually crosses. Leave a little room for hats.
function protect(c, p, s, field) {
  const {focus, aspect, width, height, plaque, clock} = s;
  if (!p.mask?.length && !clock) return field;
  const span = 2 * c.position.distanceTo(focus) * Math.tan(c.fov * rad / 2);
  c.updateMatrixWorld();
  const face = projected.copy(focus).project(c);
  const x = .5 + face.x * .5, y = .5 - face.y * .5;
  const mark = projected.copy(s.landmark || p.subjects.mark).project(c);
  const mx = .5 + mark.x * .5, my = .5 - mark.y * .5;
  let ceiling = 0, roof = .025, shift = 0;
  // A phone title can cover half the height of a panoramic lead. Use
  // the clear strip beside the last letter for the top of the tower.
  if (app.portrait && p.first && height < 260 && aspect > 1.65) {
    for (const b of p.mask) {
      if (b.from < .1 && b.to < .8) shift = clamp(b.to + .09 - mx, 0, .24);
    }
  }
  for (const box of p.mask) {
    if (box.from < x + .24 && box.to > x - .24) ceiling = Math.max(ceiling, box.top);
    if (box.from < mx + shift + .08 && box.to > mx + shift - .08) roof = Math.max(roof, box.top + .032);
  }
  if (clock) {
    // The width of the year is reserved for the whole countdown.
    const [left,,w] = p.px;
    if (s.support && Math.abs(left + mx * w - .5) < .17) roof = Math.max(roof, clock - .12);
    if (left + (x + .28) * w > .29 && left + (x - .28) * w < .71) {
      ceiling = Math.max(ceiling, clock);
    }
  }
  let clearance = .47 / span;
  for (const at of p.subjects.heads) {
    const head = projected.copy(at).project(c);
    const hx = .5 + head.x * .5, rise = y - .5 + head.y * .5;
    if (hx > .02 && hx < .98 && rise > 0 && rise < .25) clearance = Math.max(clearance, rise + .36 / span);
  }
  const label = plaque ? plaque + (width >= 320 && !app.portrait ? 10 : 0) / height : (width < 240 ? 30 : 68) / height;
  const bottom = 1 - label - .025;
  const chin = (s.chin ?? .38) / span;
  const room = Math.max(0, y - my);
  // Only widen the angle when a shift alone would put the eyes in the plaque.
  const scale = clamp(Math.max((room + chin) / Math.max(.15, bottom - roof),
    (clearance + chin) / Math.max(.15, bottom - ceiling)), 1, height < 120 ? 2.4 : 1.65);
  const target = Math.min(bottom - chin / scale, Math.max(y, roof + room / scale, ceiling + clearance / scale));
  if (shift) shift += (mx - x) * (1 - 1 / scale);
  // In a short reaction under the ticket, give the near face the
  // open right side and crop the extras behind the left-hand label.
  if (s.support && height < 310 && width >= 320 && p.mask.some(b => b.to - b.from > .72)) shift = -.15;
  if (!shift && scale === 1 && Math.abs(y - target) < .001) return field;
  const u = (.5 - x) * aspect, v = .5 - y;
  c.fov = 2 * Math.atan(Math.tan(c.fov * rad / 2) * scale) / rad;
  c.setViewOffset(aspect, 1, u - shift * aspect + (c.view.offsetX - u) / scale,
    .5 - target + (c.view.offsetY - v) / scale, aspect, 1);
  return field * scale;
}

function takeLens(c, p, s) {
  const field = stageLens(c, p, s);
  return p.solo ? field : protect(c, p, s, field);
}

// Mix complete poses on the show clock. Never ease from the previous frame.
function blend(c, to, t) {
  c.position.lerp(to.position, t);
  c.quaternion.slerp(to.quaternion, t);
  c.fov = lerp(c.fov, to.fov, t);
  c.view.offsetX = lerp(c.view.offsetX, to.view.offsetX, t);
  c.view.offsetY = lerp(c.view.offsetY, to.view.offsetY, t);
  c.updateProjectionMatrix();
}
const revealLens = new THREE.PerspectiveCamera();
function compose(c, p, k, aspect, cue) {
  if (!cache.has(k)) return;
  const s = shot(p, k, aspect, cue);
  const width = takeLens(c, p, s);
  if (!s.curtain || s.wide) return width;
  const end = takeLens(revealLens, p, {...s, card: 'H', age: 6, focus: s.wideFocus, wide: true, atTable: false});
  const t = quintic(s.curtain);
  blend(c, revealLens, t);
  return lerp(width, end, t);
}

export function soloCamera(cam) {
  const {vw, vh, panels, plan} = app, p = app.away?.p ?? panels[0];
  const x = (app.roll || 0) * .15;
  cam.position.set(x, 4, 19);
  cam.lookAt(x, 4, 0);
  cam.fov = 34;
  cam.aspect = vw / vh;
  cam.updateProjectionMatrix();
  if (!p.solo) return;
  if ((app.pause > 0 || app.flight && !app.flight.there || !app.calm && app.drag != null) && p.view) return;
  p.view ??= cam.clone();
  const k = p.rolling ? app.goal : p.k;
  const cue = fixed || plan.cue;
  app.halfW = compose(p.view, p, k, cam.aspect, cue) || app.halfW;
  const origin = p.roll?.origin;
  if (origin?.view) {
    blend(p.view, origin, 1 - p.roll.progress);
    p.view.position.x += app.roll;
  }
}
export function panelCamera(c, p, asp) {
  return compose(c, p, p.k, asp, app.plan.cue);
}
