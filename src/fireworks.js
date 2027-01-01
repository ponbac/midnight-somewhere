import * as THREE from 'three';
import {arcY, rng, surfaceAt} from './kit.js';
import {clamp, smooth, META} from './app.js';

const {sin, cos, exp, sqrt, PI, max, min} = Math;
const tau = PI * 2, wind = .24;
const travel = (drag, t) => (1 - exp(-drag * t)) / drag;
const ramp = t => smooth(clamp(t, 0, 1));
const palette = (a, b, c) => [new THREE.Color(a), new THREE.Color(b), new THREE.Color(c)];
export const colours = {
  gold: palette(0xffdf7c, 0xffb52c, 0xfb6a17),
  coral: palette(0xff9f86, 0xff4143, 0xf91c54),
  rose: palette(0xffa4c7, 0xff3178, 0xff1762),
  teal: palette(0x9ffff1, 0x0ff7cf, 0x1d94f5),
  ice: palette(0xc0faff, 0x45c2ff, 0x647cff),
  violet: palette(0xe4b2ff, 0xce51ff, 0x845dff),
  fire: palette(0xffaf55, 0xff6122, 0xf93517),
};

// Equal distances along the outline keep the points from bunching in the cleft.
function heart() {
  const path = new THREE.CurvePath();
  const point = t => new THREE.Vector2(sin(t) ** 3,
    (13 * cos(t) - 5 * cos(2*t) - 2 * cos(3*t) - cos(4*t) + 2.5) / 16);
  let a = point(0);
  for (let i = 1; i <= 256; i++) {
    const b = point(tau * i / 256);
    path.add(new THREE.LineCurve(a, b));
    a = b;
  }
  return path.getSpacedPoints(64);
}

// One seeded template per shell. A star owns its lifetime and a single trajectory,
// including the exact position at which it hands off to a second generation.
function shell(type, count, speed, drag, gravity, life, trail, taps) {
  const rand = rng(4141 + count), outline = type === 'heart' ? heart() : null;
  const shaped = outline || type === 'ring', stars = [];
  let radius = speed * travel(drag, life);
  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count, phi = i * 2.39996323;
    let y = type === 'willow' ? .04 + .96 * u : 1 - 2 * u;
    let x = cos(phi) * sqrt(1 - y*y), z = sin(phi) * sqrt(1 - y*y);
    let v = speed * (1 + (rand() - .5) * (shaped ? .016 : .12));
    let end = life * (1 + (rand() - .5) * (shaped ? .016 : .18));
    if (outline) {
      x = outline[i].x; y = outline[i].y; z = 0;
    } else if (type === 'ring') {
      x = cos(tau*u); y = sin(tau*u) * .78; z = 0;
    } else if (type === 'palm') {
      const arm = Math.floor(i / 3) - 3;
      y = .67 - .035 * arm*arm + .018 * rand();
      x = .295 * arm + (i % 3 - 1)*.025;
      z = (i % 2 ? .4 : -.4) * sqrt(max(0,1-x*x-y*y));
    } else if (type === 'mine') {
      const a = (u - .5) * 1.12;
      x = sin(a); y = cos(a); z = (rand() - .5) * .18;
      v = speed * (.65 + rand() * .35);
    } else if (type === 'crackle') end = 1 + .18 * (rand() - .5);
    else if (type === 'crossette') end = life;
    const vx = v*x, vy = v*y, vz = v*z;
    const split = type === 'crossette' || type === 'crackle';
    stars.push({vx, vy, vz, drag, gravity, end, trail, taps, split, start: 0,
      x: 0, y: 0, z: 0, phase: rand(), gain: .74 + rand() * .5});
    if (split) {
      const four = type === 'crossette', e = travel(drag, end), phase = rand() * tau;
      for (let j = 0; j < (four ? 4 : 6); j++) {
        const a = four ? phase + j * PI / 2 : rand() * tau;
        const s = four ? 2.4 : 1.4 + rand() * 1.8;
        stars.push({x: vx*e, y: vy*e - gravity*end*end/2, z: vz*e,
          vx: s * cos(a), vy: s * sin(a), vz: four ? 0 : rand() - .5,
          start: end, drift: end - e, end: four ? .68 : .26, drag: four ? 2 : 3,
          gravity: 1, trail, taps, phase: rand(), gain: .7 + rand() * .4});
      }
    }
  }
  if (type === 'crossette') radius += .89;
  if (type === 'crackle') radius += .47;
  return {stars, radius};
}

