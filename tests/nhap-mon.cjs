// The opening without a screen (dist/childhood.js, school.js, gates.js): the stall and the house, the rented room and the well, the nine rooms, the inn with
// the nine doors. Whoever plays is Nam; Út is played by the machine and nothing may ever wait for her.
// It is gone through by the machine, and by a pretended person who only sends what a keyboard and a mouse would send.
//   node tests/nhap-mon.cjs [seed] [v]      v: every line that is said       NHAPMON=<job> runs one of the jobs below
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
const [seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const ok = t => console.log('ok   ' + t), log = (...l) => loud && console.log(...l), Q = 'nhapmon', N = -Math.PI / 2, W = Math.PI, T = 64, LAST = 4, copy = o => JSON.parse(JSON.stringify(o)), saved = bag => Saga.clean(copy(bag)), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const start = (part, bag, bots = [true, true], past) => { const e = new Engine(['red', 'green'].map((tankId, k) => ({name: k ? 'Út' : 'Nam', bot: bots[k], tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: Q, part: part - 1, bag}, learn: false, target: 1}), t = Tale.attach(e, Q, part - 1, bag, past); return {e, t, d: e.dungeon}; };
const words = (t, r) => { for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l && l.n > r.n) { r.n = l.n; r.seen.push(l.text); r.who.push((l.who || '·') + ': ' + l.text); if (!r.quiet) log(Math.round(r.clock) + 's  ' + r.who.at(-1) + (l.options ? '  {' + l.options.map(o => o.t).join(' | ') + '}' : '')); } };
const shut = (r, h, limit, who) => { const nx = h.next(), k = (h.room() || '') + ':' + (nx ? nx.q?.id || nx.room : '') + ':' + r.t.v.goal; if (k !== r.aim) { r.aim = k; r.since = r.clock; } assert.ok(r.clock - r.since < limit, who + ' stuck at ' + k + ' (' + [...h.f].join(' ') + ') spots: ' + r.t.v.spots.map(s => s.act)); };
// The machine plays it. set(t): what it is told before it begins; stop(t, h, r): true ends it there.
function play(part, {bag = {}, lean = 0, quiet = false, stop = null, set = null, past, max = 1500} = {}) {
  const {e, t, d} = start(part, bag, [true, true], past), s = e.state, r = {e, t, d, clock: 0, seen: [], who: [], n: -1, aim: '', since: 0, hands: 0, quiet}; t.auto = true; set?.(t, d);
  while (!t.v.onto && s.phase !== 'end' && r.clock < max) {
    if (!t.v.ask || !/quán|vé/i.test(t.v.ask.options.map(o => o.t).join())) t.lean = lean; else if (t.v.ask.options.some(o => o.t === 'Ở lại quán')) t.lean = t.oLai > 0 ? 1 : 0; e.step(1 / 30, []); r.clock += 1 / 30; const h = t.house; words(t, r);
    if (h) { const F = Object.values(h.dolls || {}).filter(f => f.act === 'roinam'); if (F.length) { assert.ok(F.length === 2 && Math.abs(Math.abs(F[0].x - F[1].x) - 34) <= 3 && Math.abs(F[0].y - F[1].y) < 3, 'they hold hands in the fall, but the hands do not meet'); r.hands++; } shut(r, h, 240, 'the machine'); }
    if (stop?.(t, h, r)) break;
  }
  return r;
}
// A pretended person: the keys and the mouse of the first hero, tale.next, tale.use2, held1 (E down), held2 (the card turned), and no more. slow: how long a line stays up.
// clumsy: every so many shots one goes wide.
function person(part, {bag = {}, slow = 0.35, quiet = true, clumsy = 0, lo = 0, gun = 'do', ans = 0, skip = false, past, max = 1800, stop = null} = {}) {
  const {e, t, d} = start(part, bag, [false, true], past), s = e.state, r = {e, t, d, clock: 0, seen: [], who: [], n: -1, aim: '', since: 0, quiet, shots: 0, rolls: 0, cards: new Set()}, p = d.heroes[0], i = s.players.indexOf(p); let held = 0, cool = 0, was = 0, wide = 0, lost = 0, open = false, looked = new Set();
  const way = (I, q, stop = 6) => { if (gap(p, q) < stop) return true; I.moveA = d.way ? d.way(p.legs2 ??= {p, r: 12, wayTime: 0}, q) : Math.atan2(q.y - p.y, q.x - p.x); I.forward = true; return false; }, press = () => { if (cool < r.clock) { cool = r.clock + 0.5; t.use2(i); } };
  const shoot = (I, a) => { if (p.reload > 0) return; I.a = a; if (Math.abs(Math.atan2(Math.sin(p.a - a), Math.cos(p.a - a))) < 0.03) { if (clumsy && !I.miss && ++wide % clumsy === 0) I.a = a + 0.5; I.fire = r.clock % 0.3 < 0.1; } };
  { const was = e.shoot; e.shoot = function (q, k) { const n = s.bullets.length, x = was.call(this, q, k); if (q === p && s.bullets.length > n) r.shots++; return x; }; }
  while (!t.v.onto && s.phase !== 'end' && r.clock < max) {
    const h = t.house, L = t.v.line || t.v.ask, inputs = s.players.map(() => ({})), I = inputs[i]; t.held1 = t.held2 = false; t.over = !!(skip && t.v.skip);
    if (L) { held += 1 / 30; if (held > slow) { t.next(t.v.ask ? (t.v.ask.options.some(o => o.t === 'Ở lại quán') ? 0 : Math.min(ans, t.v.ask.options.length - 1)) : -1, i, L.n); held = 0; } } else held = 0;
    if (t.v.learn) r.cards.add(t.v.learn.id); if (p.skillTime > 0 && !was) r.rolls++; was = p.skillTime > 0;
    const goal = t.v.goal, main = t.v.spots.find(o => o.main), pt = (k, x, y) => h.pt(k, x, y), here = h && Object.keys(h.H.rooms).find(k => { const R = h.H.rooms[k]; return p.x > R.X0 - 30 && p.x < R.X1 + 30 && p.y > R.Y0 - 30 && p.y < R.Y1 + 30; });
    if (t.v.xoay) t.held2 = r.clock % 3 < 1.2;
    else if (h && p.alive) {
      const A = a => { I.skill = r.clock % 0.5 < 0.1; I.skillA = I.moveA = a; I.forward = true; };
      const foes = d.mobs.filter(m => m.p.alive && !m.gone && !m.guarded && m.lat === undefined && m.p.kind !== 'mocnhan' && m.p.kind !== 'thachmon').sort((a, b) => gap(a.p, p) - gap(b.p, p)), free = foes.find(m => d.clear(p, m.p, 5)), red = s.marks?.find(m => (m.k === 'circle' && gap(m, p) < m.r + 20) || (m.k === 'cone' && gap(m, p) < m.r + 20) || (m.k === 'lane' && gap(m, p) < 640));
      if (t.v.ngam) I.a = Math.atan2(t.v.ngam.y - (p.y - 56), t.v.ngam.x - p.x);
      else if (goal === 'Chụp lấy tay Út') { const F = Object.values(h.dolls), a = F.find(f => f.kind === 'red' || f.x > F[0].x) || F[1], o = F.find(f => f !== a); I.moveA = Math.atan2(o.y - a.y, o.x - a.x); I.forward = true; }
      else if (goal === 'Lại chỗ ba kê thùng') way(I, pt('dinh', 7.15, 2.8), 8); else if (goal === 'Dắt xe vô sân') way(I, pt('hien', 3.6, 3.6), 8);
      else if (goal === 'Lướt khỏi vùng bụi') { if (t.v.learn && !(p.skillCd > 0)) A(Math.PI / 2); }
      else if (goal.startsWith('Xem đồ trên giá')) {   // the shield and the spear, the other gun, then the one that is kept: a shot at the target, one at the bell round the corner
        const S = w => t.v.spots.find(q => q.act?.startsWith(w)), name = gun === 'do' ? 'đỏ' : 'xanh', other = gun === 'do' ? 'xanh' : 'đỏ';
        const k = [0, 1, 2, 3].find(k => !looked.has(k)); let q = null;
        if (k === 0) q = S('Xem thử khiên'); else if (k === 1) q = S('Xem thử lao'); else if (k === 2) q = t.v.spots.find(o => o.act?.startsWith('Thử') && o.act.includes(other)); else if (k === 3) q = t.v.spots.find(o => o.act?.startsWith('Thử') && o.act.includes(name));
        if (k !== undefined) { if (q && way(I, {x: q.x, y: q.y + 6}, 8) && !t.held) { press(); looked.add(k); } }
        else if (!h.has('biatrung') && !looked.has('b')) { if (way(I, pt('kho', 5.6, 3.95), 8)) { const q = pt('kho', ...School.KHO.BIA); shoot(I, Math.atan2(q.y - 10 - p.y, q.x - p.x)); } }
        else { looked.add('b'); const q = t.v.spots.find(o => o.giu && o.act.includes(name)); if (q && way(I, {x: q.x, y: q.y + 6}, 8)) { press(); t.held1 = true; } }
      } else if (here === 'bong' && goal.startsWith('Bắn trúng sáu bia')) { if (way(I, pt('bong', 7, 6.6), 8)) { const m = d.mobs.find(m => m.p.kind === 'bongbong' && m.lat === undefined && !m.gone); if (m) shoot(I, Math.atan2(m.p.y - 4 - p.y, m.p.x - p.x)); } }
      else if (here === 'chuong' && goal.startsWith('Rung hai chuông')) { const k = h.has('reng0') ? 1 : 0, {BELL, FOOT} = School.GOC, R = h.H.rooms.chuong, X = R.X0 + (k ? 13 * T + 4 : 6 * T - 4), B = pt('chuong', ...BELL[k]); if (way(I, pt('chuong', ...FOOT[k]), 5) && !t.v.look) shoot(I, Math.atan2(B.y - 10 - p.y, 2 * X - B.x - p.x) + (Math.random() - 0.5) * 0.06); }
      else if (here === 'ben' && goal.startsWith('Rung hai chuông')) { const k = h.has('reng0') ? 1 : 0, R = h.H.rooms.ben, X = k ? R.X0 + 3 * T + 4 : R.X0 + 14 * T - 4, B = pt('ben', ...Gates.CHUONG[k]); if (!t.v.tua && !s.bullets.length) shoot(I, Math.atan2(B.y - 12 - p.y, 2 * X - B.x - p.x) + (Math.random() - 0.5) * 0.06); }
      else if (here === 'ten' && goal === 'Băng qua màn tên') { const a = pt('ten', 1, 5.5), b = pt('ten', 5.5, 1.7); if (!h.has('man1')) { if (way(I, a, 6) && !(p.skillCd > 0) && !(p.skillTime > 0)) A(N); } else if (p.skillTime > 0) ; else if (p.x < a.x + 10 && p.y > b.y + 10) way(I, {x: a.x, y: b.y}, 6); else if (way(I, b, 6) && !(p.skillCd > 0)) A(0); }
      else if (here === 'vach' && goal.startsWith('Chờ lúc Mộc Nhân')) { const k = h.has('gaytrai') ? 1 : -1, q = pt('vach', 7 + k * 0.36, h.has('mocket') ? 7.1 : 8.1); if (way(I, q, 5) && h.has('mocket')) shoot(I, N); }
      else if (goal === 'Ở lại với cô Hiền') { const q = pt('cuu', 3.02, 1.02); way(I, {x: q.x + 24, y: q.y + 62}, 8); }
      else if (here === 're' && goal === 'Đi theo ngọn lửa' && t.v.nghieng) { const x = (t.v.nghieng.x - h.H.rooms.re.X0) / T, m = pt('re', x, 4.4); if (Math.abs(p.x - m.x) > 10 && p.y > m.y - 20) way(I, m, 6); else way(I, pt('re', x, 0.9), 4); }
      else if (goal === 'Giữ Thạch Môn đứng yên') {
        const m = d.mobs.find(m => m.p.kind === 'thachmon'), R = h.H.rooms.san, P = pt('san', 8, 6.5), two = h.has('chot_san'); if (m) {
          if (h.has('nguc') !== open) { open = !open; if (!open) lost++; } if (open && lost < lo) ; else if (open) { const s = pt('san', m.p.y < P.y ? 10.9 : 8, m.p.y < P.y ? Math.min(6, (m.p.y - R.Y0) / T + 1.2) : 9.6); if (d.clear(p, m.p, 5) || way(I, s, 8)) shoot(I, Math.atan2(m.p.y - p.y, m.p.x - p.x)); }
          else if (m.p.act === Dungeon.ACT.stun && gap(m.p, P) < 190) { const k = two ? -1 : 1, s = pt('san', 8 + k * 3.4, 7.7), F = k > 0 ? R.X1 - T - 4 : R.X0 + T + 4, b = {x: m.p.x + k * 28, y: m.p.y}; if (way(I, s, 8)) shoot(I, Math.atan2(b.y - p.y, 2 * F - b.x - p.x) + (Math.random() - 0.5) * 0.06); }
          else { const a = Math.atan2(P.y - m.p.y, P.x - m.p.x), q = {x: P.x + Math.cos(a) * 120, y: P.y + Math.sin(a) * 96}; way(I, q, 16); }
        } }
      else if (h.lock && free) { const a = Math.atan2(free.p.y - p.y, free.p.x - p.x); shoot(I, a); if (red) { const b = Math.atan2(p.y - red.y, p.x - red.x) + (red.k === 'circle' ? 0 : 1.3); I.moveA = b; I.forward = true; if (red.d < 0.45 && !(p.skillCd > 0)) { I.skill = r.clock % 0.3 < 0.1; I.skillA = b; } } else if (gap(free.p, p) < 130) { I.moveA = a + Math.PI; I.forward = true; } }
      else if (h.lock && foes[0] && !t.held) way(I, foes[0].p, 60);
      else if (goal === 'Chụp lấy tay Út') ;
      else if (main && !t.held) { if (way(I, {x: main.x, y: main.y + (gap(p, main) > 30 ? 6 : 0)}, Math.min(26, main.r - 20))) { t.held1 = !!main.giu; if (!main.giu || !t.hands.has(p)) press(); } }
      else if (goal === 'Về nhà') way(I, {x: (h.H.rooms.tram?.X0 || 0) + 0, y: p.y}, 8);
      else if (goal === 'Vào quán trọ') way(I, pt('day', 8.9, 4), 8);
      else if (!t.held) { const nx = h.next?.(); if (nx?.q) { const q = {x: nx.q.sx, y: nx.q.sy}; if (way(I, q, 8)) press(); } else if (nx) { const R = h.H.rooms[h.room(p)], D = R?.doors?.find(o => [o.A.room, o.B.room].includes(nx.room) && Explore.opened(o, h.f, h.now)), E = D && (D.A.room === h.room(p) ? D.A : D.B); if (E) { if (gap(E, p) > 8) way(I, {x: E.x, y: E.y}, 2); else { I.moveA = {n: N, s: Math.PI / 2, e: 0, w: W}[E.dir]; I.forward = true; } } } }
      if (p.ammo === 0 && !(p.reload > 0)) I.reload = r.clock % 0.5 < 0.1;
    }
    e.step(1 / 30, inputs); r.clock += 1 / 30; words(t, r); if (h) shut(r, h, 150, 'a person'); if (stop?.(t, h, r)) break;
  }
  return r;
}
const through = (r, part, what) => assert.ok(part < LAST ? r.t.v.onto === part + 1 : r.e.state.dg.result === 'thang', 'part ' + part + ' ' + what + ' not through: ' + r.e.state.dg.result + ' onto ' + r.t.v.onto + ' after ' + Math.round(r.clock) + ' s, goal “' + r.t.v.goal + '”, ' + r.who.at(-1));
module.exports = {start, play, person, through, saved, words};
if (require.main !== module) return;

const PART = process.env.NHAPMON, on = name => !PART || PART === name;
if (!PART && !loud) {
  const jobs = ['lai', 'nguoi', 'vung', 'may', 'mot', 'nga', 'gio', 'ut', 'boqua', 'toi', 'tomo', 'chu']; let failed = 0; const next = done => { const id = jobs.shift(); if (!id) return done(); require('child_process').spawn(process.execPath, [__filename, seed0], {env: {...process.env, NHAPMON: id}, stdio: ['ignore', 'inherit', 'inherit']}).on('exit', n => { if (n) { failed++; console.log('FAIL ' + id); } next(done); }); };
  Promise.all([0, 1, 2, 3].map(() => new Promise(next))).then(() => process.exit(failed ? 1 : 0)); return;
}
const DAY = 86400, GUNS = ['do', 'xanh'], clues = b => ['gio', 'nha', 'so28', 'go', 've', 'xuong'].filter(k => !b['m_' + k]);
// From the first scene to the last, one part handing over to the next what it has saved.
const all = (run, o = {}, first = {}, from = 1) => { let bag = first; const l = []; for (let k = from; k <= LAST; k++) { const r = run(k, {...o, bag: saved(bag)}); through(r, k, JSON.stringify(o)); l.push(r); bag = r.t.bag; } return l; }, secs = l => l.map(r => Math.round(r.clock)).join(' + ') + ' s';
// What has to be true at the end of it, whoever has played and however.
const whole = (l, k) => { const b = l.at(-1).t.bag; assert.deepEqual(clues(b), [], 'the book misses a clue'); assert.equal(b.ve, 1, 'nothing written on the ticket'); assert.equal(b.sungnam, k, 'the gun changed its colour'); assert.ok(l.at(-1).t.v.end.includes('Còn tám cửa nữa'), 'no end'); };
const must = (l, ...w) => { const said = new Set(l.flatMap(r => r.seen)); for (const q of w) assert.ok([...said].some(s => s.includes(q)), 'never said: ' + q); };

if (on('may')) for (const [k, ans] of [['do', 0], ['xanh', 1]]) {
  const l = all(play, {lean: ans, quiet: true}, {thu: k}); whole(l, k); assert.ok(l[1].hands > 20, 'they never hold hands in the fall'); assert.equal(l[1].t.bag.dap, ans + 1);
  must(l, 'Thở ra rồi hãy bắn', 'Trái xanh đó, anh Hai.', ans ? 'Dạ, con nghe! Chú chờ chút!' : 'Chú ơi, chú nghe con không?'); ok('the machine, ' + k + ', answer ' + (ans + 1) + ': ' + secs(l));
}
if (on('mot')) for (const k of GUNS) { // 01: Út does nothing at all; every door, lamp and bell opens all the same
  const l = all(play, {quiet: true, set: (t, d) => { t.bag.motminh = 1; }}, {sung: k}, 3); whole(l, k); ok('without Út, ' + k + ': ' + secs(l));
}
if (on('nguoi')) { const l = all(person, {gun: 'do', ans: 0}); whole(l, 'do'); for (const c of ['di', 'giu', 'ban', 'luot', 'nap']) assert.ok(l.some(r => r.cards.has(c)), 'no card ' + c); ok('a person, do, answer 1: ' + secs(l)); }
if (on('vung')) { // 03: every second shot goes wide, and twice the open chest of Thạch Môn is let go by
  const l = all(person, {gun: 'xanh', ans: 1, clumsy: 2, lo: 2}); whole(l, 'xanh'); ok('a clumsy person, xanh, answer 2: ' + secs(l) + ', ' + l.reduce((n, r) => n + r.shots, 0) + ' shots');
}
if (on('lai')) { // Taken up again from everything that gets saved on the way.
  const n = []; for (let part = 1; part <= LAST; part++) { const l = []; let last = ''; play(part, {bag: part > 2 ? {sung: 'do', gio: DAY - 500, gioU: DAY - 500} : {}, quiet: true, stop: (t, h) => { const key = h && [...h.f].filter(f => /^(s_|xong_|x_|y_|trongkho|docbia|mokho|chot_san|nap_)/.test(f)).sort().join(); if (key && key !== last) { last = key; l.push(saved(t.bag)); } }}); n.push(l.length); for (const bag of l) through(play(part, {bag, quiet: true}), part, 'taken up again at ' + bag.x); }
  ok('taken up again from ' + n.join(' + ') + ' places');
}
if (on('nga')) for (const room of ['quai', 'vach', 'thung', 'san']) { // Knocked out: up again in the same room with the same task.
  let fell = 0, wait = 0; const r = play(3, {quiet: true, bag: {sung: 'do'}, stop: (t, h) => { if (h?.lock === room && !fell && !t.held && ++wait > 60) { const p = t.d.heroes[0]; t.e.damage(t.s.players.indexOf(p), -1, 9999, {base: true, pierceArmor: true}); fell = t.clock; } if (fell && h && t.clock > fell + 6 && !h.has('xong_' + room)) { assert.equal(h.room(), room, 'woke up somewhere else'); assert.ok(t.me.hp >= 60, 'woke up with ' + t.me.hp); } }});
  assert.ok(fell, 'nobody fell in ' + room); through(r, 3, 'after a fall in ' + room); ok('knocked out in ' + room + ': the same task once more');
}
if (on('gio')) { // 06: the clock. It runs only while one walks outside by oneself.
  const flags = id => { const l = ['day', 'so', 'dau', 'nguoi', 'ten', 'ben', 'go', 've', 'bua', 'nguong']; return l.slice(0, l.indexOf(id)).map(k => 'x_' + k).join(); };
  for (const [what, id, gio, gioU, dead] of [['a second left', 'day', 1, 1, 'Nam và Út chết'], ['nought', 'day', 0, 0, 'Nam và Út chết'], ['only one of them has time', 'nguong', 1, 40000, 'Nam chết'], ['only the other one', 'nguong', 40000, 1, 'Út chết']]) {
    let cards = 0, was = null; const r = play(4, {bag: {sung: 'do', gio, gioU, mocgio: gio, mocgioU: gioU, x: flags(id), m_gio: 1, m_nha: 1, m_so28: 1, m_go: 1, m_ve: 1, m_xuong: 1, ve: 1}, quiet: true, stop: t => { const m = t.v.moc?.[0] || null; if (m !== was && m && / chết$/.test(m)) { cards++; assert.equal(m, dead, what); } was = m; }});
    through(r, 4, what); assert.equal(cards, 1, what + ': died ' + cards + ' times'); assert.ok(r.t.bag.gio >= 1 && r.t.bag.gio <= DAY && r.t.bag.gioU >= 1 && r.t.bag.gioU <= DAY, 'clocks: ' + r.t.bag.gio + ' ' + r.t.bag.gioU); whole([r], 'do'); ok('the clock, ' + what + ': ' + dead + ', once, and on from there');
  }
  { // while looking at the board; taken up again twice right after it
    let cut = null, seen = 0; const r = play(4, {bag: {sung: 'xanh', gio: 5000, gioU: 5000, mocgio: 5000, mocgioU: 5000, x: flags('nguong')}, quiet: true, stop: t => { if (t.v.tranh?.song && !cut) { t.bag.gio = 0.5; cut = 1; } if (t.v.moc && / chết$/.test(t.v.moc[0]) && cut === 1) cut = 2; if (cut === 2 && !t.v.moc) { seen = saved(t.bag); return true; } }});
    assert.ok(seen, 'the clock stands still while one looks at the board: ' + cut); const a = play(4, {bag: seen, quiet: true, max: 3}), b = saved(a.t.bag), c = play(4, {bag: b, quiet: true}); assert.ok(b.gio <= seen.gio && b.gio > seen.gio - 300, 'time was added: ' + seen.gio + ' ' + b.gio); through(c, 4, 'after two reloads'); assert.equal(c.t.bag.sungnam, 'xanh'); ok('the clock runs out over the board; taken up twice: no time added, no gun lost');
  }
  { let marks = []; const r = play(4, {bag: {sung: 'do', x: flags('bua')}, quiet: true, stop: t => { if (marks.at(-1) !== t.v.dau) marks.push(t.v.dau); }}); through(r, 4, 'marks'); assert.deepEqual(marks.filter(Boolean), [1], 'marks on the arm: ' + marks); let back = 0; through(play(4, {bag: {sung: 'do', x: flags('nguong')}, quiet: true, set: t => { t.oLai = 2; }, stop: t => { if (t.v.ask?.options?.some(o => o.t === 'Ở lại quán') && t.v.ask.n !== back) back = t.v.ask.n; }}), 4, 'staying twice'); ok('07: one mark of nine across the door; one may stay, and go later'); }
}
if (on('ut')) { // 02, 04: Út stands on everything there is, Nam far off: nothing goes off before he does it. Her shots leave the barrel whole.
  const met = new Map(), r0 = person(3, {bag: {sung: 'do'}, stop: (t, h) => {
    const [A, U] = t.d.heroes; if (!h || U.away || h.apart.has(U) || t.held) return; const q = t.v.spots.find(q => q.main && Number.isFinite(q.x)); if (!q || gap(A, q) < 110) return;
    const k = h.room() + ' ' + q.act, n = (met.get(k) || 0) + 1; met.set(k, n); if (n < 120) { U.x = q.x; U.y = q.y + 12; U.hop = null; } assert.ok(!q.done && !(q.p > 0), k + ' went off without him');
  }}); through(r0, 3, 'Út in the way'); const n = met.size; assert.ok(n > 9, 'only ' + n + ' things');
  const {e, t, d} = start(3, {sung: 'do', x: ['bong', 'chuong', 'ten', 'quai', 'vach'].flatMap(k => ['xong_', 'vao_', 'den_', 'r_'].map(q => q + k)).join()}, [false, true]), s = e.state; for (let c = 0; c < 6; c += 1 / 30) e.step(1 / 30, s.players.map(() => ({}))); const k = d.plan.props.findIndex(p => p.k === 'barrel' && p.x > t.house.H.rooms.thung.X0), p = d.plan.props[k]; assert.ok(p, 'no barrel');
  const shot = owner => { const a = {x: p.x - 50, y: p.y + p.h / 2}; s.bullets.push({id: ++e.serial, x: a.x, y: a.y, vx: 470, vy: 0, owner, age: 0, bounces: 0, maxBounces: 0, dmg: 10, life: 3}); for (let c = 0; c < 1.2; c += 1 / 30) e.step(1 / 30, s.players.map(() => ({}))); return s.dg.gone[k]; };
  assert.equal(shot(1), '0', 'her shot set off the barrel'); assert.equal(shot(0), '1', 'his shot does nothing to the barrel'); ok('Út sets nothing off: ' + n + ' things, and the barrel');
}
if (on('boqua')) { // 08: past everything that has been seen before; the book holds the same
  const past = {ways: {nhapmon: {thang: 1}}}; const l = all(person, {gun: 'do', skip: true, past}); whole(l, 'do'); assert.ok(l[0].clock < 20, 'the childhood cannot be gone past: ' + l[0].clock); assert.ok(l[1].clock < 100 && l[2].clock < 260 && l[3].clock < 120, 'cannot be gone past: ' + secs(l)); assert.equal(l[2].t.bag.nhan, 1); const b = l[3].t.bag; assert.ok(b.gio <= DAY && b.gioU <= DAY); ok('gone past what has been seen: ' + secs(l));
}
if (on('toi')) { // Within reach, and nothing in the way.
  const bad = []; let n = 0; for (const [id, part] of [['tuoitho', 1], ['nhatro', 2], ['nhapmon', 3], ['quandem', 4]]) { const H = Explore.HOUSES[id], {d} = start(part, {sung: 'do'}); for (const k in H.rooms) { const r = H.rooms[k], home = d.piece(d.pt[k]); for (const q of r.things) if (Explore.live(q)) { n++; let near = 1e9; for (let x = r.X0 + 20; x < r.X1; x += 12) for (let y = r.Y0 + 20; y < r.Y1; y += 12) if (d.free(x, y) && d.piece({x, y}) === home) near = Math.min(near, Math.hypot(x - q.sx, y - q.sy)); if (near > 44) bad.push(id + '.' + k + '.' + q.id + ' ' + Math.round(near)); } } }
  assert.deepEqual(bad, []); ok('everything is within reach: ' + n);
}
if (on('tomo')) { // Somebody who looks into everything that can be looked into, before every next thing: no thing is empty, none stops the story.
  const curious = require('./to-mo.cjs'), at = new WeakSet(), used = new Set(); let n = 0;
  for (const id of ['tuoitho', 'nhatro', 'nhapmon', 'quandem']) { const H = Explore.HOUSES[id]; for (const k in H.rooms) for (const q of H.rooms[k].things) for (const v of [q, q.day, q.now]) if (v && typeof v === 'object' && v.doc !== undefined) assert.ok(Explore.DOCS[v.doc], id + ' ' + k + ' ' + q.k + ': nothing is written under “' + v.doc + '”'); }
  for (const [k, ans] of [['do', 0], ['xanh', 1]]) { const l = all(play, {lean: ans, quiet: true, stop: (t, h) => { if (h && !at.has(h)) { at.add(h); curious(h); const use = h.use; h.use = function (q, ...a) { used.add(q.id); return use.call(this, q, ...a); }; } }}, {thu: k}); whole(l, k); n += l.reduce((n, r) => n + r.clock, 0); }
  ok('looks into everything: ' + used.size + ' things, ' + Math.round(n / 2) + ' s a time');
}
if (on('chu')) { // The owner's own script (prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md): every sentence of it is in the game, letter by letter.
  const fs = require('fs'), md = fs.readFileSync(path.join(__dirname, '../prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md'), 'utf8'), src = ['childhood', 'duo', 'school', 'gates', 'gates-art', 'childhood-art', 'school-art', 'camp', 'quests'].filter(f => fs.existsSync(R + f + '.js')).map(f => fs.readFileSync(R + f + '.js', 'utf8')).join('\n').replace(/', '/g, ' ');   // what is written by hand is broken into lines
  const said = [...md.matchAll(/^\*\*.+?:\*\* (.+)$/gm)].flatMap(m => m[1].match(/[^.!?…]+[.!?…]+”?/g) || [m[1]]).map(l => l.trim()).filter(l => /\p{L}/u.test(l)); assert.ok(said.length > 250, 'the script is not read: ' + said.length);
  assert.deepEqual([...new Set(said.filter(l => !src.includes(l)))], []); ok('every sentence of the script is said as it is written: ' + said.length);
}
