// The score runs on each place's wall clock. Only sound depends on the previous frame.
import * as THREE from 'three';
import {app, META, R, STEP, clamp, secs} from './app.js';
import {pcam, wheel} from './render.js';
import {cache} from './cache.js';
import {globeFrame, splitOpening, screenScale} from './globe.js';
import {colours, fireworks, confetti} from './fireworks.js';
import * as snd from './sound.js';

const {sin, cos, exp, min, max, abs} = Math;
export const fw = fireworks();
const paper = confetti(), stage = new THREE.Group();
stage.add(fw.pts, paper.pts);
wheel.add(stage);
export const extras = [stage];
const warm = new THREE.Color(0xffefd7);

// Each stop has a gold thread and two local colours. The same phrase changes
// character when the director cuts to a different midnight.
const themes = [
  ['gold','ice','rose'], ['gold','teal','fire'], ['gold','violet','ice'],
  ['gold','rose','teal'], ['gold','coral','violet'], ['gold','teal','ice'],
];
// Break time, shell, horizontal position (-1 to 1), diameter scale, colour.
// The lead plays the melody. The smaller panels answer it in canon.
const score = [
  // Wide opening, then a second wave moving inward.
  [0, 'chrysanthemum', -1, 1.12, 0],
  [0, 'chrysanthemum', .87, .92, 1],
  [0, 'peony', -.36, .68, 2],
  [0, 'peony', .32, .54, 0],
  [0, 'mine', 0, .48, 0],
  [.48, 'mine', -.8, .52, 1],
  [.72, 'mine', .8, .48, 2],
  [1.01, 'glitter', -.8, .81, 1],
  [1.42, 'peony', .69, .89, 2],
  [1.65, 'palm', .1, .74, 0],
  [2.06, 'peony', 1, .61, 0],
  [2.26, 'chrysanthemum', -1, 1.04, 2],

  // Call and response across the landmark.
  [2.8, 'peony', .97, .68, 1],
  [3.19, 'peony', -.38, .56, 1],
  [3.61, 'chrysanthemum', .48, 1.08, 0],
  [3.96, 'glitter', -.26, .65, 1],
  [4.08, 'strobe', -.92, .86, 2],
  [4.69, 'peony', .94, .64, 2],
  [5.26, 'glitter', -.57, .9, 0],
  [5.65, 'peony', .45, .73, 1],
  [5.86, 'peony', .86, .58, 2],
  [6.11, 'chrysanthemum', .97, .99, 1],
  [6.4, 'peony', -.97, .62, 1],
  [6.94, 'palm', -.21, 1, 0],
  [7.25, 'peony', -.8, .68, 0],
  [7.6, 'peony', .63, .67, 2],
  [7.92, 'glitter', -.95, .88, 2],
  [8.52, 'strobe', .92, .77, 0],
  [8.78, 'chrysanthemum', -.15, .81, 2],
  [9.07, 'peony', .25, .48, 0],

  // Leave the feature outline empty inside, with two smaller companions.
  [9.56, 'ring', -.72, 1.15, 1],
  [9.86, 'glitter', .72, .68, 0],
  [10.14, 'peony', .9, .69, 2],
  [10.63, 'palm', .32, .72, 0],
  [11.11, 'chrysanthemum', -.97, 1, 2],
  [11.42, 'peony', -.44, .6, 1],
  [11.65, 'crossette', .75, .91, 1],
  [12.13, 'peony', -.28, .54, 1],
  [12.74, 'glitter', .93, .97, 0],
  [12.91, 'peony', -.96, .65, 0],
  [13.1, 'peony', -.7, .82, 2],
  [13.62, 'peony', .4, .62, 2],

  // Tightening pairs, fans and a three-level curtain of gold.
  [14, 'crackle', -.94, .89, 1],
  [14.37, 'crackle', .86, .86, 1],
  [14.58, 'glitter', .16, .69, 2],
  [14.86, 'chrysanthemum', -.4, 1.03, 0],
  [15.32, 'peony', .52, .68, 2],
  [15.6, 'glitter', -.96, .91, 2],
  [15.92, 'glitter', .96, .91, 2],
  [16.4, 'peony', .04, .6, 0],
  [16.8, 'palm', -.72, .87, 0],
  [17.02, 'palm', .72, .87, 0],
  [17.56, 'peony', -.98, .83, 1],
  [18.06, 'chrysanthemum', .56, 1.12, 1],
  [18.34, 'chrysanthemum', -.62, 1, 2],
  [18.64, 'mine', -1, .61, 2],
  [18.77, 'peony', 0, .66, 0],
  [18.82, 'mine', 0, .54, 0],
  [19, 'mine', 1, .61, 1],
  [19.42, 'peony', .92, .78, 2],
  [19.64, 'peony', -.92, .78, 2],
  [20, 'willow', -.5, 1.18, 0],
  [20.28, 'willow', .56, 1.12, 0],
  [20.66, 'peony', .86, .73, 2],
  [20.82, 'mine', -.92, .63, 1],
  [21, 'mine', 0, .66, 0],
  [21.09, 'peony', -.14, .75, 1],
  [21.18, 'mine', .92, .63, 2],
  [21.64, 'chrysanthemum', -.93, 1.02, 1],
  [21.92, 'chrysanthemum', .92, 1.02, 2],
  [22.42, 'glitter', -.36, .76, 0],
  [22.63, 'glitter', .32, .74, 0],
  [23.36, 'peony', -1, .71, 2],
  [23.61, 'chrysanthemum', -.45, 1.16, 0],
  [23.68, 'chrysanthemum', .73, 1.09, 0],
  [24, 'palm', -.96, .91, 0],
  [24.38, 'glitter', .16, 1.13, 0],
  [24.54, 'peony', .97, .72, 1],
];
// The long willow and palm tails carry the shorter breaks in each phrase.
const waves = ['chrysanthemum','willow','ring','peony','crossette','glitter','heart','chrysanthemum','palm','peony'];
const singles = ['peony','chrysanthemum','palm','ring','glitter','willow','heart','crossette','peony'];
const replies = ['chrysanthemum','peony','glitter','ring','chrysanthemum','heart','palm'];
function cue(k, i, at, type, side, size, ink) {
  return {at, type, side, size, pal: colours[ink], seed: k * 5.34 + i * 2.4,
    x: 0, y: 8, z: -13, px: 0, radius: 0, placed: false,
    u: .5, v: .5, w: 0, h: 0, shot: null, inset: 0,
    anchor: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3()};
}
const shows = META.map(({i:k,fw}) => {
  const theme = themes[k%themes.length];
  const opening = score.map(([t,type,side,size,ink],i) => {
    if (type === 'ring' && k % 2) type = 'heart';
    return cue(k, i, t, type, k % 2 ? side : -side, size * (fw < .35 ? .74 : 1), theme[ink]);
  });
  const party = Array.from({length:13}, (_,i) => cue(k,i,-1));
  return {opening, party, theme, calm: cue(k,0,4,'ring',1,.84,'gold'),
    active: new Array(score.length), count: 0, last: NaN, s: 0, clear: true};
});

