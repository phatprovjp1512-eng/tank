// "Hầm Nhập Môn", the opening (dist/school.js) without a screen: supper, the fall, the heap of weapons, and nine rooms that teach the game while their lamps are lit again.
// Whoever plays alone is Nam (he); every answer there is, played by the machine and by a pretended person (who only presses keys, or
// presses none at all), alone or two together, and taken up again from wherever one may stop.
//   node tests/nhap-mon.cjs [seed] [v]      v: every line that is said
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
const [seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const ok = t => console.log('ok   ' + t), log = (...l) => loud && console.log(...l), Q = 'nhapmon';
const start = (part, bag, crew, bots = crew.map(() => true)) => { const e = new Engine(crew.map((tankId, k) => ({name: 'P' + k, bot: bots[k], tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: Q, part: part - 1, bag}, learn: false, target: 1}), t = Tale.attach(e, Q, part - 1, bag); return {e, t, d: e.dungeon}; };
function play(part, {bag = {}, crew = ['red', 'green'], lean = 0, quiet = false, stop = null, nosy = false} = {}) {
  const {e, t, d} = start(part, bag, crew), s = e.state, seen = []; t.auto = true; let hands = 0, clock = 0, n = -1, aim = '', since = 0, looks = false;
  while (!t.v.onto && s.phase !== 'end' && clock < 1500) {
    t.leans = t.lean = lean; if (nosy && t.house && !looks) { looks = true; require('./to-mo.cjs')(t.house); }
    e.step(1 / 30, []); clock += 1 / 30; const h = t.house;
    if (Explore.bare(t.v)) assert.ok(!s.bullets.length, 'a shot out of empty hands');
    for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l && l.n > n) { n = l.n; seen.push(l.text); if (!quiet) log(Math.round(clock) + 's  ' + (l.who || '·') + ': ' + l.text + (l.options ? '  {' + l.options.map(o => o.t).join(' | ') + '}' : '')); }
    if (h) { const F = Object.values(h.dolls || {}).filter(f => f.act === 'roinam'); if (F.length) { assert.ok(F.length === 2 && Math.abs(Math.abs(F[0].x - F[1].x) - 34) <= 3 && Math.abs(F[0].y - F[1].y) < 3, 'they hold hands in the fall, but the hands do not meet'); hands++; } }
    if (h) { const nx = h.next(), k = (h.room() || '') + ':' + (nx ? nx.q?.id || nx.room : ''); if (k !== aim) { aim = k; since = clock; } assert.ok(clock - since < 240, 'stuck at ' + k + ' (' + [...h.f].join(' ') + ') goal: ' + t.v.goal); }
    if (stop && stop(t, h)) break;
  }
  return {e, t, d, clock, seen, hands};
}
// A pretended person at the keys: everything goes through what an app would send (inputs, tale.next, tale.use2). skill: 'giỏi' plays as one should,
// 'lì' only walks and presses E, never shoots and never rolls. slow: how long a line stays up before the next one is asked for.
function person(part, {bag = {}, crew = ['red', 'green'], bots = [false, true], kind = 'giỏi', slow = 0.4, quiet = true, lean = 0, max = 2400} = {}) {
  const {e, t, d} = start(part, bag, crew, bots), s = e.state, seen = [], cards = new Set(); let clock = 0, n = -1, aim = '', since = 0, held = 0, shots = 0; const cool = new Map(); { const shoot = e.shoot; e.shoot = function (p, i) { const was = s.bullets.length, r = shoot.call(this, p, i); if (!p.bot && s.bullets.length > was) shots++; return r; }; }
  const toward = (p, q, stop = 6) => { const g = Math.hypot(q.x - p.x, q.y - p.y); return g < stop ? {} : {moveA: d.way ? d.way(p.legs2 ??= {p, r: 12, wayTime: 0}, q) : Math.atan2(q.y - p.y, q.x - p.x), forward: true}; };
  while (!t.v.onto && s.phase !== 'end' && clock < max) {
    const h = t.house, L = t.v.line || t.v.ask, inputs = s.players.map(() => ({}));
    if (L) { held += 1 / 30; if (held > slow) { for (const i of t.people()) t.next(t.v.ask ? Math.min(lean, t.v.ask.options.length - 1) : -1, i, L.n); held = 0; } } else held = 0;
    if (t.v.learn) cards.add(t.v.learn.id);
    d.heroes.forEach((p, k) => {
      if (p.bot || t.held && !t.v.learn || !p.alive) return; const i = s.players.indexOf(p), I = inputs[i], C = t.v.learn?.id, press = () => { if ((cool.get(p) || 0) < clock) { cool.set(p, clock + 0.6); t.use2(i); } };
      const foes = d.mobs.filter(m => m.p.alive && !m.gone && !m.guarded && !m.deaf || m.kind === 'bongbong' && !m.gone), free = foes.filter(m => d.clear ? d.clear(p, m.p, 4) : true).sort((a, b) => Math.hypot(a.p.x - p.x, a.p.y - p.y) - Math.hypot(b.p.x - p.x, b.p.y - p.y))[0];
      const skill = C === 'lan' && t.held; if (kind === 'giỏi') {
        if (skill) { I.skill = clock % 1 < 0.1; return; }
        const gieng = h?.has?.('dangroi'); if (gieng) { const F = Object.values(h.dolls || {}), me = F.find(f => f.kind === p.tankId), o = F.find(f => f !== me); if (me && o) I.moveA = Math.atan2(o.y - me.y, o.x - me.x), I.forward = true; return; }
        const red = s.marks?.find(m => (m.k === 'circle' && Math.hypot(m.x - p.x, m.y - p.y) < m.r + 16) || (m.k !== 'circle' && m.k !== 'spawn' && Math.hypot(m.x - p.x, m.y - p.y) < 420)); if (red && h?.lock) { const a = Math.atan2(p.y - red.y, p.x - red.x) + (red.k === 'circle' ? 0 : 1.2); I.moveA = a; I.forward = true; }
        if (free && !Explore.bare(t.v)) { I.a = Math.atan2(free.p.y - p.y, free.p.x - p.x) + (Math.random() - 0.5) * 0.12; I.fire = true; if (I.moveA === undefined && Math.hypot(free.p.x - p.x, free.p.y - p.y) > 260) Object.assign(I, toward(p, free.p)); return; }
        if (C === 'nay' || C === 'nay2') { const q = h.pt('chuong', C === 'nay' ? 5.75 : 8.25, 4.12); if (Math.hypot(q.x - p.x, q.y - p.y) > 9) Object.assign(I, toward(p, q, 5)); else { const a = (242 + (Math.random() - 0.5) * 9) * Math.PI / 180; I.a = C === 'nay' ? a : Math.PI - a; I.fire = true; } return; }
        if (C === 'lanqua' || C === 'lannap') { const R = h.H.rooms.ten, X = [4.5, 8.5, 12].map(x => R.X0 + x * 64), next = X.find(x => p.x < x + 24); if (next) { const y = R.Y0 + 3.6 * 64; if (next - 46 - p.x > 6) Object.assign(I, toward(p, {x: next - 46, y})); else { I.moveA = 0; I.forward = p.skillCd > 0 ? false : true; if (p.skillCd > 0) delete I.moveA; I.skill = !(p.skillCd > 0) && clock % 0.5 < 0.1; I.skillA = 0; } } return; }
        if (C === 'thung') { const c = h.pt('thung', 6.5, 3.5), q = h.pt('thung', 6.5, 6.6); if (Math.hypot(q.x - p.x, q.y - p.y) > 20) Object.assign(I, toward(p, q)); else { I.a = Math.atan2(c.y - p.y, c.x - p.x); I.fire = true; } return; }
        if (C === 'cuu') { const q = h.pt('cuu', 3.6, 1.5); if (Math.hypot(q.x - p.x, q.y - p.y) > 14) Object.assign(I, toward(p, q)); return; }
        if (C === 'nap') { I.reload = clock % 1 < 0.1; return; }
      } else if (h?.has?.('dangroi')) return; else if (C === 'lanqua' || C === 'lannap') { I.moveA = 0; I.forward = true; return; }   // walks against the arrows, again and again
      const down = d.heroes.find(o => o !== p && o.down); if (down) { Object.assign(I, toward(p, down, 34)); return; }
      const near = t.v.spots[Tale.within(s, i)], nx = !h?.busy && h?.next?.();
      if (h?.busy || !h) { const q = t.v.spots.find(o => o.main); if (q) { if (near === q) press(); else Object.assign(I, toward(p, q, 10)); } return; }
      if (nx?.q) { if (near?.nha === nx.q.id) press(); else Object.assign(I, toward(p, {x: nx.q.sx, y: nx.q.sy}, 4)); return; }
      if (nx) { const R = h.H.rooms[h.room(p)], D = R?.doors?.find(o => [o.A.room, o.B.room].includes(nx.room) && Explore.opened(o, h.f, h.now)), E = D && (D.A.room === h.room(p) ? D.A : D.B); if (E) Object.assign(I, Math.hypot(E.x - p.x, E.y - p.y) > 8 ? toward(p, {x: E.x, y: E.y}, 2) : {moveA: {n: -Math.PI / 2, s: Math.PI / 2, e: 0, w: Math.PI}[E.dir], forward: true}); }
    });
    e.step(1 / 30, inputs); clock += 1 / 30;
    for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l && l.n > n) { n = l.n; seen.push(l.text); if (!quiet) log(Math.round(clock) + 's  ' + (l.who || '·') + ': ' + l.text); }
    if (h) { const nx = h.next(), k = (h.room() || '') + ':' + (nx ? nx.q?.id || nx.room : ''); if (k !== aim) { aim = k; since = clock; if (!quiet) log('      -> ' + Math.round(clock) + 's ' + k); } assert.ok(clock - since < 420, kind + ' stuck at ' + k + ' (' + [...h.f].join(' ') + ') goal: ' + t.v.goal + ' card: ' + t.v.learn?.id); }
  }
  return {e, t, d, clock, seen, cards, shots};
}
const through = (r, part, what) => assert.ok(part === 1 ? r.t.v.onto === 2 : r.e.state.dg.result === 'thang', 'part ' + part + ' ' + what + ' not through: ' + r.e.state.dg.result + ' after ' + Math.round(r.clock) + ' s, ' + r.seen.at(-1));
module.exports = {start, play, person, through};
if (require.main !== module) return;

