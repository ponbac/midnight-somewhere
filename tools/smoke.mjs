import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';

const server = await preview({preview: {host: '127.0.0.1', port: 0}});
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const errors = [];
  const page = await browser.newPage({viewport: {width: 1440, height: 810}, reducedMotion: 'reduce'});
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const base = 'http://127.0.0.1:' + server.httpServer.address().port;
  await page.goto(base + '/?t=2026-12-31T21:40:00Z&speed=0');
  await page.waitForFunction(() => window.__m?.gfx.renderer);

  const cities = await page.evaluate(() => __m.META.map(m => m.id));
  const clubs = new Set();
  for (const [k, id] of cities.entries()) {
    await page.evaluate(k => __m.visit(k), k);
    await page.waitForFunction(k => __m.app.panels[0].k === k && __m.cache.has(k), k);
    const cast = await page.evaluate(k => {
      const scene = __m.cache.get(k);
      return {
        count: scene.people.length,
        expected: scene.def.people.length,
        kits: scene.people.filter(p => p.o.kit).map(p => p.o.kit.club),
        rigged: scene.people.every(p => p.bones.head.isBone && p.root.parent === scene.root),
      };
    }, k);
    assert.equal(cast.count, cast.expected, id);
    assert(cast.count > 0 && cast.rigged, id);
    for (const club of cast.kits) clubs.add(club);
  }
  assert.equal(clubs.size, 36);
  const times = await page.evaluate(() => {
    __m.live();
    return __m.GROUPS.map(g => g.T);
  });
  for (const t of times) {
    await page.evaluate(t => __m.jump(t + 1000), t);
    await page.waitForFunction(t => {
      const group = __m.GROUPS.find(g => g.T === t);
      return __m.app.panels.length === group.ks.length &&
        group.ks.every(k => __m.app.panels.some(p => p.k === k) && __m.cache.has(k));
    }, t);
  }
  assert.deepEqual(errors, []);
  console.log('Passed', cities.length, 'places,', clubs.size, 'club shirts and', times.length, 'midnights');
} finally {
  await browser?.close();
  await server.close();
}
