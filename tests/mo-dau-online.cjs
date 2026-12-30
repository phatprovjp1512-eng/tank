// A story of the brother and the sister (quests.js: PAIR) for two friends, in two tabs of one real browser: a room, the brother for one and the sister for the other, lines both
// have to read, a question both vote on, then the whole story at a run (both played by the machine on the host's page) with the page
// of the guest shown the same thing all the way, over all its parts, to the slip at the end and the hall.
// The tabs find each other without a network (dist/network.js, BroadcastChannel).
//   node bundle.cjs releases/Tank-Rush.html && node tests/mo-dau-online.cjs [folder for pictures] [nhapmon, the opening | mo, the dark one: nhapmon when left out]
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), http = require('http'), path = require('path'), os = require('os');
const {chromium} = require('playwright');
const ID = process.argv[3] || 'nhapmon', Q = {nhapmon: ['Hầm Nhập Môn', [[1, 'nhatro'], [2, 'nhapmon']], 'xong'], mo: ['Chuyến Xe Không Điểm Đến', [[1, 'xesuong'], [2, 'yvien'], [3, 'bensuong']], 'bo']}[ID];
const OUT = process.argv[2] || path.join(os.tmpdir(), 'tank-rush-mo-dau'), page = fs.readFileSync(path.join(__dirname, '../releases/Tank-Rush.html')), FAST = 14;
fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(page); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(), context = await browser.newContext({viewport: {width: 1280, height: 800}}), errors = [], seen = new Set();
  const open = async name => {
    const p = await context.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => errors.push(name + ': ' + e.message));
    await p.addInitScript(() => {
      const mine = {'rush-san': JSON.stringify({quest: 'nhot', hunts: {}, guild: {all: true, read: true, mo: 'bo'}}), 'rush-hanhtrinh': null, 'rush-name': null};
      const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
      Storage.prototype.getItem = function (k) { return k in mine ? mine[k] : get.call(this, k); };
      Storage.prototype.setItem = function (k, v) { if (k in mine) mine[k] = String(v); else set.call(this, k, v); };
      window.__mine = mine;
    });
    await p.goto('http://127.0.0.1:' + server.address().port);
    await p.waitForFunction(() => window.Engine && window.Tale && window.Wire && typeof Arena === 'function');
    await p.evaluate(() => {
      const step = Engine.prototype.step, draw = Arena.prototype.draw; window.__fast = 0;
      Engine.prototype.step = function (dt, input, ...a) {
        window.__e = this; if (!window.__fast || !this.tale) return step.call(this, dt, input, ...a);
        for (const p of this.state.players) if (p.team === 'hero') p.bot = true; this.tale.auto = true;
        for (let k = 0; k < window.__fast && !this.tale.v.onto && this.state.phase !== 'end'; k++) step.call(this, dt, [], ...a);
      };
      Arena.prototype.draw = function (s, me, ...a) { window.__s = s; window.__me = me; return draw.call(this, s, me, ...a); };
    });
    return p;
  };
  const host = await open('host'), guest = await open('guest'), both = [host, guest], shot = (p, n) => p.screenshot({path: path.join(OUT, n + '.png')});
  const press = async (p, key) => { await p.keyboard.press(key); await p.waitForTimeout(230); await p.keyboard.press(key); };
  try {
    await host.click('#inn'); await host.waitForSelector('#pick:not([hidden])'); await host.waitForTimeout(400);
    await host.keyboard.press('ArrowRight'); await host.waitForTimeout(150); await host.click('#pick [data-go=chon]'); await host.waitForTimeout(900);
    await host.evaluate(() => document.getElementById('menu').click()); await host.click('[data-spot="cua"]'); await host.click('#call-friends'); await host.waitForSelector('#room-job');
    const code = (await host.textContent('#invite')).trim().slice(0, 6);
    await guest.click('#create'); await guest.click('#switch-join'); await guest.fill('#code', code); await guest.press('#code', 'Enter');
    await host.waitForFunction(() => /2 người/.test(document.getElementById('start')?.textContent || ''));
    await host.click('#room-job'); await host.click('.job-list [data-job="' + ID + '"]');
    await guest.waitForFunction(t => document.getElementById('job-box').textContent.includes(t), Q[0]); assert.equal(await host.locator('#list .slot').count(), 2, 'two seats, no more'); assert.equal(await host.locator('[data-crew]').count(), 0); await shot(host, '1-room-host'); await shot(guest, '1-room-guest');
    await host.click('#start');
    for (const p of both) await p.waitForFunction(() => window.__s?.tale?.line, null, {timeout: 15000});
    // A brother and a sister, nobody else, and each friend is one of them.
    const who = await guest.evaluate(() => __s.players.filter(p => p.team === 'hero').map(p => p.tankId)); assert.deepEqual([...who].sort(), ['green', 'red']);
    assert.equal(await guest.evaluate(() => __me), 1); assert.equal(await host.evaluate(() => __me), 0);
    // The first line waits for both.
    await guest.waitForTimeout(400); const n = await guest.evaluate(() => __s.tale.line.n); await press(guest, 'KeyE');
    await host.waitForFunction(() => /1\/2/.test(document.querySelector('#tale .heard')?.textContent || ''), null, {timeout: 3000}); assert.equal(await host.evaluate(() => __s.tale.line.n), n);
    await shot(guest, '2-line-guest'); await press(host, 'KeyE'); await guest.waitForFunction(n => __s.tale.line?.n !== n, n, {timeout: 3000});
    // At a run from here on. Every now and then the host stops, and the guest has to be looking at the same thing.
    const same = async part => {
      await host.evaluate(() => { window.__hold = __fast; __fast = 0; }); await guest.waitForTimeout(350);
      const look = p => p.evaluate(() => { const v = __s.tale, h = __s.players.filter(p => p.team === 'hero'); return {part: v.ch, goal: v.goal, line: (v.line || v.ask)?.text || '', dark: v.lids, at: h.map(p => [Math.round(p.x / 40), Math.round(p.y / 40)]), theme: __s.mapTheme, phase: __s.phase}; });
      let [a, b] = await Promise.all(both.map(look)); for (let k = 0; k < 12 && a.theme !== b.theme; k++) { await guest.waitForTimeout(300); [a, b] = await Promise.all(both.map(look)); }   // between two parts
      // Whoever goes through a door is followed a moment later: caught in that moment the two pages may differ, but not for long.
      const apart = () => a.phase === 'play' && b.phase === 'play' && a.at.some((q, k) => Math.hypot(q[0] - b.at[k][0], q[1] - b.at[k][1]) >= 6);
      for (let k = 0; k < 3 && apart(); k++) {
        const door = await host.evaluate(() => { const h = __e.tale.house; return h ? (h.t.clock - Math.max(0, ...h.past.values())).toFixed(2) + ' s after the last door, in ' + h.room() : ''; }); console.log('  looked again, part ' + part + ': ' + JSON.stringify([a.at, b.at]) + ' ' + door);
        await guest.waitForTimeout(300); [a, b] = await Promise.all(both.map(look));
      }
      // The same for a goal that has just changed: the guest hears of it with the next frame.
      for (let k = 0; k < 3 && a.phase === 'play' && b.phase === 'play' && a.goal !== b.goal; k++) { console.log('  looked again, part ' + part + ': ' + JSON.stringify([a.goal, b.goal])); await guest.waitForTimeout(300); [a, b] = await Promise.all(both.map(look)); }
      if (a.phase === 'play' && b.phase === 'play') {
        assert.equal(b.theme, a.theme, 'the same land'); assert.equal(b.goal, a.goal, 'the same goal in part ' + part); seen.add(a.theme + ' ' + a.goal);
        for (let k = 0; k < a.at.length; k++) assert(Math.hypot(a.at[k][0] - b.at[k][0], a.at[k][1] - b.at[k][1]) < 6, 'the guest sees hero ' + k + ' elsewhere in part ' + part + ': ' + JSON.stringify([a, b]));
      }
      await host.evaluate(() => { __fast = window.__hold; });
    };
    await host.evaluate(k => { __fast = k; }, FAST);
    for (const [part, theme] of Q[1]) {
      for (const p of both) await p.waitForFunction(t => __s?.mapTheme === t && __s.phase === 'play', theme, {timeout: 20000});
      let shots = 0; const end = Date.now() + 75000;
      while (await host.evaluate(t => __s.mapTheme === t && __s.phase === 'play' && !document.querySelector('.ending'), theme)) {
        assert(Date.now() < end, 'part ' + part + ' does not end: ' + await host.evaluate(() => __s.tale.goal)); await host.waitForTimeout(1500); await same(part); if (shots < 3) await shot(guest, 3 + part - 1 + '-part' + part + '-' + ++shots + '-guest');
      }
    }
    await host.evaluate(() => { __fast = 0; });
    for (const p of both) await p.waitForSelector('.ending', {timeout: 15000});
    await shot(guest, '6-end-guest'); await shot(host, '6-end-host');
    for (const p of both) { assert.match(await p.textContent('.receipt'), /Đồng Cổ mang về/); const g = await p.evaluate(() => JSON.parse(__mine['rush-san']).guild); assert.equal(g.mo, Q[2], 'the opening is behind both, the dark one changes nothing about it'); assert(g.ways[ID], 'how it ended is kept'); assert(['red', 'green'].includes(g.vai)); }
    assert.notEqual(...await Promise.all(both.map(p => p.evaluate(() => JSON.parse(__mine['rush-san']).guild.vai))), 'one was the brother, the other the sister');
    await guest.click('#to-inn'); await guest.waitForTimeout(1500); await shot(guest, '7-hall-guest');
  } catch (e) {
    await shot(guest, 'failed-guest').catch(() => {}); await shot(host, 'failed-host').catch(() => {}); errors.push(e.stack.split('\n').slice(0, 6).join('\n'));
  }
  await browser.close(); server.close();
  if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
  console.log(ID + ' online passed: two friends, brother and sister, all parts, ' + seen.size + ' goals seen alike. Pictures: ' + OUT);
})();
