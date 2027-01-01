import * as THREE from 'three';
import {cache} from './cache.js';
import {renderer} from './render.js';
import {app, META, ease} from './app.js';

// NDC centre and radii, also used to keep the moon clear of the globe.
export const globeFrame = new THREE.Vector4();
// Keep glints, sparks and line weights at the same apparent size on a TV.
export const screenScale = () => Math.max(1, Math.min(app.vw / 1440, app.vh / 810));
// The part of the screen being drawn (0…1, bottom left), and where the globe is.
export const cell = {value: new THREE.Vector4(0, 0, 1, 1)};
const balls = [];
export function globeIn(x, y, w, h) {
  cell.value.set(x, y, w, h);
  const {x: gx, y: gy, z, w: v} = globeFrame;
  const near = Math.abs(gx + 1 - 2*x - w) < 1.16 * z + w && Math.abs(gy + 1 - 2*y - h) < 1.16 * v + h;
  for (const ball of balls) ball.visible = ball.ready && near;
}
const rad = Math.PI / 180;
const first = Date.UTC(2026, 11, 31, 10);
const quarter = ms => (ms - first) / 900000 + 1;

// Aim a latitude 22° below the stop at the viewer. North stays up, even
// looking down over Antarctica. Slerp takes the short route past ±180°.
const aims = META.map(m => new THREE.Quaternion().setFromEuler(
  new THREE.Euler((m.lat - 22) * rad, -Math.PI / 2 - m.lon * rad, 0)
));

// Orthographic, analytic sphere. The paper-thin limb stays round even when
// the globe fills the screen during travel. No geometry seam at longitude 180.
const surface = `
  uniform sampler2D earth, zones;
  uniform mat3 rotation;
  uniform vec3 sunlight;
  uniform float radius, slot, seconds, dim, motion, seam;
  varying vec2 p;
  void main() {
    float r = length(p);
    float sunward = clamp(.52 + dot(p, vec2(-.5, .47)), 0., 1.);
    float edge = max(0., r - 1.) * radius;
    float air = .56 * exp(-edge * .72) + .082 * exp(-edge * .15);
    vec3 aerosol = vec3(.34, .67, 1.) * (.18 + .82 * sunward);
    // A soft gold reflection on the enamel as the stage light goes by.
    float bounce = exp(-2.2 * abs(p.x - seam));
    aerosol += vec3(.96,.43,.042) * bounce;
    vec3 n = vec3(p, sqrt(max(0., 1. - r*r)));
    vec3 local = n * rotation;
    vec2 uv = vec2(.5 + atan(-local.z, local.x) / 6.2831853,
                   .5 + asin(clamp(local.y, -1., 1.)) / 3.14159265);
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    dx.x -= round(dx.x);
    dy.x -= round(dy.x);
    if (r > 1.) {
      gl_FragColor = vec4(aerosol, air * dim);
      return;
    }
    // Lossless data textures. Land coverage, shaded relief, population lights.
    vec3 map = textureGrad(earth, uv, dx, dy).rgb;
    float land = map.r;
    float detail = smoothstep(.055, .42, n.z);
    float day = smoothstep(-.19, .23, dot(local, sunlight));
    // R/G are the two civil midnights at the nearest border, measured in
    // quarter hours from Kiritimati (+1). Only the distance is interpolated.
    ivec2 ij = ivec2(fract(uv.x) * 2048., min(1023., uv.y * 1024.));
    vec2 zone = round(texelFetch(zones, ij, 0).rg * 255.);
    float passed = step(zone.r, slot);
    float frontier = abs(passed - step(zone.g, slot));
    // The blue channel covers 17 atlas pixels, with 2048 / (2π) pixels per radian.
    float border = textureLod(zones, uv, 0.).b * 17. * radius / 326.;
    float fresh = float(zone.r == slot) * exp(-seconds * .46) * motion;
    float glint = 1. - smoothstep(.025, .24, abs(p.y - .92 + seconds * 1.28));
    vec3 ocean = mix(vec3(.028,.046,.098), vec3(.041,.071,.135), passed);
    vec3 ground = mix(vec3(.076,.232,.26), vec3(.488,.241,.093), passed);
    ground *= 1. + (map.g - .5) * 1.29 * detail;
    vec3 paint = mix(ocean, ground, land);
    float light = max(0., dot(n, vec3(-.58,.65,.49)));
    paint *= (.69 + .41 * day) * (.42 + .37 * n.z + .58 * light);
    paint += vec3(.044,.094,.164) * pow(light, 11.);
    float gleam = max(0., dot(n, vec3(-.413,.655,.632)));
    paint += vec3(.18,.23,.27) * pow(gleam, 73.) * (1. - .68 * land);
    float coast = 4. * land * (1. - land);
    paint += detail * (coast * vec3(.068,.102,.107)
                      + vec3(.047,.063,.078) * (1. - smoothstep(.0,.84,border)));
    vec3 lamps = mix(vec3(.95,.74,.45), vec3(1.38,.69,.19), passed);
    paint += lamps * map.b * (.53 + .19 * passed) * (1. - day) * detail;
    paint += vec3(1.,.51,.16) * (.06 + .32 * land + .24 * glint) * fresh;
    paint += vec3(.079,.033,.005) * bounce * (1. - .5 * land);
    float rim = pow(1. - n.z, 3.4);
    paint = mix(paint, vec3(.078,.158,.285), .61 * rim);
    paint += aerosol * (.93 * rim + .11 * pow(1. - n.z, 1.7));
    float gold = .95 * (1. - smoothstep(.21, 1.12, border)) + .29 * exp(-.52 * border);
    float trace = float(min(zone.r, zone.g) == slot) * glint * motion;
    paint += vec3(1.13,.575,.13) * gold * frontier * (.24 + .76 * detail) * (1. + trace);
    gl_FragColor = vec4(paint * dim, 1.);
  }`;