function queue(show, p, q, i, audible) {
  const age = show.s - q.at, mine = q.type === 'mine';
  const launch = mine ? q.at : q.at - 1.15;
  const life = mine ? 1.6 : q.type === 'willow' ? 5.2 : 3.2;
  if (show.s < launch || age >= life) { q.placed = false; return; }
  show.active[show.count++] = q;
  if (audible) {
    const pan = clamp(2*(p.px[0] + p.px[2]*(q.placed ? q.u : .5 + .39*q.side)) - 1, -.94,.94);
    if (!mine && i % 4 === 1 && launch > 0 && show.last < launch) snd.whistle?.(0,pan);
    if (!mine && age >= 0 && show.last < q.at) snd.boom?.(0,q.size,pan);
    if (q.type === 'crackle' && show.s >= q.at + 1 && show.last < q.at + 1) snd.crackle?.(0,q.size,pan);
  }
  if (age < 0 || age > 1.5) return;
  const gain = min(1,q.size) * (mine ? .24 : 1) * min(1,age/.04) * exp(-max(0,age-.04)/.22);
  if (gain > p.flash.v) {
    p.flash.v = gain;
    p.flash.c.copy(q.pal[1]).lerp(warm,.3);
    p.flash.x = q.placed ? clamp(q.x,-6,6) : q.side*4;
    p.flash.y = q.placed ? clamp(q.y,6,10) : 8;
  }
}

