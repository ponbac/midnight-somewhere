// Shots use seconds on the local event clock. A seek lands on the same frame as live.
import {app, GROUPS, META, nextG, prevG, clamp, secs} from './app.js';

export const OPEN = 8;
export const tour = {at: -Infinity, i: 0, len: 0, p: null};
const score = [
  [-60, 'A'], [-52, 'C'], [-46, 'B'], [-40, 'D'], [-36, 'E'], [-29, 'F'],
  [-24, 'C'], [-18, 'B'], [-12, 'G'], [.18, 'H'], [6, 'F'], [11, 'E'],
  [18.5, 'H', 6], [26.5, 'F'], [32, 'E'], [40, 'F'], [48, 'E'], [56, 'F'],
  [64, 'E'], [72, 'F'], [80, 'A'],
];

function eventShot(s) {
  const [start, card, offset = 0] = score.findLast(([at]) => s >= at) ?? score[0];
  // Hold the opening fan, come in for reactions, then crane out and stay
  // with the last curtain of gold. Both moves are functions of show time.
  const curtain = s >= 11 && s < 32 ? clamp(Math.min(s - 16, 29 - s) / 2.5, 0, 1) : null;
  return {card, age: Math.max(0, s - start + offset), sky: s >= -12 && s < 32, curtain,
    take: Math.max(0, Math.floor((s - 24) / 16))};
}

function event(g, s) {
  const solo = g.ks[0];
  if (META[solo].quiet) return {solo, cue: quiet(s + 60)};
  const cue = eventShot(s);
  if (g.ks.length === 1 || s < -50) return {solo, cue};
  let open = null;
  if (!app.calm) {
    if (s >= -40 && s < -18) open = g.ks[s < -29 ? 0 : 1];
    if (s >= 27 && s < 80) open = g.ks[Math.floor((s - 24) / OPEN) % g.ks.length];
  }
  return {group: g, open, cue};
}

// After a move the camera stays on its endpoint for the rest of the slot.
const duration = {A: 10.5, B: 8, C: 7, E: 10, F: 6.5};
const stories = ['ACF', 'BE', 'AEF', 'CB'];
const length = cards => [...cards].reduce((t, c) => t + duration[c], 0);
const pinned = 'ACFE', loop = length(pinned);
function story(cards, t, take) {
  for (const card of cards) {
    if (t < duration[card]) return {card, age: t, take};
    t -= duration[card];
  }
  return {card: cards.at(-1), age: 12, take};
}
const quiet = t => ({card: t < 18 ? 'A' : 'B', age: t < 18 ? t * .55 : (t - 18) * .5, take: 0});
const mix = (ks, title, cap) => ({ks, title, cap, T: 0});
const pick = (a, i) => a[i % a.length];
const shared = GROUPS.filter(g => g.ks.length > 1);
const celebrations = GROUPS.filter(g => !META[g.ks[0]].quiet);
// One stop per midnight keeps the local clocks distinct in a line-up.
const lineup = (groups, round) => groups.slice(0, 4).map((g, j) => pick(g.ks, round + j));

