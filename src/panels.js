// The same bottom-left rectangles drive the scissor and the HTML hit targets.
import * as THREE from 'three';
import {app, META, STEP, clamp, smooth} from './app.js';
import {cache, has} from './cache.js';
import {tour} from './director.js';
import {panelDom, retitle} from './hud.js';

const lamp = () => ({c: new THREE.Color(), v: 0});
export const solo = () => ({solo: 1, k: Math.round(app.foc), f: app.foc, w: 1, px: [0, 0, 1, 1], flash: lamp()});
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', e => { app.calm = e.matches; });
const unit = x => clamp(x, 0, 1);
const quintic = u => u ** 3 * (10 + u * (6 * u - 15));
const out = u => 1 - (1 - u) ** 3;

const desktopLead = {2: [.52, .64], 3: [.56, .64], 4: [.5, .6], 5: [.4, .5]};
const phoneLead = {2: [.5, .64], 3: [.46, .57], 4: [.5, .46], 5: [.28, .37]};
const split = (n, featured) => (app.portrait ? phoneLead : desktopLead)[Math.min(n, 5)][featured ? 1 : 0]; // overview and featured

// What the title and the ticket hide of a panel: [{top, from, to}], in CSS px of that panel.
function cover(x, y, w, h) {
  return [app.title, app.ticket].filter(b => b.w && b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > y)
    .map(b => ({top: b.y + b.h - y, from: Math.max(0, b.x - x), to: Math.min(w, b.x + b.w - x)}));
}
function layout() {
  const {vw, vh, portrait, inset, panels, plan} = app;
  const n = panels.length, gap = portrait || vh < 500 ? 2 : 3;
  const left = inset.left, top = inset.top;
  const w = vw - left - inset.right, h = vh - top - (inset.bottom || 108);
  const featured = plan.open != null, fraction = split(n, featured);
  const box = (i, x, y, width, height) => {
    const p = panels[i];
    p.first = i === 0;
    p.open = p.k === plan.open;
    p.w = width * height / (w * h);
    p.px = [(left + x) / vw, (vh - top - y - height) / vh, width / vw, height / vh];
    p.cover = cover(left + x, top + y, width, height);
    p.under = y + height > h - 2 ? (vh - top - h) / vh : 0; // the picture goes on beneath the timetable
    if (p.el && p.gap !== gap) {
      p.gap = gap;
      p.el.style.setProperty('--seam', Math.ceil(gap / 2) + 'px');
    }
  };
  const block = (start, cols, rows, x, y, width, height) => {
    const dx = (width + gap) / cols, dy = (height + gap) / rows;
    for (let i = start; i < n; i++) {
      const col = (i - start) % cols, row = Math.floor((i - start) / cols);
      box(i, x + col * dx, y + row * dy, i === n - 1 && col === 0 ? width : dx - gap, dy - gap);
    }
  };
  if (n === 4 && !featured) return block(0, 2, 2, 0, 0, w, h);
  const edge = Math.round(((portrait ? h : w) - gap) * fraction);
  box(0, 0, 0, portrait ? w : edge, portrait ? edge : h);
  const cols = n >= 5 ? 2 : portrait ? n - 1 : 1;
  const x = portrait ? 0 : edge + gap, y = portrait ? edge + gap : 0;
  block(1, cols, Math.ceil((n - 1) / cols), x, y, w - x, h - y);
}

