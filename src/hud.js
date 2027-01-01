// The printed layer of the theatre. Only the local clock follows a replay.
import {app, META, GROUPS, nextG, prevG, secs, msOf, query, clamp} from './app.js';
import {visit, live, replay, openPanel, direct} from './director.js';
import {clockAt, localTz, left, now} from './time.js';
import * as snd from './sound.js';

const $ = id => document.getElementById(id);
const body = document.body;
const num = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const languages = {
  kiritimati: 'gil', auckland: 'mi', tokyo: 'ja', seoul: 'ko', manila: 'fil', taipei: 'zh-Hant',
  bangkok: 'th', jakarta: 'id', yangon: 'my', dhaka: 'bn', kathmandu: 'ne', kochi: 'ml',
  almaty: 'kk', dubai: 'ar', tbilisi: 'ka', istanbul: 'tr', nairobi: 'sw', athens: 'el',
  capetown: 'af', helsinki: 'fi', cairo: 'ar', stockholm: 'sv', madrid: 'es', copenhagen: 'da',
  paris: 'fr', rome: 'it', berlin: 'de', amsterdam: 'nl', edinburgh: 'gd', reykjavik: 'is',
  lisbon: 'pt', mindelo: 'pt', pontadelgada: 'pt', nuuk: 'kl', noronha: 'pt',
};
const dateFormats = new Map();
function dateAt(zone, ms) {
  if (!dateFormats.has(zone)) {
    dateFormats.set(zone, new Intl.DateTimeFormat('en-GB', {timeZone: zone, dateStyle: 'long'}));
  }
  return dateFormats.get(zone).format(ms);
}
// flag-icons (MIT), public/flags
const flags = {kiritimati: 'ki', auckland: 'nz', suva: 'fj', sydney: 'au', adelaide: 'au', brisbane: 'au', darwin: 'au', tokyo: 'jp', seoul: 'kr', eucla: 'au',
  manila: 'ph', taipei: 'tw', singapore: 'sg', bangkok: 'th', jakarta: 'id', yangon: 'mm', dhaka: 'bd', kathmandu: 'np', kochi: 'in', almaty: 'kz', kabul: 'af',
  dubai: 'ae', tbilisi: 'ge', tehran: 'ir', istanbul: 'tr', nairobi: 'ke', athens: 'gr', capetown: 'za', helsinki: 'fi', cairo: 'eg', stockholm: 'se', madrid: 'es',
  copenhagen: 'dk', paris: 'fr', rome: 'it', berlin: 'de', amsterdam: 'nl', edinburgh: 'gb-sct', london: 'gb', reykjavik: 'is', lisbon: 'pt', mindelo: 'cv',
  pontadelgada: 'pt', nuuk: 'gl', noronha: 'br'};
function fly(el, m) {
  const code = flags[m.id];
  if (el.dataset.flag === code) return el;
  el.dataset.flag = code;
  el.style.backgroundImage = `url(/flags/${code}.svg)`;
  return el;
}
const flagOf = m => {
  const el = document.createElement('span');
  el.className = 'flag';
  return fly(el, m);
};
function set(el, value) {
  if (el.textContent === value) return false;
  el.textContent = value;
  return true;
}
function greeting(el, m, value) {
  const language = languages[m.id] || 'en';
  if (el.lang !== language) el.lang = language;
  return set(el, value);
}

// The timer is available on demand. Only the two milestones enter the live region.
const placeList = new Intl.ListFormat('en-GB');
function milestone(m, group, arrived, replaying = false) {
  const places = group ? placeList.format(group.ks.map(k => META[k].name)) : m.name;
  const message = arrived ? `Happy New Year, ${places}!` : `Counting down to midnight in ${places}.`;
  const local = arrived && !group && languages[m.id];
  const status = $('announce'), line = (replaying ? 'Replay. ' : '') + message;
  if (status.textContent !== line + (local ? ' ' + m.greet : '')) {
    if (local) {
      const text = document.createElement('bdi');
      greeting(text, m, m.greet);
      status.replaceChildren(line + ' ', text);
    } else status.textContent = line;
  }
  return message;
}

