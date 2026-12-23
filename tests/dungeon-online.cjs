// Two people in Hầm Ngục (the job Xuống Tận Đáy of the guild, with two hunters the machine plays), in
// two tabs of one real browser: a room, the start, the opening lines, talents by key, a
// fight, a guest who falls and is helped up, the next floor, the page at the end. The tabs find each
// other without a network (dist/network.js, BroadcastChannel), so no server is needed.
//   node bundle.cjs releases/Tank-Rush.html && node tests/dungeon-online.cjs [folder for pictures]
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), http = require('http'), path = require('path'), os = require('os');
const {chromium} = require('playwright'), guild = require('./guild.cjs');
const OUT = process.argv[2] || path.join(os.tmpdir(), 'tank-rush-online'), page = fs.readFileSync(path.join(__dirname, '../releases/Tank-Rush.html'));
fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(page); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(), context = await browser.newContext({viewport: {width: 1280, height: 800}}), errors = [];
  const open = async name => {
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(name + ': ' + e.message));
    await p.goto('http://127.0.0.1:' + server.address().port);
    await ready(p);
    return p;
  };
  const ready = async p => {
    await p.waitForFunction(() => window.Engine && window.Dungeon && typeof Arena === 'function', null, {timeout: 9000});
    // What each tab draws last, and on the host the engine.
    await p.evaluate(() => {
      const step = Engine.prototype.step, draw = Arena.prototype.draw;
      Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); };
      Arena.prototype.draw = function (s, me, ...a) { window.__s = s; window.__me = me; window.__a = this; return draw.call(this, s, me, ...a); };
    });
    return p;
  };
  // The host has been here before (level 2, soup and a duck), the guest ate something else. Both tabs
  // share one storage, so each gets its own journey before it opens.
  const kit = (p, j) => p.evaluate(([j, guild]) => { localStorage.setItem('rush-hanhtrinh', JSON.stringify({v: 1, dong: 5, runs: 3, tier: 3, folk: ['bep', 'tho', 'thu'], goals: [], told: [], ...j})); localStorage.setItem('rush-san', guild); location.reload(); }, [j, guild.text('ham')]).then(() => p.waitForTimeout(700)).then(() => ready(p));
  const host = await open('host'); await kit(host, {lvl: 2, meal: 'xoi', pets: ['vit'], pet: 'vit'});
  const guest = await open('guest'); await kit(guest, {lvl: 0, meal: 'ot', pets: ['meo'], pet: 'meo'});
  try {
    await host.click('#create');
    await host.click('.mode-tab[data-mode="explore"]');
    // The job the host holds; its level is the host's (another tap would change it here).
    await host.waitForSelector('#room-job'); assert.match(await host.textContent('#room-job'), /Xuống Tận Đáy/); assert.equal((await host.textContent('#job-box .levels .on')).trim(), '2');
    const code = (await host.textContent('#invite')).trim().slice(0, 6);
    await guest.click('#create'); await guest.click('#switch-join');
    await guest.fill('#code', code); await guest.press('#code', 'Enter');
    await host.waitForFunction(() => /2 người \+ 2 máy · Bậc 2/.test(document.getElementById('start')?.textContent || ''), null, {timeout: 8000});
    await host.screenshot({path: path.join(OUT, '1-room.png')});
    await host.click('#start');
    for (const p of [host, guest]) await p.waitForFunction(() => window.__s?.phase === 'play' && window.__s.dg, null, {timeout: 12000});
    assert.equal(await guest.evaluate(() => __me), 1);
    // Meals of both, the host's level, both animals on both screens.
    assert.deepEqual(await host.evaluate(() => [__e.dungeon.meals.slice(0, 2), __e.state.dg.tier]), [['xoi', 'ot'], 2]);
    for (const p of [host, guest]) assert.deepEqual(await p.evaluate(() => __a.pets.slice(0, 2)), ['vit', 'meo']);
    assert.equal(await guest.evaluate(() => __s.dg.tier), 2);
    // What Cụ Rùa has to say, read by both.
    for (let k = 0; k < 24 && await host.evaluate(() => __e.state.phase !== 'play' || !!__e.state.tale.held || __e.tale.said < 1); k++) { await Promise.all([host, guest].map(p => p.keyboard.press('KeyE'))); await host.waitForTimeout(240); }
    // The guest takes the second talent with the key.
    await guest.waitForSelector('#talents:not([hidden]) button');
    const offer = await guest.evaluate(() => __s.players[1].pick.split(','));
    await guest.keyboard.press('Digit2');
    await guest.waitForFunction(() => __s.players[1].perks.length === 1);
    assert.equal(await guest.evaluate(() => __s.players[1].perks[0]), offer[1]);
    await host.keyboard.press('Digit1');
    // Into the first fight: both see the same gates and monsters.
    await host.evaluate(() => { const e = __e, r = e.state.plan.rooms.find(q => q.k === 'fight'); e.state.players.slice(0, 2).forEach((p, i) => { p.x = (r.x0 + r.x1 + 1) * 32 + i * 60; p.y = (r.y0 + r.y1 + 1) * 32 + 60; p.hp = p.maxHp = 900; }); });
    await guest.waitForFunction(() => __s.dg.shut.includes('1') && __s.players.filter(p => p.tankId === 'mob' && p.alive).length > 1, null, {timeout: 8000});
    const at = await guest.evaluate(() => ({x: __s.players[1].x, y: __s.players[1].y}));
    await guest.keyboard.down('KeyA'); await guest.mouse.move(700, 300); await guest.mouse.down(); await guest.waitForTimeout(900); await guest.mouse.up(); await guest.keyboard.up('KeyA');
    assert(await guest.evaluate(at => Math.hypot(__s.players[1].x - at.x, __s.players[1].y - at.y), at) > 40, 'the guest walks');
    await guest.screenshot({path: path.join(OUT, '2-guest-fight.png')});
    assert.deepEqual(await guest.evaluate(() => __s.dg.shut), await host.evaluate(() => __e.state.dg.shut));
    // The guest falls; the host stands next to them. Their random talent may be the one that stops
    // a blow (khien) or gets them up again (lai): take it away first.
    await host.evaluate(() => { const e = __e, s = e.state; for (const p of s.players) if (p.tankId === 'mob' && p.alive) p.hp = 1; const g = s.players[1]; g.perks = g.perks.filter(q => q !== 'khien' && q !== 'lai'); g.power = ''; e.damage(1, -1, 1e5, {base: true, pierceArmor: true}); s.players[0].x = s.players[1].x + 24; s.players[0].y = s.players[1].y; s.players[0].invuln = 9; });
    await guest.waitForFunction(() => __s.players[1].down);
    await guest.waitForTimeout(500);
    await guest.screenshot({path: path.join(OUT, '3-guest-down.png')});
    await guest.waitForFunction(() => __s.players[1].alive, null, {timeout: 12000});
    // The boss falls, then the stairs: the guest gets the rooms of the next floor.
    await host.evaluate(() => { const e = __e, s = e.state, r = s.plan.rooms.find(q => q.k === 'boss'); if (e.dungeon.fight) { e.dungeon.fight.state = 'done'; e.dungeon.fight = null; e.dungeon.waves = []; e.dungeon.waiting = []; for (const m of [...e.dungeon.mobs]) e.damage(m.slot, -1, 1e6, {base: true, pierceArmor: true}); }
      s.players.slice(0, 2).forEach((p, i) => { p.x = (r.x0 + r.x1 + 1) * 32 + i * 60; p.y = (r.y0 + r.y1 + 1) * 32 + 150; }); });
    await guest.waitForFunction(() => __s.dg.intro && __s.dg.boss >= 0, null, {timeout: 8000}).catch(async () => { throw new Error('no boss on the guest: ' + await host.evaluate(() => JSON.stringify(__e.state.dg))); });
    await guest.waitForTimeout(900);
    await guest.screenshot({path: path.join(OUT, '4-guest-boss.png')});
    await guest.waitForFunction(() => !__s.dg.intro, null, {timeout: 8000});
    // A boss that is in the air or still showing itself cannot be hurt: keep trying until it falls.
    await host.waitForFunction(() => { const e = __e, b = e.state.dg.boss; if (b >= 0) e.damage(b, 0, 1e6, {base: true, pierceArmor: true}); return e.state.dg.boss < 0; }, null, {timeout: 8000});
    await guest.waitForFunction(() => __s.dg.stairs, null, {timeout: 12000});
    // A page of the diary lies there: the guest reads it out; then Cụ Rùa asks whether to go deeper.
    await host.evaluate(() => { const s = __e.state; s.players.slice(0, 2).forEach((p, i) => { p.x = s.dg.stairs.x + 74 - i * 120; p.y = s.dg.stairs.y + 30; }); __e.state.players[1].x += 120; });
    await guest.waitForFunction(() => /nhật ký/.test(__s.tale.spots[__s.tale.near]?.act || ''), null, {timeout: 6000}).catch(async () => { throw new Error('no page to read: ' + await guest.evaluate(() => JSON.stringify([__s.tale.goal, __s.tale.spots]))); });
    await guest.keyboard.press('KeyE');
    for (let k = 0; k < 24 && !await guest.evaluate(() => __s.tale.ask); k++) { await Promise.all([host, guest].map(p => p.evaluate(() => !!__s.tale.line).then(on => on && p.keyboard.press('KeyE')))); await host.waitForTimeout(240); }
    assert.match(await guest.evaluate(() => __s.tale.ask?.text || ''), /Xuống nữa không/); await guest.waitForTimeout(500);
    for (let k = 0; k < 8 && await guest.evaluate(() => !!__s.tale.ask); k++) { await Promise.all([host, guest].map(p => p.keyboard.press('Digit1'))); await host.waitForTimeout(300); }
    await host.evaluate(() => { const s = __e.state; s.players.slice(0, 2).forEach(p => { p.x = s.dg.stairs.x; p.y = s.dg.stairs.y; }); });
    await guest.waitForFunction(() => __s.round === 2 && __s.phase === 'play' && __s.plan.floor === 2, null, {timeout: 15000});
    assert.deepEqual(await guest.evaluate(() => __s.plan), await host.evaluate(() => JSON.parse(JSON.stringify(__e.state.plan))));
    await guest.screenshot({path: path.join(OUT, '5-guest-floor-2.png')});
    // Everybody down, no flag left: the end on both pages.
    await host.evaluate(() => { const e = __e, s = e.state; s.dg.flags = 0; for (const p of s.players.slice(0, 4)) { p.perks = p.perks.filter(q => q !== 'lai'); p.power = ''; } for (const i of [0, 1, 2, 3]) e.damage(i, -1, 1e6, {base: true, pierceArmor: true}); });
    for (const p of [host, guest]) await p.waitForFunction(() => /Chưa xong: Xuống Tận Đáy/.test(document.querySelector('dialog[open]')?.innerText || '') && /tầng 2/.test(document.querySelector('.run-line').innerText), null, {timeout: 15000});
    // Each page writes its own receipt and has its own way back to the inn.
    for (const p of [host, guest]) { assert.match(await p.textContent('.receipt'), /Đồng Cổ mang về/); assert(await p.isVisible('#to-inn')); }
    await guest.screenshot({path: path.join(OUT, '6-guest-end.png')});
    await host.screenshot({path: path.join(OUT, '7-host-end.png')});
  } catch (e) {
    await guest.screenshot({path: path.join(OUT, 'failed-guest.png')}); await host.screenshot({path: path.join(OUT, 'failed-host.png')});
    errors.push(e.stack.split('\n').slice(0, 6).join('\n'));
  }
  await browser.close(); server.close();
  if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
  console.log('Hầm Ngục online passed: two tabs, a job, talents, a fight, a rescue, a boss, the next floor, the end. Pictures: ' + OUT);
})();
