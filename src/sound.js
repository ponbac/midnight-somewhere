// One listener follows the leading place. All times below are AudioContext seconds.
import {app, query} from './app.js';

const db = d => 10 ** (d / 20);
const between = (lo, hi) => lo + Math.random() * (hi - lo);
const clips = {};
let ac, master, scene, timer, sleep, enabled = false;
export const on = () => enabled;
// What can be heard, one by one. Kept for the next visit.
export const tracks = {fireworks: true, cheers: true, bells: true, chatter: true, air: true};
try { for (const [t, v] of Object.entries(JSON.parse(localStorage.tracks))) if (t in tracks) tracks[t] = !!v; } catch { /* first visit */ }
export function setTrack(track, value) {
  tracks[track] = value;
  try { localStorage.tracks = JSON.stringify(tracks); } catch { /* private window */ }
  scene?.out[track].gain.setTargetAtTime(value ? 1 : 0, ac.currentTime, .06);
}

async function load(name) {
  try {
    const file = await fetch('/audio/' + name + '.mp3');
    if (!file.ok) throw Error(file.statusText);
    clips[name] = await ac.decodeAudioData(await file.arrayBuffer());
  } catch (e) {
    console.warn('Skipped sound:', name, e);
  }
}

function gain(value, into) {
  const node = new GainNode(ac, {gain: value});
  node.connect(into);
  return node;
}

function filter(type, frequency, into, Q = .7) {
  const node = new BiquadFilterNode(ac, {type, frequency, Q});
  node.connect(into);
  return node;
}

function pan(x, into) {
  const node = new StereoPannerNode(ac, {pan: x});
  node.connect(into);
  return node;
}

// A bank of octaves changing at successively slower rates makes soft pink noise.
function airBuffer() {
  const noise = ac.createBuffer(1, 32000 * 8, 32000);
  const a = noise.getChannelData(0), rows = new Float32Array(10);
  let sum = 0;
  for (let i = 1; i < a.length; i++) {
    const r = Math.min(9, 31 - Math.clz32(i & -i));
    sum -= rows[r];
    rows[r] = between(-1, 1);
    sum += rows[r];
    a[i] = (sum + between(-1, 1)) * .52;
  }
  return noise;
}

function retire(fade) {
  if (!scene) return;
  const now = ac.currentTime;
  scene.bus.gain.setTargetAtTime(0, now, fade / 7);
  for (const [source, start] of scene.sources) source.stop(start > now ? now : now + fade);
  scene = null;
}

function listen() {
  clearTimeout(sleep);
  clearInterval(timer);
  if (!enabled || document.hidden) {
    retire(.12);
    sleep = setTimeout(() => ac.suspend(), 160);
    return;
  }
  timer = setInterval(schedule, 25);
  return ac.resume();
}

export async function toggle() {
  if (!ac) {
    ac = new AudioContext();
    master = new DynamicsCompressorNode(ac, {threshold: -12, ratio: 3, knee: 6, attack: .008, release: .24});
    master.connect(gain(db(0), ac.destination));
    document.addEventListener('visibilitychange', listen);
    for (const name of ['murmur', 'cheer', 'boom', 'crackle', 'bell', 'whistle']) load(name);
    clips.air = airBuffer();
  }
  enabled = !enabled;
  await listen();
  return enabled;
}

function start(node, at, into, duration, offset) {
  const sources = scene.sources;
  sources.set(node, at);
  node.onended = () => sources.delete(node);
  node.connect(into);
  if (offset == null) node.start(at);
  else node.start(at, offset);
  if (duration) node.stop(at + duration);
}

function sample(name, at, level, x = 0, options = {}) {
  const buffer = clips[name];
  if (!buffer) return;
  const {rate = 1, offset = 0, fade = .006, attack = fade, lowpass, into} = options;
  const duration = options.duration ?? (buffer.duration - offset) / rate;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const out = pan(x, into);
  const env = gain(0, lowpass ? filter('lowpass', lowpass, out) : out);
  const a = env.gain;
  a.setValueAtTime(0, at);
  a.linearRampToValueAtTime(level * .707, at + attack / 2);
  a.linearRampToValueAtTime(level, at + attack);
  a.setValueAtTime(level, at + duration - fade);
  a.linearRampToValueAtTime(level * .707, at + duration - fade / 2);
  a.linearRampToValueAtTime(0, at + duration);
  start(source, at, env, duration, offset);
}

const coast = new Set(['kiritimati', 'suva', 'auckland', 'sydney', 'darwin', 'eucla', 'kochi',
  'singapore', 'capetown', 'lisbon', 'mindelo', 'pontadelgada', 'noronha']);