let loading = true, noGL = false, docked = false;
// The featured place of a shared screen, also while the story has moved on and the pictures have not.
const leadOf = p => app.plan.group === p.g ? app.plan.open : p.open ? p.k : null;
export function place() {
  const p = app.panels[0];
  if (app.away) return app.away.p.k;
  if (!p?.solo) return p ? leadOf(p) ?? p.k : app.plan.open ?? 0;
  const f = app.flight;
  return f ? f.turn < .5 ? f.from : f.to : clamp(Math.round(app.foc), 0, META.length - 1);
}

let intro = [];
function introduce(first) {
  const fade = app.calm || first, late = app.join || app.away ? 420 : 0; // the picture moves first
  for (const a of intro) a.cancel();
  intro = [$('name'), $('greet'), $('cap')].map(el => el.animate([{opacity: 0, transform: fade ? 'none' : 'translateY(7px)'}, {opacity: 1, transform: 'none'}],
      {duration: first ? 220 : app.calm ? 120 : 480, delay: late + (fade || el.id === 'name' ? 0 : 90),
        easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}));
}

export function words() {
  const {ms} = app;
  if (loading) clearArrival();
  if (noGL) {
    // The WebGL-free loop has no stage to move or director tick.
    app.plan = direct(ms);
    app.foc = app.goal = app.plan.solo ?? app.plan.open ?? app.plan.group.ks[0];
  }
  const k = place(), m = META[k], time = msOf(k), s = (time - m.T) / 1000;
  const panel = app.panels[0], g = app.away ? null : panel?.g, group = g && leadOf(panel) == null;
  const {plan, flight} = app, going = plan.open ?? plan.solo ?? app.goal;
  const onward = panel?.solo && !flight && !panel.roll && app.drag == null && plan.solo !== app.foc && !plan.group?.ks.includes(app.foc);
  const leaving = flight?.turn < .5 || onward || app.pause > 0 || app.away?.on || (panel?.roll?.progress < .5 && !panel.roll.snap);
  body.classList.toggle('departing', !app.calm && !!leaving);
  body.classList.toggle('shifting', app.pause > 0);
  body.classList.toggle('away', !!app.away);
  const rep = app.replay?.k === k, held = !!app.hold;
  const name = group ? g.title || `${num[g.ks.length]} places, one midnight` : m.name;
  const localClock = clockAt(m.tz, time, rep);
  const sceneState = m.quiet ? 'A quiet night' : s < 0 ? 'Getting ready' : dateAt(m.tz, time);
  const changed = set($('name'), name);
  if ($('flag').hidden !== !!group) $('flag').hidden = !!group;
  if (!group) fly($('flag'), m);
  const revealed = greeting($('greet'), m, !group && s >= 0 ? m.greet : '');
  if (group && g.title) set($('state'), 'Around the world');
  else {
    const start = rep ? 'Replay' : localClock, end = rep ? localClock : sceneState;
    if ($('state').textContent !== start + ' · ' + end) {
      const dot = document.createElement('span');
      dot.textContent = ' · ';
      $('state').replaceChildren(start, dot, end);
    }
  }
  set($('cap'), g ? g.cap || '' : m.caption);
  for (const p of app.panels) {
    if (!p.gr) continue;
    const local = META[p.k];
    if (p.g.title) set(p.gr, clockAt(local.tz, ms));
    else greeting(p.gr, local, secs(p.k) >= 0 ? local.greet : '');
  }

  const modeChanged = $('live').hidden === held;
  const focusRail = modeChanged && !held && $('live').matches(':focus-visible');
  const focusLive = rep && !$('again').hidden && $('again').matches(':focus-visible');
  if (modeChanged || loading) {
    body.classList.toggle('held', held);
    $('live').hidden = !held;
    $('auto').hidden = held;
  }
  const hideReplay = !!g || m.quiet || s <= 120;
  if ($('again').hidden !== hideReplay) $('again').hidden = hideReplay;

  const mid = !m.quiet && !g?.title && app.lift <= .5 && s >= -10 && s < 3.4;
  const numeral = mid ? s < 0 ? String(Math.ceil(-s)) : '2027' : '';
  if (mid && (changed || $('count').textContent !== numeral)) {
    milestone(m, g ?? app.plan.group, s >= 0, rep);
  } else if (changed && !(loading && s >= 0 && s < 6 && $('announce').textContent)) {
    set($('announce'), name);
  }
  const ended = showCount(numeral, s, rep);
  const n = nextG(ms);
  const pause = mid && !rep && (s < 0 || !docked);
  body.classList.toggle('pause-ticket', pause);
  const ticketChanged = ticket(n, ms);
  if (pause && n && docked) {
    set($('crossing'), 'Midnight at ' + clockAt(localTz, n.T) + ' your time');
  }
  if (loading) {
    body.classList.remove('loading');
    clearInterval(preroll);
  }
  // First every change, then every measurement: the page is laid out once, not once per question.
  const stop = flight || app.away?.on ? going : k;
  rail(stop, ms); // the timetable leaves together with the globe
  if (changed || revealed || modeChanged || ticketChanged || loading || ended) measure();
  recentre(stop);
  if (changed || loading || ended) introduce(loading);
  if (focusLive) $('live').focus({preventScroll: true});
  if (focusRail) {
    // During a flight the destination is known before its title becomes visible.
    const target = app.plan.solo ?? app.plan.open ?? app.plan.group.ks[0];
    items[target].focus({preventScroll: true});
  }
  loading = false;
}