function schedule(p, k) {
  const show = shows[k], m = META[k], s = secs(k);
  show.count = 0;
  show.s = s;
  p.flash.v = 0; p.flash.x = 0; p.flash.y = 8;
  if (m.quiet || !m.fw || (p.solo && (app.lift > .1 || abs(p.f-k) > .12))) {
    show.last = NaN;
    return;
  }
  let rank = -1, total = 0;
  for (let j = 0; j < app.panels.length; j++) {
    const panel = app.panels[j], other = META[Math.round(panel.f)];
    if (other.T === m.T && other.fw && !other.quiet && (panel.solo || panel.first || shows[other.i].clear)) {
      if (panel === p) rank = total;
      total++;
    }
  }
  if (!total) { show.last = s; return; }
  // Only the lead conducts the audio. The offset answers in the other cells
  // stay local, including their light and smoke.
  const lead = p.solo || p.first;
  const jump = !(s >= show.last && s - show.last < .3);
  const audible = !jump && !app.calm && lead;
  if (app.calm) {
    if (s >= 0 && s < 24 && lead) show.active[show.count++] = show.calm;
  } else {
    if (lead && s >= -1.15 && s < 28) {
      for (let i = 0; i < score.length; i++) {
        const q = show.opening[i];
        if (jump) q.placed = false;
        queue(show,p,q,i,audible && q.size >= .65);
      }
    }
    // Index into the living part of each phrase directly, even on a seek.
    if (s < 186 && (lead || show.clear)) {
      const start = lead ? 25.48 : .12 + .14*(k%6), step = lead ? .68 : 1.64;
      const beat = Math.floor((s-start)/step);
      for (let i = max(0,beat-7); i <= beat+2; i++) {
        const at = start + i*step + (lead ? .02 : .09)*sin(i*25.8 + k);
        if (at >= 180) break;
        const q = show.party[i%10];
        if (q.at !== at || jump) {
          q.at = at;
          q.type = lead ? waves[(i+(k%2 ? 0 : 5)) % waves.length] : replies[(i*5+k) % replies.length];
          q.pal = colours[show.theme[(i+k)%3]];
          q.side = ((i+k)%2 ? 1 : -1) * (.77 + .22*sin(i*2.9));
          q.size = lead ? .72 + .15*m.fw + .16*cos(i*2.3) : .93;
          q.seed = i*4.11 + k*3.23;
          q.placed = false;
        }
        queue(show,p,q,i,audible);
      }
    }
    // After three minutes the whole group trades a single shell every few seconds.
    if (s > 178) {
      const beat = Math.floor((s-180.6)/4.28);
      for (let i = max(0,beat-1); i <= beat+1; i++) {
        if (i % total !== rank) continue;
        const q = show.party[10+i%3], at = 180.6 + i*4.28 + .32*sin(i*25.8 + m.T/1e6);
        if (q.at !== at || jump) {
          q.at = at; q.type = singles[(i*7+k)%singles.length];
          q.pal = colours[show.theme[(i+k)%3]];
          q.side = (i+k)%2 ? 1 : -1;
          q.size = .82 + .19*m.fw + .07*sin(i*2.9);
          q.seed = i*4.11 + k*3.23;
          q.placed = false;
        }
        queue(show,p,q,i,!jump);
      }
    }
  }
  show.last = s;
}