// Blended over the sky, but still in the solid pass: after the town, so what it
// hides costs nothing, and before all glows, trails and snow.
const behind = {
  depthWrite: false, blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor
};

function pins(uniforms) {
  const geo = new THREE.BufferGeometry();
  const coordinates = [], dates = [];
  for (const m of META) {
    const a = m.lat * rad, b = m.lon * rad;
    coordinates.push(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b));
    dates.push(quarter(m.T));
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(coordinates, 3));
  geo.setAttribute('date', new THREE.Float32BufferAttribute(dates, 1));
  const dots = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms, ...behind,
    vertexShader: `
      attribute float date;
      uniform mat3 rotation;
      uniform vec4 frame, cell;
      uniform float slot, dpr, dim, chosen, radius;
      uniform vec2 focus;
      varying float watching, passed, visibility;
      void main() {
        vec3 n = rotation * position;
        watching = float(gl_VertexID == int(chosen));
        passed = step(date,slot);
        visibility = smoothstep(.06,.32,n.z);
        if (watching < .5) visibility *= step(.95, dim) * smoothstep(7., 13., radius * length(n.xy-focus));
        gl_Position = vec4(((frame.xy + frame.zw * n.xy) * .5 + .5 - cell.xy) / cell.zw * 2. - 1., 1., 1.);
        gl_PointSize = dpr * mix(4., 30., watching);
      }`,
    fragmentShader: `
      uniform float pulse, motion;
      varying float watching, passed, visibility;
      void main() {
        float d = length(gl_PointCoord - .5);
        vec3 c = mix(vec3(.42,.82,1.), vec3(1.2,.72,.24), passed);
        float a = .84 * (1. - smoothstep(.19,.42,d));
        if (watching > .5) {
          d *= 30.;
          float ring = 1. - smoothstep(.2, 1.1, abs(d - 6.));
          float echo = 1. - smoothstep(.05, .96, abs(d - 6. - 7.*pulse));
          c = mix(vec3(.012,.026,.057), vec3(1.6,1.22,.64), max(ring,step(7.,d)));
          c = mix(c, vec3(1.9,1.56,1.), 1. - smoothstep(2.15,3.3,d));
          a = max(1. - smoothstep(6.,7.,d), .73 * echo * (1. - pulse) * motion);
        }
        gl_FragColor = vec4(c, a * visibility);
      }`
  }));
  dots.frustumCulled = false;
  dots.renderOrder = 102;
  return dots;
}