function numeralFace(value) {
  const b = document.createElement('b');
  b.textContent = value;
  if (value === '2027') b.className = 'year';
  return b;
}

// The time of the hit is absolute. Even a tab waking up just after zero gets the year.
function showCount(value, s, replaying) {
  const box = $('count');
  if (value === box.textContent) return false;
  body.classList.toggle('counting', !!value);
  const year = value === '2027';
  if (value && !year) {
    if (!box.hasAttribute('role')) box.setAttribute('role', 'timer');
    box.setAttribute('aria-label', value + (value === '1' ? ' second' : ' seconds') + ' until midnight');
  } else {
    box.removeAttribute('role');
    box.removeAttribute('aria-label');
  }
  if (!value) {
    box.replaceChildren();
    return true;
  }
  const b = numeralFace(value);
  if (!year) b.setAttribute('aria-hidden', 'true');
  box.replaceChildren(b);
  const speed = replaying || !query.has('t') ? 1 : Number(query.get('speed') || 1);
  if (speed <= 0) return false;
  const age = year ? s : s - Math.floor(s);
  if (year) {
    b.animate([{opacity: 1, offset: 0}, {opacity: 1, offset: app.calm ? .965 : .825}, {opacity: 0}],
      {duration: 3400 / speed, delay: -age * 1000 / speed, fill: 'forwards'});
  }
  if (!app.calm) {
    const rise = body.classList.contains('split') ? '.055em' : '18px';
    const frames = year ? [`translateY(${rise})`, 'none'] : ['scale(.86)', 'scale(1.04)', 'scale(1)'];
    b.animate({transform: frames},
      {duration: (year ? 480 : 300) / speed, delay: -age * 1000 / speed, easing: 'cubic-bezier(.2,.8,.25,1)'});
  }
  return false;
}