export function updateShow() {
  const {vw, vh, title, ticket, panels} = app;
  scale = screenScale();
  const lead = panels[0];
  const age = secs(lead.k);
  // Hold the opening composition through the crane, including the two
  // seconds before the count appears and the last trails behind the year.
  counting = !lead.solo && !lead.g.title && age >= -12 && age < 6;
  // A change in the ink over the stage needs a new survey. A pan doesn't.
  layout = [vw, vh, title.x, title.y, title.w, title.h, ticket.x, ticket.y, ticket.w, ticket.h, counting].join('/');
  let total = 0;
  for (let i = 0; i < app.panels.length; i++) {
    const p = app.panels[i];
    schedule(p, Math.round(p.f));
    total += p.flash.v;
  }
  return total / app.panels.length;
}

// A small distance map of the upper half of the set. Unlike a single skyline,
// this finds gaps through an arch or between towers on a reaction shot.
// Sample it once per launch, never read pixels back from the GPU.
const cols = 48, rows = 22, gaps = new Float32Array(cols*rows);
const limits = new Float32Array(cols*rows), numerals = new Float32Array(cols*rows);
const roof = new Uint8Array(cols);
const mvp = new THREE.Matrix4(), hit = new THREE.Vector3();
let surveyed = -1, scale = 1, counting = false, layout = '';

// Each sample holds the radius that fits between the picture edges and
// the overlaid lettering. Keep both sparks and smoke in 1440 × 810 units
// on larger screens, independent of the canvas's current render resolution.
function reserve(field,w,h,from,to,top) {
  if (top <= 0 || from >= w || to <= 0) return;
  for (let i = 0; i < field.length; i++) {
    const x = (i%cols+.5)*w/cols, y = (Math.floor(i/cols)+.5)*.55*h/rows;
    field[i] = min(field[i], max(from-x,x-to,y-top) - 4);
  }
}

function mapSky(k,p,w,h) {
  const scene = cache.get(k), buildings = scene?.root.children[0]?.children;
  gaps.fill(Infinity);
  roof.fill(rows);
  mvp.multiplyMatrices(pcam.projectionMatrix,pcam.matrixWorldInverse).multiply(stage.matrixWorld);
  const m = mvp.elements, dx = w/cols, dy = .55*h/rows;
  if (!p.solo) {
    for (let i = 0; i < limits.length; i++) {
      const x = (i%cols+.5)*dx, y = (Math.floor(i/cols)+.5)*dy;
      limits[i] = min(x,w-x,y,.55*h-y);
    }
    for (const b of p.cover) reserve(limits,w,h,b.from/scale,b.to/scale,b.top/scale);
    if (counting) {
      // Reserve the entire year from ten onwards. The globe won't chase
      // narrower numerals or slide behind 2027 when the first shells break.
      const style = document.getElementById('count').style;
      const sky = (parseFloat(style.getPropertyValue('--sky')) || 22) * app.vh / 100;
      const controls = app.portrait || app.hold ? parseFloat(style.getPropertyValue('--controls')) || 0 : 0;
      const cx = (.5 - p.px[0]) * app.vw - .5*controls;
      const face = min((app.portrait ? .82 : .85)*sky, controls ? (app.vw-controls-2*app.title.x)/3 : .19*app.vw);
      const half = 1.36*face;
      const top = .5*sky + .59*face - (1-p.px[1]-p.px[3])*app.vh;
      numerals.set(limits);
      reserve(numerals,w,h,(cx-half)/scale,(cx+half)/scale,top/scale);
    }
  }
  if (!buildings) return true;
  for (let j = 0; j < buildings.length; j++) {
    const a = buildings[j].geometry?.attributes.position;
    if (!a) continue;
    const stride = 3 * max(1,Math.floor(a.count/4200));
    const pos = a.array;
    for (let i = 0; i < pos.length; i += stride) {
      const x = pos[i], y = pos[i+1], z = pos[i+2];
      if (y < .8) continue;
      const d = m[3]*x + m[7]*y + m[11]*z + m[15];
      if (d <= 0) continue;
      const b = Math.floor((1 + (m[0]*x + m[4]*y + m[8]*z + m[12])/d)*.5*cols);
      const r = Math.floor((1 - (m[1]*x + m[5]*y + m[9]*z + m[13])/d)*.5*rows/.55);
      if (b >= 0 && b < cols && r < rows) {
        gaps[b + max(0,r)*cols] = 0;
        roof[b] = min(max(0,r),roof[b]);
      }
    }
  }
  // Also avoid the cast's heads, especially in the small reaction cells.
  for (let j = 0; j < scene.people.length; j++) {
    const person = scene.people[j];
    hit.copy(person.root.position);
    hit.y += (person.dims?.head ?? 1.15) * person.root.scale.y;
    hit.applyMatrix4(mvp);
    const x = (.5 + hit.x*.5)*w, y = (.5 - hit.y*.5)*h;
    const r = .55 * h * pcam.projectionMatrix.elements[5] / (2*(pcam.position.z-person.z));
    for (let iy = max(0,Math.floor((y-r)/dy)); iy < rows && iy*dy < y+r; iy++) {
      gaps.fill(0, iy*cols + clamp(Math.floor((x-r)/dx),0,cols), iy*cols + clamp(Math.ceil((x+r)/dx),0,cols));
    }
  }
  let clearance = 0;
  for (let i = 0; i < gaps.length; i++) {
    if (i%cols) gaps[i] = min(gaps[i],gaps[i-1]+dx);
    if (i >= cols) gaps[i] = min(gaps[i],gaps[i-cols]+dy);
  }
  for (let i = gaps.length-1; i >= 0; i--) {
    if ((i+1)%cols) gaps[i] = min(gaps[i],gaps[i+1]+dx);
    if (i+cols < gaps.length) gaps[i] = min(gaps[i],gaps[i+cols]+dy);
    if (!p.solo) clearance = max(clearance,min(gaps[i],limits[i]));
  }
  return clearance > min(5,.05*min(w,h));
}

