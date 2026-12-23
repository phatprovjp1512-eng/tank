// Pictures of the match screen on every size of screen, from the built single file.
//
//   node .claude/skills/tank-rush-hud/scripts/hud-shots.cjs <out dir> [scene ...] [--on=phone,pc] [--hero=id] [--file=x.html] [--hold] [--map] [--hurt]
//
// Scenes: fight boss pick map (Hầm Ngục), inn, choose (who to be in the inn; with --hero= the card), royale, team, quick, yard (Test Nhân Vật), pause.
// Screens: phone 844x390, small 667x375, tall 390x844, tablet 1024x768, pc 1280x760, low 1024x600.
// --map opens the big map. --hurt keeps the warning of an attack up. --hold keeps a finger on the stick and the attack button while the picture is taken.
// Build first: node bundle.cjs releases/Tank-Rush.html
const path = require('node:path'), fs = require('node:fs');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2), opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3) || d;
const [out, ...only] = args.filter(a => !a.startsWith('--')), hero = opt('hero', ''), file = path.resolve(opt('file', path.join(root, 'releases/Tank-Rush.html'))), hold = args.includes('--hold');
if (!out) { console.error('usage: node hud-shots.cjs <out dir> [scene ...] [--on=phone,pc] [--hero=id] [--hold] [--map] [--hurt]'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const SCREENS = {phone: [844, 390, true], small: [667, 375, true], tall: [390, 844, true], tablet: [1024, 768, true], pc: [1280, 760, false], low: [1024, 600, false]};
const scenes = only.length ? only : ['fight', 'inn', 'royale', 'team', 'quick', 'yard'], screens = opt('on', 'phone,pc').split(',');
(async () => {
  const browser = await chromium.launch(), failed = [], jobs = screens.flatMap(q => scenes.map(k => [q, k]));
  const one = async ([screen, kind]) => {
    const [width, height, touch] = SCREENS[screen], name = screen + '-' + kind + (hero ? '-' + hero : '') + (hold ? '-hold' : '') + (args.includes('--map') ? '-map' : '') + (args.includes('--hurt') ? '-hurt' : '');
    const page = await browser.newPage({viewport: {width, height}, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1});
    page.on('pageerror', e => failed.push(name + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) failed.push(name + ': ' + m.text()); });
    await page.addInitScript(() => { let t = 4242; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; });
    await require(path.join(root, 'tests/guild.cjs')).hold(page, 'ham');
    await page.goto('file://' + file);
    await page.waitForFunction(() => window.Engine && window.Dungeon);
    await page.evaluate(() => { const step = Engine.prototype.step; window.__step = step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; });
    if (args.includes('--hurt')) await page.evaluate(() => { const show = Arena.prototype.attackAlertBanner; Arena.prototype.attackAlertBanner = function (s, ...a) { if (s.phase === 'play') this.attackAlert = {ttl: 4, life: 5, by: 1, name: 'Tướng Quân Mộ', kind: 'hit', pulse: 0}; return show.call(this, s, ...a); }; });
    const dungeon = ['fight', 'boss', 'pick', 'map', 'pause'].includes(kind), click = s => page.evaluate(s => document.querySelector(s).click(), s);
    if (kind === 'inn' || kind === 'choose') {   // choose: the hall before the choice, with --hero= the card of that one
      await click('#inn'); await page.waitForSelector('#pick [data-go]', {state: 'attached'});
      if (kind === 'inn' || hero) await page.evaluate(id => { const next = () => document.querySelector('[data-go="sau"]').click(), name = Journey.heroName(id); for (let k = 0; k < 9; k++) { next(); if (document.querySelector('#pick h3').textContent === name) break; } }, hero || 'red');
      if (kind === 'inn') await click('[data-go="chon"]');
    }
    else if (kind === 'yard') { await click('#test-hero'); await page.waitForSelector('[data-test-hero]'); await click('[data-test-hero="' + (hero || 'blade') + '"]'); }
    else {
      if (dungeon) await require(path.join(root, 'tests/guild.cjs')).go(page, {hero});
      else {
        await click('#offline'); await page.waitForSelector('.mode-card'); if (hero) await click('[data-hero="' + hero + '"]');
        await click('.mode-card[data-mode="' + kind + '"]');
      }
    }
    await page.waitForFunction(() => window.__e, null, {timeout: 9000}); if (dungeon) await page.evaluate(() => { if (__e.tale) __e.tale.auto = true; });   // nobody has to read the story
    if (dungeon) await page.evaluate(kind => {
      const e = __e, s = e.state, T = 64, heroes = () => s.players.filter(p => p.team === 'hero'), run = n => { for (let f = 0; f < n; f++) { for (const p of heroes()) p.invuln = Math.max(p.invuln || 0, .05); __step.call(e, 1 / 60, [{}]); } };
      run(200);
      const room = s.plan.rooms.find(r => r.k === (kind === 'boss' ? 'boss' : 'fight')), cx = (room.x0 + room.x1 + 1) / 2 * T, cy = (room.y0 + room.y1 + 1) / 2 * T;
      heroes().forEach((p, k) => { p.x = cx + (k - 1) * 60; p.y = Math.min(room.y1 * T, cy + 190); p.vx = p.vy = 0; });
      run(kind === 'boss' ? 460 : 260);
      const me = s.players[0]; me.perks = ['chi', 'mau', 'mau', 'gai', 'nhanh']; me.hp = me.maxHp * .62; s.dg.coins = 34; me.skillCd = 3.2; me.ammo = Math.min(3, me.mag);
      me.pick = kind === 'pick' ? 'manh,bi,doc' : ''; if (kind !== 'pick') e.dungeon.hero[0].owed = 0;
      if (kind === 'map') s.dg.seen = s.plan.rooms.map((r, n) => n === s.plan.rooms.length - 1 ? '1' : '3').join('');
    }, kind);
    else if (kind !== 'inn' && kind !== 'choose') await page.evaluate(kind => { const e = __e; for (let f = 0; f < (kind === 'royale' ? 60 * 62 : 240); f++) { const p = e.state.players[0]; p.invuln = Math.max(p.invuln || 0, .05); __step.call(e, 1 / 60, [{fire: p.air === 'plane' && f % 40 < 20}]); } }, kind);
    await page.waitForTimeout(kind === 'inn' || kind === 'choose' ? 2400 : 700);
    if (kind === 'map' || args.includes('--map')) { await page.evaluate(() => document.querySelector('#map-btn').click()); await page.waitForTimeout(200); }
    if (kind === 'pause') { await page.evaluate(() => document.querySelector('#menu').click()); await page.waitForTimeout(400); }
    if (hold && touch) {
      const at = s => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; }, s), cdp = await page.context().newCDPSession(page), a = await at('#stick'), b = await at('#fire');
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{...a, id: 1}, {...b, id: 2}]});
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: a.x + 34, y: a.y - 20, id: 1}, {...b, id: 2}]});
      await page.waitForTimeout(500);
    }
    await page.screenshot({path: path.join(out, name + '.png')});
    await page.close();
  };
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await one(j); } catch (e) { failed.push(j.join(' ') + ': ' + e.message.split('\n')[0]); } } }));
  await browser.close();
  if (failed.length) { console.log(failed.join('\n')); process.exitCode = 1; } else console.log('pictures in ' + out);
})();
