import * as THREE from 'three';
import {app, META, GROUPS, R, STEP, clamp, ease, smooth, msOf, lineAt} from './app.js';
import {bg, stage, wheel, cam, dpr} from './render.js';
import {sky} from './sky.js';
import {globeFrame, globeIn, cell, screenScale} from './globe.js';

const {mesh, rim, around, fit, u} = sky(cell);
stage.add(mesh);
bg.add(rim);
export const beam = new THREE.Group();
wheel.add(beam);
const here = new THREE.Vector3(), high = new THREE.Vector3();
const stripZ = -1.25;
const uniforms = {
  line: u.line, size: u.size, scale: {value: 1}, t: {value: 0}, flare: {value: 0},
  alpha: {value: 1}, dust: {value: 1}, cell: {value: new THREE.Vector4()},
  split: {value: false}, top: {value: 1}
};

// Both the standing seam and its reflection use CSS pixel widths. The core
// stays sharp as the lens moves and when bloom is disabled on slower devices.
const shine = `
  uniform float alpha, flare, scale;
  vec3 light(float d) {
    float center = 1. - smoothstep(.44,1.42,d);
    float shoulder = exp(-d * .244);
    float glow = exp(-d * .055);
    return vec3(2.42,1.76,.81) * center
         + vec3(.52,.233,.038) * shoulder
         + vec3(.118,.046,.006) * glow * (1. + flare);
  }`;
const filament = shine + `
  uniform vec2 line, size;
  uniform float t, dust, top;
  vec3 hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031,.103,.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.xxy + a.yzz) * a.zyx);
  }
  float motes(vec2 p) {
    vec2 grid = p / vec2(12.,15.);
    vec3 a = hash(floor(grid));
    vec2 delta = (fract(grid) - .16 - .68 * a.xy) * vec2(12.,15.);
    float d = dot(delta,delta);
    float star = 1. - smoothstep(.02,.64 + a.z,d);
    return (star + .23 * exp(-.23 * d)) * a.z * a.z;
  }
  void main() {
    vec2 pixel = gl_FragCoord.xy / scale;
    float y = pixel.y / size.y;
    #ifdef HEADER
      if (y < top) discard;
    #endif
    float dx = pixel.x - (line.x + line.y*y) * size.x;
    float d = abs(dx);
    float flecks = motes(vec2(dx + 3.2 * sin(pixel.y * .024 + t), pixel.y - t * 24.));
    flecks *= (1. - smoothstep(5.,46.,d)) * dust;
    vec3 c = light(d) + vec3(2.,1.24,.31) * flecks;
    gl_FragColor = vec4(c, alpha * (1. - smoothstep(50.,64.,d)));
  }`;

function strip(parent, vertexShader, fragmentShader, defines = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, defines, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: parent === beam,
    side: THREE.DoubleSide, forceSinglePass: true
  }));
  m.frustumCulled = false;
  parent.add(m);
  return m;
}

// The same screen-space sweep is clipped to each split viewport. Draw it
// behind the cast at the depth of the set, never as an overlay on faces.
strip(beam, `
  uniform vec2 line, size;
  uniform vec4 cell;
  uniform bool split;
  void main() {
    if (split) {
      vec4 p = projectionMatrix * modelViewMatrix * vec4(0.,1.65,${stripZ},1.);
      float x = (line.x + position.x * 64. / size.x - cell.x) / cell.z;
      gl_Position = vec4(x * 2. - 1., position.y, p.z / p.w, 1.);
    } else {
      vec4 p = projectionMatrix * modelViewMatrix * vec4(0.,uv.y * 40.,${stripZ},1.);
      p.x += position.x * 128. * p.w / size.x;
      gl_Position = p;
    }
  }`, filament);
const header = strip(bg, `
  uniform vec2 line, size;
  uniform float top;
  void main() {
    float x = line.x + position.x * 64. / size.x;
    gl_Position = vec4(x * 2. - 1., (top + uv.y * (1.-top))*2.-1., 0., 1.);
  }`, filament, {HEADER: 1});
const reflection = strip(beam, `
  varying float across;
  uniform vec2 size;
  void main() {
    // A metre wide, but never wider than the glow reaches in pixels.
    vec4 middle = projectionMatrix * modelViewMatrix * vec4(0.,.065,mix(${stripZ},4.91,uv.y),1.);
    across = position.x * min(1., 260. * middle.w / (projectionMatrix[0][0] * size.x));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(across,.065,mix(${stripZ},4.91,uv.y),1.);
  }`, shine + `
  varying float across;
  void main() {
    float d = abs(across) / (max(fwidth(across),.0001) * scale);
    gl_FragColor = vec4(light(d) * vec3(.76,.63,.36), alpha * (1. - smoothstep(.72,1.,abs(across))));
  }`);

// A replay or a visit to one member of a shared midnight has one stage.
// Collapse the group's span around that stage, preserving lineAt's zero.
function soloSlot(ms, k) {
  const position = lineAt(ms);
  if (!app.hold || app.flight?.turn < .5 || app.panels[0].rolling) return position;
  const g = GROUPS.find(g => g.T === META[k].T);
  const a = g.ks[0], b = g.ks.at(-1);
  if (a === b || position < a - .5 || position > b + .5) return position;
  return k + (position - a) / (position <= a ? 1 : 2 * (b - a) + 1);
}

function project(p, slot) {
  // Match beforePanel's wheel transform, including the off-axis stage lens.
  const camera = p.view ?? cam;
  camera.updateMatrixWorld();
  const a = (slot - p.f) * STEP;
  const y = -R - smooth(app.lift) * 17;
  const point = (v, r) => v.set(-r * Math.sin(a), r * Math.cos(a) + y, stripZ).project(camera);
  point(here, R);
  point(high, R + 5);
  const tilt = (high.x - here.x) / (high.y - here.y);
  u.line.value.set(.5 + .5 * (here.x - (here.y + 1) * tilt), tilt);
}

