// Quán Trọ Miệng Hầm in the real page (releases/Tank-Rush.html, headless Chromium): the door on the
// title screen, choosing a hero by tapping one in the hall (mouse, keys, finger), that nothing inside
// changes that choice, walking, every counter with the E key, buying, going down, the receipt, back. Fails on a page error, a console error or a step that does not work.
//   node tests/inn.cjs [screenshot-folder] [--only=choosing|newcomer|regular|phones|fork|opening|again]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
let chromium, devices;
try { ({chromium, devices} = require('playwright')); } catch { console.log('Playwright is not installed: inn test skipped.'); process.exit(0); }
const guild = require('./guild.cjs');
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7), OUT = process.argv.slice(2).find(a => !a.startsWith('--')) || fs.mkdtempSync(path.join(os.tmpdir(), 'tank-inn-')), URL = 'file://' + path.join(__dirname, '..', 'releases', 'Tank-Rush.html');
fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const browser = await chromium.launch(), errors = [], bad = m => errors.push(m);
  const open = async (tag, opts, journey, job, more) => {
    const p = await (await browser.newContext(opts)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => bad(tag + ': ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) bad(tag + ': console ' + m.text()); });
    await p.addInitScript(j => { if (j && !localStorage.getItem('rush-hanhtrinh')) localStorage.setItem('rush-hanhtrinh', JSON.stringify(j)); }, journey);
    if (job !== null) await guild.hold(p, job || '', job ? more : {all: false, read: false, ...more});   // null: somebody who has never been here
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
  // Choosing: where a hero stands on this screen, a tap there, and coming in as somebody.
  const spotOf = (p, id) => p.evaluate(id => { const a = window.__a, r = document.getElementById('arena').getBoundingClientRect(), j = Camp.JOBS[id]; return [r.left + (j.x - a.camX) * a.zoom * r.width / a.W, r.top + (j.y - 28 - a.camY) * a.zoom * r.height / a.H]; }, id);
  const picking = p => p.evaluate(() => { const q = window.__a?.inn?.pick, s = window.__e.state.players[0]; return {open: !!q, on: q?.on, title: document.querySelector('#pick h3')?.textContent || '', hero: s.tankId, x: s.x, y: s.y, name: Journey.heroName(q?.on || 'red')}; });
  const settle = async p => { await p.evaluate(() => { window.__view = ''; }); await p.waitForFunction(() => { const a = window.__a, now = [a.camX, a.camY, a.zoom * 400].map(Math.round).join(), same = window.__view === now; window.__view = now; return same; }, null, {polling: 120}); };
  const take = async (p, id, tap = q => p.click(q)) => {
    await p.waitForFunction(() => window.__a?.inn?.pick);
    if (!id) await tap('[data-go="cu"]');   // the same one as last time
    else { await settle(p); const q = await spotOf(p, id); if (tap.touch) await p.touchscreen.tap(...q); else await p.mouse.click(...q); await p.waitForSelector('#pick.one'); await tap('[data-go="chon"]'); }
    await p.waitForFunction(() => !window.__a.inn.pick && document.getElementById('pick').hidden); await p.waitForTimeout(250);
  };
  const shot = (p, name) => p.screenshot({path: path.join(OUT, name + '.png')});

  // ---- Who to be: nobody to steer until one of the eight in the hall has been tapped and taken
  const choosing = async () => {
    const p = await open('choice', {viewport: {width: 1280, height: 760}});
    await p.click('#inn'); await p.waitForFunction(() => window.__a?.inn?.pick); await settle(p); await shot(p, '40-choice');
    const was = await picking(p);
    if (await p.$('[data-go="cu"]')) bad('choice: a first visit already knows who you were');
    await p.keyboard.press('KeyE'); if (!(await picking(p)).on) bad('choice: E looks at nobody'); await p.keyboard.press('Escape');
    if ((await picking(p)).on || await p.evaluate(() => document.getElementById('modal').open)) bad('choice: Escape does not go back to the hall');
    await settle(p);
    for (const id of await p.evaluate(() => Camp.HEROES)) {   // every one of them, straight in the picture
      const q = await spotOf(p, id); await p.mouse.move(...q); await p.waitForTimeout(40);
      if (await p.evaluate(() => document.getElementById('arena').style.cursor) !== 'pointer') bad('choice: no hand over ' + id);
      await p.mouse.click(...q); const now = await picking(p);
      if (now.on !== id || now.title !== now.name) bad('choice: a click on ' + id + ' shows ' + now.on + ' / ' + now.title);
      await settle(p); await shot(p, '41-' + id);
      const face = await spotOf(p, id), card = await p.evaluate(() => { const r = document.getElementById('pick').getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, S: [s.left, s.top, s.right, s.bottom]}; });
      if (face[0] > card.l - 24 && face[0] < card.r + 24) bad('choice: the card lies over ' + id);
      if (card.l < card.S[0] || card.r > card.S[2] || card.t < card.S[1] || card.b > card.S[3]) bad('choice: the card of ' + id + ' sticks out');
      await p.click('[data-go="lai"]'); await settle(p);
    }
    const seen = new Set(); for (let k = 0; k < 8; k++) { await p.keyboard.press('ArrowRight'); seen.add((await picking(p)).on); } if (seen.size !== 8) bad('choice: the arrow key only finds ' + [...seen]);
    const now = await picking(p); if (now.hero !== was.hero || now.x !== was.x || now.y !== was.y) bad('choice: somebody moved before the choice');
    await p.keyboard.press('Escape'); await settle(p);
    await take(p, 'blade'); const me = await picking(p); await shot(p, '42-out');
    if (me.open || me.hero !== 'blade') bad('choice: took Song Kiếm, is ' + me.hero);
    if (await p.evaluate(() => { const s = window.__e.state.players[0], [x, y] = Camp.out('blade'); return Math.hypot(s.x - x, s.y - y) > 3; })) bad('choice: does not step out of the corner');
    if (await p.evaluate(() => getComputedStyle(document.getElementById('hud-me')).visibility) !== 'visible') bad('choice: no card of my own afterwards');
    await p.keyboard.down('KeyW'); await p.waitForTimeout(400); await p.keyboard.up('KeyW'); if ((await picking(p)).y > me.y - 25) bad('choice: W does not walk afterwards');
    // Back out and in again: a new choice, with the last one a click away.
    await p.keyboard.press('Escape'); await p.click('#leave'); await p.click('#inn'); await p.waitForSelector('[data-go="cu"]'); await settle(p); await shot(p, '43-again');
    if (!(await p.textContent('[data-go="cu"]')).includes('Song Kiếm')) bad('choice: forgot who I was');
    await take(p, 'knight'); if ((await picking(p)).hero !== 'knight') bad('choice: the second time does not change the hero');
    await p.close();
    // A finger: the tap that opens the card must not press a button of it; upright the hall is dragged.
    for (const [tag, opts, ids] of [['wide', devices['iPhone 13 landscape'], ['blade', 'engineer', 'red']], ['tall', devices['iPhone 13'], ['engineer', 'red']]]) {
      const p = await open('finger ' + tag, opts); const tap = Object.assign(q => p.tap(q), {touch: true});
      await p.tap('#inn'); await p.waitForFunction(() => window.__a?.inn?.pick); await settle(p); await shot(p, '44-' + tag);
      const cdp = await p.context().newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y, id: 1}]});
      for (const id of ids) {
        for (let k = 0; k < 6; k++) {   // not in the picture: drag it there
          const [x] = await spotOf(p, id), W = opts.viewport.width; if (x > 30 && x < W - 30) break;
          const dx = x > W / 2 ? -200 : 200, x0 = W / 2 - dx / 2; await touch('touchStart', x0, 240); for (let q = 1; q <= 5; q++) await touch('touchMove', x0 + dx * q / 5, 240); await touch('touchEnd'); await settle(p);
        }
        if ((await picking(p)).on) bad(tag + ': a drag counts as a tap');
        await p.touchscreen.tap(...await spotOf(p, id)); await p.waitForTimeout(450);
        if ((await picking(p)).on !== id) bad(tag + ': a finger on ' + id + ' shows ' + (await picking(p)).on);
        await settle(p); await shot(p, '45-' + tag + '-' + id); await p.tap('[data-go="lai"]').catch(() => bad(tag + ': no way back to the hall')); await settle(p);
      }
      if (tag === 'tall') { await p.tap('[data-go="sau"]'); await p.waitForSelector('#pick.one'); await p.tap('[data-go="chon"]'); } else await take(p, 'chakram', tap);
      await p.waitForTimeout(500); if ((await picking(p)).open || await p.evaluate(() => getComputedStyle(document.getElementById('fire')).display) === 'none') bad(tag + ': no buttons after the choice');
      await shot(p, '46-' + tag + '-out'); await p.close();
    }
  };

  // ---- Somebody new
  const newcomer = async () => {
    const p = await open('new', {viewport: {width: 1280, height: 760}});
    await shot(p, '01-title');
    await p.click('#inn'); await p.waitForTimeout(900); await shot(p, '02-first-visit');
    const tune = () => p.evaluate(() => window.__tune);
    if (await tune() !== 'quan0') bad('new: the inn plays ' + await tune());
    await take(p, 'red'); await stand(p, 'chu');
    const from = await p.evaluate(() => window.__e.state.players[0].x);
    await p.keyboard.down('KeyD'); await p.waitForTimeout(500); await p.keyboard.up('KeyD');
    if (await p.evaluate(() => window.__e.state.players[0].x) < from + 40) bad('new: D does not walk');
    for (const id of ['chu', 'bep', 'tho', 'thu']) { await stand(p, id); await p.keyboard.press('KeyE'); await p.waitForTimeout(250); if (await p.evaluate(() => document.getElementById('modal').open)) bad('new: ' + id + ' opens a counter before anybody is home'); }
    await shot(p, '03-cold-corner');
    if (!(await saved(p))?.told.includes('c-chao')) bad('new: what Bà Hai said is not remembered');
    await stand(p, 'cua'); await p.keyboard.press('KeyE');
    // The gate opens nowhere yet: to the desk. She reads today's list; a job is read, taken, held.
    await p.waitForSelector('.desk .job-card'); await p.waitForTimeout(2600); await shot(p, '04-desk-new');
    const today = await p.evaluate(() => [Quests.board(), [...document.querySelectorAll('.board .col [data-job]')].map(b => b.dataset.job)].map(l => [...l].sort().join())); if (today[0] !== today[1]) bad('new: the board does not show the jobs of today: ' + today.join(' | '));
    await p.click('#all-jobs'); await p.waitForSelector('[data-job="ham"]'); if (await p.$$eval('.board .col [data-job]', l => l.length) !== await p.evaluate(() => Quests.LIST.filter(q => q.rank !== 'X').length)) bad('new: not every job on the board');
    await p.click('[data-job="ham"]'); await p.waitForSelector('#take-job'); await p.waitForTimeout(300); await shot(p, '04-job-new'); await p.click('#take-job'); await p.waitForTimeout(400);
    if (await p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).quest) !== 'ham') bad('new: the job is not kept');
    if (await p.evaluate(() => document.getElementById('modal').open)) await p.keyboard.press('Escape');
    // Four have to stand there for rank S: one is asked by hand, sent home, the desk calls the rest.
    await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.waitForSelector('#call-mates'); await shot(p, '04-gate-new');
    if (await p.$('#go-trip')) bad('new: rank S opens for one alone'); if (await p.$('.levels')) bad('new: levels before anybody has been to the bottom');
    await p.click('[data-mate="hunter"]'); if (await p.$$eval('.seat.on', l => l.length) !== 2) bad('new: nobody comes along when asked');
    await p.click('[data-mate="hunter"]'); if (await p.$$eval('.seat.on', l => l.length) !== 1) bad('new: whoever is sent home stays');
    await p.click('#call-mates'); await p.waitForSelector('#go-trip'); if (await p.$$eval('.seat.on', l => l.length) !== 4) bad('new: the party is not four');
    await guild.through(p); await p.waitForTimeout(700);
    const trip = await p.evaluate(() => [window.__e.gameMode, window.__e.trip?.lost?.length, window.__e.trip?.tier]);
    if (trip.join() !== 'explore,3,0') bad('new: the run does not know the journey: ' + trip);
    if (await tune() !== 'ham10') bad('new: Hầm Đá plays ' + await tune());
    await p.keyboard.press('Escape'); await p.click('#tune'); if (!(await p.textContent('#tune')).includes('TẮT') || await p.evaluate(() => localStorage.getItem('rush-music')) !== 'off') bad('new: the music cannot be turned off'); await p.click('#tune'); await p.click('#resume');
    // The run ends: a boss down, somebody freed, then everybody falls.
    await p.evaluate(() => { const e = window.__e, d = e.state.dg; while (e.state.phase !== 'play') e.step(1 / 30, []); d.cleared = 6; d.deeds = [['vua', 1 | 2 | 8, 96]]; d.saved = 'bep'; d.floor = 2; d.flags = 0; e.dungeon.stats[0] = {kills: 44, dealt: 5200, saves: 0, falls: 1}; e.dungeon.finish('thua'); });
    await p.waitForSelector('.receipt'); await p.waitForTimeout(1500); await shot(p, '05-receipt');
    const j = await saved(p);
    if (!(j.dong > 20 && j.folk.includes('bep') && j.met.vua.won === 1 && j.runs === 1)) bad('new: the run is not written down: ' + JSON.stringify(j));
    await p.click('#to-inn'); await p.waitForTimeout(1500); await shot(p, '06-back-home'); await take(p);
    await stand(p, 'bep'); await p.keyboard.press('KeyE'); await p.waitForTimeout(400); await shot(p, '07-cook-says');
    await p.keyboard.press('KeyE'); await p.waitForSelector('[data-do="an"][data-id="xoi"]'); await p.click('[data-do="an"][data-id="xoi"]'); await p.waitForTimeout(450); await shot(p, '08-kitchen');
    if ((await saved(p)).meal !== 'xoi') bad('new: the meal is not kept');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.waitForSelector('#call-friends'); await guild.through(p); await p.waitForTimeout(500);
    if (await p.evaluate(() => window.__e.dungeon.meals.join()) !== 'xoi,khong,khong,khong') bad('new: the meal does not reach the run');
    // Leaving halfway still pays for the rooms cleared.
    const before = (await saved(p)).dong;
    await p.evaluate(() => { window.__e.state.dg.cleared = 4; });
    await p.keyboard.press('Escape'); await p.click('#to-inn'); await p.waitForTimeout(400);
    if ((await saved(p)).dong < before + 4) bad('new: leaving halfway pays nothing');
    await p.close();
  };
  // ---- Somebody who has been here for a while: every counter
  const rich = {v: 1, dong: 400, earned: 560, runs: 9, wins: 2, tier: 3, lvl: 2, best: {floor: 3, tier: 1, time: 812, chain: 30}, folk: ['bep', 'tho', 'thu'], open: ['hoi'], meals: ['tra'], meal: 'tra', pets: ['vit'], pet: 'vit', decor: ['den'],
    met: {vua: {seen: 5, won: 4, bits: 15, secs: 71}, lo: {seen: 2, won: 1, bits: 3, secs: 133}, cua: {seen: 3, won: 2, bits: 5, secs: 102}, nghe: {seen: 2, won: 1, bits: 1, secs: 160}}, heroes: {red: {runs: 6, wins: 1, boss: 6, kills: 300}}, goals: [], done: 6, swaps: 1, last: [], told: ['c-chao', 'b-ve', 't-ve', 'u-ve', 'r-ve', 'b-gia', 'u-con']};
  const regular = async () => {
    const p = await open('old', {viewport: {width: 1280, height: 760}}, rich, 'ham');
    await p.click('#inn'); await take(p, 'red');
    for (const [id, sel, name] of [['bang', '.job-card', '10-desk'], ['viec', '.job', '11-jobs'], ['bep', '[data-kind="mon"]', '12-kitchen'], ['thu', '[data-do="dat"]', '14-pets'], ['rua', '[data-kind="do"]', '15-stall'], ['cua', '.tier', '16-gate'], ['be', '.inn-card', '17-trophy'], ['dau', '.mode-card', '18-modes']]) {
      await stand(p, id); await p.keyboard.press('KeyE');
      try { await p.waitForSelector('#modal ' + sel, {timeout: 2500}); } catch { bad('old: ' + id + ' does not open'); continue; }
      await p.waitForTimeout(200); await shot(p, name);
      if (await p.$('#modal .hero-chip')) bad('old: ' + id + ' lets you change hero inside');
      if (id === 'rua') { for (const d of ['lan', 'trong', 'ca', 'tham', 'cau', 'hoa', 'tranh']) await p.click('[data-id="' + d + '"]').catch(() => bad('old: cannot buy ' + d)); }
      if (id === 'viec') await p.click('[data-do="doi"]');
      await p.click('#back'); await p.waitForTimeout(150);
      if (await p.evaluate(() => document.getElementById('modal').open)) bad('old: ' + id + ' does not close');
    }
    const j = await saved(p);
    if (j.decor.length !== 8 || j.open || j.swaps !== 0 || j.dong >= 400) bad('old: buying went wrong: ' + JSON.stringify(j));
    for (const id of ['tho', 'trong', 'ca', 'lan', 'khach']) { await stand(p, id); await p.keyboard.press('KeyE'); await p.waitForTimeout(350); if (id === 'lan') await shot(p, '19-lion'); if (id === 'tho') { await shot(p, '13-forge'); if (await p.evaluate(() => document.getElementById('modal').open || !window.__a.inn.talk?.text)) bad('old: Cô Thợ Rèn has nothing to say'); } }
    // The others only talk: whoever you came in as is who you are.
    for (let k = 0; k < 7; k++) {
      await stand(p, 'ban', k); await p.keyboard.press('KeyE'); await p.waitForTimeout(120);
      const [hero, talk, who] = await p.evaluate(() => [window.__e.state.players[0].tankId, window.__a.inn.talk?.text, window.__a.inn.spot?.hero]);
      if (hero !== 'red') bad('old: talking to ' + who + ' changes the hero'); if (!talk) bad('old: ' + who + ' says nothing'); if (k === 2) await shot(p, '20-hero-talks');
    }
    // The straw men: hit, fall, stand up again.
    await p.evaluate(() => { const [me, d] = window.__e.state.players; me.x = d.x - 40; me.y = d.y; window.__hit = 0; const hurt = Engine.prototype.damage; Engine.prototype.damage = function (i, ...a) { if (i === 1) window.__hit++; return hurt.call(this, i, ...a); }; }); await p.waitForTimeout(400); { const q = await p.evaluate(() => { const [me] = window.__e.state.players, r = document.getElementById('arena').getBoundingClientRect(), a = window.__a; return [r.left + (me.x + 120 - a.camX) * a.zoom * r.width / a.W, r.top + (me.y - a.camY) * a.zoom * r.height / a.H]; }); await p.mouse.move(...q); }
    for (let k = 0; k < 8; k++) { await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(80); }
    await shot(p, '22-yard'); if (!await p.evaluate(() => window.__hit)) bad('old: the straw man is never hit');
    await p.keyboard.press('Escape'); await p.waitForSelector('.inn-jump'); await shot(p, '23-menu'); await p.click('[data-spot="cua"]'); await p.waitForSelector('.levels');
    await p.click('[data-do="bac"][data-id="3"]'); await p.waitForTimeout(150); await shot(p, '24-gate-levels'); await guild.through(p); await p.waitForTimeout(3600); await shot(p, '24-dungeon-pet'); if (await p.evaluate(() => window.__e.state.players[0].tankId) !== 'red') bad('old: somebody else goes down');
    if (!await p.evaluate(() => window.__a?.petsAt?.[0])) bad('old: the pet stays at home');
    if (await p.evaluate(() => window.__e.trip.tier) !== 3) bad('old: the level does not reach the run');
    await p.close();
  };
  // ---- A long story left by the short way home: it begins at the bed again, and the card also leads back to the pier
  const fork = async () => {
    const p = await open('fork', {viewport: {width: 1280, height: 760}}, rich, 'dao', {saga: {dao: {part: 3, bag: {m_ve: 1}}}});
    const kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).guild.saga.dao), card = () => p.evaluate(() => document.querySelector('.halfway')?.textContent || '');
    await p.click('#inn'); await take(p, 'red'); await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.waitForSelector('#call-friends');
    if (!/ở bến thuyền/.test(await card())) bad('fork: the card does not say where the story stands: ' + await card());
    await guild.through(p); await p.waitForFunction(() => window.__e.tale);
    await p.evaluate(() => { const e = window.__e, t = e.tale; for (const q of e.state.players) q.bot = true; t.auto = true; t.lean = 1; for (let k = 0; k < 60 * 300 && e.state.phase !== 'end'; k++) e.step(1 / 60, []); });
    if (await p.evaluate(() => window.__e.state.tale.way) !== 'bon') bad('fork: nobody got into the boat');
    await p.waitForSelector('#to-inn', {timeout: 20000}); await p.click('#to-inn'); await p.waitForTimeout(1200);
    let k = await kept(); if (k?.part !== 0 || k.bag.lan !== 1 || k.fork?.part !== 3 || !k.fork.bag.m_bang) bad('fork: not remembered: ' + JSON.stringify(k));
    await take(p); await stand(p, 'cua'); await p.keyboard.press('KeyE'); await p.waitForSelector('#tofork'); await p.waitForTimeout(450); await shot(p, '50-fork');
    if (!/Vào lại lúc ở bến thuyền/.test(await card())) bad('fork: the card says ' + await card());
    await p.click('#tofork'); await p.waitForSelector('#afresh'); k = await kept(); if (k.part !== 3 || k.fork) bad('fork: the button does not lead back: ' + JSON.stringify(k)); await shot(p, '51-back-at-the-pier');
    await p.click('#afresh'); await p.waitForTimeout(150); if (await kept()) bad('fork: from the beginning is not from the beginning');
  };
  // ---- A phone, upright and on its side
  const phones = async () => { for (const [tag, opts] of [['tall', devices['iPhone 13']], ['wide', devices['iPhone 13 landscape']]]) {
    const p = await open(tag, opts, rich, 'ham');
    await shot(p, '30-' + tag + '-title');
    await p.tap('#inn'); await p.waitForSelector('[data-go="sau"]', {state: 'attached'}); await p.evaluate(() => { document.querySelector('[data-go="sau"]').click(); document.querySelector('[data-go="chon"]').click(); }); await p.waitForTimeout(700); await stand(p, 'cua'); await shot(p, '31-' + tag + '-inn');
    if (!await p.evaluate(() => document.getElementById('fire').classList.contains('use'))) bad(tag + ': the big button is no hand at the door');
    await p.tap('#fire'); await p.waitForSelector('#call-friends'); await p.waitForTimeout(450); await shot(p, '32-' + tag + '-gate');
    await p.tap('#back'); await stand(p, 'tho'); await p.tap('#fire'); await p.waitForFunction(() => window.__a.inn.talk?.text); await p.waitForTimeout(450); await shot(p, '33-' + tag + '-forge');
    await p.close();
  } };
  // Three pages at a time; one that gets stuck is a fault like any other.
  // ---- The very first time: the way into the hall leads through the opening, which can be put off, taken up again and seen to its end
  const opening = async () => {
    const p = await open('opening', {viewport: {width: 1280, height: 760}}, undefined, null), kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).guild);
    { const [says, name] = await p.evaluate(() => [document.getElementById('story').textContent.trim(), Quests.get('nhapmon').title]); if (says.toLowerCase() !== ('Mở đầu: ' + name).toLowerCase()) bad('opening: the button on the front page says ' + says); } await shot(p, '49-front');
    await p.click('#inn'); await p.waitForSelector('#open-go'); await shot(p, '50-opening'); if (await p.$('[data-vai]') || await p.$('#open-name')) bad('opening: it asks who one is'); await p.click('#open-go');
    await p.waitForFunction(() => window.__e?.tale?.v.line, null, {timeout: 20000});
    const who = await p.evaluate(() => ({me: __e.state.players[0].tankId, other: __e.state.players[1].tankId, bot: __e.state.players[1].bot, quest: __e.state.tale.quest}));
    if (who.me !== 'red' || who.other !== 'green' || !who.bot || who.quest !== 'nhapmon') bad('opening: ' + JSON.stringify(who)); await shot(p, '51-room');
    // Put off: straight to the hall, as the one she was, and the hall no longer asks.
    await p.keyboard.press('Escape'); await p.waitForSelector('#to-inn'); await p.click('#to-inn'); await p.waitForFunction(() => window.__a?.inn && !document.querySelector('dialog[open] #to-inn'), null, {timeout: 9000}); await p.waitForTimeout(700);
    if ((await kept()).mo !== 'bo') bad('opening: not put off, ' + (await kept()).mo); if (await p.evaluate(() => __e.state.players[0].tankId) !== 'red') bad('opening: came in as somebody else'); if (await p.evaluate(() => !!__e.state.tale) || (await kept()).don) bad('opening: welcomed without having been through it'); await shot(p, '52-hall');
    // The last part, and its end: Cô Mận knows how it went.
    await p.evaluate(() => { const j = JSON.parse(localStorage.getItem('rush-san')); j.guild.saga = {nhapmon: {part: 1, bag: {}}}; localStorage.setItem('rush-san', JSON.stringify(j)); }); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(() => { const step = Engine.prototype.step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; const draw = Arena.prototype.draw; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; });
    await p.click('#story'); await p.waitForSelector('#open-go'); await shot(p, '53-half-way'); await p.click('#open-go'); await p.waitForFunction(() => window.__e?.tale?.v.line, null, {timeout: 20000});
    await p.evaluate(() => { const t = __e.tale; t.shush(); t.close('Hai anh em bước qua cổng.', 'tam', true); t.d.finish('thang'); }); await p.waitForSelector('#to-inn'); await shot(p, '54-through'); await p.click('#to-inn'); await p.waitForFunction(() => window.__a?.inn && __e.mode !== 'explore', null, {timeout: 9000}).catch(() => {}); await p.waitForTimeout(900);
    const g = await kept(); if (g.mo !== 'xong' || g.ways.nhapmon !== 'tam' || g.vai !== 'red') bad('opening: kept ' + JSON.stringify([g.mo, g.ways, g.vai]));
    await shot(p, '55-man');
    // The first time in there: they come in by the door on the left, sit down at the kitchen table, their guns are written down, and somebody knocks once (school.js: S.don). Gone in the middle of it: once more from the start.
    const see = () => p.evaluate(() => { const v = __e?.state.tale, q = document.getElementById('skill-btn'), a = __e.state.players[0]; return {on: v?.quest, line: v?.line?.text, n: v?.line?.n, held: !!v?.held, goal: v?.goal || '', bare: !!v?.bare, q: !q.hidden && q.offsetWidth > 0, hero: a.tankId, x: a.x, y: a.y, spot: __a.inn?.spot?.act || '', folk: v ? v.folk.map(f => f.kind).join() : ''}; });
    const read = async (until, secs = 40) => { const said = []; let n = -1; for (const end = Date.now() + secs * 1000; Date.now() < end;) { const s = await see(); if (s.line && s.n !== n) { n = s.n; said.push(s.line); } if (until(s)) return [s, said]; if (s.line) await p.keyboard.press('KeyE'); await p.waitForTimeout(90); } throw new Error('the welcome does not go on after: ' + said.pop()); };
    if (g.don !== 'cho') bad('opening: nobody is waiting for them, ' + g.don); let [s] = await read(s => s.line?.includes('Lao Thủ đã quay lại')); if (s.on !== 'don' || s.hero !== 'red' || !s.folk.includes('green') || s.bare || s.x > 200) bad('welcome: ' + JSON.stringify(s));
    await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { const step = Engine.prototype.step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; const draw = Arena.prototype.draw; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; });
    await p.click('#inn'); await p.waitForFunction(() => window.__e?.state.tale); if ((await see()).on !== 'don') bad('welcome: gone in the middle, and it is not told again');
    let said; const stand = async (goal, x, y, act) => { const got = await read(s => s.goal.includes(goal) && !s.held); await p.evaluate(([x, y]) => { const a = __e.state.players[0]; a.x = x; a.y = y; }, [x, y]); await p.waitForTimeout(250); s = await see(); if (s.spot !== act) bad('welcome: nothing to do there, ' + act + ', ' + s.spot); await p.keyboard.press('KeyE'); return got; };
    [s, said] = await stand('Đặt súng lên bàn', 78, 400, 'Đặt súng'); if (!said.some(l => l.includes('Hai đứa ra từ đó hả')) || !s.spot) bad('welcome: before the guns ' + JSON.stringify([s, said]));
    [s, said] = await read(s => s.line?.includes('ngay bàn bếp của bà')); if (!s.bare) bad('welcome: the guns are not on the table');
    await stand('Ngồi xuống ăn với Út', 82, 446, 'Kéo ghế lại gần Út'); [s] = await read(s => s.line?.includes('Ra liền')); await shot(p, '56-knock'); await read(s => !s.on);
    // One knock: whoever opens finds the carter with his ledger.
    if ((await kept()).nhat !== 'go') bad('welcome: nobody has knocked, ' + (await kept()).nhat); await p.evaluate(() => { const a = __e.state.players[0]; a.x = Camp.GATE[0] + 40; a.y = Camp.GATE[1]; }); await p.waitForTimeout(300); if (!(await see()).spot) bad('welcome: the door cannot be opened'); await p.keyboard.press('KeyE'); await p.waitForTimeout(400); if ((await kept()).nhat !== 'so') bad('welcome: nobody came in, ' + (await kept()).nhat); await p.keyboard.press('KeyE');
    await p.waitForTimeout(300); await p.keyboard.press('KeyQ'); await p.waitForTimeout(200); if (!(await p.evaluate(() => __e.state.players[0].skillCd > 0))) bad('welcome: Q does nothing after all that');
    await p.waitForTimeout(300); if ((await kept()).don || !(await see()).q) bad('welcome: over, and yet ' + JSON.stringify([(await kept()).don, await see()])); await shot(p, '57-one-of-them');
    // The dark story is a card on the desk, and only for those who have some jobs behind them.
    const desk = async () => { await p.evaluate(() => { document.getElementById('menu').click(); }); await p.waitForSelector('[data-spot="bang"]', {state: 'attached'}); await p.evaluate(() => document.querySelector('[data-spot="bang"]').click()); await p.waitForTimeout(300); if (!(await p.$('.job-card'))) { await p.evaluate(() => { document.getElementById('menu').click(); }); await p.waitForSelector('[data-spot="bang"]', {state: 'attached'}); await p.evaluate(() => document.querySelector('[data-spot="bang"]').click()); }   /* she has something to tell first */ await p.waitForSelector('.job-card', {state: 'attached'}); await p.waitForTimeout(300); return p.evaluate(() => !!document.querySelector('.job-card.night')); };
    if (await desk()) bad('the dark story lies there on the first day'); await p.evaluate(() => { const j = JSON.parse(localStorage.getItem('rush-san')); j.guild.count = {nhapmon: 1, nhot: 2, pho: 1}; j.guild.read = true; localStorage.setItem('rush-san', JSON.stringify(j)); }); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(() => { const step = Engine.prototype.step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; const draw = Arena.prototype.draw; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; });
    await p.click('#inn'); await p.waitForTimeout(700); for (let k = 0; k < 9 && !(await p.$('#pick [data-go=chon]')); k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); } await p.evaluate(() => document.querySelector('#pick [data-go=chon]')?.click()); await p.waitForTimeout(900);
    if (!await desk()) bad('the dark story is not on the desk after three jobs'); await p.evaluate(() => document.querySelector('.job-card.night').scrollIntoView({block: 'center'})); await shot(p, '58-night-card'); await p.click('.job-card.night'); await p.waitForSelector('#open-go'); await shot(p, '59-night-warning');
    await p.click('#open-skip'); await p.waitForTimeout(400); if (await p.evaluate(() => __e.mode === 'explore' || !document.querySelector('.job-card'))) bad('the dark story: rather not does not lead back to the desk'); await p.click('.job-card.night'); await p.click('#open-go'); await p.waitForFunction(() => window.__e?.state.tale?.quest === 'mo', null, {timeout: 9000});
  };
  // ---- From the very beginning: everything played is forgotten, at once and after a reload; settings stay; saying no keeps it all
  const again = async () => {
    const p = await open('again', {viewport: {width: 1280, height: 760}}, undefined, null), keys = () => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('rush-')).sort().join()), J = JSON.stringify(rich);
    await p.evaluate(j => { const id = Quests.LIST.find(q => q.parts).id; localStorage.setItem('rush-hanhtrinh', j); localStorage.setItem('rush-guest-hero', 'blade'); localStorage.setItem('rush-sound', 'off'); localStorage.setItem('rush-music', 'off'); localStorage.setItem('rush-nut', '{"size":1.16}');
      localStorage.setItem('rush-bot-memory', JSON.stringify({...Engine.botMemory(), memory: {}})); localStorage.setItem('rush-san', JSON.stringify({quest: 'ham', guild: {day: Quests.stamp(), mo: 'xong', ten: 'Bông', vai: 'green', read: true, count: {ham: 2}, ways: {ham: ''}, shards: Object.keys(Quests.SHARDS).slice(0, 2), saga: {[id]: {part: 1, bag: {}}}}})); }, J);
    await p.reload(); await p.waitForTimeout(500); const all = await keys();
    await p.click('#inn'); await p.waitForSelector('[data-go="cu"]'); await p.keyboard.press('Escape'); await p.click('#leave');   // been in the hall: what is kept in memory has to go too
    await p.click('#start-over'); await p.waitForSelector('#over-yes'); const says = await p.textContent('#body'), dong = await p.evaluate(j => Journey.load(j).dong, J); await p.waitForTimeout(400); await shot(p, '60-start-over');
    for (const w of ['Bông', '2 việc', '1 truyện', dong + ' Đồng Cổ', '3 người']) if (!says.includes(w)) bad('again: does not say what is there: ' + w);
    await p.click('#over-no'); if (await keys() !== all) bad('again: “no” forgets something'); if (await p.evaluate(() => document.getElementById('modal').open)) bad('again: “no” does not close');
    await p.click('#start-over'); await p.click('#over-yes'); await p.waitForTimeout(200); await shot(p, '61-forgotten');
    for (const when of ['at once', 'after a reload']) {
      const left = await keys(); if (left !== 'rush-music,rush-nut,rush-sound') bad('again: ' + when + ' there is still ' + left);
      await p.click('#start-over'); if ((await p.textContent('#body')).includes('Đang có')) bad('again: ' + when + ' something is still there'); await p.click('#over-no');
      await p.click('#inn'); await p.waitForSelector('#open-go'); const card = await p.evaluate(() => document.getElementById('open-go').textContent + '|' + document.querySelectorAll('[data-vai], #open-name').length);
      if (card !== 'Bắt đầu câu chuyện|0') bad('again: ' + when + ' the opening says ' + card);
      if (when === 'at once') { await p.click('#back'); await p.reload(); await p.waitForTimeout(500); }
    }
    await p.click('#open-skip'); await p.waitForFunction(() => window.__a?.inn?.pick || document.getElementById('pick').textContent, null, {timeout: 9000}); if (await p.$('[data-go="cu"]')) bad('again: the hall still knows who one was');
    await p.close();
    // The button lies clear of everything else on the title screen, and the card fits, on a phone held either way.
    for (const [tag, opts, name] of [['tall', devices['iPhone 13']], ['tall-named', devices['iPhone 13'], 'Bông Lau Trắng'], ['wide-named', devices['iPhone 13 landscape'], 'Bông Lau Trắng'], ['small', {viewport: {width: 320, height: 568}, hasTouch: true, isMobile: true}], ['wide', devices['iPhone 13 landscape']]]) {
      const q = await open('again-' + tag, opts, undefined, null);
      if (name) { await q.evaluate(name => { localStorage.setItem('rush-accounts', JSON.stringify({'a@gmail.com': {name, tankId: 'red'}})); localStorage.setItem('rush-session', 'a@gmail.com'); }, name); await q.reload(); await q.waitForTimeout(400); }
      await q.evaluate(() => { localStorage.setItem('rush-hanhtrinh', JSON.stringify({v: 1, dong: 4200, folk: ['bep', 'tho', 'thu']})); localStorage.setItem('rush-san', JSON.stringify({guild: {day: Quests.stamp(), mo: 'xong', ten: 'Bông Lau Trắng', count: {ham: 12}, saga: {[Quests.LIST.find(q => q.parts).id]: {part: 1, bag: {}}}}})); }); await q.reload(); await q.waitForTimeout(400); await shot(q, '62-' + tag);
      const hit = await q.evaluate(() => { const box = s => document.querySelector(s).getBoundingClientRect(), a = box('#start-over'); return ['header .tools', '.hero-brand', 'nav', '#account'].filter(s => { const b = box(s); return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).concat(a.left < 0 || a.right > innerWidth ? ['edge'] : [], innerWidth > innerHeight && box('nav').bottom > innerHeight ? ['nothing, but the menu runs off the screen'] : []); });
      if (hit.length) bad('again: ' + tag + ' the button lies over ' + hit); await q.tap('#start-over'); await q.waitForSelector('#over-yes'); await q.waitForTimeout(400); await shot(q, '63-' + tag); if (await q.evaluate(() => { const m = document.getElementById('modal'); return m.scrollHeight > m.clientHeight + 1; })) bad('again: ' + tag + ' the card does not fit'); await q.tap('#over-yes'); await q.close();
    }
  };
  const part = async f => { if (!only || only === f.name) await f().catch(e => bad(f.name + ': ' + e.message.split('\n').slice(0, 3).join(' '))); };
  await Promise.all([part(choosing), part(newcomer).then(() => part(phones)), part(regular).then(() => part(fork)), part(opening).then(() => part(again))]);
  await browser.close();
  for (const e of [...new Set(errors)].slice(0, 12)) console.log('FAIL', e);
  console.log(errors.length ? errors.length + ' problems' : 'inn: eight heroes to tap and one to be; every counter opens, buys, closes; run, receipt and way back work; a story left halfway is found again', '·', OUT);
  process.exit(errors.length ? 1 : 0);
})();