// Rebuild only on a change of format (hours → minutes). Flip just the changed leaves.
let shown = '', nextStop = null, resumePunch = false;
function flaps(value) {
  if (shown === value) return;
  const clock = $('nleft');
  const digits = value.split(':');
  const units = ['hour', 'minute', 'second'].slice(-digits.length);
  const label = digits.map((n, i) => +n + ' ' + units[i] + (+n === 1 ? '' : 's')).join(' ');
  clock.setAttribute('aria-label', label);
  if (value.length !== shown.length) {
    clock.classList.toggle('hours', value.length > 5);
    clock.classList.toggle('longer', value.length > 8);
    clock.replaceChildren(...Array.from(value, char => {
      const tile = document.createElement(char === ':' ? 'em' : 'b');
      tile.setAttribute('aria-hidden', 'true');
      tile.textContent = char;
      if (char !== ':') {
        tile.append(document.createElement('i'));
        tile.addEventListener('animationend', e => {
          if (e.animationName === 'drop') tile.classList.remove('flip');
        });
      }
      return tile;
    }));
  } else {
    for (let i = 0; i < value.length; i++) {
      if (shown[i] === value[i]) continue;
      const tile = clock.children[i];
      tile.firstChild.data = value[i];
      if (!app.calm && !body.classList.contains('pause-ticket')) {
        tile.dataset.old = tile.lastChild.dataset.old = shown[i];
        tile.dataset.new = value[i];
        tile.classList.add('flip');
      }
    }
  }
  shown = value;
}
function ticket(n, ms) {
  const stub = $('next'), changed = nextStop !== n;
  if (changed) {
    resumePunch = !!nextStop && ms >= nextStop.T && ms - nextStop.T < 5000;
    nextStop = n;
    stub.classList.toggle('finished', !n);
    set($('nlabel'), n ? 'Next midnight in' : 'That was the last one');
    set($('your'), n ? clockAt(localTz, n.T) + ' your time' : '');
    if (!n) {
      shown = '';
      $('nleft').removeAttribute('aria-label');
      set($('nleft'), 'Happy 2027!');
      set($('nname'), `All ${META.length} places have reached midnight.`);
    }
    const title = n ? 'Next up, ' + META[n.ks[0]].name : 'Happy 2027!';
    document.title = title + ' | Midnight, somewhere';
  }
  if (n) flaps(left(n.T - ms));
  if (resumePunch && !body.classList.contains('pause-ticket')) {
    if (!app.calm) stub.classList.add('punched');
    resumePunch = false;
  }
  return changed;
}
$('next').addEventListener('animationend', e => {
  if (e.animationName === 'punch') $('next').classList.remove('punched');
});

function ticketNames() {
  if (!nextStop) return;
  const all = nextStop.ks.map(k => META[k].name);
  const label = $('nname');
  const short = all[0] + ' + ' + (all.length - 1) + ' more';
  const full = all.length > 1 ? all.slice(0, -1).join(', ') + ' & ' + all.at(-1) : all[0];
  set($('sharing'), full);
  if (all.length < 2 || all.length > 3) return set(label, all.length > 3 ? short : full);
  const key = nextStop.i + setting();
  if (!fits.has(key)) {
    set(label, full);
    const line = parseFloat(getComputedStyle(label).lineHeight);
    fits.set(key, label.clientHeight > line * 1.65 ? short : full);
  }
  set(label, fits.get(key));
}
// Fitting text needs a layout of the page. Remember the answer for everything that decides it.
const fits = new Map();
const setting = () => [!!app.hold, body.className.replace(/departing|idle/g, '').trim(), innerWidth, innerHeight,
  $('nleft').className, $('live').hidden, $('again').hidden, $('sound').textContent.length].join('|');

// Set up the clock before the scene packs and first frame are ready.
function clearArrival() {
  if (!body.classList.contains('arrived')) return;
  body.classList.remove('arrived');
  $('count').replaceChildren();
  set($('cap'), 'Setting the stage…');
}
function startClock() {
  const ms = now(), last = prevG(ms), next = nextG(ms);
  if (last && ms - last.T < 6000 && !META[last.ks[0]].quiet) {
    if (!body.classList.contains('arrived')) {
      body.classList.add('arrived');
      $('count').replaceChildren(numeralFace('2027'));
      set($('cap'), milestone(META[last.ks[0]], last.ks.length > 1 ? last : null, true));
    }
    return;
  }
  clearArrival();
  if (ticket(next, ms)) ticketNames();
  if (next && next.T - ms <= 10000 && !META[next.ks[0]].quiet) {
    milestone(META[next.ks[0]], next.ks.length > 1 ? next : null, false);
  }
}
startClock();
const preroll = setInterval(startClock, 250);