const dry = new Set(['dubai', 'cairo', 'tehran', 'kabul', 'eucla']);
const climates = META.map(({lat, id}) => ({
  winter: clamp((lat - 42) / 18, 0, 1),
  tropic: clamp((27 - Math.abs(lat)) / 16, 0, 1),
  desert: dry.has(id) ? 1 : 0,
  aurora: clamp((lat - 57) / 7, 0, 1)
}));
// Keep the smoothed sky independent of the last cell drawn.
const base = {winter: 0, tropic: 0, desert: 0, aurora: 0};
function climate(c) {
  u.winter.value = c.winter;
  u.tropic.value = c.tropic;
  u.desert.value = c.desert;
  u.aurora.value = c.aurora * (.17 - .11 * u.show.value);
}
let slot = 0;
export function updateMidnight() {
  const {panels, vw, vh, dt, lift, calm, replay, flight} = app;
  const p = panels[0], split = !p.solo;
  const k = flight && flight.turn > .5 ? flight.to : Math.round(p.f);
  const m = META[k], ms = msOf(replay?.k ?? k);
  // Snapshot replay time once. A second call to msOf can cross zero mid-frame.
  app.skyMs = ms;
  const age = (ms - m.T) / 1000;
  const solo = !split && !calm;
  slot = soloSlot(ms, k);
  const nearby = Math.abs(slot - p.f) < 1.8;
  const shared = split && !p.g?.title && !calm;
  if (solo && nearby && lift < .5) {
    project(p, slot);
  } else if (shared) {
    u.line.value.set(.5 - clamp(age, -2, 2) / 1.5, 0);
  } else {
    u.line.value.set(age < 0 ? 2 : -1, 0);
  }
  if (flight) {
    // At full lift the wheel changes towns below the frame. Carry the
    // colours along the flight instead of cutting when the stage switches.
    const side = i => ms < META[i].T ? 1.16 : -.16;
    const edge = THREE.MathUtils.lerp(side(flight.from), side(flight.to), flight.turn);
    const q = smooth(clamp((lift - .32) / .18, 0, 1));
    u.line.value.x += q * (edge - u.line.value.x);
    u.line.value.y *= 1 - q;
  }
  app.line = u.line.value.x + u.line.value.y * .5;
  const scale = screenScale();
  u.size.value.set(vw / scale, vh / scale);
  u.pixel.value.set(1 / (vw * dpr()), 1 / (vh * dpr()));
  around(panels, vw, vh);
  u.still.value = calm ? smooth(clamp(.5 + age * .5, 0, 1)) : -1;
  uniforms.scale.value = dpr() * scale;
  uniforms.split.value = split;
  uniforms.alpha.value = shared ? 1 : nearby && solo ? 1 - smooth(clamp(lift * 3, 0, 1)) : 0;
  uniforms.flare.value = Math.max(0, 1 - Math.abs(age) * .74);
  uniforms.dust.value = calm ? 0 : 1;
  header.visible = shared && app.line > -.2 && app.line < 1.2;
  uniforms.top.value = p.px[1] + p.px[3];
  reflection.visible = !split;

  // Keep the sky and dust on the rehearsable clock, even after a seek.
  const time = (ms - Date.UTC(2026, 11, 31)) / 1000;
  u.t.value = calm ? 0 : time;
  uniforms.t.value = calm ? 0 : (time + 450) % 900;
  const show = !m.quiet && age > -11 && age < 24;
  const blend = ease(dt, 3.5);
  const adjust = (field, to) => { field.value += (to - field.value) * blend; };
  adjust(u.drift, m.lon * .018);
  adjust(u.show, show ? 1 : 0);
  for (const key in base) base[key] += (climates[k][key] - base[key]) * blend;
  climate(base);
  adjust(u.stars, show || split ? .52 : 1);
  const quiet = !split && !show && !lift && vw / vh > 1.42 && app.halfW > 5;
  const {x, y} = u.moonAt.value;
  const gap = Math.hypot((globeFrame.x + 1 - 2*x) * vw / vh, globeFrame.y + 1 - 2*y) - globeFrame.w;
  const clear = Math.abs(u.line.value.x + u.line.value.y * y - x) > .061;
  adjust(u.moon, quiet && clear && gap > .16 ? 1 : 0);
  u.moon.value = Math.min(u.moon.value, smooth(clamp((gap - .06) * 10, 0, 1)));
}

export function midnightPanel(p) {
  const [x, y, w, h] = p.at ?? p.px; // all of it, also what lies under the timetable
  if (!p.solo) climate(climates[p.k]);
  fit(w, h);
  // The panel's exact pixels, as render.js rounds them for the viewport.
  const W = app.vw * dpr(), H = app.vh * dpr();
  const left = Math.round(x * W), low = Math.round(y * H);
  globeIn(left / W, low / H, (Math.round((x + w) * W) - left) / W, (Math.round((y + h) * H) - low) / H);
  beam.visible = uniforms.alpha.value > .001;
  if (!p.solo) beam.visible &&= app.line > x - 64 / u.size.value.x && app.line < x + w + 64 / u.size.value.x;
  if (!beam.visible) return;
  const a = (p.solo ? slot : p.f) * STEP;
  beam.position.set(-R * Math.sin(a), R * Math.cos(a), 0);
  beam.rotation.z = a;
  uniforms.cell.value.set(x, y, w, h);
}