// Seven parts that know nothing of each other, each in a process of its own (NHAPMON=<name> runs one of them); with v everything is said, one after the other.
const PART = process.env.NHAPMON, on = name => !PART || PART === name;
if (!PART && !loud) {
  const jobs = ['fall', 'again', 'gioi', 'li', 'play', 'reach', 'chu']; let failed = 0; const next = done => { const id = jobs.shift(); if (!id) return done(); require('child_process').spawn(process.execPath, [__filename, seed0], {env: {...process.env, NHAPMON: id}, stdio: ['ignore', 'inherit', 'inherit']}).on('exit', n => { if (n) failed++; next(done); }); };
  Promise.all([0, 1, 2, 3].map(() => new Promise(next))).then(() => process.exit(failed ? 1 : 0));
} else {
if (on('chu')) { // The owner's own script (prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md): every sentence of it is in the game, letter by letter.
  const fs = require('fs'), md = fs.readFileSync(path.join(__dirname, '../prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md'), 'utf8'), src = ['school', 'camp', 'quests'].map(f => fs.readFileSync(R + f + '.js', 'utf8')).join('\n');
  const said = [...md.matchAll(/^\*\*.+?:\*\* (.+)$/gm), ...md.matchAll(/“([^”]+)”/g)].flatMap(m => m[1].match(/[^.!?…]+[.!?…]+”?/g) || [m[1]]).map(l => l.trim()); assert.ok(said.length > 150, 'the script is not read');
  assert.deepEqual(said.filter(l => !src.includes(l)), []); ok('every sentence of the script is said as it is written: ' + said.length);
}
if (on('reach')) { // Within reach, and nothing in the way.
  for (const [id, part] of [['nhatro', 1], ['nhapmon', 2]]) {
    const H = Explore.HOUSES[id], {d} = start(part, {}, ['red', 'green']), bad = [];
    for (const k in H.rooms) { const r = H.rooms[k], home = d.piece(d.pt[k]); for (const q of r.things) if (Explore.live(q)) { let near = 1e9; for (let x = r.X0 + 20; x < r.X1; x += 12) for (let y = r.Y0 + 20; y < r.Y1; y += 12) if (d.free(x, y) && d.piece({x, y}) === home) near = Math.min(near, Math.hypot(x - q.sx, y - q.sy)); if (near > 44) bad.push(k + '.' + q.id + ' ' + Math.round(near)); } }
    assert.deepEqual(bad, []);
  }
  ok('everything in the rented room and in the dungeon is within reach');
}
{ const C = JSON.parse(require('fs').readFileSync(path.join(__dirname, '../assets/sprites/manifest.json'), 'utf8')).characters; for (const id of ['nam-sung-luc', 'nu-tieu-lien']) assert.ok(C[id].roi?.rows === 2, id + ' has no picture for the fall'); }
if (on('play')) { let k = 0; for (const [crew, lean] of [[['red', 'green'], 0], [['red', 'green'], 1], [['red', 'green'], 2]]) {
  const a = play(1, {crew, lean, nosy: k === 1, quiet: k > 0}); through(a, 1, crew + ' ' + lean); const b = play(2, {crew, lean, nosy: k === 1, bag: Saga.clean(JSON.parse(JSON.stringify(a.t.bag))), quiet: k > 0}); through(b, 2, crew + ' ' + lean); k++;
  assert.equal(a.t.bag.dap, lean ? 2 : 1); for (const must of ['Út ơi, vô ăn. Mì nở hết bây giờ.', lean ? 'Dạ, con nghe. Chú chờ chút!' : 'Chú ơi, chú có nghe con không?', 'Sao tự nhiên anh lăn vậy ta?']) assert.ok(a.seen.includes(must), 'never said: ' + must); for (const must of ['Khoan! Đừng lại gần.', 'Em đây, ngay sau anh nè.', 'Anh đợi tới sáng.', 'Lâu quá rồi. Để tui giở sổ ra coi.']) assert.ok(b.seen.includes(must), 'never said: ' + must); assert.ok(a.hands > 30, 'they never hold hands in the fall'); assert.ok(b.t.v.end, 'no end');
  ok(crew + ', answer ' + lean + ': ' + Math.round(a.clock) + ' s and ' + Math.round(b.clock) + ' s, ' + (b.t.v.way || '?'));
} }

for (const [kind, crew, bots] of [['giỏi', ['red', 'green'], [false, true]], ['giỏi', ['red', 'green'], [false, false]], ['lì', ['red', 'green'], [false, true]]]) { if (!on(kind === 'lì' ? 'li' : 'gioi')) continue;
  const a = person(1, {kind, crew, bots, quiet: !(loud === kind)}); through(a, 1, kind + ' ' + crew); const b = person(2, {kind, crew, bots, bag: Saga.clean(JSON.parse(JSON.stringify(a.t.bag))), quiet: !(loud === kind)}); through(b, 2, kind + ' ' + crew);
  if (kind === 'lì') assert.equal(b.shots, 0); for (const c of ['di', 'xem', 'lan']) assert.ok(a.cards.has(c), 'no card ' + c); for (const c of ['ban', 'nay', 'nay2', 'lanqua', 'ne', 'thung', 'cuu']) assert.ok(b.cards.has(c), 'no card ' + c);
  ok('a person (' + kind + ', ' + bots.filter(b => !b).length + ' of them): ' + Math.round(a.clock) + ' s and ' + Math.round(b.clock) + ' s, ' + b.t.v.way + ', ' + b.shots + ' shots');
}
if (on('again')) { // Taken up again: from every place in the first part, from every room of the second.
  const list = []; let last = ''; play(1, {quiet: true, stop: (t, h) => { const key = h && [...h.f].sort().join(); if (key && key !== last && !h.busy) { last = key; list.push(JSON.parse(JSON.stringify(t.bag))); } }}); for (const bag of list) through(play(1, {bag, quiet: true}), 1, 'taken up again at ' + bag.x);
  const two = []; last = ''; play(2, {quiet: true, stop: (t, h) => { const key = h && [...h.f].filter(f => /^xong_/.test(f)).sort().join(); if (key && key !== last) { last = key; two.push(JSON.parse(JSON.stringify(t.bag))); } }}); for (const bag of two) through(play(2, {bag: Saga.clean(bag), quiet: true}), 2, 'taken up again at ' + bag.x);
  ok('taken up again from ' + list.length + ' and ' + two.length + ' places');
}
if (on('fall')) { // Knocked out, once in every room where that can happen: up again in the same room, and the hall hears of it.
  for (const room of ['quai', 'vach', 'thung', 'thi', 'san']) {
    let fell = 0, wait = 0; const r = play(2, {quiet: true, stop: (t, h) => { const foes = t.d.mobs.some(m => m.hot && !m.gone && !m.deaf); if (h?.room() === room && !fell && !h.has('xong_' + room) && foes && !t.held && ++wait > 90) { for (const p of t.d.heroes) t.e.damage(t.s.players.indexOf(p), -1, 9999, {base: true, pierceArmor: true}); fell = t.clock; } if (fell && h && t.clock > fell + 6 && !h.has('xong_' + room)) assert.equal(h.room() || room, room, 'woke up somewhere else'); }});
    assert.ok(fell, 'nobody fell in ' + room); through(r, 2, 'after a fall in ' + room);
  }
  ok('knocked out in a room: the same task once more');
}
}
