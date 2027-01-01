// Shared state. main.js fills in the clock every frame; each module owns the fields named after it.
import {META} from './places/meta.js';
export const R = 60, STEP = .25, SLOT = 15;               // drum radius, angle and width of one place
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const ease = (dt, k) => 1 - Math.exp(-dt * k);     // frame-rate independent smoothing
export const smooth = x => x * x * (3 - 2 * x);
export const query = new URLSearchParams(location.search);
export const app = {
  T: 0, dt: 0, ms: Date.now(),                            // running seconds, frame time, the (rehearsable) wall clock
  vw: 1, vh: 1, portrait: false,
  touch: matchMedia('(pointer:coarse)').matches,
  calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
  tier: 0,                                                // 0 best … 5 lightest, raised when frames are slow
  plan: {solo: 0}, hold: null, replay: null,              // director
  panels: [], foc: 0, goal: 0, lift: 0, liftTo: 0, drag: null, // panels
  pause: 0, join: null, away: null, top: null,            // panels: a change of layout in progress
  halfW: 11, line: .5,
  inset: {top: 0, bottom: 0, left: 0, right: 0},          // CSS px taken by the interface around the picture; hud.js measures, panels.js and camera.js respect it
  // In a split the pictures fill the page from its top edge (inset.top is 0) and the title and the ticket float over them:
  // their boxes in CSS px from the top left, measured by hud.js, w 0 when absent. panels.js turns them into p.cover, in CSS px,
  // for each panel: how much of its top is covered, and between which x of the panel.
  title: {x: 0, y: 0, w: 0, h: 0}, ticket: {x: 0, y: 0, w: 0, h: 0},
};
app.tier = query.has('tier') ? +query.get('tier') : app.touch ? 1 : 0; // ?tier=0 pins a level for measuring
// ---- midnights, in order ----
export const GROUPS = [];
for (const m of META) { const g = GROUPS.at(-1); if (g && g.T === m.T) g.ks.push(m.i); else GROUPS.push({T: m.T, ks: [m.i], i: GROUPS.length}); }
export const nextG = ms => GROUPS.find(g => g.T > ms), prevG = ms => GROUPS.findLast(g => g.T <= ms);
// a place's own time: the real clock, or the replay clock while it is being replayed
export const msOf = (k, ms = app.ms) => app.replay && app.replay.k === k ? app.replay.T + (performance.now() - app.replay.at) : ms;
export const secs = (k, ms = app.ms) => (msOf(k, ms) - META[k].T) / 1000;
// where the line between the years stands, in slots; it crosses a place's middle exactly at its midnight
export function lineAt(ms) {
  const n = nextG(ms), p = prevG(ms);
  if (n && n.T - ms < 1e4) return n.ks[0] - .5 * (n.T - ms) / 1e4;
  if (!p) return -.5;
  const end = p.ks.at(-1) + .5, u = (ms - p.T) / 1e4;
  return u < 1 ? p.ks[0] + (end - p.ks[0]) * u : end;
}
export {META};