// Plaques use the same bottom-left fractional rectangles as the renderer.
// The corners change places with the layout. They left during the pause, and come back while the picture moves.
let corners = [];
export function retitle() {
  body.classList.toggle('split', !app.panels[0].solo && !app.away);
  body.classList.remove('shifting');
  for (const a of corners) a.cancel();
  corners = [$('next'), $('tools')].map(el => el.animate([{opacity: 0}, {opacity: 1}], {duration: 480, delay: 380, easing: 'ease-out', fill: 'backwards'}));
  measured = false;
  words();
  if (!measured) measure();
}
export function panelDom(moving = false) {
  const box = $('panels');
  const split = !app.panels[0].solo;
  if (!moving) body.classList.toggle('split', split);
  box.replaceChildren();
  if (split) app.panels.forEach((p, index) => {
    const m = META[p.k], button = document.createElement('button');
    button.className = 'pan';
    button.setAttribute('aria-label', 'Open ' + m.name);
    button.onclick = () => openPanel(p);
    const plaque = document.createElement('span'), name = document.createElement('b');
    name.append(flagOf(m), m.name);
    plaque.className = 'plaque';
    plaque.dataset.number = index + 1;
    plaque.style.setProperty('--lag', (moving ? 1000 : 60) + 80 * index + 'ms');
    const line = document.createElement('i');
    if (p.g.title) p.gr = line;
    else {
      p.gr = document.createElement('bdi');
      p.gr.dir = 'auto';
      p.gr.className = 'greeting';
      line.append(p.gr);
    }
    plaque.append(name, line);
    button.append(plaque);
    box.append(button);
    p.el = button;
  });
  // panels.js reads the insets immediately. Print the new title first, so that the page
  // is laid out for that alone and not for the old one as well.
  if (moving && split) return retitle();
  measured = false;
  words();
  if (!measured) measure();
}
export function placePanels() {
  let moved = false;
  for (const p of app.panels) {
    if (!p.el) continue;
    const under = p.under || 0, [x, low, w, tall] = p.at ?? p.px, y = low + under, h = tall - under, prev = p.bounds;
    if (!prev || x !== prev[0] || y !== prev[1] || w !== prev[2] || h !== prev[3]) {
      moved = true;
      const style = p.el.style;
      style.left = x * 100 + '%';
      style.bottom = y * 100 + '%';
      style.width = w * 100 + '%';
      style.height = h * 100 + '%';
      style.setProperty('--under', under * 100 + 'vh');
      p.bounds = [x, y, w, h];
    }
    p.el.classList.toggle('first', p.first);
    p.el.classList.toggle('open', p.open);
    p.el.classList.toggle('low', !!p.move?.under);
  }
  if (moved) {
    // Reserve the same box for every digit, including the wider year and its stars.
    const span = Math.min(.38, .3 * app.vh / app.vw);
    let sky = 22;
    for (const {px: [x, y, w, h]} of app.panels) {
      if (y + h > .999 && x < .5 + span && x + w > .5 - span) sky = Math.min(sky, h * 55);
    }
    $('count').style.setProperty('--sky', sky + 'vh');
  }
}

// Later places are to the left on both the stage and timetable.
const nav = $('rail'), items = [];
let railK = -1, crossing, busy = 0, pending = false;
for (const g of [...GROUPS].reverse()) {
  const d = document.createElement('div'), t = document.createElement('time'), row = document.createElement('div');
  d.className = 'grp';
  d.setAttribute('role', 'group');
  const clock = clockAt(localTz, g.T);
  d.setAttribute('aria-label', `${dateAt(localTz, g.T)}, ${clock} in ${localTz.replaceAll('_', ' ')}`);
  t.dateTime = new Date(g.T).toISOString();
  t.innerHTML = '<span><svg aria-hidden="true"><use href="#tick"/></svg></span>';
  t.firstChild.append(clock);
  for (const k of [...g.ks].reverse()) {
    const b = document.createElement('button');
    b.append(flagOf(META[k]), META[k].name);
    b.tabIndex = -1;
    b.onclick = () => select(k);
    row.append(b);
    items[k] = b;
  }
  d.append(t, row);
  nav.append(d);
  g.el = d;
}
// Only print the end label once there is room to see all of it.
const ends = new IntersectionObserver(entries => {
  for (const {target, intersectionRatio} of entries) {
    const visible = intersectionRatio >= .72;
    target.classList.toggle('visible', visible);
    $(target.dataset.arrow).setAttribute('aria-disabled', String(intersectionRatio >= .06));
  }
}, {root: nav, threshold: [.06, .72]});
function end(label, arrow) {
  const edge = document.createElement('span');
  edge.className = 'end';
  edge.textContent = label;
  edge.setAttribute('aria-hidden', 'true');
  edge.dataset.arrow = arrow;
  ends.observe(edge);
  return edge;
}
nav.prepend(end('Last midnight', 'later'));
nav.append(end('First midnight', 'earlier'));