function ambience({meta, quiet, def, airBus}, now) {
  // Distant traffic under the city, a wash and a brighter crest by the sea,
  // or a low wind with a little high drifting hiss over the snow.
  const sea = coast.has(meta.id);
  const layers = quiet ? [[460, -40, .073], [950, -48, .12]]
    : def.snow ? [[700, -38, 1 / 9], [2900, -44, .156]]
    : sea ? [[640, -38, .13], [3200, -39, .13]]
    : [[190, -40, .074], [850, -42, 1 / 9]];
  for (const [i, [hz, level, speed]] of layers.entries()) {
    const band = filter('highpass', i ? hz / 3 : 65, pan(i ? .46 : -.24, airBus));
    const a = gain(db(level), filter('lowpass', hz, band));
    const lfo = ac.createOscillator(), air = ac.createBufferSource();
    lfo.frequency.value = speed;
    start(lfo, now, gain(db(level) * (sea && !quiet ? .68 : .33), a.gain));
    air.buffer = clips.air;
    air.loop = true;
    air.playbackRate.value = between(.94, 1.06);
    start(air, now, a, null, between(0, 7));
  }
}

// Short, unequal reflections give the mono recordings width without looping a cheer.
function crowdSpace(bus) {
  const people = gain(1, bus);
  const walls = filter('lowpass', 3800, filter('highpass', 260, gain(db(-16), bus)));
  for (const [x, delayTime] of [[-1, .031], [1, .053]]) {
    const echo = new DelayNode(ac, {delayTime});
    people.connect(echo);
    echo.connect(pan(x, walls));
  }
  return people;
}

function crowdLevel(s) {
  if (s < -60) return -20;
  if (s < -40) return -16;
  if (s < -30) return -13;
  if (s < -12) return -11;
  if (s < -.2) return -17;
  if (s < 0) return -23;
  if (s < 4) return -18;
  if (s < 24) return -12;
  if (s < 80) return -14;
  return s < 86 ? -15 : -16;
}

function murmur(m, s, now) {
  if (!clips.murmur) return;
  const level = crowdLevel(s);
  if (m.level !== level) {
    const duck = s >= -.2 && s < 0;
    m.airBus.gain.setTargetAtTime(duck ? .5 : 1, now, duck ? .035 : .32);
    m.crowd.gain.setTargetAtTime(db(level), now, duck ? .035 : s < -12 ? .9 : .32);
    m.level = level;
  }
  for (const voice of m.voices) {
    if (voice.next > now + .15) continue;
    const at = Math.max(now, voice.next), side = voice.x !== 0;
    const duration = side ? between(2.5, 4) : between(5.1, 5.55);
    const offset = side ? between(.25, 6 - duration) : between(.15, .75);
    // On entry the whole room is already fading in. Use the longer fade only between clips.
    sample('murmur', at, side ? db(s < -48 ? -12 : -7) : 1, voice.x, {
      rate: between(.98, 1.02), offset, duration, fade: .42, attack: voice.next ? .42 : .03, into: m.crowd
    });
    voice.next = at + duration - .42;
  }
}

const local = now => scene.s + (now - scene.at) * scene.speed;

export function update({k, s, quiet, split, meta, def}) {
  if (!enabled || document.hidden || ac.state !== 'running') return;
  const now = ac.currentTime;
  const speed = app.replay || !query.has('t') ? 1 : Number(query.get('speed') || 1);
  const mixed = split && !!app.plan.group?.title;
  if (!scene || k !== scene.k || mixed !== scene.mixed || speed !== scene.speed || Math.abs(s - local(now)) > .3) {
    retire(.48);
    const bus = gain(0, master), out = {};
    for (const t in tracks) out[t] = gain(tracks[t] ? 1 : 0, bus);
    const people = t => quiet ? out[t] : crowdSpace(out[t]);
    bus.gain.setTargetAtTime(1, now, .095);
    scene = {
      k, meta, quiet, mixed, def, speed, bus, out, cheering: people('cheers'), ringing: people('bells'), sources: new Map(), latest: {},
      airBus: gain(1, out.air),
      crowd: gain(db(crowdLevel(s)), filter('highpass', 120, people('chatter'))),
      voices: [0, -.35, .35].map(x => ({x, next: 0})),
      beat: Math.ceil(s) - 1, reports: []
    };
    ambience(scene, now);
  }
  scene.at = now;
  scene.s = s;
  schedule();
}