// Intersect a camera ray with the launch plane behind the landmark.
function skyPoint(u,v,z) {
  hit.set(2*u-1,1-2*v,.5).unproject(pcam).sub(pcam.position);
  hit.multiplyScalar((z - pcam.position.z) / hit.z).add(pcam.position);
}

function place(q,p,w,h) {
  const opening = p.solo && q.at < 3.4;
  const show = shows[Math.round(p.f)], mine = q.type === 'mine';
  const narrow = !p.solo && !p.first;
  const right = p.solo ? document.getElementById('next').offsetLeft / scale - 8 : w;
  const top = app.inset.top / scale;
  const title = p.solo && document.getElementById('here');
  const left = !p.solo || app.portrait ? w : max(.26*w, (title.offsetLeft + title.offsetWidth) / scale);
  const avoidTicket = p.solo && !app.portrait && (!opening || app.replay);
  // Convert the shared globe uniform to top-left pixels in this scissor.
  const globe = !p.solo && p.first && p.globe;
  const gx = globe ? globe.x*w : (.5 + .5*globeFrame.x - p.px[0])*app.vw/scale;
  const gy = globe ? globe.y*h : (p.px[1] + p.px[3] - .5 - .5*globeFrame.y)*app.vh/scale;
  const gr = globe ? globe.r*min(w,h) : .5*globeFrame.z*app.vw/scale;
  const size = min(h*(narrow ? .25 : .26), w*(narrow ? .21 : .166))*q.size;
  const outline = q.type === 'heart' || q.type === 'ring';
  const feature = q.size > 1.04 || outline;
  const target = w*(.5 + .39*q.side + .033*sin(q.seed));
  const rises = mine || q.type === 'palm' || q.type === 'willow';
  const targetY = h*(mine ? .345 : rises ? .265 : q.size < .7 ? .303 : .204 + .05*cos(q.seed));
  // The globe crosses the sky as the year clears. Aim the first answers
  // outside its destination even when their comets launch during the title.
  const crossing = p.solo && !app.replay && q.at >= 3.4 && q.at < 5.8;
  let bx, by, r, margin, best = -Infinity;
  for (let i = 0; i < gaps.length; i++) {
    const x = w * (i%cols+.5)/cols, y = .55*h * (Math.floor(i/cols)+.5)/rows;
    let room = p.solo ? min(size,1.1*x,1.1*(w-x),1.1*y,.54*h-y) : min(size,limits[i]);
    if (!p.solo && room < 2) continue;
    if (opening) {
      // The wings and the strip above the numerals are playable at zero.
      room = min(room,max(abs(x-w*.5)-min(w*.39,h*.285),h*(app.portrait ? .12 : .03)-y,y-.405*h));
    }
    if (avoidTicket) room = min(room,max(right-x,y-top));
    if (room < 0) continue;
    // The feature outline needs its entire perimeter. Scale it down to the
    // window between the roof and the lettering if that is the only opening.
    if (outline) {
      room = min(room,.447*h-y);
      if (p.solo && !opening) room = min(room,max(x-left,y-top));
      room = max(room,0);
    }
    const clear = min(room,.88*gaps[i]);
    const above = Math.floor(i/cols) < roof[i%cols] ? .68*size : 0;
    let radius = outline ? min(size,max(.39*size,min(room,clear*1.14)))
      : min(size,max(size*(feature ? .81 : .6),clear*.63+room*.66));
    if (!p.solo) radius = min(radius,room);
    let fit = above + 1.1*clear + .55*room - .25*abs(x-target) - .55*abs(y-targetY);
    // On the top row a whole small sky can fall behind the year. Favour
    // the wings, then use space behind the numerals before clipping a shell.
    if (!p.solo) {
      if (counting) fit -= min(.75*size, max(0, radius-numerals[i]));
      fit -= 2.4*max(0,(feature ? .63 : .45)*size-radius);
    }
    if (outline) fit += 1.85*clear + .17*abs(x-target);
    // Favour a clear pocket above the rooftops over a chimney or an arch.
    if (p.solo && !opening && x > left && x < right && y < .25*h) fit += .4*size;
    // Let stars run under the title, but keep the brightest heads out of
    // the opaque part of its backing. Favour open centres over wide gaps.
    if (p.solo && !opening) fit -= 1.48*max(0,min(top-y+size*.22,left-x+size*.22));
    if (gaps[i] === 0) fit -= size*.84;
    if (rises) fit -= max(0,.23*h-y)*.68;
    if (feature) fit -= .84*max(0,radius-room) + max(0,y-.31*h);
    if (fit <= best) continue;
    // Keep an extra border for parallax on a moving shot. The left title can
    // sit over stars, but the continent colours swallow even a bright break.
    const d2 = (x-gx)**2 + (y-gy)**2;
    const border = gr + (app.portrait ? 1.24 : 1.09)*radius;
    if (gr && d2 < border*border) {
      const d = Math.sqrt(d2);
      if (!p.solo) {
        if (d <= gr + 2) continue;
        radius = min(radius,(d-gr)*.92);
      }
      fit -= 3*(border-d);
    }
    if (crossing) {
      const cy = app.portrait ? top + .22*w : .2*h;
      const span = min(.169*h,.22*w) + radius;
      fit -= 2*max(0,span-Math.sqrt((x-.53*w)**2+(y-cy)**2));
    }
    if (fit <= best) continue;
    // The first crown picks its window. Companions pay for covering live
    // stars, so a salvo fans out instead of converging on the same opening.
    for (let j = 0; j < show.count && fit > best; j++) {
      const other = show.active[j];
      if (other === q) break;
      if (other.type === 'mine' || q.at-other.at > (other.type === 'willow' ? 3 : 1.39)) continue;
      const dx = x-other.u*w, dy = y-other.v*h, gap = (other.px+radius)*(feature ? .61 : .79);
      if (dx*dx + dy*dy < gap*gap) fit -= 1.36*(gap-Math.sqrt(dx*dx+dy*dy));
    }
    if (fit > best) {
      best = fit; bx = x; by = y;
      r = radius;
      margin = r * (app.portrait ? .12 : .22);
      if (!p.solo) margin = min(margin, limits[i]-r, max(0,Math.sqrt(d2)-gr-r));
    }
  }
  q.w = w; q.h = h; q.shot = p.shot; q.inset = app.inset.top; q.layout = layout; q.placed = true;
  // An opaque ticket can fill the entire sky of a small support panel.
  if (!(r > 1)) { q.px = 0; return; }
  bx = clamp(bx,.93*r,w-.93*r);
  by = max(.78*r,by);
  q.u = bx/w; q.v = by/h;
  skyPoint(q.u,q.v,q.z);
  q.anchor.copy(hit);
  const v = pcam.matrixWorldInverse.elements;
  const depth = -(v[2]*hit.x + v[6]*hit.y + v[10]*hit.z + v[14]);
  stage.worldToLocal(hit);
  q.x = hit.x; q.y = hit.y;
  q.radius = r * 2*depth / (h*pcam.projectionMatrix.elements[5]);
  mvp.copy(stage.matrixWorld).invert().multiply(pcam.matrixWorld);
  q.right.setFromMatrixColumn(mvp,0);
  q.up.setFromMatrixColumn(mvp,1);
  q.px = r; q.margin = margin;
}