const shells = {
  peony: shell('peony', 112, 7.4, 2, .75, 1.35, 0, 1),
  chrysanthemum: shell('chrysanthemum', 96, 7.7, 1.9, .85, 1.95, .46, 8),
  willow: shell('willow', 72, 5.4, 1.3, 1.12, 3.8, 1.05, 14),
  palm: shell('palm', 21, 6.5, 1.45, 1.4, 2.7, .74, 11),
  crossette: shell('crossette', 16, 6, 1.85, .85, .82, .16, 4),
  ring: shell('ring', 52, 6.5, 1.85, .7, 1.5, .07, 2),
  strobe: shell('strobe', 64, 6, 2, .8, 2.35, 0, 1),
  glitter: shell('glitter', 84, 6.6, 1.9, .95, 2.4, .6, 8),
  crackle: shell('crackle', 20, 6.5, 2, .9, 1, .06, 2),
  mine: shell('mine', 38, 10, 1.25, 2.2, 1.18, .24, 5),
  heart: shell('heart', 64, 6, 1.9, .65, 1.7, .06, 2),
};

function intensity(t, willow) {
  if (t < .025) return ramp(t / .025);
  if (t < .14) return 1 - .17 * ramp((t - .025) / .115);
  if (willow) return t < .7 ? .83 - .35 * ramp((t - .14) / .56) : .48 * ramp((1 - t) / .3);
  if (t < .58) return .83 - .29 * ramp((t - .14) / .44);
  if (t < .84) return .54 - .3 * ramp((t - .58) / .26);
  return .24 * ramp((1 - t) / .16);
}

// Capsules in screen pixels: dots, tapered paths and the initial glint
// share a depth-tested additive draw. Width and halo survive without bloom.
const vertexShader = `
  attribute vec4 head, tail, light;
  uniform vec2 viewport;
  varying vec2 uvPx;
  varying vec4 tint;
  varying vec3 info;
  void main() {
    mat4 mvp = projectionMatrix * modelViewMatrix;
    vec4 a = mvp * vec4(head.xyz, 1.);
    vec4 b = mvp * vec4(tail.xyz, 1.);
    vec2 d = (b.xy / b.w - a.xy / a.w) * .5 * viewport;
    float len = length(d);
    vec2 dir = len < .001 ? vec2(1.,0.) : d / len;
    float radius = head.w;
    // The halo of a fading spark drops below one level sooner. Trim the quad to it.
    float glow = max(light.r, max(light.g, light.b));
    float reach = clamp(sqrt(2.083 * max(0., log(glow * 730. + .001))), 1., 3.6);
    float pad = tail.w >= 2. ? radius : reach * radius + .6;
    float f = position.x * .5 + .5;
    uvPx = vec2(len * f + position.x * pad, position.y * pad);
    info = vec3(radius, len, tail.w);
    gl_Position = mix(a,b,f);
    // Let low embers disappear behind the town before bloom can reach faces.
    tint = light;
    tint.rgb *= smoothstep(-.05,.17,gl_Position.y / gl_Position.w);
    gl_Position.xy += mat2(dir, vec2(-dir.y,dir.x)) * position.xy * pad * 2. / viewport * gl_Position.w;
  }
`;
const fragmentShader = `
  varying vec2 uvPx;
  varying vec3 info;
  varying vec4 tint;
  void main() {
    float r = info.x, len = info.y, kind = info.z;
    float fade;
    if (kind > 1.5) {
      vec2 p = uvPx / r;
      float d = length(p);
      if (d >= 1.) discard;
      fade = exp(-7.*d) + .8 * exp(-65.*min(abs(p.x),abs(p.y))) * (1.-d);
    } else {
      float t = clamp(uvPx.x, 0., len);
      float d = length(uvPx - vec2(t, 0.));
      float core = 1. - smoothstep(max(r - .55,0.),r + .55,d);
      float halo = exp(-.48*d*d/(r*r));
      fade = (core + .22 * halo) * mix(1., tint.a, t/max(.001,len));
    }
    gl_FragColor = vec4(tint.rgb * fade, 1.);
  }
`;

function quad() {
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex([0,1,2, 2,3,0]);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0], 3));
  return g;
}

