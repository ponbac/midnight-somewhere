// Scenes are built ahead in slices of a few ms, put on the graphics card, and kept for a while.
import {META, STEP, R, app, msOf} from './app.js';
import {dioramaSteps} from './diorama.js';
import {defOf} from './places/index.js';
import {warm, compiled} from './warm.js';
import * as gfx from './render.js';

export const cache = new Map();                    // only finished scenes
const keep = app.touch ? 9 : 14;
const plain = {ground: '#4A5A8A', people: [{}, {}, {kid: 1}]};
const jobs = new Map();                            // half-built ones
let queue = [], want = new Set(), stamp = 0, waiting = false;
export const has = k => cache.has(k);

function* steps(k) {
  let d;
  try { d = yield* dioramaSteps(META[k], defOf(META[k].id)); }
  catch (e) { console.error('scene failed', META[k].id, e); d = yield* dioramaSteps(META[k], plain); }
  const a = k * STEP;
  d.root.position.set(-R * Math.sin(a), R * Math.cos(a), 0);
  d.root.rotation.z = a;
  yield;
  yield* upload(d);
  return d;
}

function* upload(d) {
  const [set, ...parts] = d.root.children;
  d.update(msOf(d.meta.i), app.T, 0); // the cast works out its paths and takes its first pose
  yield;
  d.root.updateMatrixWorld(true);
  while (!compiled && gfx.renderer) yield 'wait';
  for (const part of [...set.children, ...parts]) {
    warm(part);
    yield;
  }
}

// Continue with the first missing scene until the time is up. Returns whether work remains.
function work(until) {
  for (;;) {
    const k = queue.find(k => !cache.has(k));
    if (k == null) return false;
    if (!jobs.has(k)) jobs.set(k, {steps: steps(k), took: 0});
    const job = jobs.get(k), t = performance.now(), r = job.steps.next(), end = performance.now();
    job.took += end - t;
    if (r.done) finish(k, r.value, job.took);
    else if (r.value === 'wait' && until < Infinity) return true;
    if (end >= until) return true;
  }
}
function finish(k, d, took) {
  jobs.delete(k);
  d.took = took;
  d.used = ++stamp;
  cache.set(k, d);
  if (cache.size <= keep) return;
  const [old] = [...cache].filter(([q]) => q !== k && !want.has(q)).sort((a, b) => a[1].used - b[1].used);
  if (old) { cache.delete(old[0]); old[1].dispose(); }
}

// The spare time between two frames. Browsers without it get a short turn of their own.
const spare = window.requestIdleCallback ?? (f => setTimeout(() => {
  const end = performance.now() + 4;
  f({timeRemaining: () => end - performance.now()});
}, 8));
function idle(deadline) {
  waiting = false;
  if (!document.hidden && work(performance.now() + deadline.timeRemaining() - 3)) rest();
}
function rest() {
  if (waiting) return;
  waiting = true;
  spare(idle, {timeout: 400});
}

// A scene that has to be there now. Finishes the job that was already started for it.
export function get(k) {
  let d = cache.get(k);
  if (!d) {
    queue = [k];
    work(Infinity);
    d = cache.get(k);
  }
  d.used = ++stamp;
  return d;
}

// `now`: places the story is waiting for, worked on in every frame.
// `ahead`: what probably comes next, in the spare time only.
export function prepare(now, ahead) {
  want = new Set([...new Set([...now, ...ahead])].slice(0, keep));
  queue = [...want];
  for (const k of jobs.keys()) if (!want.has(k)) jobs.delete(k);
  if (now.some(k => !cache.has(k))) work(performance.now() + 4);
  if (queue.some(k => !cache.has(k))) rest();
}

// Behind the start screen: same slices, but nothing else to do, so its clock keeps running.
export async function open(k) {
  queue = [k];
  while (work(performance.now() + 12)) await new Promise(r => setTimeout(r));
}