let gliding = 0;
function center(k, smooth = true) {
  if (!items[k]) return;
  const frame = nav.getBoundingClientRect(), button = items[k].getBoundingClientRect();
  const left = nav.scrollLeft + button.left + button.width / 2 - frame.left - frame.width / 2;
  cancelAnimationFrame(gliding);
  if (!smooth || app.calm) { nav.style.removeProperty('scroll-snap-type'); nav.scrollLeft = left; return; }
  // Long ways take longer. During a trip the names pass at the pace of the globe.
  const from = nav.scrollLeft, way = clamp(left, 0, nav.scrollWidth - nav.clientWidth) - from, at = performance.now();
  if (Math.abs(way) < 1) return;
  const time = app.flight ? 1000 * app.flight.time + 500 : 450 + 900 * Math.min(1, Math.abs(way) / 4 / nav.clientWidth);
  nav.style.scrollSnapType = 'none';
  const step = now => {
    const u = clamp((now - at) / time, 0, 1);
    nav.scrollLeft = from + way * u * u * u * (10 + u * (6 * u - 15));
    if (u < 1) gliding = requestAnimationFrame(step); else nav.style.removeProperty('scroll-snap-type');
  };
  gliding = requestAnimationFrame(step);
}
function select(k) {
  k = clamp(k, 0, items.length - 1);
  visit(k);
  if (nav.contains(document.activeElement) || document.activeElement.matches('.pan:focus-visible')) {
    items[k].focus({preventScroll: true});
  }
  center(k);
}
function focusStop(e) {
  if (e.target.matches('button:focus-visible')) center(items.indexOf(e.target), false);
}
function browse() { cancelAnimationFrame(gliding); nav.style.removeProperty('scroll-snap-type'); busy = performance.now() + 8000; pending = true }
nav.addEventListener('focusin', focusStop);
nav.addEventListener('pointerdown', browse);
let wheelEnd;
nav.addEventListener('wheel', e => {
  if (e.ctrlKey) return;
  browse();
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  // Let small wheel increments add up before snapping to the nearest place.
  nav.style.scrollSnapType = 'none';
  nav.scrollLeft += e.deltaY * [1, 16, nav.clientWidth][e.deltaMode];
  clearTimeout(wheelEnd);
  wheelEnd = setTimeout(() => nav.style.removeProperty('scroll-snap-type'), 150);
}, {passive: true});
function scroll(dir) {
  if ($(dir > 0 ? 'earlier' : 'later').getAttribute('aria-disabled') === 'true') return;
  browse();
  nav.scrollBy({left: nav.clientWidth * .72 * dir, behavior: app.calm ? 'instant' : 'smooth'});
}
$('later').onclick = () => scroll(-1);
$('earlier').onclick = () => scroll(1);
function rail(k, ms) {
  const p = prevG(ms);
  if (crossing !== p) {
    for (const g of GROUPS) {
      const passed = g.T <= ms;
      g.el.classList.toggle('done', passed);
      g.el.classList.toggle('now', g === p);
      g.el.classList.toggle('crossed', !loading && g === p);
      g.el.firstChild.setAttribute('aria-label', g === p ? 'Latest midnight' : passed ? 'Midnight passed' : 'Still to come');
    }
    crossing = p;
  }
  if (railK !== k) {
    const previous = items[railK];
    if (previous) {
      previous.tabIndex = -1;
      previous.removeAttribute('aria-current');
    }
    items[k].tabIndex = 0;
    items[k].setAttribute('aria-current', 'true');
    railK = k;
    pending = true;
  }
}
function recentre(k) {
  if (pending && performance.now() >= busy && !nav.contains(document.activeElement)) {
    center(k, !loading);
    pending = false;
  }
}
function resume() {
  live();
  busy = 0;
  pending = true;
  if (nav.contains(document.activeElement)) document.activeElement.blur();
}
$('live').onclick = resume;
$('again').onclick = () => replay(place());
// The first press starts the sound and shows what there is to hear. After that the button only opens and closes the list.
const mix = $('mix'), boxes = [...mix.querySelectorAll('fieldset input')];
for (const box of boxes) {
  box.checked = snd.tracks[box.name];
  box.onchange = () => snd.setTrack(box.name, box.checked);
}
async function sound(on) {
  if (on !== snd.on()) await snd.toggle();
  on = snd.on();
  const label = on ? 'Sound on' : 'Sound off';
  $('sound').querySelector('span').textContent = label;
  $('sound').setAttribute('aria-label', label);
  $('sound').classList.toggle('on', on);
  $('master').checked = on;
  mix.querySelector('fieldset').disabled = !on;
}
function openMix(open) {
  if (mix.hidden === !open) return;
  if (!open && mix.contains(document.activeElement)) $('sound').focus({preventScroll: true});
  mix.hidden = !open;
  $('sound').setAttribute('aria-expanded', open);
  if (open) wakeControls(); // time to read the list
}
$('sound').onclick = () => {
  const open = mix.hidden;
  openMix(open);
  if (open && !snd.on()) sound(true);
};
$('master').onchange = e => sound(e.target.checked);
addEventListener('pointerdown', e => { if (!mix.contains(e.target) && !$('sound').contains(e.target)) openMix(false); });

