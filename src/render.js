// Renderer, post effects and one draw per panel. Everything is drawn once into one HDR target, resolved once, then finished in one pass.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {app, query} from './app.js';
import {quality, watch, begin, end} from './quality.js';
export const bg = new THREE.Scene(), stage = new THREE.Scene(), wheel = new THREE.Group();
stage.add(wheel);
export const cam = new THREE.PerspectiveCamera(34, 1, .5, 300), pcam = new THREE.PerspectiveCamera(34, 1, .5, 300);
export let renderer = null;
// Thin slivers at a smooth edge are shaded outside themselves, which made white and black specks. Stay inside the triangle.
for (const part of ['color_pars', 'normal_pars']) for (const stage of ['_vertex', '_fragment'])
  THREE.ShaderChunk[part + stage] = THREE.ShaderChunk[part + stage].replace(/^(\s*)varying (vec[34] v(Color|Normal);)/gm, '$1centroid varying $2');
let gl, canvas, target, before, seen = 0, full = 1, budget = query.has('tier') || query.has('grab') ? 8.3e6 : 3.7e6, W = 1, H = 1, resolve = false;
const nothing = new THREE.Scene(), box = new THREE.Vector4();
// ---- resolution ----
// Limits count pixels, not ratios: a phone gets its sharp screen, a 4K window starts within budget and earns the rest.
const resolution = [2, 1.5, 1.25, 1, .85, .75];
export const dpr = () => full * quality.scale;            // real pixels per CSS pixel inside the target
export function size() {
  app.vw = innerWidth; app.vh = innerHeight; app.portrait = app.vw / app.vh < .8;
  if (!renderer) return;
  seen = devicePixelRatio || 1;
  full = Math.min(seen, resolution[query.has('tier') ? Math.min(app.tier, 5) : 0], Math.sqrt(budget / (app.vw * app.vh)));
  quality.low = Math.min(1, Math.max(.5, .75 / full));
  canvas.width = Math.floor(app.vw * full); canvas.height = Math.floor(app.vh * full);
  target.setSize(canvas.width, canvas.height); sizeBloom(canvas.width, canvas.height);
}
// ---- bloom: bright parts at half size, five ever wider and smaller blurs ----
const pass = (fragmentShader, uniforms, defines = {}) => new THREE.RawShaderMaterial({uniforms, defines, depthTest: false, depthWrite: false,
  vertexShader: 'precision highp float; attribute vec3 position; attribute vec2 uv; varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'precision highp float; varying vec2 v;' + fragmentShader});
const buffer = () => new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, depthBuffer: false});
const across = new THREE.Vector2(), down = new THREE.Vector2(), STRENGTH = .21, RADIUS = .24;
const weight = f => 3 * STRENGTH * THREE.MathUtils.lerp(f, 1.2 - f, RADIUS);
const quad = new FullScreenQuad(null), used = {value: new THREE.Vector4()};
let bright, blurs, gather;
const highPass = pass(`
  uniform sampler2D map; uniform vec4 used;
  void main() {
    vec3 c = texture2D(map, min(v * used.xy, used.zw)).rgb;
    gl_FragColor = vec4(c * smoothstep(1.22, 1.23, dot(c, vec3(.2126, .7152, .0722))), 1.);
  }`, {map: {value: null}, used});