// Integrate the part of the disc hidden by the skyline, allowing a little
// space for the atmosphere. Score in units of globe area.
function occlusion(horizon, w, x, y, radius) {
  const step = w / horizon.length / radius;
  let area = 0;
  for (let b = 0; b < horizon.length; b++) {
    const dx = (b + .5 - x * horizon.length) * step;
    if (Math.abs(dx) >= 1.08) continue;
    const chord = Math.sqrt(1.08 * 1.08 - dx * dx);
    const height = (horizon[b] - y) / radius;
    area += Math.max(0, Math.min(2 * chord, height + chord));
  }
  return area * step / Math.PI;
}

// Fit a whole disc in the lead panel's sky. The same survey places the
// fireworks, so leave more of the sky for their opening fan at midnight.
export function splitOpening(w, h, roof, rows, gaps, room, party) {
  const dx = w / roof.length, dy = .55 * h / rows;
  const maxR = Math.min(w * .17, h * .175) * (party ? .78 : 1);
  // The orbit moves the silhouette sideways. Leave it room to travel
  // without moving the globe halfway through the shot.
  const pan = app.plan.cue.card === 'E' && !app.calm ? Math.min(.1 * w, .75 * maxR) : 0;
  let best = -Infinity, cx = .5, cy = .2, radius = 0;
  for (let i = 0; i < gaps.length; i++) {
    const col = i % roof.length, row = Math.floor(i / roof.length);
    const x = (col + .5) * dx, y = (row + .5) * dy;
    let r = Math.min(maxR, .88 * room[i], .8 * gaps[i]);
    if (r <= 0 || r < best) continue;
    // Measure to the whole roof, including its slopes. An empty cell in
    // the middle of a broad face isn't a window through that building.
    for (let j = 0; j < roof.length && r > 0; j++) {
      const side = Math.max(0, (Math.abs(j - col) - .5) * dx - pan);
      if (side > r * 1.16 || roof[j] === rows) continue;
      const down = Math.max(0, roof[j] * dy - y);
      r = Math.min(r, Math.sqrt(side * side + down * down) * .87);
    }
    if (r <= 0) continue;
    // In a short cell prefer space below the title to a sliver beside it.
    const score = r - Math.min(.13 * (y - r), .3 * r) - .27 * maxR * Math.abs(x / w - .51);
    if (score > best) {
      best = score;
      cx = x / w; cy = y / h; radius = r;
    }
  }
  // The near eaves also rise in frame towards the end of the orbit.
  return {x: cx, y: cy, r: radius * (pan ? .84 : 1) / Math.min(w, h)};
}