const full = $('full');
full.hidden = !document.fullscreenEnabled;
async function fullscreen() {
  if (full.hidden) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { /* The browser may disallow full screen in an embedded page. */ }
}
full.onclick = fullscreen;
document.addEventListener('fullscreenchange', () => {
  const active = !!document.fullscreenElement;
  const label = active ? 'Exit full screen' : 'Enter full screen';
  full.setAttribute('aria-label', label);
  full.title = label + ' (F)';
  full.querySelector('use').setAttribute('href', active ? '#shrink' : '#expand');
});

// Some TVs grant a screen lock only after a gesture. A hidden tab releases it.
let lock, requesting = false, interacted = false;
async function keepAwake() {
  if (!navigator.wakeLock || document.hidden || requesting || (lock && !lock.released)) return;
  requesting = true;
  try { lock = await navigator.wakeLock.request('screen'); }
  catch { /* Low power mode and unsupported displays can decline. */ }
  finally { requesting = false; }
}
keepAwake();
document.addEventListener('visibilitychange', keepAwake);
let idleTimer;
function wakeControls(event) {
  if (!interacted && event && ['pointerdown', 'touchstart', 'keydown'].includes(event.type)) {
    interacted = true;
    keepAwake();
  }
  if (body.classList.contains('idle')) body.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    openMix(false);
    if (!document.querySelector('#tools :focus-visible, footer > button:focus-visible')) body.classList.add('idle');
  }, mix.hidden ? 5000 : 20000);
}
for (const type of ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin']) {
  addEventListener(type, wakeControls, {passive: true});
}
wakeControls();
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key === 'Escape' && !mix.hidden) {
    openMix(false);
    return e.preventDefault();
  }
  if (mix.contains(e.target)) {
    // A TV remote has arrows and Enter, but no Tab and no space bar.
    const all = [$('master'), ...boxes].filter(box => !box.matches(':disabled')), i = all.indexOf(e.target);
    const step = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
    if (step) all[(i + step + all.length) % all.length].focus();
    else if (e.key === 'Enter') e.target.click();
    else return;
    return e.preventDefault();
  }
  const focused = items.indexOf(e.target);
  const k = focused >= 0 ? focused : app.hold?.pick ?? app.hold?.ks[0] ?? place();
  if (e.key.toLowerCase() === 'f' && !full.hidden) {
    if (!e.repeat) fullscreen();
  } else if (e.key === 'ArrowLeft') select(k + 1);
  else if (e.key === 'ArrowRight') select(k - 1);
  else if (e.key === 'Escape') resume();
  else if (nav.contains(e.target) && e.key === 'Home') select(items.length - 1);
  else if (nav.contains(e.target) && e.key === 'End') select(0);
  else return;
  e.preventDefault();
});