function blur(radius) {
  const sigma = radius / 3, g = i => i < radius ? .39894 * Math.exp(-.5 * i * i / (sigma * sigma)) / sigma : 0;
  let sum = `texture2D(map, v).rgb * ${g(0).toFixed(7)}`;
  for (let i = 1; i < radius; i += 2) {                   // two neighbours per bilinear read
    const w = g(i) + g(i + 1), o = (i + g(i + 1) / w).toFixed(6);
    sum += `\n + (texture2D(map, v + step * ${o}).rgb + texture2D(map, v - step * ${o}).rgb) * ${w.toFixed(7)}`;
  }
  return pass(`uniform sampler2D map; uniform vec2 step; void main() { gl_FragColor = vec4(${sum}, 1.); }`, {map: {value: null}, step: {value: null}});
}
const collect = pass(`
  uniform sampler2D b, c, d, e; uniform vec4 w;
  void main() { gl_FragColor = vec4(w.x * texture2D(b, v).rgb + w.y * texture2D(c, v).rgb + w.z * texture2D(d, v).rgb + w.w * texture2D(e, v).rgb, 1.); }`,
  {b: {value: null}, c: {value: null}, d: {value: null}, e: {value: null}, w: {value: new THREE.Vector4(weight(.8), weight(.6), weight(.4), weight(.2))}});
// ---- the last pass: bloom, tone, display colours and one stationary, triangular ±1 LSB dither ----
const finish = pass(`
  uniform sampler2D map, near, wide; uniform vec4 used; uniform vec2 texel; uniform float bloom, soft;
  #include <tonemapping_pars_fragment>
  #include <colorspace_pars_fragment>
  vec3 look(vec2 p) { return texture2D(map, min(p, used.zw)).rgb; }
  // Catmull-Rom in five reads keeps edges crisp when the picture is a little smaller than the screen.
  vec3 enlarge(vec2 p) {
    vec2 at = p / texel, c = floor(at - .5) + .5, f = at - c;
    vec2 a = f * (-.5 + f * (1. - .5 * f)), b = 1. + f * f * (1.5 * f - 2.5), d = f * f * (.5 * f - .5), e = 1. - a - b - d;
    vec2 m = b + e, q = (c + e / m) * texel, l = (c - 1.) * texel, r = (c + 2.) * texel;
    vec3 mid = look(q), n = look(vec2(q.x, l.y)), s = look(vec2(q.x, r.y)), o = look(vec2(l.x, q.y)), t = look(vec2(r.x, q.y));
    float k = m.x * m.y + m.x * a.y + m.x * d.y + a.x * m.y + d.x * m.y;
    vec3 sum = (mid * m.x * m.y + n * m.x * a.y + s * m.x * d.y + o * a.x * m.y + t * d.x * m.y) / k;
    return clamp(sum, min(mid, min(min(n, s), min(o, t))), max(mid, max(max(n, s), max(o, t))));
  }
  void main() {
    vec3 c = soft > 0. ? enlarge(v * used.xy) : texture2D(map, v * used.xy).rgb;
    if (bloom > 0.) c += bloom * (texture2D(near, v).rgb * ${weight(1).toFixed(6)} + texture2D(wide, v).rgb);
    c = sRGBTransferOETF(vec4(NeutralToneMapping(c), 1.)).rgb;
    vec3 hash = fract(gl_FragCoord.xyx * vec3(.1031, .1030, .0973));
    hash += dot(hash, hash.yzx + 33.33);
    vec2 noise = fract((hash.xx + hash.yz) * hash.zy);
    gl_FragColor = vec4(c + (noise.x - noise.y) / 255., 1.);
  }`, {map: {value: null}, near: {value: null}, wide: {value: null}, used, texel: {value: new THREE.Vector2()}, bloom: {value: 1}, soft: {value: 0}, toneMappingExposure: {value: 1.02}});