// Sample the skyline once per camera cut. Include moving set pieces (e.g.
// Kochi's giant effigy), stopping at the cast so a jump won't move the globe.
function opening(p, place, counting) {
  const {vw: w, vh: h, portrait, inset} = app;
  const horizon = new Float32Array(80);
  const point = new THREE.Vector3();
  p.view.updateMatrixWorld();
  const scene = cache.get(place.i);
  const parts = scene?.root.children || [];
  for (const part of parts) {
    if (part === scene.people[0]?.root) break;
    if (!part.visible) continue;
    part.updateMatrix();
    for (const mesh of part.children) {
      const pos = mesh.geometry?.attributes.position;
      if (!pos) continue;
      const samples = part === parts[0] ? 13500 : 400;
      const stride = Math.max(3, Math.ceil(pos.count / samples));
      for (let i = 0; i < pos.count; i += stride) {
        point.fromBufferAttribute(pos, i).applyMatrix4(part.matrix);
        if (point.y < 1.8) continue;
        point.project(p.view);
        const j = Math.floor((point.x + 1) * 40);
        if (j >= 0 && j < 80) horizon[j] = Math.max(horizon[j], (1 + point.y) * h / 2);
      }
    }
  }

  // Keep the globe clear of the two text blocks. The countdown frees
  // the ticket corner unless this is a replay, when the ticket remains.
  const compact = h < 520 * screenScale();
  let ceiling = h * .966, maxR = Math.min(.169 * h, .145 * w);
  let left = Math.min(.48, (compact ? .145 : .268) + .014 * place.name.length);
  let right = compact ? .59 : .754, center = compact ? .36 : .53;
  if (portrait) {
    const aurora = place.lat > 63;
    ceiling = counting ? h * .911 : h - inset.top - 13 * screenScale();
    maxR = Math.min((counting || aurora ? .17 : .222) * w, .112 * h);
    left = .05;
    right = .95;
    center = counting ? .284 : aurora ? .65 : .53;
  } else if (counting) {
    maxR *= .84;
    if (app.replay) {
      left = .055;
      right = .355;
      center = .226;
      if (compact) ceiling -= .1 * h;
    } else {
      left = .682;
      right = .958;
      center = .861;
    }
  } else if (!compact) {
    // On later shots the real title, including the star pair, replaces
    // the conservative estimate used before the type has been laid out.
    const name = document.getElementById('name'), box = document.getElementById('here');
    if (name.textContent === place.name) {
      const stars = name.classList.contains('plain') ? 0 : .5 * name.offsetHeight;
      const edge = box.offsetLeft + Math.max(box.offsetWidth, name.offsetWidth + stars);
      left = Math.min(.48, edge / w + .018);
    }
  }
  let best = -Infinity;
  const result = new THREE.Vector3();
  for (const scale of [1, .84, .68]) {
    const radius = maxR * scale;
    const top = ceiling - radius;
    const low = left + .86 * radius / w, high = right - .86 * radius / w;
    if (high < low && scale > .68) continue;
    for (let j = 0; j <= 18; j++) {
      const x = THREE.MathUtils.lerp(low, Math.max(low, high), j / 18);
      const score = scale - Math.abs(x - center) * 2.45 - 6 * occlusion(horizon, w, x, top, radius);
      if (score > best) {
        best = score;
        result.set(x, top / h, radius);
      }
    }
  }
  return result;
}