// Fit ink to the actual font and available column, including the little stars.
function fitTitle(split) {
  const title = $('name'), box = $('here');
  if (split) {
    const gap = Math.max(8, innerWidth * .012);
    const room = Math.floor($('tools').offsetLeft - box.offsetLeft - gap) + 'px';
    if (box.style.getPropertyValue('--room') !== room) box.style.setProperty('--room', room);
  }
  const key = title.textContent + setting() + docked + (app.panels.length >= 5);
  if (!fits.has(key)) {
    title.style.removeProperty('--size');
    title.classList.remove('plain');
    title.style.maxWidth = 'none';
    const style = getComputedStyle(box);
    const width = (parseFloat(style.maxWidth) || box.clientWidth) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const size = parseFloat(getComputedStyle(title).fontSize), ideal = title.offsetWidth;
    title.style.removeProperty('max-width');
    const fit = {plain: ideal + size * .54 > width, size: ''};
    if (ideal > width) {
      const floor = docked && !app.hold && split ? Math.min(31, size * .74) : Math.max(19, size * .51);
      fit.size = Math.floor(Math.max(floor, size * (width - 3) / ideal)) + 'px';
    }
    fits.set(key, fit);
  }
  const {plain, size} = fits.get(key);
  title.classList.toggle('plain', plain);
  if (title.style.getPropertyValue('--size') !== size) title.style.setProperty('--size', size);
}
let lastWidth = 0, measured = false;
export function measure() {
  measured = true;
  const split = body.classList.contains('split');
  ticketNames();
  const dock = 'ticket' + setting();
  if (!fits.has(dock)) {
    const {top, height} = $('next').getBoundingClientRect();
    fits.set(dock, top >= innerHeight / 2 && height > 0);
  }
  docked = fits.get(dock);
  if (!body.classList.contains('loading')) fitTitle(split);
  const strip = $('next').getBoundingClientRect();
  const here = $('here').getBoundingClientRect(), tools = $('tools').getBoundingClientRect();
  const footer = document.querySelector('footer').getBoundingClientRect();
  const safe = getComputedStyle(body);
  const bottomEdge = Math.min(footer.top, docked ? strip.top : Infinity);
  const topEdge = split ? 0 : Math.max(here.bottom, docked ? 0 : strip.bottom);
  // Keep the hidden boxes in place through the whole count, including direct seeks to zero.
  Object.assign(app.title, {x: here.x, y: here.y, w: here.width, h: here.height});
  const topTicket = !docked && strip.width > 0;
  if (split) {
    // At midnight the buttons slide into the ticket's place. offsetLeft ignores that translation.
    const x = $('tools').offsetLeft, y = tools.top;
    $('count').style.setProperty('--controls', tools.width + 'px');
    Object.assign(app.ticket, {x, y, w: topTicket ? strip.right - x : tools.width,
      h: topTicket ? Math.max(strip.bottom - y, tools.height) : tools.height});
  } else {
    Object.assign(app.ticket, {x: strip.x, y: strip.y, w: topTicket ? strip.width : 0, h: topTicket ? strip.height : 0});
  }
  Object.assign(app.inset, {
    top: Math.ceil(topEdge), bottom: Math.ceil(innerHeight - bottomEdge),
    left: parseFloat(safe.getPropertyValue('--safe-left')),
    right: parseFloat(safe.getPropertyValue('--safe-right')),
  });
  if (noGL) $('fail').style.setProperty('--center', (bottomEdge + topEdge) / 2 + 'px');
  if (lastWidth !== nav.clientWidth) {
    lastWidth = nav.clientWidth;
    center(railK, false);
  }
}
// The greetings' little fonts, before they are needed. Otherwise the browser first searches the
// whole system for Japanese or Bengali letters, which holds up a slow laptop for two frames.
setTimeout(() => {
  for (const f of document.fonts) if (f.family.includes('notosans')) f.load().catch(() => {});
}, 2500);
document.fonts.addEventListener('loadingdone', () => {
  fits.clear();
  measure();
  if (performance.now() >= busy && !nav.contains(document.activeElement)) center(railK, false);
});
export function failed() {
  noGL = true;
  body.classList.add('no-gl');
  const d = document.createElement('p');
  d.id = 'fail';
  d.textContent = 'The 3D view needs WebGL, which this browser has turned off. The times still work.';
  body.append(d);
}
