// Automatic quality. Resolution glides inside buffers that keep their size, so a change costs nothing and never shows as a step.
// Shadows and bloom fade out only when the lowest resolution is still too slow.
import {app, clamp, query} from './app.js';
const pinned = query.has('tier') || query.has('grab');
const AIM = 12.5, SLOW = 23;                              // graphics ms to stay under; a frame longer than SLOW missed 60 fps
export const quality = {scale: 1, low: .6, fade: 1, spare: 1};  // share of the full pixel ratio, its floor, strength of shadows and bloom, how many times the pixels would still fit
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
let gl = null, ext = null, open = false, goal = 1, rest = 0, calm = 0, over = 0, trial = 0, patience = 400, blind = 0;
const waiting = [], gpu = [], cpu = [], late = [];
const timer = () => { ext = pinned ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2'); };
export function watch(context) {
  gl = context; timer();
  // A lost graphics context takes the timers with it and leaves the canvas white: hide it until there is a picture again.
  gl.canvas.addEventListener('webglcontextlost', () => { ext = null; open = false; waiting.length = gpu.length = 0; gl.canvas.style.visibility = 'hidden'; });
  gl.canvas.addEventListener('webglcontextrestored', () => { timer(); requestAnimationFrame(() => requestAnimationFrame(() => { gl.canvas.style.visibility = ''; })); });
}
export function begin() {
  if (!ext || waiting.length > 5 || gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)) return;
  const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); waiting.push(q); open = true;
}
export function end() { if (open) gl.endQuery(ext.TIME_ELAPSED_EXT); open = false; }
function collect() {
  while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
    const q = waiting.shift();
    if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) { gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); if (gpu.length > 9) gpu.shift(); blind = 0; }
    gl.deleteQuery(q);
  }
}
const aim = to => { goal = clamp(to, quality.low, 1); rest = 14; calm = 0; };
// raw: ms since the last frame. work: ms of script in it.
export function judge(raw, work) {
  if (pinned || app.T < 1.2 || raw > 400) return;
  if (ext) collect();
  cpu.push(work); if (cpu.length > 15) cpu.shift();
  late.push(raw > SLOW ? 1 : 0); if (late.length > 20) late.shift();
  const missed = late.reduce((a, b) => a + b, 0), script = mid(cpu), timed = ++blind < 40 && gpu.length > 4, load = timed ? mid(gpu) : 0;
  // A graphics chip that saves power is slow on purpose: long graphics times only matter when frames are missed.
  const slow = timed ? load > AIM * 1.06 && missed > 1 || load > 17 : missed > 6 && script < 13;
  calm = missed < 2 && !slow ? calm + 1 : 0;
  quality.spare = timed && calm > 180 && quality.scale === 1 ? AIM * .8 / load : 1;
  if (trial) trial--;
  if (--rest < 0) {
    if (slow) {
      if (trial) patience = Math.min(patience * 2, 7200);
      trial = 0; late.length = 0;
      aim(quality.scale * (timed ? (AIM / load) ** .6 : .93));
    } else if (goal < 1 && timed && load < AIM * .74 && calm > 90) aim(quality.scale * Math.min(1.06, Math.sqrt(AIM * .9 / load)));
    else if (goal < 1 && calm > patience) { aim(quality.scale * 1.05); trial = 90; }
  }
  quality.scale += clamp(goal - quality.scale, -.012, .0025);
  // The last resort, slowly in and slower out. Never for slow script: shadows and bloom are only about 1 ms of it.
  const stuck = slow && quality.scale <= quality.low + .001 && (!timed || load > 17);
  over = clamp(over + (stuck ? 1 : -.25), 0, 240);
  if (over >= 200) app.tier = 4; else if (!over && app.tier === 4 && calm > 600) app.tier = 0;
  quality.fade = app.tier < 4 ? Math.min(1, quality.fade + app.dt) : Math.max(0, quality.fade - app.dt);
}