function sizeBloom(w, h) {
  w = Math.round(w / 2); h = Math.round(h / 2); bright.setSize(w, h);
  for (const [i, b] of blurs.entries()) { if (i === 1) gather.setSize(w, h); b.a.setSize(w, h); b.b.setSize(w, h); b.x.set(1 / w, 0); b.y.set(0, 1 / h); w = Math.round(w / 2); h = Math.round(h / 2); }
}
function run(material, to) { quad.material = material; renderer.setRenderTarget(to); quad.render(renderer); }
function drawBloom() {
  highPass.uniforms.map.value = target.texture; run(highPass, bright);
  let from = bright;
  for (const b of blurs) {
    const u = b.m.uniforms;
    u.map.value = from.texture; u.step.value = b.x; run(b.m, b.a);
    u.map.value = b.a.texture; u.step.value = b.y; run(b.m, b.b);
    from = b.b;
  }
  run(collect, gather);
}
// ---- the picture ----
// Sky and globe belong to the stage, drawn at the far plane after the solid set, so hidden sky is never shaded.
// bg only holds what lies outside the split panels.
function view(x, y, w, h, clip = false) { target.viewport.set(x, y, w, h); target.scissor.set(x, y, w, h); target.scissorTest = clip; renderer.setRenderTarget(target); }
// Remember what a panel shows: the pose, the middle of the picture as a slope from the optical axis, and the slope per screen height.
// During a move the camera goes from what was remembered to its own shot, cut to the panel's present size.
function carry(p, at, w, h, tall) {
  const e = pcam.projectionMatrix.elements, s = p.shown ??= {rect: [], pos: new THREE.Vector3(), quat: new THREE.Quaternion()};
  let cx = e[8] / e[0], cy = e[9] / e[5], zoom = 2 / e[5] / tall;
  // A group on its way out keeps its last shot. The story has already moved on.
  if (!p.solo && app.plan.group !== p.g && s.zoom) { pcam.position.copy(s.pos); pcam.quaternion.copy(s.quat); ({cx, cy, zoom} = s); }
  const from = p.move?.from, solo = p.solo ? null : app.away?.q === p ? app.away.p.view : null;
  if (solo) {
    pcam.position.copy(solo.position); pcam.quaternion.copy(solo.quaternion);
    const m = solo.projectionMatrix.elements; cx = m[8] / m[0]; cy = m[9] / m[5]; zoom = 2 / m[5];
  }
  if (from) {
    const t = p.move.e, mix = THREE.MathUtils.lerp;
    pcam.position.lerpVectors(from.pos, pcam.position, t); pcam.quaternion.slerp(from.quat, 1 - t);
    cx = mix(from.cx, cx, t); cy = mix(from.cy, cy, t); // A tile that opens up keeps its town as large within the frame. Otherwise the picture keeps its scale and only the frame moves.
    const size = p.move.over ? r => Math.sqrt(r[2] * r[3]) : () => 1, end = [0, 0, p.px[2], tall];
    zoom = (from.zoom * size(from.rect)) ** (1 - t) * (zoom * size(end)) ** t / size(at);
  }
  if (from || solo || !p.solo && app.plan.group !== p.g) {
    const half = zoom * h / H / 2, wide = half * w / h;
    e[0] = 1 / wide; e[8] = cx / wide; e[5] = 1 / half; e[9] = cy / half;
    pcam.projectionMatrixInverse.copy(pcam.projectionMatrix).invert();
  }
  s.pos.copy(pcam.position); s.quat.copy(pcam.quaternion); s.cx = cx; s.cy = cy; s.zoom = zoom;
  for (let i = 0; i < 4; i++) s.rect[i] = at[i];
}
function drawStage() {
  const r = renderer; r.shadowMap.needsUpdate = false;
  view(0, 0, W, H); r.clear(); if (!app.panels[0].solo) r.render(bg, cam);
  // The panels never overlap, so one clear of the depth is enough.
  for (const p of app.top ? [...app.panels.filter(p => p !== app.top), app.top] : app.panels) {
    if (p.px[2] * W < 2 || p.px[3] * H < 2) continue;
    // p.at is where the picture is now. Seen from there, a panel on its way in or out may lie outside the glass.
    const at = p.at ?? p.px, x = Math.round(at[0] * W), y = Math.round(at[1] * H), w = Math.round((at[0] + at[2]) * W) - x, h = Math.round((at[1] + at[3]) * H) - y;
    if (x >= W || y >= H || x + w <= 0 || y + h <= 0 || w < 2 || h < 2) continue;
    // p.px is the part that is composed. What lies under the timetable is the same picture, seen a little further down.
    const width = Math.round((p.px[0] + p.px[2]) * W) - Math.round(p.px[0] * W), base = Math.round(p.px[1] * H), height = Math.round((p.px[1] + p.px[3]) * H) - base;
    before(p, r, width / height);
    const more = p.under ? base - Math.round((p.px[1] - p.under) * H) : 0;
    if (more > 0) {
      if (!pcam.view?.enabled) pcam.setViewOffset(width, height, 0, 0, width, height);
      pcam.view.height *= (more + height) / height; pcam.updateProjectionMatrix();
    }
    carry(p, at, w, h, (more + height) / H);
    target.viewport.set(x, y, w, h);
    const left = Math.max(0, x), low = Math.max(0, y);
    target.scissor.set(left, low, Math.min(W, x + w) - left, Math.min(H, y + h) - low);
    target.scissorTest = true; r.setRenderTarget(target);
    if (p.move) r.clearDepth(); // pictures cross only while they move
    r.render(stage, pcam);
  }
  resolve = true; r.shadowMap.needsUpdate = false; view(0, 0, W, H); r.render(nothing, cam); resolve = false;
}
export function start(element, beforePanel) {
  canvas = element; before = beforePanel;
  gl = canvas.getContext('webgl2', {alpha: false, depth: false, stencil: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: query.has('grab')});
  if (!gl) throw new Error('no WebGL 2');
  // three resolves the smooth edges after every render. Once per frame is enough, and only the part in use.
  const blit = gl.blitFramebuffer.bind(gl);
  gl.blitFramebuffer = () => { if (!resolve) return; blit(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); };
  // three believes in a canvas as large as the part of the target in use, so points keep their size; the real one only changes with the window.
  const inner = {width: 1, height: 1, addEventListener: (...a) => canvas.addEventListener(...a), removeEventListener: (...a) => canvas.removeEventListener(...a)};
  renderer = new THREE.WebGLRenderer({canvas: inner, context: gl});
  renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  target = new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 4, resolveDepthBuffer: false});
  bright = buffer(); gather = buffer();
  blurs = [6, 10, 14, 18, 22].map(r => ({a: buffer(), b: buffer(), x: new THREE.Vector2(), y: new THREE.Vector2(), m: blur(r)}));
  'bcde'.split('').forEach((n, i) => { collect.uniforms[n].value = blurs[i + 1].b.texture; });
  Object.assign(finish.uniforms, {map: {value: target.texture}, near: {value: blurs[0].b.texture}, wide: {value: gather.texture}});
  watch(gl);
}
// for warm.js: the programs of the passes, first those that draw into a buffer, then the one for the screen
export const passes = () => [[highPass, collect, ...blurs.map(b => b.m)], [finish]];
export function draw() {
  if ((devicePixelRatio || 1) !== seen) size();
  if (budget < 8.3e6 && full < Math.min(seen, 2) && quality.spare > 8.3e6 / budget) { budget = 8.3e6; size(); }
  const w = target.width, h = target.height, on = quality.fade > 0 && (app.tier < 4 || !query.has('tier'));
  W = Math.min(w, Math.round(w * quality.scale)); H = Math.min(h, Math.round(h * quality.scale));
  renderer.setDrawingBufferSize(app.vw, app.vh, dpr());
  used.value.set(W / w, H / h, (W - .5) / w, (H - .5) / h);
  begin(); drawStage();
  if (on) drawBloom();
  const u = finish.uniforms; u.texel.value.set(1 / w, 1 / h); u.soft.value = W < w || H < h ? 1 : 0; u.bloom.value = on ? quality.fade : 0;
  quad.material = finish; renderer.setRenderTarget(null); renderer.state.viewport(box.set(0, 0, w, h)); quad.render(renderer);
  end();
}
