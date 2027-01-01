// Pictures of the rooms of a house (dist/explore.js) in the one-file game: everybody is put into the room, nothing is played.
//   node bundle.cjs releases/Tank-Rush.html && node .claude/skills/tank-rush-explore/scripts/house-shots.cjs <out> <house> [--phone] [--tall] room[:0|1][:flag+flag][@x,y][!t]...
//   room:1  seven years later;  p1:0:w_tin+i_k1  with these flags;  @3.5,2 where the leader stands (cells of the room);  !8 after 8 s of play
//   all: every room in both layers.   PART: which part of the story the house belongs to (counted from 0).  *id: the page of a paper, =n: the number lock
//   --bare: only the place itself, twice as large, without panels, words and names: a picture for the novel
//   ~2  whoever walks the rounds comes in, 2 s ago, and the leader hides if there is a place;  ~-0.4  he is still on his way, his lamp under the door
const path = require('path'), fs = require('fs'), {chromium} = require('playwright'), S = path.join(__dirname, '../../../../releases/Tank-Rush.html');
const args = process.argv.slice(2), phone = args.includes('--phone'), tall = args.includes('--tall'), bare = args.includes('--bare'), [out, house, ...list] = args.filter(a => !a.startsWith('--')), PART = +(process.env.PART ?? {khachsan: 4, dao6: 5, sang: 6, xesuong: 0, yvien: 1, ben: 2, tuoitho: 0, nhatro: 1, nhapmon: 2, quandem: 3}[house] ?? 4), open1 = ['tuoitho', 'nhatro', 'nhapmon', 'quandem'].includes(house) ? 'nhapmon' : ['xesuong', 'yvien', 'ben'].includes(house) ? 'mo' : '',   // the stories of the two: the opening has a button on the front page, the dark one a card on the desk
   tag = phone ? '-phone' : tall ? '-tall' : '';
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch(), bad = [];
  const open = async () => {
    const ctx = await b.newContext(phone ? {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true, deviceScaleFactor: 2} : tall ? {viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2} : {viewport: {width: 1280, height: 800}, deviceScaleFactor: bare ? 2 : 1}), p = await ctx.newPage();
    p.on('pageerror', e => bad.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) bad.push(m.text()); });
    await p.goto('file://' + S); await p.waitForFunction(() => window.Engine && window.Tale && window.TaleUI, null, {timeout: 8000});
    await p.evaluate(([part, open1]) => { const j = Journey.load ? Journey.load(null) : null; localStorage.setItem('rush-san', JSON.stringify({quest: 'dao', hunts: {}, guild: {day: '2020-1-1', mo: 'bo', saga: {[open1 || 'dao']: {part, bag: {}}}, ways: {}, shards: []}})); }, [PART, open1]); await p.reload(); await p.waitForFunction(() => window.Engine && window.TaleUI, null, {timeout: 8000}); await p.waitForTimeout(300);
    await p.evaluate(() => { const step = Engine.prototype.step; window.__step = step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; });
    if (open1 === 'nhapmon') { await p.click('#story'); await p.click('#open-go'); } else if (open1) await require('./night.cjs')(p); else {
    await p.click('#inn'); await p.waitForTimeout(700); for (let k = 0; k < 9 && !(await p.evaluate(() => /Nam Súng/.test(document.getElementById('pick').textContent) && !!document.querySelector('#pick [data-go=chon]'))); k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(260); }
    await p.click('#pick [data-go=chon]'); await p.waitForTimeout(1300); await p.evaluate(() => document.getElementById('menu').click()); await p.click('[data-spot="cua"]'); await p.waitForTimeout(700); if (await p.$('#call-mates')) { await p.click('#call-mates'); await p.waitForSelector('#go-trip', {timeout: 5000}); } await p.click('#go-trip'); }
    await p.waitForFunction(() => window.__e?.tale, null, {timeout: 6000});
    // The opening is played by bots until the house is open to walk in.
    await p.evaluate(() => { const e = __e, s = e.state, t = e.tale; let n = 0; s.players[0].bot = true; t.auto = true; while (!(t.house && !t.house.busy && !t.held && t.v.goal) && n++ < 60 * 200) __step.call(e, 1 / 60, []); s.players[0].bot = false; t.auto = false; });
    return p;
  };
  const rooms = list.includes('all') ? null : list, first = await open(), names = rooms || await first.evaluate(h => { const H = Explore.HOUSES[h]; return Object.keys(H.rooms).flatMap(k => [k + ':0', k + ':1']); }, house);
  // Nothing but the drawing: no names, no health bars, no buttons, and nobody blinking.
  const strip = async p => { await p.evaluate(() => {
    if (!window.__bare) { window.__bare = 1; const A = Arena.prototype, none = () => {}; for (const k of ['dungeonHud', 'areaBanner', 'outlined', 'edgeArrows', 'mapTitle', 'drawTacticalMap', 'dungeonMark']) if (A[k]) A[k] = none;
      const tank = A.tank; A.tank = function (q, ...a) { const m = this.mode, y = this.inYard; this.mode = 'camp'; this.inYard = () => false; try { return tank.call(this, q, ...a); } finally { this.mode = m; this.inYard = y; } };
      const draw = A.draw; A.draw = function (s, ...a) { this.labels.length = 0; if (!s.tale) return draw.call(this, s, ...a); const q = s.tale.spots; s.tale.spots = []; try { return draw.call(this, s, ...a); } finally { s.tale.spots = q; } }; }
    __e.state.players.forEach(q => { q.invuln = 0; }); const area = c => { const r = c.getBoundingClientRect(); return r.width * r.height; }, c = [...document.querySelectorAll('canvas')].sort((a, b) => area(b) - area(a))[0];
    for (const e of document.body.querySelectorAll('*')) if (!e.contains(c) && !c.contains(e)) e.style.visibility = 'hidden'; }); await p.waitForTimeout(300); };
  const work = async p => {
    while (names.length) {
      const spec = names.shift(), m = spec.match(/^([a-z0-9]*)(?::([01]))?(?::([a-z0-9_+]+))?(?:@([\d.]+),([\d.]+))?(?:!([\d.]+))?(?:\*(\w+))?(?:=(\d))?(?:~(-?[\d.]+))?$/i); if (!m) { bad.push('?? ' + spec); continue; } const [, room, now = '0', set = '', x, y, play, paper, dial, walk] = m;
      const err = await p.evaluate(([room, now, set, x, y, play, paper, dial, walk, still]) => {
        const e = __e, s = e.state, t = e.tale, h = t.house, r = h.H.rooms[room || h.room()]; if (!r) return 'no room ' + room; for (let k = 0; k < 40 && t.held; k++) { t.next(0); for (let j = 0; j < 12; j++) __step.call(e, 1 / 60, []); } h.out(); h.sweep(); h.now = +now; h.lock = ''; if (set) h.set(...set.split('+')); for (const S of h.H.scenes || []) h.f.add('e_' + S.id); h.rest = 1e9; if (still && !play) { t.main = null; t.side = []; t.held = false; t.v.line = t.v.ask = t.v.look = null; }   // the script of the opening would call everybody back to its own scene
        h.gather(r.id, x ? +x : r.w / 2, y ? +y : r.h * .7); if (x) h.put(t.me, r.X0 + x * 64, r.Y0 + y * 64); h.write(); if (r.id === 'duong' && h.H.rooms.tiem) { const q = h.pt('duong', 6.6, 4.7); t.v.wear = Object.fromEntries(s.players.map(q => [q.tankId, {kind: 'namnho', fade: 0}])); t.v.choxe = {k: 'choxe', x: q.x, y: q.y, dist: 420, ut: 'utlop', nam: 'namnho'}; t.v.look = h.pt('duong', 7, 3.4); }   // the road to school is only there while the bicycle rides
        for (let k = 0; k < 20; k++) __step.call(e, 1 / 60, []); if (play) { s.players[0].bot = true; t.auto = true; for (let k = 0; k < play * 60; k++) __step.call(e, 1 / 60, []); s.players[0].bot = false; t.auto = false; } if (paper) { t.v.pic = 'doc_' + paper; t.pic = 'doc_' + paper; t.also(t.say('toi', 'Đọc thử xem.')); } if (dial) t.also(t.dial('toi', 'Ổ khoá có mấy vòng số. Thử số nào?', +dial, 77)); if (walk) { const G = h.H.guard, hole = h.hole(r.id); if (hole) h.tuck(t.me, hole); h.set(G.if); h.rest = 0; h.stay = 0; let n = 0; while (!t.v.folk.some(f => f.guard) && n++ < 60 * 15 && !(+walk < 0 && h.x.g > 1 + +walk)) __step.call(e, 1 / 60, []); for (let k = 0; k < +walk * 60; k++) __step.call(e, 1 / 60, []); } for (const q of s.players) q.invuln = 0; return '';
      }, [room, now, set, x, y, play, paper, dial, walk, open1 === 'nhapmon']); if (err) { bad.push(spec + ': ' + err); continue; }
      await p.waitForTimeout(paper || dial ? 1500 : 650); if (bare) await strip(p); await p.screenshot({path: path.join(out, spec.replace(/[:@!,*=+~]/g, '_') + tag + '.png')});
    }
  };
  await Promise.all([work(first), open().then(work), open().then(work)]); await b.close(); console.log(bad.length ? [...new Set(bad)].slice(0, 12).join('\n') : 'no errors');
})();