// Decoded in the background and uploaded between two frames. An ordinary image is
// decoded at its first draw, which holds up a slow laptop for 80 ms per map.
function map(url) {
  const tex = new THREE.Texture();
  const options = {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'};
  fetch(url).then(r => r.blob()).then(b => createImageBitmap(b, options)).then(image => {
    tex.image = image;
    tex.flipY = false;
    tex.needsUpdate = true;
    renderer?.initTexture(tex);
  }).catch(e => console.warn('No globe:', url, e));
  return tex;
}

export function globe() {
  const root = new THREE.Group();
  const earth = map('./earth.webp'), zones = map('./midnights.webp');
  earth.wrapS = zones.wrapS = THREE.RepeatWrapping;
  earth.anisotropy = 4;
  zones.generateMipmaps = false;
  zones.minFilter = THREE.LinearFilter;
  const u = {
    earth: {value: earth}, zones: {value: zones},
    frame: {value: globeFrame}, cell, rotation: {value: new THREE.Matrix3()},
    focus: {value: new THREE.Vector2()}, sunlight: {value: new THREE.Vector3()},
    chosen: {value: 0}, radius: {value: 1}, dpr: {value: 1}, dim: {value: 1},
    seam: {value: 10}, slot: {value: 0}, seconds: {value: 0}, pulse: {value: 0}, motion: {value: 1}
  };
  const body = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, ...behind,
    vertexShader: `
      uniform vec4 frame, cell;
      varying vec2 p;
      void main() {
        p = position.xy * 1.16;
        gl_Position = vec4(((frame.xy + frame.zw * p) * .5 + .5 - cell.xy) / cell.zw * 2. - 1., 1., 1.);
      }`,
    fragmentShader: surface
  }));
  body.frustumCulled = false;
  body.renderOrder = 101;
  const dots = pins(u);
  root.add(body, dots);
  // The twin shows only what a moving globe has outside the split panels.
  const twin = root.clone();
  balls.push(root, twin);
  const spin = new THREE.Quaternion(), matrix = new THREE.Matrix4(), pin = new THREE.Vector3();
  const resting = new THREE.Vector3(.52, .78, 140), target = resting.clone();
  let started = false, lastView = null;

  function update(ms, place, lift, split, dpr) {
    const {vw, vh, flight, calm, dt} = app;
    const p = app.away?.p ?? app.panels[0], shared = split && !app.away;
    const k = flight ? (flight.turn < .5 ? flight.from : flight.to) : place.i;
    // A trip starts from wherever the globe is, also when it changes its mind on the way.
    if (flight) spin.slerpQuaternions(flight.spin ??= spin.clone(), aims[flight.to], flight.turn);
    else if (p.rolling) spin.slerpQuaternions(aims[Math.floor(p.f)], aims[Math.ceil(p.f)], p.f % 1);
    else if (!started || calm) spin.copy(aims[k]);
    else spin.slerp(aims[k], ease(dt, 5));
    u.rotation.value.setFromMatrix4(matrix.makeRotationFromQuaternion(spin));
    pin.fromBufferAttribute(dots.geometry.attributes.position, k).applyQuaternion(spin);
    u.focus.value.set(pin.x, pin.y);
    u.chosen.value = k;

    const counting = !place.quiet && ms >= place.T - 1e4 && ms < place.T + 3400;
    const viewKey = [p.shot, vw, vh, app.inset.top, counting, !!app.replay].join('/');
    if (shared) {
      const [x, y, w, h] = p.px;
      const spot = p.globe;
      if (spot) target.set(x + w * spot.x, y + h * (1 - spot.y), spot.r * Math.min(w * vw, h * vh));
      lastView = null;
    } else if (p.view && viewKey !== lastView && !p.rolling && (!flight || flight.turn > .95)) {
      target.copy(opening(p, place, counting));
      lastView = viewKey;
    }
    resting.lerp(target, started && !calm ? ease(dt, app.join || app.away ? 3.6 : 6) : 1);
    started = true;
    const radius = THREE.MathUtils.lerp(resting.z, Math.min(vh * .326, vw * .36), lift);
    const x = THREE.MathUtils.lerp(resting.x, .5, lift) - .003 * (app.roll || 0);
    const y = THREE.MathUtils.lerp(resting.y, .541, lift);
    u.frame.value.set(x * 2 - 1, y * 2 - 1, 2 * radius / vw, 2 * radius / vh);
    const scale = screenScale();
    root.ready = twin.ready = !!(earth.image && zones.image) && radius > 5 * scale;
    u.radius.value = radius / scale;
    u.seam.value = (app.line - x) * vw / Math.max(1, radius);
    u.dpr.value = dpr * scale * THREE.MathUtils.clamp(u.radius.value / 40, .57, 1);
    u.dim.value += ((shared ? .68 : counting ? .76 : 1) - u.dim.value) * ease(dt, 5);
    u.motion.value = calm ? 0 : 1;
    u.pulse.value = ms % 1600 / 1600;
    u.slot.value = Math.floor(quarter(ms));
    u.seconds.value = Math.max(0, (ms - first) % 900000 / 1000);
    const days = (ms - Date.UTC(2026, 11, 21, 20, 50)) / 864e5;
    const declination = -23.44 * Math.cos(days * 2 * Math.PI / 365.24) * rad;
    const lon = (180 - (ms % 864e5) * 360 / 864e5) * rad;
    u.sunlight.value.set(Math.cos(declination) * Math.cos(lon), Math.sin(declination),
                         -Math.cos(declination) * Math.sin(lon));
    globeIn(0, 0, 1, 1);
    twin.visible &&= split;
  }
  return {root, twin, update};
}