// A circuit revisits the live frontier, then gives different neighbours a turn.
// Use the actual clock for eligibility, running seconds for the length of a visit.
function nextStop(ms, n, p) {
  const i = tour.i++, round = Math.floor(i / 6), slot = i % 6;
  const ahead = celebrations.filter(g => ms < g.T);
  const parties = celebrations.filter(g => ms >= g.T && ms - g.T < 21600000).reverse();
  // Start at the most recent shared midnight. Walk back through those that
  // have happened, then forward through the rest. The second visit starts
  // halfway around that list, so even the earliest shows get a full circuit.
  const groups = shared.filter(q => q.T <= ms).reverse().concat(shared.filter(q => q.T > ms));
  let g, k;
  if (slot === 0) k = n ? pick(n.ks, round) : pick(META, round * 7).i;
  if (slot === 1) g = pick(groups.filter(q => !q.ks.includes(tour.p?.k)), round);
  if (slot === 2) {
    if (parties.length > 1) g = mix(lineup(parties, round), 'Still celebrating', 'The party carries on in all of these.');
    else g = pick(shared, round + 1);
  }
  if (slot === 3) k = p && round % 2 === 0 ? pick(p.ks, round) : pick(META, round * 11 + 3).i;
  if (slot === 4) {
    if (ahead.length > 1) g = mix(lineup(ahead, round), 'Up next', 'Getting ready for midnight, one after another.');
    else g = pick(shared, round + 3);
  }
  if (slot === 5) g = pick(groups, round + Math.ceil(groups.length / 2));
  if (g && g.ks.join() === tour.p?.g?.ks.join()) {
    const other = shared.filter(q => q.ks.join() !== g.ks.join());
    g = pick(other, round);
  }
  const cards = pick(stories, round + (slot === 3 ? 1 : 0));
  tour.p = {g, k, cards, take: round};
  tour.at = app.T;
  tour.len = g ? OPEN * (1 + Math.min(g.ks.length, 3)) : META[k].quiet ? 32 : length(cards);
}

// The places of the next stop, so that they can be built during this one.
export function upNext(ms) {
  const was = {...tour};
  nextStop(ms, nextG(ms), prevG(ms));
  const {g, k} = tour.p;
  Object.assign(tour, was);
  return g ? g.ks : [k];
}

export function direct(ms) {
  expire();
  const {T, hold} = app, n = nextG(ms), p = prevG(ms);
  if (hold) {
    const k = hold.pick ?? hold.ks[0], t = T - hold.at, s = secs(k, ms);
    const cue = META[k].quiet ? quiet(t) : !hold.group?.title && s >= -60 && s < 91
      ? eventShot(s) : story(pinned, t % loop, Math.floor(t / loop));
    return hold.group ? {group: hold.group, open: k, cue} : {solo: k, cue};
  }
  // Lead in early enough for the longest trip to settle before the first shot.
  const g = n && n.T - ms <= 65000 ? n : p && ms - p.T < 91000 ? p : null;
  if (g) {
    tour.at = -Infinity;
    return event(g, (ms - g.T) / 1000);
  }
  if (!tour.p || T - tour.at >= tour.len || tour.prev !== p) {
    nextStop(ms, n, p);
    tour.prev = p;
  }
  const {g: group, k, cards, take} = tour.p, t = T - tour.at;
  if (!group) return {solo: k, cue: META[k].quiet ? quiet(t) : story(cards, t, take)};
  const slot = Math.floor(t / OPEN) - 1;
  const open = slot < 0 || app.calm ? null : pick(group.ks, slot + take);
  const cue = open == null ? {card: 'B', age: t, take} : {card: slot % 2 ? 'E' : 'F', age: t % OPEN, take};
  return {group, open, cue};
}

// How long a choice lasts, in seconds. app.T stands still while the computer sleeps, so the clock on the wall counts too.
const lasting = s => ({at: app.T, until: app.T + s, ends: Date.now() + s * 1000});
export function expire() {
  if (app.hold && (app.T >= app.hold.until || Date.now() >= app.hold.ends)) live();
}
export function visit(k, o = {}) {
  k = clamp(k, 0, META.length - 1);
  app.hold = {ks: [k], ...lasting(o.long || 100), sticky: o.sticky};
  if (!o.keep) app.replay = null;
}
export function openPanel(p) {
  app.hold = {ks: p.g.ks, group: p.g, pick: p.k, ...lasting(60)};
}
export function live() {
  app.hold = app.replay = null;
  tour.at = -Infinity;
}
export function replay(k) {
  visit(k, {keep: 1});
  app.replay = {k, T: META[k].T - 12000, at: performance.now()};
}
export function nowBig() {
  const k = app.plan.open ?? app.plan.solo ?? app.plan.group.ks[0];
  const s = secs(k);
  return !META[k].quiet && !app.plan.group?.title && s >= -12 && s < 10;
}
