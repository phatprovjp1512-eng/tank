// Two friends on a trip of the guild, in two tabs of one real browser: a room opened from the gate,
// the job and the machine-played hunters in the room, lines both have to read, a question both vote
// on, work done by the guest, the page at the end, back to the room, another job, the island.
// The tabs find each other without a network (dist/network.js, BroadcastChannel).
//   node bundle.cjs releases/Tank-Rush.html && node tests/trips-online.cjs [folder for pictures]
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), http = require('http'), path = require('path'), os = require('os');
const {chromium} = require('playwright');
const OUT = process.argv[2] || path.join(os.tmpdir(), 'tank-rush-trips'), page = fs.readFileSync(path.join(__dirname, '../releases/Tank-Rush.html'));
fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(page); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(), context = await browser.newContext({viewport: {width: 1280, height: 800}}), errors = [];
  // Both tabs share one storage: each gets its own answers for the keys of the guild instead.
  const open = async (name, quest) => {
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(name + ': ' + e.message));
    await p.addInitScript(quest => {
      const mine = {'rush-san': JSON.stringify({quest, hunts: {}, guild: {all: true, read: true, mo: 'bo'}}), 'rush-hanhtrinh': null, 'rush-name': null};
      const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
      Storage.prototype.getItem = function (k) { return k in mine ? mine[k] : get.call(this, k); };
      Storage.prototype.setItem = function (k, v) { if (k in mine) mine[k] = String(v); else set.call(this, k, v); };
      window.__mine = mine;
    }, quest);
    await p.goto('http://127.0.0.1:' + server.address().port);
    await p.waitForFunction(() => window.Engine && window.Tale && window.Wire && typeof Arena === 'function', null, {timeout: 9000});
    await p.evaluate(() => {
      const step = Engine.prototype.step, draw = Arena.prototype.draw;
      Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); };
      Arena.prototype.draw = function (s, me, ...a) { window.__s = s; window.__me = me; return draw.call(this, s, me, ...a); };
    });
    return p;
  };
  const host = await open('host', 'tau'), guest = await open('guest', ''), both = [host, guest];
  const shot = (p, n) => p.screenshot({path: path.join(OUT, n + '.png')});
  const now = p => p.evaluate(() => { const v = __s?.tale, q = v && (v.ask || v.line); return q ? {n: q.n, text: q.text, ask: !!v.ask, got: q.got, of: q.of, votes: q.votes} : null; });
  // Whoever is asked reads on (or answers k) until something else is on the screen.
  const press = async (p, key) => { await p.keyboard.press(key); await p.waitForTimeout(230); await p.keyboard.press(key); };
  try {
    // From the hall: who you are, the gate, "Mời bạn bè": a room for this job.
    await host.click('#inn'); await host.waitForSelector('#pick:not([hidden])'); await host.waitForTimeout(400);
    await host.keyboard.press('ArrowRight'); await host.waitForTimeout(150); await host.click('#pick [data-go=chon]'); await host.waitForTimeout(900);
    await host.evaluate(() => document.getElementById('menu').click()); await host.click('[data-spot="cua"]');
    await host.waitForSelector('#call-friends'); await shot(host, '1-gate');
    await host.click('#call-friends'); await host.waitForSelector('#room-job');
    assert.match(await host.textContent('#room-job'), /Chuyến Tàu Bị Cướp Ba Lần/);
    assert.match(await host.textContent('#start'), /1 người \+ 1 máy/, 'rank A takes two: the machine plays the second');
    const code = (await host.textContent('#invite')).trim().slice(0, 6);
    await guest.click('#create'); await guest.click('#switch-join'); await guest.fill('#code', code); await guest.press('#code', 'Enter');
    await host.waitForFunction(() => /2 người$/.test(document.getElementById('start')?.textContent || ''), null, {timeout: 8000});
    assert.match(await guest.textContent('#job-box'), /Chuyến Tàu Bị Cướp Ba Lần/);
    // A third along, played by the machine; then another job, then this one again.
    await host.click('[data-crew="1"]');
    await guest.waitForFunction(() => document.querySelectorAll('#list .hunter').length === 1);
    await shot(guest, '2-room-guest');
    await host.click('#room-job'); await host.waitForSelector('.job-list'); await shot(host, '2-room-host');
    await host.click('.job-list [data-job="nhot"]');
    await guest.waitForFunction(() => /Nhớt Con Lạc Mẹ/.test(document.getElementById('job-box').textContent));
    await host.click('#start');
    for (const p of both) await p.waitForFunction(() => window.__s?.tale?.line, null, {timeout: 15000});
    assert.equal(await guest.evaluate(() => __me), 1);
    assert.equal(await guest.evaluate(() => __s.players.filter(p => p.team === 'hero').length), 3, 'two friends and one hunter of the guild');
    // The first line: both read it. One press is not enough, two are.
    await guest.waitForTimeout(400);
    const first = await now(guest); assert.equal(first.of, 2);
    await press(guest, 'KeyE');
    await host.waitForFunction(() => /1\/2/.test(document.querySelector('#tale .heard')?.textContent || ''), null, {timeout: 3000});
    assert.equal((await now(host)).n, first.n, 'the line waits for the other one');
    await guest.waitForFunction(() => /Chờ mọi người/.test(document.querySelector('#tale .heard').textContent), null, {timeout: 3000});
    await shot(guest, '3-line-guest'); await shot(host, '3-line-host');
    await press(host, 'KeyE');
    await guest.waitForFunction(n => { const v = __s.tale, q = v.ask || v.line; return !q || q.n !== n; }, first.n, {timeout: 3000});
    // The rest of the opening, whoever presses; one alone gets on after a while too.
    for (let k = 0; k < 14 && await now(host); k++) { await Promise.all(both.map(p => press(p, 'KeyE'))); await host.waitForTimeout(120); }
    await host.waitForFunction(() => !__s.tale.held, null, {timeout: 9000});
    // The guest walks, and the picture is that of the host.
    const at = await guest.evaluate(() => ({x: __s.players[1].x, y: __s.players[1].y}));
    await guest.keyboard.down('KeyD'); await guest.waitForTimeout(600); await guest.keyboard.up('KeyD'); await guest.waitForTimeout(300);
    assert(await guest.evaluate(at => Math.hypot(__s.players[1].x - at.x, __s.players[1].y - at.y), at) > 40, 'the guest walks');
    await shot(guest, '4-trip-guest'); await shot(host, '4-trip-host');
    assert.equal(await guest.evaluate(() => __s.tale.goal), await host.evaluate(() => __e.state.tale.goal));
    // Work for one pair of hands: the guest does it with E, the host sees them at it.
    await host.evaluate(() => { const t = __e.tale, p = __e.state.players[1]; window.__did = -1; t.put({id: 'thu', x: p.x, y: p.y, r: 80, secs: 1.2, act: 'Thử tay nghề', run: function* (q) { window.__did = __e.state.players.indexOf(q.by); } }); });
    await guest.waitForFunction(() => __s.tale.spots[__s.tale.near]?.act === 'Thử tay nghề', null, {timeout: 3000});
    await guest.keyboard.press('KeyE');
    await host.waitForFunction(() => __s.tale.busy.some(b => b.i === 1), null, {timeout: 3000}); await shot(host, '5-hands-host');
    await host.waitForFunction(() => window.__did === 1, null, {timeout: 5000});
    // A question: each says something else, the host settles the draw; then the answer is told to all.
    await host.evaluate(() => { window.__said = null; __e.tale.also((function* () { window.__said = yield* this.ask('toi', 'Rẽ trái hay rẽ phải?', ['Trái', 'Phải']); }).call(__e.tale)); });
    await guest.waitForFunction(() => __s.tale.ask, null, {timeout: 4000}); await guest.waitForTimeout(900);
    await guest.keyboard.press('Digit2'); await host.waitForFunction(() => (__s.tale.ask?.votes || [])[1] === 1, null, {timeout: 3000});
    await shot(host, '6-vote-host'); await host.keyboard.press('Digit1');
    await host.waitForFunction(() => window.__said !== null, null, {timeout: 9000});
    assert.equal(await host.evaluate(() => window.__said), 0, 'a draw: the one who opened the room speaks for all');
    // The end: each page has its own slip, the host can take everybody back to the room.
    await host.evaluate(() => { const d = __e.dungeon; __e.state.tale.way = 'tra'; __e.state.tale.end = 'Bé Nhớt về nhà.'; __e.tale.held = false; d.finish('thang'); });
    for (const p of both) await p.waitForSelector('.ending', {timeout: 15000});
    for (const p of both) assert.match(await p.textContent('.receipt'), /Đồng Cổ mang về/);
    assert.equal(await guest.evaluate(() => JSON.parse(__mine['rush-san']).guild.done.includes('nhot')), true, 'the guest has done the job too');
    assert.equal(await host.evaluate(() => JSON.parse(__mine['rush-san']).quest), 'tau', 'the job the host holds at the desk is another one: still held');
    await shot(guest, '7-end-guest'); await shot(host, '7-end-host');
    await host.click('#to-room');
    for (const p of both) await p.waitForSelector('#invite', {timeout: 5000});
    // A story in chapters: four in a party, two of them people. Both wake in the same room, both read the same thing held up.
    await host.click('#room-job'); await host.click('.job-list [data-job="dao"]');
    await host.waitForFunction(() => /2 người \+ 2 máy/.test(document.getElementById('start').textContent));
    await host.click('#start');
    for (const p of both) await p.waitForFunction(() => window.__s?.mapTheme === 'nhakhach' && __s.tale?.ch === 0, null, {timeout: 12000});
    await shot(guest, '8-chapter-guest');
    const held = p => p.evaluate(() => __s.tale.line?.pic === 've');
    for (const until = Date.now() + 30000; Date.now() < until && !await held(guest);) {
      for (const p of both) if (!await held(host) && await p.evaluate(() => !!__s.tale.line)) await p.keyboard.press('KeyE');
      await guest.waitForTimeout(250);
    }
    for (const p of both) await p.waitForFunction(() => __s.tale.line?.pic === 've' && __s.tale.lids === 0, null, {timeout: 9000});
    await guest.waitForTimeout(500); await shot(guest, '8-exhibit-guest');
    // The host turns the page: the guest goes along, to the island, five parties, both in the plane.
    const turn = part => host.evaluate(part => { __e.state.tale.onto = part; }, part);
    await turn(3);
    for (const p of both) await p.waitForFunction(() => window.__s?.mode === 'royale' && __s.players.length === 20 && __s.party?.mine === 'hoi' && __s.tale.ch === 2, null, {timeout: 12000});
    // At the open door: two lines to read, for both, and the plane waits for them.
    for (const until = Date.now() + 20000; Date.now() < until && !await guest.evaluate(() => __s.players[__me].air === 'plane' && __s.plane && __s.plane.t > __s.plane.open + 0.6);) { for (const p of both) if (await p.evaluate(() => !!__s.tale.line)) await p.keyboard.press('KeyE'); await guest.waitForTimeout(250); }
    for (const p of both) await p.waitForFunction(() => __s.players[__me].air === 'plane', null, {timeout: 2000});
    await guest.waitForFunction(() => __s.plane && __s.plane.t > __s.plane.open + 0.6, null, {timeout: 2000});
    await guest.keyboard.press('Space', {delay: 220}); await guest.waitForFunction(() => __s.players[1].air === 'chute', null, {timeout: 4000});
    await host.keyboard.press('Space', {delay: 220}); await guest.waitForTimeout(1600); await shot(guest, '8-island-guest');
    for (const p of both) await p.waitForFunction(() => !__s.players[__me].air && __s.phase === 'play', null, {timeout: 25000});
    // On the ground: what the loudspeaker says stops everybody, until both have read it.
    for (let still = 0; still < 4;) { const line = await guest.evaluate(() => !!__s.tale.line); still = line ? 0 : still + 1; if (line) for (const p of both) await p.keyboard.press('KeyE'); await guest.waitForTimeout(250); }
    // The guest falls: a flare, a countdown of their own, down again beside a friend.
    await host.evaluate(() => { const e = __e, p = e.state.players[1]; p.invuln = 0; p.power = ''; p.armor = 0; e.damage(1, -1, 99999, {base: true, pierceArmor: true}); });
    await guest.waitForFunction(() => !__s.players[1].alive && __s.party.wait[1] > 0, null, {timeout: 4000}); await guest.waitForTimeout(500); await shot(guest, '9-flare-guest');
    assert.equal(await host.evaluate(() => __s.party.flares), 1);
    await guest.waitForFunction(() => __s.players[1].alive, null, {timeout: 14000});
    // The whole party down: nothing is over, both are back at the open door of the plane.
    await host.evaluate(() => { const e = __e; window.__old = e; e.party.flares.hoi = 0; for (const i of [0, 1, 2, 3]) { const p = e.state.players[i]; p.air = ''; p.invuln = 0; p.power = ''; p.armor = 0; e.damage(i, -1, 99999, {base: true, pierceArmor: true}); } });
    for (const until = Date.now() + 25000; Date.now() < until && !await host.evaluate(() => __e !== __old);) { for (const p of both) if (await p.evaluate(() => !!__s.tale.line)) await p.keyboard.press('KeyE'); await host.waitForTimeout(250); }
    await host.waitForFunction(() => __e !== __old && __e.state.mode === 'royale' && __e.tale.bag.loops === 1, null, {timeout: 2000});
    await guest.waitForFunction(() => __s.players[1].alive && __s.players[1].air === 'plane' && __s.tale.ch === 2, null, {timeout: 12000});
    // The tower, and the end of the whole story on both slips.
    await turn(4);
    for (const p of both) await p.waitForFunction(() => window.__s?.mapTheme === 'thaploa' && __s.tale.ch === 3 && __s.dg.trek.things.some(q => q.k === 'thap'), null, {timeout: 12000});
    await host.evaluate(() => { const t = __e.tale; t.held = false; t.v.lids = 0; t.close('Ai cũng về.', 'that', true); __e.dungeon.finish('thang'); });
    for (const p of both) { await p.waitForSelector('.ending', {timeout: 15000}); assert.match(await p.textContent('#modal h2, #modal h1'), /Chuyến Bay Không Khứ Hồi/); }
    assert.equal(await guest.evaluate(() => JSON.parse(__mine['rush-san']).guild.done.includes('dao')), true, 'the story is solved for the guest too');
    assert.equal(await host.evaluate(() => JSON.parse(__mine['rush-san']).guild.saga?.dao), undefined, 'a solved story leaves no bookmark');
    await shot(guest, '10-story-end-guest');
    // The guest leaves for the hall from here.
    await guest.click('#to-inn'); await guest.waitForSelector('#pick:not([hidden])', {timeout: 6000});
  } catch (e) {
    await shot(guest, 'failed-guest').catch(() => {}); await shot(host, 'failed-host').catch(() => {});
    errors.push(e.stack.split('\n').slice(0, 6).join('\n'));
  }
  await browser.close(); server.close();
  if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
  console.log('Trips online passed: a room from the gate, lines and a vote for two, work by the guest, the slip, back to the room, a story of four chapters. Pictures: ' + OUT);
})();