function schedule() {
  if (!scene || scene.quiet) return;
  const now = ac.currentTime, s = local(now);
  murmur(scene, s, now);
  if (scene.mixed || scene.speed <= 0) return;
  // Look ahead from the latest wall-clock reading. Never play missed beats on a seek.
  const beat = Math.floor(s + .15 * scene.speed);
  if (beat <= scene.beat) return;
  scene.beat = beat;
  const when = now + (beat - s) / scene.speed;
  if (when < now - .08) return;
  if (beat >= -10 && beat < 0) tick(beat === -1, when);
  if (beat === 0) cheer(1, when);
  const chime = scene.def.bell;
  if (!chime || beat < chime.from || beat > chime.to || (beat - chime.from) % chime.every !== 0) return;
  if (scene.meta.id === 'lisbon' && beat > 44) return; // Twelve raisins, twelve chimes.
  bell(undefined, beat < -60 || beat > 90 ? .6 : 1, when);
}

function once(key, at, gap) {
  if (!scene || scene.quiet || at < (scene.latest[key] ?? -Infinity) + gap) return false;
  scene.latest[key] = at;
  return true;
}

function tone(at, hz, level, duration, {endHz = hz, attack = .008, into}) {
  const o = ac.createOscillator(), env = gain(0, into);
  o.frequency.setValueAtTime(hz, at);
  o.frequency.exponentialRampToValueAtTime(endHz, at + duration);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(level, at + attack);
  env.gain.exponentialRampToValueAtTime(level * .002, at + duration - .002);
  env.gain.linearRampToValueAtTime(0, at + duration);
  start(o, at, env, duration);
}

export function tick(last, at = ac?.currentTime) {
  if (!once('tick', at, .45) || scene.mixed) return;
  tone(at, 480, db(last ? -17 : -19), .075, {endHz: 290, attack: .002, into: scene.out.bells});
  sample('air', at, .025, 0, {offset: between(1, 6), duration: .008, fade: .003, lowpass: 3600, into: scene.out.bells});
}

export function cheer(strength = 1, at = ac?.currentTime) {
  if (!once('cheer', at, 6) || scene.mixed) return;
  sample('cheer', at + .06, db(-5) * strength, 0, {into: scene.cheering});
}

export function bell(freq, strength = 1, at = ac?.currentTime) {
  if (!scene?.def.bell || !once('bell', at, 2)) return;
  const id = scene.meta.id;
  if (id === 'tokyo' || id === 'seoul') {
    const root = freq ?? (id === 'tokyo' ? 138 : 112);
    const bronze = pan(-.24, scene.ringing);
    for (const [ratio, level, dur, lag] of [[1, .092, 6, .018], [2.03, .047, 4, .009], [2.47, .034, 2, .003], [3.86, .021, 1, 0]]) {
      tone(at + lag, root * ratio, level * strength, dur, {into: bronze});
    }
  } else {
    const rate = {london: .92, lisbon: 1.08, madrid: 1.18, stockholm: 1}[id] ?? 1;
    sample('bell', at, db(-11) * strength, -.17, {rate, into: scene.out.bells});
  }
}

export function crackle(delay = 0, strength = 1, x = 0) {
  if (!scene) return;
  const at = ac.currentTime + delay;
  if (!once('crackle', at, .37)) return;
  sample('crackle', at, db(-10) * Math.min(strength, 1), x * .5, {
    duration: between(.6, 1.5), offset: between(.02, .86), fade: .045, rate: between(.95, 1.06),
    into: filter('highpass', 450, scene.out.fireworks)
  });
}

export function whistle(delay = 0, x = 0) {
  if (!scene) return;
  const at = ac.currentTime + delay;
  if (local(at) <= 0 || !once('whistle', at, 1.1)) return;
  sample('whistle', at, db(-19), x * .5, {rate: between(.94, 1.07), into: scene.out.fireworks});
}

export function boom(delay = 0, strength = 1, x = 0) {
  if (!scene || scene.quiet) return;
  const far = strength < .8, flash = ac.currentTime + delay;
  const impact = flash + (far ? .68 : .26);
  // Merge a volley at the flash, and also limit arrivals if a near shell overtakes a far one.
  scene.reports = scene.reports.filter(t => t > ac.currentTime - 1);
  const arrivals = scene.reports.filter(t => Math.abs(impact - t) < 1);
  if (arrivals.length >= 2 || arrivals.some(t => Math.abs(impact - t) < .18) || !once('flash', flash, .18)) return;
  scene.reports.push(impact);
  const rate = far ? between(.84, .96) : between(.93, 1.09);
  const at = impact - .04 / rate, level = db(far ? -7 : -4) * Math.min(strength, 1);
  sample('boom', at, level, x * .5, {rate, lowpass: far ? 1400 : 3200, into: scene.out.fireworks});
  sample('boom', at + .175, level * db(-13), -x * .35, {rate, lowpass: 1000, into: scene.out.fireworks});
  crackle(impact - ac.currentTime + .12, strength, x);
}