// ---- one move for every change of the layout ----
// Each picture goes from where it was last shown to its new place, and render.js takes its camera along (p.shown, p.move).
// One of them can be the whole screen at one end: app.join when places come together, app.away when one takes over again.
// The others keep to its edges, so they are pushed in and out instead of appearing.
// In a swap the new lead opens over the whole screen and settles in its place. Behind it the others change theirs unseen.
const TIME = {join: 1.15, away: 1, swap: 1.3, seam: .85}, PAUSE = .28; // the pause lets the lettering leave first
const FULL = [0, 0, 1, 1];
const whole = p => { const [x, y, w, h] = p.px, u = p.under || 0; return [x, y - u, w, h + u]; };
const glide = u => smooth(u ** .78);
function start(kind, top) {
  app.top = top;
  for (const p of app.panels) {
    p.move = {at: app.T, time: TIME[kind], from: p.shown && {...p.shown, rect: [...p.shown.rect], pos: p.shown.pos.clone(), quat: p.shown.quat.clone()}};
    p.move.e = 0;
    if (kind === 'swap' && p.move.from) p.move[p === top ? 'over' : 'under'] = true;
  }
}
function shift(p, q) {
  if (!q || p === q) return [0, 0];
  const a = whole(p), b = whole(q), c = q.at;
  return [0, 1].map(i => a[i] >= b[i] + b[i + 2] - .001 ? c[i] + c[i + 2] - b[i] - b[i + 2] : a[i] + a[i + 2] <= b[i] + .001 ? c[i] - b[i] : 0);
}
function arrange() {
  const {panels, away} = app, q = away?.q ?? app.join;
  for (const p of q ? [q, ...panels.filter(p => p !== q)] : panels) {
    const to = away && p === q ? [...FULL] : whole(p), [dx, dy] = shift(p, q), m = p.move;
    to[0] += dx; to[1] += dy;
    p.at = to;
    if (!m) continue;
    if (m.over || m.under) {
      const u = unit((app.T - m.at) / m.time), late = u > .5, rect = m.from.rect;
      m.e = m.over ? smooth(u) : +late;
      const [a, b, t] = m.over ? late ? [FULL, to, smooth(2 * u - 1)] : [rect, FULL, smooth(2 * u)] : [rect, to, +late];
      p.at = to.map((_, i) => a[i] + (b[i] - a[i]) * t);
      if (u === 1) p.move = null;
      continue;
    }
    m.rest ??= m.from ? m.from.rect.map((v, i) => v - to[i]) : [0, 0, 0, 0];
    const u = unit((app.T - m.at) / m.time);
    m.e = glide(u);
    p.at = to.map((v, i) => v + (1 - m.e) * m.rest[i]);
    if (u === 1 && !away) p.move = null;
  }
  if (!away && !panels.some(p => p.move)) app.join = app.top = null;
}

let opened;
function grid(g, seek, waited = 0) {
  const {panels, plan} = app, one = panels[0], was = one;
  const lead = plan.open ?? g.ks[0];
  const enter = !!one.solo;
  const still = seek || app.calm;
  if (enter) {
    const cut = still || plan.cue.sky || !one.shown;
    if (!cut && waited < PAUSE) { app.pause = waited + app.dt; return; }
    app.panels = g.ks.map(k => ({g, k, f: k, flash: lamp()}));
    app.join = null;
    if (!cut) {
      app.join = app.panels.find(p => p.k === one.k);
      app.join.shown = one.shown;
    }
    panelDom(!cut);
  }
  // Move the existing buttons, so keyboard focus follows a place.
  const P = app.panels;
  const reset = plan.open == null && P.some((p, i) => p.k !== g.ks[i]);
  if (reset || seek) P.sort((a, b) => g.ks.indexOf(a.k) - g.ks.indexOf(b.k));
  const i = P.findIndex(p => p.k === lead);
  if (i > 0) [P[0], P[i]] = [P[i], P[0]];
  if (still) for (const p of P) p.move = null;
  else if (app.join && enter) start('join', app.join);
  else if (!enter && (opened !== plan.open || reset || i > 0)) start(P.length === 4 || reset || i > 0 ? 'swap' : 'seam', plan.open == null ? was : P[0]);
  opened = plan.open;
  app.foc = app.goal = lead;
  layout();
  arrange();
}

// One place takes over the whole screen: the next one if it is here, otherwise the old lead, for an onward trip.
function leave(k, seek, waited) {
  if (!app.away) {
    const q = app.panels.find(p => p.k === k) ?? app.panels[0];
    app.foc = app.goal = q.k;
    if (seek || app.calm || !q.shown) { app.away = app.join = app.top = null; app.panels = [solo()]; panelDom(); return; }
    if (waited < PAUSE) { app.pause = waited + app.dt; return arrange(); }
    app.away = {q, p: solo(), at: app.T, on: k !== q.k};
    start('away', q);
    retitle();
  }
  const {p, at} = app.away;
  if (seek || app.T - at >= TIME.away) {
    app.away = app.join = app.top = null;
    app.panels = [p];
    panelDom(true);
  } else arrange();
}

// Wide shots see past the ends of the set. Slide the unoccupied wing out
// along the tangent before detaching it, so it never blinks into existence.
let wing;
function slide(k, x) {
  const pos = cache.get(k)?.root.position;
  if (!pos) return;
  wing = {pos, home: pos.clone()};
  pos.x -= Math.cos(k * STEP) * x;
  pos.y -= Math.sin(k * STEP) * x;
}