// Keep the world anchor for small camera moves. On an orbit a distant shell
// can travel right through the ticket. Constrain just that excess parallax.
function follow(q,w,h) {
  hit.copy(q.anchor).project(pcam);
  const x = (.5 + .5*hit.x - q.u)*w, y = (.5 - .5*hit.y - q.v)*h;
  const margin = q.margin;
  if (abs(x) > margin || abs(y) > margin) {
    skyPoint(q.u+clamp(x,-margin,margin)/w, q.v+clamp(y,-margin,margin)/h, q.z);
  } else hit.copy(q.anchor);
  stage.worldToLocal(hit);
  q.x = hit.x; q.y = hit.y;
}

// The same two batches are reused in draw order, after each panel camera has
// its final projection. The common parent gives every velocity local gravity.
export function showPanel(p,k) {
  const show = shows[k], w = p.px[2]*app.vw/scale, h = p.px[3]*app.vh/scale;
  const tiny = w < 40 || h < 36, compact = !p.solo || app.touch || app.tier >= 4;
  stage.visible = !tiny && !isNaN(show.last);
  const check = !tiny && !p.solo && (show.count || surveyed !== app.T) && (p.skyShot !== p.shot || p.skyLayout !== layout);
  if (!stage.visible && !(check && p.first)) return;
  const a = k*STEP;
  stage.position.set(-R*sin(a), R*cos(a), 0);
  stage.rotation.z = a;
  paper.show(k, app.calm ? -1 : show.s, !p.solo, cache.get(k)?.people[0]?.stage);
  fw.begin(w,h,compact);
  let measured = false;
  // A new split surveys one cell per frame. All seven at once is a visible stop on a slow laptop.
  if (check) surveyed = app.T;
  if (check || show.count) {
    pcam.updateMatrixWorld();
    stage.updateWorldMatrix(true,false);
  }
  if (check) {
    show.clear = mapSky(k,p,w,h);
    if (p.first) p.globe = splitOpening(w,h,roof,rows,gaps,counting ? numerals : limits,show.s >= -12 && show.s < 28);
    p.skyLayout = layout;
    p.skyShot = p.shot;
    measured = true;
  }
  for (let i = 0; i < show.count; i++) {
    const q = show.active[i];
    if (!q.placed || q.shot !== p.shot || (!p.solo && q.layout !== layout) ||
        abs(q.inset-app.inset.top) > 10*scale || abs(w/q.w-1) > .14 || abs(h/q.h-1) > .14) {
      if (!measured) {
        mapSky(k,p,w,h);
        measured = true;
      }
      place(q,p,w,h);
    } else if (q.px) follow(q,w,h);
    if (!q.px) continue;
    // The flanking shells open on the same downbeat as the central glint.
    let age = show.s-q.at;
    if (q.at === 0 && q.type !== 'mine' && q.size < 1 && age >= 0) age += .17*max(0,1-2*age);
    fw.emit(q,app.calm ? .74 : age,p.flash,app.calm);
  }
  fw.end();
}
