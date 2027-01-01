// The loop. Order matters: clock → director → panels → camera → scenes → show → globe → words → draw.
import * as THREE from 'three';
import {app, META, GROUPS, R, STEP, SLOT, clamp, smooth, secs, msOf, nextG, lineAt, query} from './app.js';
import {ready, defOf} from './places/index.js';
import {update as updateSound} from './sound.js';
import {direct, expire, visit, live, tour, upNext} from './director.js';
import {solo, choreograph} from './panels.js';
import {soloCamera, panelCamera} from './camera.js';
import {cache, get, has, prepare, open} from './cache.js';
import {compile, warm} from './warm.js';
import * as gfx from './render.js';
import {lights} from './light.js';
import {globe} from './globe.js';
import {fw, extras, updateShow, showPanel} from './show.js';
import {beam, updateMidnight, midnightPanel} from './midnight.js';
import {words, place, panelDom, placePanels, measure, failed} from './hud.js';
import {now, jump} from './time.js';
import {judge, quality} from './quality.js';
const {wheel, cam, pcam, bg, stage} = gfx;
const light = lights(stage), ball = globe(11.6); stage.add(ball.root); bg.add(ball.twin);
const flash = new THREE.PointLight('#fff', 0, 40, 1.2); flash.position.set(0, 10, -5); stage.add(flash);
// everything that changes between panels, right before each is drawn
function beforePanel(p, r, asp) {
  const k = Math.round(p.f), ks = p.rolling ?? [k];
  const area = q => { const r = q.at ?? q.px; return r[2] * r[3]; };
  const big = (app.tier < 4 || quality.fade > 0 && !query.has('tier')) && (p.solo || (area(p) > .24 &&
    p === app.panels.reduce((a, b) => area(a) >= area(b) ? a : b)));
  for (const q of ks) cache.get(q)?.shadows?.(big);
  wheel.children = [...extras, beam, ...ks.map(q => cache.get(q)?.root).filter(Boolean)]; for (const c of wheel.children) c.parent = wheel;
  wheel.rotation.z = -p.f * STEP; wheel.position.y = -R - (p.solo ? smooth(app.lift) * 17 : 0);
  if (p.solo) pcam.copy(p.view ?? cam); else panelCamera(pcam, p, asp);
  light.panel?.({k, s: secs(k), scene: cache.get(k), big});
  flash.position.set(p.flash.x ?? 0, p.flash.y ?? 8, -5);
  flash.color.copy(p.flash.c); flash.intensity = p.flash.v * (app.calm ? 15 : 42);
  light.sun.shadow.intensity = big ? quality.fade : 0; r.shadowMap.needsUpdate = big;
  midnightPanel(p, k); showPanel(p, k, p.px[3] * app.vh * r.getPixelRatio() / (2 * Math.tan(pcam.fov * Math.PI / 360)));
}
try { gfx.start(document.getElementById('gl'), beforePanel); } catch (e) { console.warn(e); failed(); }
const resize = () => { gfx.size(); measure(); }; addEventListener('resize', resize);
// Drag the stage. A swipe goes to the next place, a long drag further; a small or interrupted one changes nothing.
{ const c = document.getElementById('gl'); let from = null;
  c.addEventListener('pointerdown', e => { if (!app.panels[0]?.solo || app.lift > .1 || !e.isPrimary) return; from = {x: e.clientX, foc: app.foc, hold: app.hold, replay: app.replay, moved: false}; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    const dx = from && e.clientX - from.x; if (!from || !from.moved && Math.abs(dx) <= 6) return;
    from.moved = true; app.drag = clamp(from.foc + dx / app.vw * app.halfW * 2 / SLOT, 0, META.length - 1); visit(Math.round(app.drag));
  });
  const up = (e, done) => {
    if (from?.moved) {
      const dx = e.clientX - from.x, start = Math.round(from.foc), to = Math.round(app.drag);
      if (done && Math.abs(dx) > Math.min(60, app.vw * .12)) visit(to === start ? start + Math.sign(dx) : to);
      else { app.hold = from.hold; app.replay = from.replay; }
    }
    from = app.drag = null;
  };
  c.addEventListener('pointerup', e => up(e, true)); c.addEventListener('pointercancel', e => up(e, false)); }
let last = performance.now(), work = 0, wordsAt = 0, seen = 0;
const stop = {i: -1, ks: []};
function updateHud(k, split = false) {
  words();
  k ??= app.goal; // Without WebGL, words() chooses the place.
  const meta = META[k];
  updateSound({k, s: secs(k), quiet: meta.quiet, split, meta, def: defOf(meta.id)});
}
function tick() {
  const f = performance.now(), raw = (f - last) / 1000; last = f;
  judge(raw * 1000, work);
  const dt = app.dt = Math.min(raw, .1); app.T += dt; const ms = app.ms = now(), plan = app.plan = direct(ms);
  const due = plan.group ? plan.group.ks : [plan.solo], n = nextG(ms), one = app.panels[0].solo;
  // Then the neighbours, the next midnight and the next stop of the tour.
  if (stop.i !== tour.i) { stop.i = tour.i; stop.ks = upNext(ms); }
  const ahead = [Math.round(app.foc) + 1, Math.round(app.foc) - 1].filter(k => one && META[k]);
  if (n && n.T - ms < 3e5) ahead.push(...n.ks);
  if (Math.abs(ms - seen) > 2000) { due.forEach(get); wordsAt = 0; } // a tab waking up: the right picture at once
  seen = ms;
  prepare(due, [...ahead, ...stop.ks]); choreograph(); placePanels();
  // Only what is drawn moves. A pose depends on the clock alone, so the others are never behind.
  for (const p of app.panels) for (const k of p.solo ? p.rolling ?? [Math.round(p.f)] : [p.k]) if (has(k)) get(k).update(msOf(k), app.T, dt);
  soloCamera(cam);
  const burst = updateShow(); updateMidnight();
  const e = smooth(app.lift), split = !app.panels[0].solo, k = place();
  ball.update(app.skyMs, META[k], e, split, gfx.dpr());
  if (f - wordsAt > 90) { wordsAt = f; updateHud(k, split); }
  if (gfx.renderer) gfx.draw();
  work = performance.now() - f;
}
await ready;
const requested = META.find(m => m.id === query.get('city'));
if (requested) visit(requested.i);
{ app.ms = now(); app.plan = direct(app.ms); app.foc = app.goal = app.plan.solo ?? app.plan.group.ks[0]; app.panels = [solo()]; app.line = lineAt(app.ms) > app.foc ? -1 : 2; }
resize();
if (gfx.renderer) {
  compile(beam, ...extras);
  await open(app.goal);
  for (const part of [bg, beam, ...extras]) warm(part);
}
seen = app.ms;
window.__m = {app, tour, jump, visit, live, GROUPS, META, cache, gfx, get s() { return {...app, T: app.T, fw, took: [...cache].map(([k, d]) => [META[k].id, Math.round(d.took)])}; }};
if (gfx.renderer) gfx.renderer.setAnimationLoop(tick); else setInterval(() => { app.ms = now(); expire(); updateHud(); }, 500);
document.body.classList.add('on');
sessionStorage.removeItem('retry');