// Up, around and down again. The further the trip, the longer the globe turns.
const UP = .62, TURN = .44, DOWN = .9;
function fly(k) {
  if (app.flight?.to !== k) {
    const from = Math.round(app.foc), a = META[from], b = META[k], rad = Math.PI / 180, up = app.lift;
    const far = Math.acos(clamp(Math.sin(a.lat * rad) * Math.sin(b.lat * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((a.lon - b.lon) * rad), -1, 1));
    app.flight = {from, to: k, elapsed: TURN * up, turn: 0, up, time: 1.15 + 1.05 * Math.min(1, far / 2.4)};
  }
  const f = app.flight, land = TURN + f.time - .12, t0 = TURN * f.up;
  // The story waits for the landing.
  tour.at += app.dt;
  if (app.hold) app.hold.at += app.dt;
  // Keep the stage completely out of sight until the destination is built.
  const t = f.elapsed = Math.min(f.elapsed + app.dt, f.there ? Infinity : land);
  const u = unit((t - TURN) / f.time);
  f.turn = smooth(u);
  app.liftTo = t < land ? 1 : 0;
  app.lift = t < land ? f.up + (1 - f.up) * unit((t - t0) / (UP - t0)) : 1 - unit((t - land) / DOWN);
  if (t >= UP && f.turn >= .5 && has(k)) { app.foc = k; f.there = true; }
  if (t >= land + DOWN) app.flight = null;
}

function iris() {
  const {vw, vh, lift} = app;
  const outer = Math.hypot(vw, vh) * .56;
  const radius = Math.min(vw * .399, vh * .364);
  const r = Math.round(outer + (radius - outer) * smooth(lift));
  const style = document.getElementById('panels').style;
  style.backgroundImage = lift ? 'radial-gradient(circle at 50% 45.9%, transparent ' + r +
    'px, #101a35eb ' + (r + 36) + 'px)' : '';
}

let dragging = false;
function travel(k, p, seek) {
  app.goal = k;
  app.roll = 0;
  p.rolling = null;
  if (wing) { wing.pos.copy(wing.home); wing = null; }
  if (app.calm || seek) {
    p.roll = app.flight = null;
    app.lift = app.liftTo = 0;
    dragging = false;
    if (has(k)) app.foc = k;
    return;
  }
  if (app.drag != null) {
    dragging = true;
    p.roll = app.flight = null;
    app.lift = app.liftTo = 0;
    if (has(Math.floor(app.drag)) && has(Math.ceil(app.drag))) app.foc = app.drag;
    p.rolling = [...new Set([Math.floor(app.foc), Math.ceil(app.foc)])];
    return;
  }
  if (app.flight || Math.abs(k - app.foc) > 1.01 && !dragging) {
    p.roll = null;
    return fly(k);
  }
  if (!has(k)) return;
  if (app.foc === k) { p.roll = null; dragging = false; return; }
  if (p.roll?.to !== k) {
    p.roll = {from: app.foc, to: k, at: app.T, snap: dragging, origin: p.view?.clone()};
  }
  dragging = false;
  const roll = p.roll, sign = Math.sign(k - roll.from);
  const u = unit((app.T - roll.at) / (roll.snap ? .32 : 1.3));
  if (u >= .99999) { app.foc = k; p.roll = null; return; }
  roll.progress = roll.snap ? out(u) : quintic(u);
  app.foc = roll.from + (k - roll.from) * roll.progress;
  const other = k - sign;
  p.rolling = [other, k];
  if (!roll.snap) {
    app.roll = .55 * sign * Math.sin(Math.PI * u);
    if (u < .25) slide(k, 12 * sign * (1 - smooth(u * 4)));
    if (u > .75) slide(other, -12 * sign * smooth(u * 4 - 3));
  }
}

let lastMs;
export function choreograph() {
  const seek = !app.hold && Math.abs(app.ms - lastMs) > 2000;
  lastMs = app.ms;
  const {group, open, solo: dest} = app.plan;
  const waited = app.pause;
  app.pause = 0;
  if (!app.panels[0].solo) {
    if (app.panels[0].g === group) {
      if (app.away) { app.join = app.away.q; app.away = null; start('join', app.join); retitle(); }
      return grid(group, seek);
    }
    leave(dest ?? open ?? group.ks[0], seek, waited);
    if (!app.panels[0].solo) return;
  }
  const p = app.panels[0];
  // A direct seek into an existing group only needs the grid, not a journey
  // from its first place to its featured one.
  const staying = group?.ks.includes(app.foc) && !app.flight;
  const k = staying ? app.foc : group ? open ?? group.ks[0] : dest;
  const leaving = app.lift > 0;
  travel(k, p, seek);
  if (app.flight || leaving) iris();
  p.f = app.foc;
  p.k = Math.round(p.f);
  if (group && !app.flight && !p.rolling && p.f === k && group.ks.every(has)) grid(group, seek, waited);
}
