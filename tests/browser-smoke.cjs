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
  for (const mode of ['quick', 'explore', 'royale', 'brawl', 'team']) {
    const p = await page(mode, {viewport: {width: 1280, height: 760}});
    if (mode === 'explore') await guild.hold(p, 'ham');
    await p.goto(URL); await p.waitForTimeout(800);
    await p.click('#offline'); await p.waitForTimeout(300);
    await p.click('.mode-card[data-mode="' + mode + '"]');
    // Hội Thợ Săn is a place: the card opens the hall, the job starts at its gate.
    if (mode === 'explore') { await guild.choose(p); await guild.gate(p); await guild.through(p); }
    await p.waitForTimeout(3500);
    if (mode === 'explore') {
      await guild.listen(p);
      await p.waitForSelector('#talents:not([hidden]) button', {timeout: 5000});
      await p.keyboard.press('Digit2'); await p.waitForTimeout(300);
      if (await p.isVisible('#talents')) errors.push('explore: the talent cards stay open after a choice');
    }
    await play(p, 6000);
    if (mode !== 'quick') { await p.keyboard.press('KeyM'); await p.waitForTimeout(300); await p.keyboard.press('KeyM'); }
    await p.screenshot({path: path.join(OUT, mode + '.png')});
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.close();
  }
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