// Smoke covers far more pixels than the sparks. It has its own draw, on an
// octagon, with three octaves of value noise baked into one repeating tile.
function haze(viewport) {
  const size = 256, tile = new Uint8Array(size * size), rand = rng(77), sum = new Float32Array(size * size);
  for (const [cells, weight] of [[16,.56], [43,.28], [112,.16]]) {
    const grid = Float32Array.from({length: cells * cells}, rand);
    const at = new Uint16Array(size), next = new Uint16Array(size), f = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      const u = i * cells / size;
      at[i] = u; next[i] = (at[i] + 1) % cells; f[i] = smooth(u - at[i]);
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const a = at[y] * cells, b = next[y] * cells, i = at[x], j = next[x];
      const p = grid[a+i] + (grid[a+j] - grid[a+i]) * f[x], q = grid[b+i] + (grid[b+j] - grid[b+i]) * f[x];
      sum[y*size + x] += weight * (p + (q-p) * f[y]);
    }
  }
  for (let i = 0; i < sum.length; i++) tile[i] = 255 * ramp((sum[i] - .16) / .72) + .5;
  const noise = new THREE.DataTexture(tile, size, size, THREE.RedFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = noise.magFilter = THREE.LinearFilter;
  noise.needsUpdate = true;
  const g = new THREE.InstancedBufferGeometry(), k = Math.SQRT2 - 1;
  g.setIndex([0,1,2, 0,2,3, 0,3,4, 0,4,5, 0,5,6, 0,6,7]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(
    [1,k,0, k,1,0, -k,1,0, -1,k,0, -1,-k,0, -k,-1,0, k,-1,0, 1,-k,0], 3));
  const head = new THREE.InstancedBufferAttribute(new Float32Array(96 * 4), 4).setUsage(THREE.StreamDrawUsage);
  const light = new THREE.InstancedBufferAttribute(new Float32Array(96 * 4), 4).setUsage(THREE.StreamDrawUsage);
  g.setAttribute('head', head); g.setAttribute('light', light);
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: {viewport: {value: viewport}, noise: {value: noise}}, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 head, light;
      uniform vec2 viewport;
      varying vec2 p;
      varying vec4 tint;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(head.xyz, 1.);
        // Let low embers disappear behind the town before bloom can reach faces.
        tint = vec4(light.rgb * smoothstep(-.05,.17,gl_Position.y / gl_Position.w), light.a);
        // Stop where thinning smoke drops below a third of a level.
        float glow = max(tint.r, max(tint.g, tint.b));
        p = position.xy * (1. - .92 * min(1., sqrt(.00013 / max(glow, .0001))));
        gl_Position.xy += p * head.w * 2. / viewport * gl_Position.w;
      }`,
    fragmentShader: `
      uniform sampler2D noise;
      varying vec2 p;
      varying vec4 tint;
      void main() {
        float fade = (1. - smoothstep(.08,1.,length(p))) * texture2D(noise, (p*3. + tint.a) / 16.).r;
        gl_FragColor = vec4(tint.rgb * fade, 1.);
      }`
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return {mesh,
    add(x, y, z, r, c, gain, seed) {
      const i = g.instanceCount;
      if (i >= 96) return;
      head.setXYZW(i, x, y, z, r);
      light.setXYZW(i, c.r*gain, c.g*gain, c.b*gain, seed);
      g.instanceCount = i + 1;
    },
    begin() { g.instanceCount = 0; },
    end() {
      mesh.visible = g.instanceCount > 0;
      if (!mesh.visible) return;
      for (const a of [head, light]) {
        a.updateRanges.length = 0;
        a.addUpdateRange(0, g.instanceCount * 4);
        a.needsUpdate = true;
      }
    }};
}

export function fireworks() {
  const g = quad(), data = new Float32Array(11700 * 12);
  const buffer = new THREE.InstancedInterleavedBuffer(data, 12).setUsage(THREE.StreamDrawUsage);
  const range = {start: 0, count: 0}, viewport = new THREE.Vector2();
  g.setAttribute('head', new THREE.InterleavedBufferAttribute(buffer, 4, 0));
  g.setAttribute('tail', new THREE.InterleavedBufferAttribute(buffer, 4, 4));
  g.setAttribute('light', new THREE.InterleavedBufferAttribute(buffer, 4, 8));
  const pts = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: {viewport: {value: viewport}}, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexShader, fragmentShader,
  }));
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  const puffs = haze(viewport);
  pts.add(puffs.mesh);
  const colour = new THREE.Color(), tint = new THREE.Color();
  let n, limit, small, width;

  function mark(x, y, z, r, c, gain, kind = 0, ex = x, ey = y, ez = z, fade = 1) {
    if (n >= limit || gain < .001 || y < arcY(x)) return;
    if (kind === 2) return puffs.add(x, y, z, r, c, gain, fade);
    let i = n++ * 12;
    data[i++] = x; data[i++] = y; data[i++] = z; data[i++] = r;
    data[i++] = ex; data[i++] = ey; data[i++] = ez; data[i++] = kind;
    data[i++] = c.r * gain; data[i++] = c.g * gain; data[i++] = c.b * gain; data[i] = fade;
  }

  function smoke(q, age, flash) {
    if (age < 0 || age > 3.2) return;
    const {x,y,z,seed,pal,radius,px} = q;
    const dist = (flash.x - x)**2 + (flash.y - y)**2;
    const light = flash.v * exp(-.5 * dist / (radius*radius));
    colour.setRGB(.018,.013,.028).add(tint.copy(pal[1]).multiplyScalar(.105 * exp(-age/.45)))
      .add(tint.copy(flash.c).multiplyScalar(.135 * light));
    const fade = ramp((3.2 - age)/2.8);
    // The main shells leave two clouds. Keep the answering puffs compact
    // so the overlapping colours don't turn the whole sky grey.
    const main = q.size >= .9 && px > 76;
    for (let j = main ? -1 : 0; j <= 1; j += 2) {
      const dx = x + j * radius * .26 + wind * 1.5 * age;
      const dy = y + .12 * age - radius * (.26 + .18 * j);
      mark(dx, dy, z - .4, min(px,158) * (.58 + age * .13), colour, fade, 2, dx, dy, z - .4, seed + j * 7);
    }
  }

  // Solve the ascent backwards from the scheduled break, leaving a luminous trunk.
  function comet(q, age) {
    const t = age + 1.15, palm = q.type === 'palm', span = palm ? .92 : .52;
    if (t < 0 || age >= span) return;
    const {x,y,z,seed} = q;
    const x0 = x - y*.18*sin(seed), y0 = arcY(x0), e = travel(.95,1.15);
    const vx = (x - x0 - wind*(1.15 - e))/e, vy = (y - y0 + .7*1.15**2)/e;
    const taps = small ? 9 : 16;
    let hx, hy;
    for (let j = 0; j <= taps; j++) {
      const a = max(0, t - j*span/taps);
      if (a > 1.15) continue;
      const f = travel(.95,a), nx = x0 + vx*f + wind*(a-f), ny = y0 + vy*f - .7*a*a;
      const w = 1 - j/(taps+1);
      if (!j) mark(nx,ny,z,width*1.32,colours.gold[0],3.7);
      else {
        mark(hx ?? x,hy ?? y,z,width*(.29+.48*w),colours.gold[1],1.7*w*w,1,nx,ny,z,.86);
        const dx = .088*(1-w)*sin(86*a + seed);
        mark(nx+dx,ny,z,width*.6,colours.gold[1],w*(.74+.66*sin(52*a)));
      }
      hx = nx; hy = ny;
      if (a === 0) break;
    }
  }

  function emit(q, age, flash, calm) {
    const {type, seed, pal, x, y, z, radius, right, up} = q;
    const mine = type === 'mine', willow = type === 'willow', ring = type === 'ring';
    if (!calm && !mine) {
      comet(q,age);
      if (age < 0) return;
      smoke(q,age,flash);
      if (age < .075) mark(x,y,z,min(34*width,q.px*.68),colours.gold[0],3.8*(1-age/.075),3);
    }
    const {stars, radius: base} = shells[type];
    const scale = radius/base, angle = ring ? .32 + .11 * sin(seed) : seed;
    const c = cos(angle), s = sin(angle), flat = ring || type === 'heart';
    const source = mine ? clamp(x,-6.5,6.5) : x;
    const ground = mine ? arcY(source) : y;
    const density = clamp(q.px/72,.33,1);
    // Dozens of heads overlap the first few pixels of a break.
    const lift = mine ? .82*ramp(age/.32) : .08 + .92*ramp(age/(willow ? .41 : .28));
    const vertical = mine ? 1.12*(y - ground) / (base - 1.1 * 1.18**2) : scale;
    const horizontal = mine ? min(vertical*1.12, 2.1*scale) : scale;
    const skip = small && !flat && type !== 'palm' && type !== 'crossette' && type !== 'crackle';
    for (let i = 0; i < stars.length; i += skip ? 2 : 1) {
      const a = stars[i], elapsed = age - a.start;
      if (elapsed < 0 || elapsed > a.end + (a.split ? 0 : a.trail)) continue;
      if (type === 'strobe' && elapsed > .4 && (elapsed*2 + a.phase) % 1 > .24) continue;
      const life = min(1, elapsed / a.end), gain = a.split ? .75 : intensity(life, willow);
      const ox = source + (a.x*c - a.z*s)*scale + wind*(a.drift || 0);
      const oy = ground + a.y*vertical, oz = z + (a.z*c + a.x*s)*scale*.55;
      let vx = horizontal * (a.vx*c - a.vz*s);
      let vy = a.vy*vertical, vz = scale*.55*(a.vz*c + a.vx*s);
      if (mine) {
        vx = a.vx*horizontal + (x-source)/travel(a.drag,a.end); vz = a.vz*scale;
      } else if (flat || type === 'palm' || (type === 'crossette' && a.start)) {
        const dx = (ring ? a.vx*c - a.vy*s : a.vx) * scale;
        const dy = (ring ? a.vy*c + a.vx*s : a.vy) * scale;
        vx = right.x*dx + up.x*dy;
        vy = right.y*dx + up.y*dy;
        vz = right.z*dx + up.z*dy;
      }
      const gravity = a.gravity*vertical*.5;
      const taps = small ? Math.ceil(a.taps/2) : a.taps;
      const size = width * (.94+.24*density) * (.88 + .25*a.phase) * (flat ? 1.24 : 1);
      const power = lift * (.74+.26*density) * a.gain * (1+min(.64,age*.57));
      let hx, hy, hz;
      for (let j = 0; j < taps; j++) {
        const f = j/taps, t = max(0, elapsed - a.trail*f);
        if (t > a.end) continue;
        const e = travel(a.drag,t), u = t / a.end, drift = wind*(t-e);
        const nx = ox + vx*e + drift;
        const ny = oy + vy*e - gravity*t*t;
        const nz = oz + vz*e;
        const mix = a.start ? .8 : u;
        if (mix < .24) colour.copy(pal[0]).lerp(pal[1], mix/.24);
        else colour.copy(pal[1]).lerp(pal[2], min(1,(mix-.24)/.56));
        if (!j) {
          mark(nx,ny,nz,size,colour,4.15*gain*power);
        } else if (hx != null) {
          const fade = (1-f)**2, taper = .32 + .68*(1-f);
          const light = (willow ? 2.4 : 1.75) * (a.split ? .75 : intensity(u,willow)) * power * fade;
          mark(hx,hy,hz,size*.62*taper,colour,light,1,nx,ny,nz,fade/((1-f+1/taps)**2));
          if (willow && !small && (a.phase*37 + j*5.2) % 1 < .25)
            mark(nx,ny,nz,size*.73,colours.gold[1],1.6*power*fade*(1-u));
          if (type === 'glitter' && (a.phase*13 + j*7.31 + elapsed*3) % 1 < .18)
            mark(nx,ny,nz,size*.8,colours.gold[0],2.7*power*(1-u));
        }
        hx = nx; hy = ny; hz = nz;
        if (t === 0) break;
      }
    }
  }

  return {pts, emit,
    begin(w,h,compact) {
      viewport.set(w,h);
      puffs.begin();
      n = 0; small = compact; limit = compact ? 1920 : 11700;
      width = clamp(min(w,h) / 640, .98, 1.46);
    },
    end() {
      puffs.end();
      pts.visible = n > 0 || puffs.mesh.visible;
      g.instanceCount = n;
      if (n) {
        range.count = n * 12;
        buffer.updateRanges[0] = range;
        buffer.needsUpdate = true;
      }
    },
  };
}

// Two side cannons. The flat pose is built on the tangent to the drum,
// so the last fraction of a turn and one short bounce end on the ground.
export function confetti() {
  const count = 168, g = quad(), random = rng(1949);
  const target = new THREE.InstancedBufferAttribute(new Float32Array(count*4),4);
  const motion = new THREE.InstancedBufferAttribute(new Float32Array(count*4),4);
  const dye = new THREE.InstancedBufferAttribute(new Float32Array(count*3),3);
  const c = new THREE.Color();
  const floor = META.map(() => new THREE.InstancedBufferAttribute(new Float32Array(count),1));
  for (let i = 0; i < count; i++) {
    const x = (.45 + random()*6.25) * (i % 2 ? 1 : -1);
    const z = -.45 + random() * 4.9;
    target.setXYZW(i,x,z,(i % 4 < 2 ? .35 : 2.1) + random()*.16, .7 + random()*.6);
    motion.setXYZW(i,random(),random(),random(),random());
    const r = random();
    c.set(r < .45 ? 0xffc64e : r < .7 ? 0xff6a60 : r < .9 ? 0x68dfbb : 0xfff0cc);
    dye.setXYZ(i,c.r,c.g,c.b);
  }
  g.setAttribute('target', target); g.setAttribute('motion', motion); g.setAttribute('dye', dye);
  const uniforms = {time:{value:0}, place:{value:0}};
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 target, motion;
      attribute vec3 dye;
      attribute float landing;
      uniform float time, place;
      varying vec4 paper;
      mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
      void main() {
        float t = time - target.z, x = target.x, phase = motion.w * 6.283 + place;
        float height = 5.1 + 2.2 * motion.z;
        float rise = .5 + .24 * motion.x;
        float land = rise + height / (1.35 + .75 * motion.y);
        float contact = t - land;
        float air = 1. - smoothstep(-.25, 0., contact);
        float spin = 1. - smoothstep(0., .14, contact);
        float launch = 1. - pow(1. - clamp(t / rise,0.,1.),2.);
        float h = mix(1.2, height, launch) * (1.-clamp((t-rise)/(land-rise),0.,1.));
        float wobble = sin(t * (3.77 + 3.14*motion.x) + phase);
        float side = sign(x);
        float drift = max(0.,land-t)*.24;
        float dx = mix(side * 3.3, x-drift, launch);
        dx += air * (.15+.21*motion.z) * wobble;
        float z = target.y - air * max(0.,target.y-.6) * smoothstep(.3,1.3,h);
        float y = -dx*dx/120. + landing + .018 + h + .04*sin(clamp(contact/.14,0.,1.)*3.14159);
        vec3 p = vec3(position.x*.028,0.,-position.y*.066) * target.w;
        p.yz = turn((phase + t * (5. + 4.*motion.z)) * spin) * p.yz;
        p.xy = turn((phase + t * (2. + 3.*motion.w)) * spin) * p.xy;
        p.xz = turn(phase + air*wobble) * p.xz;
        p.y -= dx*p.x/60.;
        float hold = motion.w < .45 ? 112. + 59.*motion.x : 5. + 4.*motion.x;
        float fade = 1. - smoothstep(0.,1.5,contact-hold);
        paper = vec4(dye * (.83 + spin*(.27 + .34*wobble)),fade);
        gl_Position = t < 0. || fade == 0. ? vec4(2.,2.,2.,1.) :
          projectionMatrix * modelViewMatrix * vec4(p + vec3(dx,y,z),1.);
      }
    `,
    fragmentShader: `
      varying vec4 paper;
      void main() { gl_FragColor = vec4(paper.rgb * (gl_FrontFacing ? 1. : .65),paper.a); }
    `,
  });
  material.forceSinglePass = true;
  const pts = new THREE.Mesh(g, material);
  pts.frustumCulled = false; pts.renderOrder = 4;
  return {pts, show(k,s,small,site) {
    pts.visible = s >= .35 && s < 181;
    if (!pts.visible) return;
    const landing = floor[k];
    if (site && !landing.version) {
      for (let i = 0; i < count; i++) {
        const surface = surfaceAt(site,target.getX(i),target.getY(i));
        landing.setX(i,surface?.h ?? 0);
      }
      landing.needsUpdate = true;
    }
    g.setAttribute('landing',landing);
    uniforms.time.value = s;
    uniforms.place.value = k * 2.4;
    g.instanceCount = small ? 32 : count;
  }};
}
