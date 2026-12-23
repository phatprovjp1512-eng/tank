// Quán Trọ Miệng Hầm in the real page (releases/Tank-Rush.html, headless Chromium): the door on the
// title screen, walking, every counter with the E key, buying, changing hero, going down, the
// receipt, and back. Fails on a page error, a console error or a step that does not work.
//   node tests/inn.cjs [screenshot-folder]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
let chromium, devices;
try { ({chromium, devices} = require('playwright')); } catch { console.log('Playwright is not installed: inn test skipped.'); process.exit(0); }
const OUT = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'tank-inn-')), URL = 'file://' + path.join(__dirname, '..', 'releases', 'Tank-Rush.html');
fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const browser = await chromium.launch(), errors = [], bad = m => errors.push(m);
  const open = async (tag, opts, journey) => {
    const p = await (await browser.newContext(opts)).newPage();
    p.on('pageerror', e => bad(tag + ': ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) bad(tag + ': console ' + m.text()); });
    await p.addInitScript(j => { if (j && !localStorage.getItem('rush-hanhtrinh')) localStorage.setItem('rush-hanhtrinh', JSON.stringify(j)); }, journey);
    await p.goto(URL); await p.waitForTimeout(500);
    await p.evaluate(() => { const ask = TankMusic.Music.prototype.ask; TankMusic.Music.prototype.ask = function (ctx, name, how) { window.__tune = name + how.level; return ask.call(this, ctx, name, how); }; });
    // The running match, to put the hero somewhere and to end a run without playing it.
    await p.evaluate(() => { const step = Engine.prototype.step; { const draw = Arena.prototype.draw; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; } Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; });
    return p;
  };
  const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rush-hanhtrinh') || 'null'));
  const stand = async (p, id, n = 0) => {
    await p.evaluate(([id, n]) => { const j = JSON.parse(localStorage.getItem('rush-hanhtrinh') || 'null') || Journey.fresh(), s = window.__e.state, q = Camp.spots(j, s.players[0].tankId).filter(v => v.id === id)[n]; s.players[0].x = q.x; s.players[0].y = q.y + 8; }, [id, n]);
    await p.waitForTimeout(260);
  };
  const shot = (p, name) => p.screenshot({path: path.join(OUT, name + '.png')});

  // ---- Somebody new
  {
    const p = await open('new', {viewport: {width: 1280, height: 760}});
    await shot(p, '01-title');
    await p.click('#inn'); await p.waitForTimeout(900); await shot(p, '02-first-visit');
    const tune = () => p.evaluate(() => window.__tune);
    if (await tune() !== 'quan0') bad('new: the inn plays ' + await tune());
    const from = await p.evaluate(() => window.__e.state.players[0].x);
    await p.keyboard.down('KeyD'); await p.waitForTimeout(500); await p.keyboard.up('KeyD');
    if (await p.evaluate(() => window.__e.state.players[0].x) < from + 40) bad('new: D does not walk');
    for (const id of ['chu', 'bep', 'tho', 'thu']) { await stand(p, id); await p.keyboard.press('KeyE'); await p.waitForTimeout(250); if (await p.evaluate(() => document.getElementById('modal').open)) bad('new: ' + id + ' opens a counter before anybody is home'); }
    await shot(p, '03-cold-corner');
    if (!(await saved(p))?.told.includes('c-chao')) bad('new: what Bà Hai said is not remembered');
    await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.waitForSelector('#dungeon-mates'); await shot(p, '04-gate-new');
    await p.click('#dungeon-solo'); await p.waitForTimeout(700);
    const trip = await p.evaluate(() => [window.__e.gameMode, window.__e.trip?.lost?.length, window.__e.trip?.tier]);
    if (trip.join() !== 'explore,3,0') bad('new: the run does not know the journey: ' + trip);
    if (await tune() !== 'ham10') bad('new: Hầm Đá plays ' + await tune());
    await p.keyboard.press('Escape'); await p.click('#tune'); if (!(await p.textContent('#tune')).includes('TẮT') || await p.evaluate(() => localStorage.getItem('rush-music')) !== 'off') bad('new: the music cannot be turned off'); await p.click('#tune'); await p.click('#resume');
    // The run ends: a boss down, somebody freed, then everybody falls.
    await p.evaluate(() => { const e = window.__e, d = e.state.dg; while (e.state.phase !== 'play') e.step(1 / 30, []); d.cleared = 6; d.deeds = [['vua', 1 | 2 | 8, 96]]; d.saved = 'bep'; d.floor = 2; d.flags = 0; e.dungeon.stats[0] = {kills: 44, dealt: 5200, saves: 0, falls: 1}; e.dungeon.finish('thua'); });
    await p.waitForSelector('.receipt'); await p.waitForTimeout(1500); await shot(p, '05-receipt');
    const j = await saved(p);
    if (!(j.dong > 20 && j.folk.includes('bep') && j.met.vua.won === 1 && j.runs === 1)) bad('new: the run is not written down: ' + JSON.stringify(j));
    await p.click('#to-inn'); await p.waitForTimeout(1500); await shot(p, '06-back-home');
    await stand(p, 'bep'); await p.keyboard.press('KeyE'); await p.waitForTimeout(400); await shot(p, '07-cook-says');
    await p.keyboard.press('KeyE'); await p.waitForSelector('[data-do="an"][data-id="xoi"]'); await p.click('[data-do="an"][data-id="xoi"]'); await p.waitForTimeout(450); await shot(p, '08-kitchen');
    if ((await saved(p)).meal !== 'xoi') bad('new: the meal is not kept');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.click('#dungeon-mates'); await p.waitForTimeout(500);
    if (await p.evaluate(() => window.__e.dungeon.meals.join()) !== 'xoi,khong,khong') bad('new: the meal does not reach the run');
    // Leaving halfway still pays for the rooms cleared.
    const before = (await saved(p)).dong;
    await p.evaluate(() => { window.__e.state.dg.cleared = 4; });
    await p.keyboard.press('Escape'); await p.click('#to-inn'); await p.waitForTimeout(400);
    if ((await saved(p)).dong < before + 4) bad('new: leaving halfway pays nothing');
    await p.close();
  }
  // ---- Somebody who has been here for a while: every counter
  const rich = {v: 1, dong: 400, earned: 560, runs: 9, wins: 2, tier: 3, lvl: 2, best: {floor: 3, tier: 1, time: 812, chain: 30}, folk: ['bep', 'tho', 'thu'], open: ['hoi'], meals: ['tra'], meal: 'tra', pets: ['vit'], pet: 'vit', decor: ['den'],
    met: {vua: {seen: 5, won: 4, bits: 15, secs: 71}, lo: {seen: 2, won: 1, bits: 3, secs: 133}, cua: {seen: 3, won: 2, bits: 5, secs: 102}, nghe: {seen: 2, won: 1, bits: 1, secs: 160}}, heroes: {red: {runs: 6, wins: 1, boss: 6, kills: 300}}, goals: [], done: 6, swaps: 1, last: [], told: ['c-chao', 'b-ve', 't-ve', 'u-ve', 'r-ve', 'b-gia', 'u-con']};
  {
    const p = await open('old', {viewport: {width: 1280, height: 760}}, rich);
    await p.click('#inn'); await p.waitForTimeout(700);
    for (const [id, sel, name] of [['bang', '.inn-card', '10-wanted'], ['viec', '.job', '11-jobs'], ['bep', '[data-kind="mon"]', '12-kitchen'], ['tho', '[data-kind="tai"]', '13-forge'], ['thu', '[data-do="dat"]', '14-pets'], ['rua', '[data-kind="do"]', '15-stall'], ['cua', '.tier', '16-gate'], ['be', '.inn-card', '17-trophy'], ['dau', '.mode-card', '18-modes']]) {
      await stand(p, id); await p.keyboard.press('KeyE');
      try { await p.waitForSelector('#modal ' + sel, {timeout: 2500}); } catch { bad('old: ' + id + ' does not open'); continue; }
      await p.waitForTimeout(200); await shot(p, name);
      if (id === 'rua') { for (const d of ['lan', 'trong', 'ca', 'tham', 'cau', 'hoa', 'tranh']) await p.click('[data-id="' + d + '"]').catch(() => bad('old: cannot buy ' + d)); }
      if (id === 'tho') await p.click('[data-id="dau"]');
      if (id === 'viec') await p.click('[data-do="doi"]');
      await p.click('#back'); await p.waitForTimeout(150);
      if (await p.evaluate(() => document.getElementById('modal').open)) bad('old: ' + id + ' does not close');
    }
    const j = await saved(p);
    if (j.decor.length !== 8 || !j.open.includes('dau') || j.swaps !== 0 || j.dong >= 400) bad('old: buying went wrong: ' + JSON.stringify(j));
    for (const id of ['trong', 'ca', 'lan', 'khach']) { await stand(p, id); await p.keyboard.press('KeyE'); await p.waitForTimeout(350); if (id === 'lan') await shot(p, '19-lion'); }
    await stand(p, 'doi', 2); await shot(p, '20-hero'); const was = await p.evaluate(() => window.__e.state.players[0].tankId);
    await p.keyboard.press('KeyE'); await p.waitForTimeout(300); await shot(p, '21-swapped');
    if (await p.evaluate(() => window.__e.state.players[0].tankId) === was) bad('old: the hero does not change');
    // The straw men: hit, fall, stand up again.
    await p.evaluate(() => { const [me, d] = window.__e.state.players; me.x = d.x - 40; me.y = d.y; window.__hit = 0; const hurt = Engine.prototype.damage; Engine.prototype.damage = function (i, ...a) { if (i === 1) window.__hit++; return hurt.call(this, i, ...a); }; }); await p.waitForTimeout(400); { const q = await p.evaluate(() => { const [me] = window.__e.state.players, r = document.getElementById('arena').getBoundingClientRect(), a = window.__a; return [r.left + (me.x + 120 - a.camX) * a.zoom * r.width / a.W, r.top + (me.y - a.camY) * a.zoom * r.height / a.H]; }); await p.mouse.move(...q); }
    for (let k = 0; k < 8; k++) { await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(80); }
    await shot(p, '22-yard'); if (!await p.evaluate(() => window.__hit)) bad('old: the straw man is never hit');
    await p.keyboard.press('Escape'); await p.waitForSelector('.inn-jump'); await shot(p, '23-menu'); await p.click('[data-spot="cua"]'); await p.waitForSelector('#dungeon-mates');
    await p.click('[data-do="bac"][data-id="3"]'); await p.click('#dungeon-mates'); await p.waitForTimeout(3600); await shot(p, '24-dungeon-pet');
    if (!await p.evaluate(() => window.__a?.petsAt?.[0])) bad('old: the pet stays at home');
    if (await p.evaluate(() => window.__e.trip.tier) !== 3) bad('old: the level does not reach the run');
    await p.close();
  }
  // ---- A phone, upright and on its side
  for (const [tag, opts] of [['tall', devices['iPhone 13']], ['wide', devices['iPhone 13 landscape']]]) {
    const p = await open(tag, opts, rich);
    await shot(p, '30-' + tag + '-title');
    await p.tap('#inn'); await p.waitForTimeout(700); await stand(p, 'cua'); await shot(p, '31-' + tag + '-inn');
    if (!await p.evaluate(() => document.getElementById('fire').classList.contains('use'))) bad(tag + ': the big button is no hand at the door');
    await p.tap('#fire'); await p.waitForSelector('#dungeon-mates'); await p.waitForTimeout(450); await shot(p, '32-' + tag + '-gate');
    await p.tap('#back'); await stand(p, 'tho'); await p.tap('#fire'); await p.waitForSelector('[data-kind="tai"]'); await p.waitForTimeout(450); await shot(p, '33-' + tag + '-forge');
    await p.close();
  }
  await browser.close();
  for (const e of [...new Set(errors)].slice(0, 12)) console.log('FAIL', e);
  console.log(errors.length ? errors.length + ' problems' : 'inn: every counter opens, buys, closes; run, receipt and way back work', '·', OUT);
  process.exit(errors.length ? 1 : 0);
})();
