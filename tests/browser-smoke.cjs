// Browser smoke test of the single-file build (releases/Tank-Rush.html) in headless Chromium:
// plays each offline mode for a few seconds with random keys and clicks, every hero in the
// training yard (switching with the bottom bar), and quick mode on a phone with touch.
// Fails on any page error or console error/warning. Needs Playwright with a Chromium browser.
//   node tests/browser-smoke.cjs [screenshot-folder]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
let chromium, devices;
try { ({chromium, devices} = require('playwright')); } catch {
  console.log('Playwright is not installed: browser smoke test skipped.');
  process.exit(0);
}
const OUT = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'tank-smoke-'));
const guild = require('./guild.cjs');
const URL = 'file://' + path.join(__dirname, '..', 'releases', 'Tank-Rush.html');
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const page = async (tag, opts) => {
    const p = await browser.newPage(opts);
    p.on('pageerror', e => errors.push(tag + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(tag + ': console.' + m.type() + ' ' + m.text()); });
    return p;
  };
  const play = async (p, ms) => {
    const dirs = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
    for (let k = 0, t0 = Date.now(); Date.now() - t0 < ms; k++) {
      const d = dirs[k % 4];
      await p.keyboard.down(d);
      await p.mouse.move(400 + Math.random() * 500, 200 + Math.random() * 350);
      await p.mouse.down(); await p.waitForTimeout(250); await p.mouse.up();
      if (k % 5 === 2) { await p.keyboard.down('KeyQ'); await p.waitForTimeout(200); await p.keyboard.up('KeyQ'); }
      if (k % 7 === 3) await p.keyboard.press('KeyR');
      await p.waitForTimeout(150);
      await p.keyboard.up(d);
    }
  };
  // A browser may throw away what was painted once (the graphics card starts again, the machine sleeps, memory runs out):
  // the floor of the plane went black that way, with the sky showing through it. Everything has to come back by itself,
  // and as long as nothing is lost nothing is painted twice.
  const watch = p => p.addInitScript(() => {
    const l = window.__c = [], make = Document.prototype.createElement; Document.prototype.createElement = function (n, ...a) { const e = make.call(this, n, ...a); if (/^canvas$/i.test(n)) l.push(new WeakRef(e)); return e; };
    window.__again = 0; const t = setInterval(() => { if (globalThis.Repaint) { clearInterval(t); Repaint.push(() => window.__again++); } }, 50);
    window.__lose = () => { for (const r of l) { const e = r.deref(); if (e) e.width = e.width; } };
    window.__rich = () => { const area = c => { const r = c.getBoundingClientRect(); return r.width * r.height; }, c = [...document.querySelectorAll('canvas')].sort((a, b) => area(b) - area(a))[0]; return new Promise(ok => requestAnimationFrame(() => {
      // how much is drawn in each of 96 fields: sharp steps between neighbours. The red glow of a hit is all soft, so it does not count.
      // Every pixel is looked at: in steps of three the steps of the big art pixels were met all at once, or not at all.
      const o = Object.assign(document.createElement('canvas'), {width: c.width, height: c.height}).getContext('2d', {willReadFrequently: true}); o.drawImage(c, 0, 0); const d = o.getImageData(0, 0, c.width, c.height).data, n = Array(96).fill(0);
      for (let i = 0; i < d.length - 8; i += 4) if (Math.abs(d[i] - d[i + 4]) + Math.abs(d[i + 1] - d[i + 5]) + Math.abs(d[i + 2] - d[i + 6]) > 14) n[Math.floor(i / 4 % c.width / c.width * 12) + 12 * Math.floor(i / 4 / c.width / c.height * 8)]++; ok(n);
    })); };
  });
  const lose = async (p, mode) => {
    assertOk(!(await p.evaluate(() => window.__again)), mode + ': painted again with nothing lost'); const was = await p.evaluate(() => window.__rich());
    await p.evaluate(() => window.__lose());
    // The game goes on meanwhile, and a busy machine takes its time: what stays empty for good stays empty in every look.
    const full = was.filter(n => n > 120).length; let holes = 99; for (let k = 0; k < 7 && holes > full * .03; k++) { await p.waitForTimeout(k ? 900 : 1900); const now = await p.evaluate(() => window.__rich()); const a = [...was].sort((x, y) => y - x), b = [...now].sort((x, y) => y - x), gone = (w, v) => w.filter((n, k) => n > 120 && v[k] < n * .25).length;
      // Field by field, or, when the camera has gone to somebody else meanwhile, by how many fields are as full as before.
      holes = Math.min(holes, gone(was, now), gone(a, b)); }
    assertOk(await p.evaluate(() => window.__again) > 0, mode + ': nobody noticed that the pictures were gone'); assertOk(full > 20 && holes <= full * .03, mode + ': ' + holes + ' of ' + full + ' fields did not come back');
    await p.screenshot({path: path.join(OUT, mode + '-lost.png')});
  };
  const assertOk = (ok, text) => { if (!ok) errors.push(text); };
  const one = async mode => {
    const p = await page(mode, {viewport: {width: 1280, height: 760}});
    if (mode === 'explore') await guild.hold(p, 'ham');
    await watch(p); await p.goto(URL); await p.waitForTimeout(800);
    await p.click('#offline'); await p.waitForTimeout(300);
    await p.click('.mode-card[data-mode="' + mode + '"]');
    // Hội Thợ Săn is a place: the card opens the hall, the job starts at its gate.
    if (mode === 'explore') { await guild.choose(p); await guild.gate(p); await guild.through(p); }
    await p.waitForTimeout(3500);
    if (mode === 'explore') await guild.listen(p);
    await play(p, 6000);
    if (mode !== 'quick') { await p.keyboard.press('KeyM'); await p.waitForTimeout(300); await p.keyboard.press('KeyM'); }
    await p.screenshot({path: path.join(OUT, mode + '.png')}); await lose(p, mode);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.close();
  };
  const list = ['explore', 'royale', 'team', 'brawl', 'quick']; await Promise.all([1, 2, 3].map(async () => { while (list.length) await one(list.shift()); }));   // three at a time
  {
    const p = await page('test', {viewport: {width: 1280, height: 760}});
    await p.goto(URL); await p.waitForTimeout(800);
    await p.click('#test-hero'); await p.waitForTimeout(300);
    const heroes = await p.$$eval('[data-test-hero]', a => a.map(x => x.dataset.testHero));
    await p.click('[data-test-hero="' + heroes[0] + '"]'); await p.waitForTimeout(600);
    for (let k = 0; k < heroes.length; k++) {
      const buttons = await p.$$('#test-bar button');
      if (buttons[k]) { await buttons[k].click(); await p.waitForTimeout(300); }
      await play(p, 2500);
      await p.screenshot({path: path.join(OUT, 'test-' + k + '.png')});
    }
    await p.close();
  }
  {
    const p = await page('phone', {...devices['iPhone 13 landscape']});
    await p.goto(URL); await p.waitForTimeout(800);
    await p.tap('#offline'); await p.waitForTimeout(300);
    await p.tap('.mode-card[data-mode="quick"]'); await p.waitForTimeout(3500);
    for (const id of ['#fire', '#fire', '#fire', '#skill-btn']) {
      const box = await (await p.$(id))?.boundingBox();
      if (box) { await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(400); }
    }
    await p.screenshot({path: path.join(OUT, 'phone.png')});
    await p.close();
  }
  await browser.close();
  if (errors.length) {
    console.log('Browser errors:\n  ' + [...new Set(errors)].join('\n  '));
    process.exit(1);
  }
  console.log('Browser smoke test passed (5 modes, every hero in the training yard, phone). Screenshots: ' + OUT);
})();
