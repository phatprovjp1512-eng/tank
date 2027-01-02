// Chuyến Bay 07 (dist/flight.js, dist/saga.js), chapter by chapter without a screen: what is written is
// there to be drawn, and every way it can go wrong for the party still leads on. About ten seconds.
//   node tests/flight.cjs
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
let seed = 1; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const HE = ['red', 'hunter', 'engineer', 'knight', 'blade', 'green', 'puppeteer', 'chakram'], gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// One chapter (from 0), played by bots until it leads on or ends. each(t, e, time): what this party does otherwise (it may give back the keys held down).
// size: how many of the twenty in the plane are the party; past: jobs done before; again: the same door another time, with other luck.
function play(part, bag, each = () => {}, {most = 900, lean, size = 4, past, again = 0} = {}) {
  seed = 77 + part + again * 7919; const q = Quests.at('dao', part), drop = q.kind === 'drop', ro = HE.slice(0, size).map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: drop ? 'hoi' : 'hero', color: k}));
  if (drop) for (let k = 0; k < 20 - size; k++) ro.push({name: 'B' + k, bot: true, tankId: HE[k % 4], team: 'd' + (1 + k % 4), color: k % 4});
  const e = new Engine(ro, 1, 0, drop ? {mode: 'royale', cols: 129, rows: 89, zone: true, roundTime: 600, target: 1, lobby: 0, drop: true, story: 'dao', learn: false} : {mode: 'explore', trip: {quest: 'dao', part, bag}, learn: false, target: 1});
  const t = Tale.attach(e, 'dao', part, bag, past), s = e.state, said = []; let clock = 0, n = -1, bare = 0; const hands = []; t.auto = true; t.early = drop; if (lean !== undefined) t.lean = lean;
  for (; s.phase !== 'end' && !t.v.onto && clock < most; clock += 1 / 30) {
    e.step(1 / 30, each(t, e, clock) || []);
    for (const l of [t.v.line, t.v.ask, t.v.bark]) if (l && l.n > n) { n = l.n; said.push(l.text); }
    assert.ok(s.players.every(p => Number.isFinite(p.x + p.y)), 'somebody is nowhere');
    // Nobody shoots or uses a skill with empty hands. hands: empty or not, in the order it happens.
    { const no = Explore.bare(t.v), me = s.players[0]; if (clock > 0.2 && no !== hands[hands.length - 1]) hands.push(no); if (no) { if (Math.round(clock * 30) % 45 === 0) assert.ok(!e.useSkill(me, 0, {}), 'a skill with empty hands'); assert.ok(!s.bullets.some(b => s.players[b.owner]?.team === me.team), 'a shot out of empty hands'); } }
    // What to do never stands there alone: why comes with it.
    bare = t.v.goal && !t.v.goal.startsWith('Xong việc') && !t.v.why && !t.v.held && !t.v.lids ? bare + 1 : 0; assert.ok(bare < 45, 'part ' + (part + 1) + ': “' + t.v.goal + '” and nobody says what for');
  }
  assert.ok(clock < most, 'chapter ' + (part + 1) + ' never ends: ' + t.v.goal);
  if ([0, 1, 2, 6, 7].includes(part)) assert.ok(hands[0] === true && hands.length <= (part === 2 ? 2 : 1), 'part ' + (part + 1) + ': a weapon nobody has found, ' + hands);   // only the crate on the island gives one
  return {t, e, v: t.v, s, clock, said, bag: Saga.clean(t.bag), heard: text => said.some(l => l.includes(text))};
}
const ok = name => console.log('ok   ' + name);

{ // Every picture, person, thing and clue the scripts name exists.
  const src = ['flight', 'hotel', 'landing'].map(f => fs.readFileSync(R + f + '.js', 'utf8')).join('\n'), tales = src + ['tales', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates'].map(f => fs.readFileSync(R + f + '.js', 'utf8')).join('\n'), art = fs.readFileSync(R + 'flight-art.js', 'utf8'), all = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/sprites/manifest.json'), 'utf8')).characters;
  const drawn = [...all.truyen.anh.rowOrder, ...all.truyen.giat.rowOrder], ui = fs.readFileSync(R + 'tale-ui.js', 'utf8'), shown = new Set([...[...tales.matchAll(/\bt\.look\('(\w+)', '(\w+)'/g)].map(m => m[1]).filter(k => !k.startsWith('doc_')), ...[...src.matchAll(/\['(den\w+)', '/g)].map(m => m[1]), ...Object.values(Explore.DOCS).map(q => q.pic).filter(Boolean), ...[...tales.matchAll(/\['\w+', '[^']+', '(\w+)'\]/g)].map(m => m[1]).filter(k => drawn.includes(k)), ...[...tales.matchAll(/v\.scare = '(\w+)'/g)].map(m => m[1] === 'lo' ? 'hanhlang' : m[1]), ...[...ui.match(/const TURNS = \{(.*?)\}/)[1].matchAll(/'(\w+)'/g)].map(m => m[1])]);
  // What jumps: every row of frames is played somewhere, its pictures exist, it is dark and silent before the blow, and no blow lasts.
  const asked = [...tales.matchAll(/t\.scare\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(q => q[1]));
  assert.deepEqual([...new Set(asked)].sort(), Object.keys(Saga.SCARES).sort(), 'a row of frames nobody plays, or a name without one');
  for (const [k, rows] of Object.entries(Saga.SCARES)) {
    for (const [pic, secs, , how] of rows) { if (pic) shown.add(pic); assert.ok(secs >= .05 && secs <= 1.3 && ['', 'lo', 'gan', 'lao', 'rung', 'vao', 'lac', undefined].includes(how), k); }
    const hit = rows.findIndex(r => r[3] === 'lao'), before = rows.slice(0, hit); assert.ok(hit > 0 && before.some(r => r[2] === 'tatca') && before.reduce((n, r) => n + r[1], 0) >= .7 && rows.slice(hit).reduce((n, r) => n + r[1], 0) <= 1.7 && rows.length < 14, k + ' has no breath before the blow');
  }
  // Some pictures have no cell on the sheet: the opening paints them live, and the bus holds up the same family photograph.
  const live = new Set(['childhood-art', 'school-art', 'gates-art'].flatMap(f => [...fs.readFileSync(R + f + '.js', 'utf8').matchAll(/\bPICS\.(\w+) = /g)].map(m => m[1]))); assert.ok(live.size > 20, 'the pictures painted live were not found');
  for (const k of shown) assert.ok(drawn.includes(k) || live.has(k), 'no picture of ' + k); for (const k of drawn) assert.ok(shown.has(k), 'a picture nobody is shown: ' + k);
  for (const [, k] of src.matchAll(/\bh\.read\('(\w+)'/g)) assert.ok(Explore.DOCS[k], 'no paper ' + k); for (const [k, q] of Object.entries(Explore.DOCS)) assert.ok(q.k !== 'anh' || q.pic, 'a picture without a picture: ' + k);
  for (const [, , who] of src.matchAll(/\bt\.(look|say|bark|ask)\((?:'\w+', )?'(\w+)'/g)) assert.ok(Tale.WHO[who], 'nobody is called ' + who);
  const items = {...all.chuyen.vat.items, ...all.chuyen.bay.items}; for (const [, k] of art.matchAll(/(?:goods\(c|stand|goods\(this\.ctx), ?'(\w+)'(?! \+)/g)) assert.ok(items[k], 'no drawing of ' + k);
  const clues = Saga.CLUES.dao.map(c => c.id); assert.equal(clues.length, 31); for (const c of Saga.CLUES.dao) assert.ok(c.means && c.means.length <= 90, 'the notebook does not say what ' + c.id + ' means'); assert.ok(!/[Cc]hương \d/.test(src + fs.readFileSync(R + 'quests.js', 'utf8')), 'a chapter is called by its number'); for (const id of clues) assert.ok(src.includes(`t.find('${id}')`) || src.includes(`, '${id}', function*`) || src.includes(`find: '${id}'`), 'nobody can find ' + id);
  assert.ok(Object.values(Quests.get('dao').parts).every(p => p.part && !p.hint)); assert.deepEqual([Quests.get('dao').rank, Quests.get('dao').truth], ['B', 'X']);
  // No line longer than a phone shows, no name of a person who plays.
  for (const [, l] of src.matchAll(/yield\* t\.(?:say|look)\((.*?)\);/g)) for (const [, text] of l.matchAll(/'([^']{30,})'/g)) assert.ok(text.length <= 125, text.length + ' letters: ' + text);
  assert.deepEqual(Saga.clean({a: 1.9, b: 'x', 'c d': 3, m_ve: 1, e: -4, f: 1e9, __proto__: {z: 1}}), {a: 1, m_ve: 1, e: 0, f: 9999});
  ok('pictures, people, things and 31 clues are all there');
}
const inOrder = (r, name, ...lines) => { let at = -1; for (const l of lines) { const k = r.said.findIndex((q, n) => n > at && q.includes(l)); assert.ok(k > at, name + ': “' + l + '” ' + (r.heard(l) ? 'comes too early' : 'is not said')); at = k; } };
{ // Chapter 1. Asleep in time and the tea in the flower pot; or found awake, and drinking.
  const good = play(0, {}, undefined, {lean: 0}); assert.equal(good.v.onto, 2); { let at = -1; for (const l of ['Đằng sau tờ giấy đang xuất hiện', 'Hãy cẩn thận với hắn', 'nói tới ai vậy', 'Chuyện gì xảy ra vậy?', 'có tiếng động', 'dừng lại rồi', 'Ai ngoài đó vậy', 'không thấy ai hết', 'Lát nữa tôi sẽ quay lại kiểm tra', 'Tên đó là ai vậy', 'tìm đường ra khỏi đây', 'bị tên đó khoá rồi', 'kiếm thứ gì trong phòng cạy cửa', 'Một thanh sắt đầu dẹt', 'Ngoài này không có ai']) { const k = good.said.findIndex((q, n) => n > at && q.includes(l)); assert.ok(k > at, 'the lamps, the eye, the lock, the search, in that order: ' + l); at = k; } } assert.ok(good.heard('“Tới nơi”'), 'the last box of the ticket is planted here'); assert.deepEqual([good.bag.nghi, good.bag.tinh, good.v.rank], [0, 1, 'X']); assert.ok(good.v.clues >= 4 && good.v.clues <= 6, 'four on the way, two for whoever turns the room upside down: ' + good.v.clues);
  const bad = play(0, {}, (t, e) => { if (t.v.goal === 'Nằm yên. Đừng nhúc nhích') { const p = e.state.players[0]; p.x = 48 * 64; p.y = 25 * 64; } }, {lean: 1}); assert.deepEqual([bad.v.onto, bad.bag.nghi, bad.bag.tinh], [2, 1, 0]); assert.ok(bad.heard('còn thức'));
  const back = play(0, {lan: 1}); assert.ok(back.heard('là chữ của mình'), 'somebody who has been here before reads their own hand');
  ok('Phòng Số 4: asleep or caught, tea or no tea, the second time');
}
{ // The room is searched, not followed: nothing names the place, the bar is never in the first two that are opened, and what is good for nothing stays unopened if one likes.
  const where = new Set(); for (const size of [1, 4, 5, 6, 7, 8]) {
    let dug = 0, at = -1, first = 1e9, goals = new Set(), was = []; const r = play(0, {}, (t, e, clock) => {
      if (at < 0) dug += (e.state.events || []).filter(q => q.type === 'luc' || q.type === 'giay' && t.v.goal.startsWith('Tìm thứ')).length;
      if (t.v.goal.startsWith('Tìm thứ')) { first = Math.min(first, clock); goals.add(t.v.goal); assert.ok(!t.v.note, 'a tip: ' + t.v.note); assert.ok(t.v.spots.filter(q => !q.done && !q.off).length > 0 || dug > 6); }
      if (at < 0 && t.v.line?.pic === 'thanhsat') { at = clock; where.add(e.state.dg.trek.things.find(q => q.open === 1 && !was.includes(q.k))?.k || 'giuong'); t.v.onto = 9; } was = e.state.dg.trek.things.filter(q => q.open === 1).map(q => q.k);
    }, {size}); assert.ok(at > 0, size + ' people: no iron bar'); assert.ok(dug >= 3, size + ' people: found in place ' + dug); assert.deepEqual([...goals], ['Tìm thứ gì đó cạy được cửa']); assert.ok(at - first < 120, 'searched for ' + Math.round(at - first) + ' s');
  }
  ok('the search: a different place each time (' + [...where].join(', ') + '), never the first two');
}
{ // The beds: furniture to everybody who walks, a place to lie down once the siren says so, and a child can get up again.
  const lying = (e, i) => e.state.dg.trek.things.find(q => q.k === 'giuong' && q.in === i + 1), over = (q, p) => Math.abs(p.x - q.x) < 47 && p.y > q.y - 53 && p.y < q.y + 55;
  for (const size of [4, 8]) { let red = 0, away = 0, shouts = 0, coi = 0, least = 99; const beds = new Set(), r = play(0, {}, (t, e) => {
    const room = e.state.dg.trek.things.find(q => q.k === 'phong') || {}, l = e.state.dg.trek.things.filter(q => q.k === 'giuong'), P = e.state.players.slice(0, size);
    for (const p of P) for (const q of l) if (over(q, p) && !p.hop && !e.state.dg.trek.things.some(o => o.in === P.indexOf(p) + 1)) assert.fail(size + ' people: somebody stands on a blanket · ' + t.v.goal);
    for (const q of l) if (q.in) beds.add(q.n); if (new Set(l.filter(q => q.in).map(q => q.in)).size !== l.filter(q => q.in).length) assert.fail('one person in two beds');
    for (const ev of e.state.events || []) { shouts += ev.type === 'het'; coi += ev.type === 'coi'; }
    if (room.red) { if (!red) { red = 1; away = Math.min(...P.map(p => Math.min(...l.map(q => gap(p, q))))); assert.equal(t.v.rank, 'X', 'the alarm comes after the slip has turned'); } least = Math.min(least, room.sec || 99); assert.ok(P.every(p => p.hp >= 1 && p.alive), 'the walk back kills nobody'); }
  }, {size}); assert.ok(red, 'no alarm'); assert.ok(away > 1500, 'the bed is ' + Math.round(away) + ' px away when the siren starts: that is no run'); assert.equal(beds.size, size); assert.ok(least < 15, 'the seconds do not run'); assert.ok(r.heard('Cô Mận đọc rõ ràng là cấp B mà') && r.heard('sẽ tới kiểm tra')); }
  // Somebody who stays out there is brought back, and has been seen.
  const slow = play(0, {}, (t, e) => { if (e.state.dg.trek.things.some(q => q.k === 'phong' && q.red)) { const p = e.state.players[0]; p.bot = false; } else e.state.players[0].bot = true; }); assert.deepEqual([slow.v.onto, slow.bag.nghi], [2, 1]); assert.ok(slow.heard('Tôi đưa về giường rồi'));
  // By hand: walked into the bed with the key still down, let go, a short push (stays), a long one (up).
  let phase = 0, since = 0; const man = play(0, {}, (t, e, clock) => {
    const p = e.state.players[0], room = e.state.dg.trek.things.find(q => q.k === 'phong'); if (!room?.sec || phase > 5) { p.bot = true; return; }
    p.bot = false; const bed = e.state.dg.trek.things.find(q => q.k === 'giuong' && q.n === 3); let keys = [];
    if (!phase) { p.x = bed.x + 80; p.y = bed.y; phase = 1; } const go = a => { keys = [{moveA: a, pace: 1}]; }, next = () => { phase++; since = clock; };
    if (phase === 1) { go(Math.PI); if (lying(e, 0)) next(); } else if (phase === 2) { go(Math.PI); if (clock - since > .8) { assert.ok(lying(e, 0), 'the key they came with threw them out again'); next(); } }
    else if (phase === 3) { if (clock - since > .3) next(); } else if (phase === 4) { if (clock - since < .15) go(0); else if (clock - since > .5) { assert.ok(lying(e, 0), 'a twitch is not getting up'); next(); } }
    else if (phase === 5) { go(0); if (!lying(e, 0) && !p.hop) { assert.ok(clock - since < 1.1, 'it takes too long to get up'); assert.ok(p.x > bed.x + 45, 'out on the side one pushes to'); phase = 6; } }
    return keys;
  }); assert.equal(man.v.onto, 2); assert.equal(phase, 6, 'stuck in step ' + phase);
  ok('beds: nobody stands on one, everybody finds one, a push gets up, who is late is carried');
}
{ // Belted in, on both flights: no shot, no skill and no step out of the seat, whoever one plays.
  for (const part of [1, 7]) for (const tankId of ['red', 'hunter', 'engineer', 'knight', 'blade', 'green', 'puppeteer', 'chakram']) {
    const e = new Engine([{name: 'A', bot: false, tankId, team: 'hero', color: 0}, {name: 'B', bot: true, tankId: 'red', team: 'hero', color: 1}, {name: 'C', bot: true, tankId: 'green', team: 'hero', color: 2}, {name: 'D', bot: true, tankId: 'red', team: 'hero', color: 3}], 1, 0, {mode: 'explore', trip: {quest: 'dao', part, bag: {}}, learn: false, target: 1}), t = Tale.attach(e, 'dao', part, {}), s = e.state, p = s.players[0]; while (s.phase !== 'play') e.step(1 / 60, []);
    const x = p.x, y = p.y, ammo = p.ammo;
    for (let k = 0; k < 60; k++) { e.step(1 / 60, [{fire: k % 20 < 14, skill: k % 30 < 5, moveA: 0, pace: 1, angle: 1}]); assert.ok(!t.held, 'somebody talks before it could be tried'); assert.ok(!s.missiles.length && !s.bullets.length && !p.dash && !p.air && !(p.skillTime > 0) && p.ammo === ammo && Math.hypot(p.x - x, p.y - y) < 4, tankId + ' does something from the seat, part ' + (part + 1) + ': ' + [s.missiles.length, p.ammo, !!p.dash, p.air, p.skillTime]); }
  }
  ok('belted in: nobody shoots, rolls or jumps out of a seat');
}
{ // Chapter 2. Out of the seat in his light: a hole in the ticket, back to the seat, never dead.
  let holes = 0, low = 1; const seat = (e, n) => e.dungeon.pt['ghe' + n];
  const out = play(1, {tinh: 1}, (t, e) => {
    const man = t.v.folk.find(f => f.kind === 'soatve'), p = e.state.players[1]; low = Math.min(low, p.hp / p.maxHp);
    if (p.was && p.hp < p.was) { holes++; p.was = 0; }
    if (man && holes < 9) { const at = {x: man.x + Math.cos(man.a) * 120, y: man.y}; if (at.x > 32 * 64 && at.x < 61 * 64) { const hp = p.hp; p.x = at.x; p.y = at.y; p.was = hp; } }
  });
  assert.equal(out.v.onto, 3); assert.ok(holes > 0, 'he saw nobody'); assert.ok(low > 0 && out.s.players.slice(0, 4).every(p => p.alive), 'a ticket punch kills nobody'); assert.ok(out.heard('Vé bị bấm một lỗ') || out.heard('đủ ba lỗ'));
  // 18:06 twice with nobody at the levers: the day starts over, what was understood stays, a little more time each lap.
  let laps = 0; const slow = play(1, {tinh: 1}, (t, e) => { laps = t.bag.lap || 0; if (t.v.goal.startsWith('Gạt hai cần') && laps < 2) for (let k = 0; k < 4; k++) { const p = e.state.players[k]; if (!t.v.lids) { p.x = (52 + k) * 64; p.y = 24.5 * 64; } } });
  assert.equal(slow.v.onto, 3); assert.ok(slow.bag.lap >= 2 && slow.bag.lap <= 4, slow.bag.lap + ' laps');      // held at their seats twice; what his light costs after that is up to the bots
   assert.equal(slow.v.clues, 4); assert.ok(slow.heard('nổ tung') && slow.heard('Lại quay về ghế'));
  // Nobody finds the number in time either.
  let first = 0; const lost = play(1, {tinh: 1}, (t, e) => { first = t.bag.lap || 0; if (!first && /^(Lên buồng lái|Mở khoang hàng|Vào khoang hàng)/.test(t.v.goal)) for (let k = 0; k < 4; k++) { const q = seat(e, k + 1), p = e.state.players[k]; p.x = q.x; p.y = q.y; } }); assert.equal(lost.v.onto, 3); assert.equal(lost.bag.lap, 1);
  // They drank the tea: the notebook has lost its pages, a whole flight goes by asleep, and they are weak and slow for the next one.
  const cup = play(0, {}, undefined, {lean: 1}); assert.deepEqual([cup.bag.tinh, cup.v.onto], [0, 2]); assert.ok(cup.heard('Tờ giấy đã dặn phải cẩn thận với hắn') && !cup.heard('Quý khách của chuyến 07') && !cup.heard('Đủ phòng số 4'), 'whoever drinks sleeps through the count');
  for (const id of ['tranh', 'so', 'anh', 'the']) assert.ok(!cup.bag['m_' + id], 'still remembers ' + id); const neat = play(0, {}, undefined, {lean: 0}); assert.ok(neat.v.clues >= cup.v.clues + 2, 'the tea costs ' + (neat.v.clues - cup.v.clues) + ' pages');
  let nods = 0, full = 0; const weak = play(1, cup.bag, (t, e) => { full ||= e.state.players[0].maxHp; nods += (e.state.events || []).length && e.state.players[0].slowTime > 2.3 ? 1 : 0; }); assert.equal(weak.v.onto, 3); assert.ok(weak.bag.lap >= 1); assert.ok(weak.s.players[0].maxHp <= full * 0.61, 'as strong as ever: ' + full + ' ' + weak.s.players[0].maxHp); assert.ok(weak.said.findIndex(l => l.includes('18 giờ 06 phút.')) < weak.said.findIndex(l => l.includes('Mình đang ở đâu vậy')), 'the first flight goes by asleep'); assert.ok(weak.heard('Tại tách trà') && weak.heard('Sổ tay trắng mất mấy trang'));
  // Everybody woken: all four other parties know your face.
  const calls = new Set(), kind = play(1, {tinh: 1}, (t, e) => { t.calls.concat(t.v.bark || []).forEach(q => calls.add(q.text)); const o = t.v.spots.filter(o => o.act === 'Lay khách dậy' && !o.done && !o.off); if (!t.v.goal.startsWith('Gạt hai cần') || !o.length) return; for (let k = 0; k < 4; k++) { const p = e.state.players[k], q = o[k % o.length]; p.x = q.x; p.y = q.y; if (k < o.length && !(t.v.busy || []).some(b => b.i === k)) t.use2(k); } });
  assert.deepEqual([kind.v.onto, kind.bag.ban, kind.bag.na], [3, 4, 1]); assert.ok(kind.heard('Dậy hết rồi')); assert.ok([...calls].some(q => q.startsWith('Ngoại ơi dậy')) && [...calls].some(q => q.startsWith('Hắt xì')), 'Bé Na with Grandmother, and the guest of seat 12'); assert.ok(kind.heard('không có ai lái') && kind.heard('17:30'), 'nobody flies this plane');
  ok('Chuyến 07: caught, blown up twice, too slow at the door, all sixteen awake (' + holes + ' holes)');
}
{ // Chapter 3. The whole party in the fog: the same door again, one more flare. With every party a friend: nobody has to shoot.
  const down = play(2, {ban: 0}, (t, e) => { if (e.state.phase === 'play' && e.state.players.slice(0, 4).every(p => !p.air) && e.party) { e.party.flares.hoi = 0; for (let k = 0; k < 4; k++) { const p = e.state.players[k]; if (p.alive) { p.invuln = 0; p.power = ''; p.armor = 0; e.damage(k, -1, 99999, {base: true, pierceArmor: true}); } } } });
  assert.deepEqual([down.v.onto, down.bag.loops], [3, 1]);
  const again = play(2, {...down.bag, ban: 4}); assert.equal(again.v.onto, 4); assert.equal(again.bag.loops, 0); assert.ok(again.heard('Lại cánh cửa này')); assert.ok(again.v.clues >= 1 || again.heard('không còn tiếng súng nữa'));
  ok('Bốn Chỗ: all down and back at the door, then through');
}
{ // Chapter 4. The boat: home, and nothing solved. The tower: only true sentences end it, however hard he is hit.
  const boat = play(3, {}, undefined, {lean: 1}); assert.deepEqual([boat.s.phase, boat.v.way, boat.v.whole, boat.t.keeps.lan], ['end', 'bon', false, 1]); assert.ok(!boat.v.shard);
  const told = new Set(['Để rơi', 'Không phải giành', 'Là ông']); let wrong = 0, seen = 0;
  const full = play(3, {ban: 4, na: 1, m_hopdong: 1}, (t, e) => {
    const a = t.v.ask; t.lean = 0; if (a && a.who === 'sao' && a.options.some(o => [...told].some(k => o.t.startsWith(k)))) { const k = a.options.findIndex(o => ![...told].some(q => o.t.startsWith(q))); t.lean = k < 0 ? 0 : k; if (a.n !== seen) { seen = a.n; if (k >= 0) wrong++; } }
    const b = e.dungeon?.boss; if (b && !b.gone && !b.deaf && !b.yielded) { b.p.armor = 0; e.damage(b.slot, 0, 99999, {base: true, pierceArmor: true}); }
  });
  assert.deepEqual([full.v.onto, full.v.way, !!full.v.shard], [5, '', false], 'the tower does not end it: the bell rings and it is seven in the morning again'); assert.equal(wrong, 6, 'each wrong answer is offered once and struck off'); assert.ok(full.heard('Hai mươi mốt. …Là tôi.')); for (const text of ['ông ta đi bộ tới đây', 'Có bốn bạn thì được', 'Ít người về thì ít người kể', 'còn một ô chưa bấm', 'bốn cái vali', 'hai mươi sáu tuổi']) assert.ok(full.heard(text), 'never said: ' + text); assert.ok(full.heard('tấm vé con bé tự vẽ'), 'the ticket for the Inspector stays in the pocket');
  // The party goes down in front of him: lost, and the story waits at this chapter.
  const lost = play(3, {}, (t, e) => { t.lean = 0; const d = e.dungeon; if (d?.boss) { e.state.dg.flags = 0; for (let k = 0; k < 4; k++) { const p = e.state.players[k]; if (p.alive && p.hp > 1) { p.invuln = 0; p.power = ''; p.armor = 0; e.damage(k, d.boss.slot, 99999, {base: true, pierceArmor: true}); } } } });
  assert.equal(lost.s.dg.result, 'thua'); assert.equal(lost.v.way, ''); assert.equal(lost.v.whole, false);
  ok('Tháp Loa: the boat, six wrong answers and three true ones, a party that falls');
}
{ // Whoever wakes up somewhere new asks where they are before they look at anything else, and a chapter opens where the last one closed.
  for (const [size, tinh] of [[4, 0], [4, 1], [7, 1]]) {
    const bay = play(1, {tinh}, undefined, {size}); inOrder(bay, 'chapter 2', 'Mình đang ở đâu vậy? Nãy mình còn', 'mình đang ở trong máy bay', 'Mọi người cũng ở đây hết sao', ...(tinh ? ['có người bế từng người', 'xe chở mình tới chiếc máy bay này', 'chuyến bay 07'] : ['Tại tách trà', 'đã thấy gì trong phòng số 4', 'Chúng ta sẽ tới nơi lúc 18 giờ 06']), 'Tới nơi là tới đâu', 'Dù để dưới ghế');
    assert.ok(!tinh || bay.said[0].includes('Mình đang ở đâu vậy'), 'something is said before they know where they are'); inOrder(bay, 'the parachutes', 'Dù để dưới ghế', 'Dưới ghế có dù');
  }
  inOrder(play(0, {}), 'chapter 1', 'Đây là đâu?', 'khách sạn trong tờ nhiệm vụ', 'góp ý về căn phòng');
  for (const bag of [{}, {ban: 4}]) { const dao = play(2, bag); inOrder(dao, 'chapter 3', 'mình suýt bị hất ra ngoài', bag.ban ? 'ai cũng đeo dù' : 'vớ lấy dù dưới ghế', 'Kính chào quý khách đã xuống đảo');
    const sao = dao.said.findIndex(q => /Tôi là Sáo|tên là Sáo|tên tôi là Sáo/i.test(q)), ben = dao.said.findIndex(q => q.includes('tôi chờ ở bến') || q.includes('gặp nhau ở bến')); assert.ok(sao >= 0, 'Sáo is spoken of and never says who they are'); assert.ok(ben < 0 || sao < ben, 'an appointment with a stranger'); }
  inOrder(play(3, {}, undefined, {lean: 0}), 'chapter 4', 'thì ra tới bến', 'giọng trong cuộn băng là của Sáo', 'Tới tháp thì mình tắt cuộn băng', 'Người của hãng bay', 'Mời quý khách ra bến');
  ok('where am I, who else is here, what now: four openings, four seams');
}
{ // However many go: every chapter leads on, the numbers in it are theirs, and all twenty seats are somebody's.
  const SO = ['', '', '', '', 'bốn', 'năm', 'sáu', 'bảy', 'tám'], bag = {tinh: 1, m_hopdong: 1, ban: 4, na: 1};
  for (const size of [5, 6, 8]) {
    // Bots lose the island about one time in six: then it is the same door again, as the story has it, and sooner or later they get through.
    const one = play(0, {}, undefined, {size, lean: 0}), two = play(1, one.bag, undefined, {size}); let three = play(2, two.bag, undefined, {size}); for (let k = 1; three.v.onto === 3 && k < 5; k++) { assert.equal(three.bag.loops, k); three = play(2, three.bag, undefined, {size, again: k}); }
    const four = play(3, {...three.bag, ...bag}, undefined, {size, lean: 0, past: {ways: {pho: 'an'}, shards: []}}), all = [one, two, three, four], text = all.map(o => o.said.join(' ')).join(' ');
    assert.deepEqual(all.map(o => o.v.onto || o.v.way), [2, 3, 4, 5], size + ' people');
    assert.ok(text.includes(SO[size]), 'nobody counts to ' + SO[size]); assert.ok(!/[{}|]/.test(text), 'a gap was not filled in'); assert.ok(!/undefined|NaN/.test(text));
    const seats = two.t.v.folk.filter(f => /^khach|^bena|^ngoai|^ghe/.test(f.kind)).length; assert.ok(seats <= 20 - size, 'more guests than seats: ' + seats);
    assert.ok(four.heard('Hai mươi mốt. …Là tôi.') && four.heard('ngọn đèn cứ quét') && four.heard('đèn của ông Sáu'));
  }
  ok('five, six, eight go along: every chapter, every number');
}
{ // The last morning. The smell that every home knows wakes them all, he says it to their faces, and nobody is carried to the plane.
  for (const size of [4, 6, 8]) {
    const m = play(6, {x: 'i_kim,i_the2,i_sat,i_matna,a_na,d_vesap,c_cp6'}, undefined, {size}); assert.equal(m.v.onto, 8, size + ' people'); const x = m.t.bag.x.split(','); assert.ok(!x.includes('i_sat') && !x.includes('c_cp6') && x.includes('a_na') && x.includes('i_vesau'), 'the pocket was not emptied of what is done with: ' + x);
    for (const k of ['kim', 'the2', 'gao', 'hanh', 'moheo', 'daugio']) assert.ok(!x.includes('i_' + k), 'still carries ' + k); assert.ok(x.includes('a_tranh') && m.t.knows('noithat'));
    inOrder(m, 'the last morning', 'vào lại ngày 7 tháng 7', 'Sao tóc con bạc hết rồi', 'Nấu một nồi cháo hành', 'cho mùi cháo đi theo ống này', 'Ai phi hành thơm quá vậy', 'Thiếu một? Thiếu ai?', 'Thiếu tôi.', 'máy bay của quý khách sẽ nổ', 'xuống từ chuyến đó', 'xin được lái chuyến này', 'để cho nó hù', 'Tường đổ rồi', 'Hôm nay ai cũng tự đi');
    assert.ok(!/undefined|NaN|[{}|]/.test(m.said.join(' ')));
  }
  // Told that they are all there he sleeps on; told that there is one too many he counts again; only somebody missing gets him up. And the wrong thing out of the pocket is answered.
  const told = new Set(); const slow = play(6, {}, t => { const a = t.v.ask; if (!a || a.n === t.toldAt) return; t.toldAt = a.n; const k = a.options.findIndex(o => !told.has(o.t) && /^(Hai mươi, đủ rồi|Hai mươi mốt|Xâu hai mươi cái chốt dù|Cuộn băng kênh hai)$/.test(o.t)); if (k >= 0) { told.add(a.options[k].t); t.lean = k; } });
  assert.equal(slow.v.onto, 8); assert.equal(told.size, 4); for (const text of ['Nghe nói đủ người thì ông ấy ngủ say hơn', 'ông ấy đếm lại từ đầu', 'nhảy dù thì ai cũng sống', 'tiếng của con bé ghế số 9']) assert.ok(slow.heard(text), 'nobody says: ' + text);
  // Called away in the middle: the porridge is still on the stove, she is still up, and nobody says good morning twice.
  const again = play(6, {x: 'sang7,ngay7,nau,w_bangoai,dotra,chao,e_cuap3,e_bepmo,i_kim,i_the2,i_vesau'}); assert.equal(again.v.onto, 8); assert.ok(again.heard('vẫn còn dang dở') && !again.heard('Sao tóc con bạc'));
  ok('Buổi Sáng Cuối Cùng: four, six and eight; every wrong answer; taken up again in the middle');
}
{ // The last part: the same plane, everybody awake. The crate has to be out before 18:06, the lamp shows the way, the wheels go down by hand, one is missing.
  for (const size of [4, 6, 8]) {
    let flying = null, up = 0, photo = false;   // who sat where in the last moment before the photograph, and who stands on it
    const down = play(7, size === 8 ? {x: 'd_bao7'} : {}, (t, e) => { const chairs = e.state.dg.trek.things.filter(q => q.k === 'ghe'); photo ||= !!t.v.line?.text.includes('chụp chung một tấm'); if (!photo) flying = chairs.map(q => ({n: q.n, full: !!(q.own || q.kind)})); if ((e.state.events || []).some(q => q.type === 'chop')) up = Math.max(up, (t.v.folk || []).filter(f => /^khach|^bacu/.test(f.kind || '')).length); }, {size, past: size === 6 ? {ways: {pho: 'an'}, shards: []} : undefined}); assert.deepEqual([down.v.onto, down.v.way, down.v.whole, !!down.v.shard, down.s.dg.result], [0, 'that', true, true, 'thang'], size + ' people');
    for (const text of ['Đủ hai mươi khách rồi', 'dừng hẳn trên đường băng', 'Bây giờ là 18:07', 'không dư ai hết', 'Đủ hết!', {4: 'canh theo ngọn đèn này', 6: 'đèn Mũi Gió của ông Sáu', 8: 'Trong tờ báo có ghi'}[size]]) assert.ok(down.heard(text), size + ' people never hear: ' + text); assert.equal(down.heard('Trong tờ báo có ghi'), size === 8, 'a newspaper nobody has read');
    const seats = down.s.dg.trek.things.filter(q => q.k === 'ghe'); assert.equal(seats.length, 20); assert.equal(seats.filter(q => q.own).length, size); assert.ok(flying.every(q => q.full || q.n === 9), 'an empty seat in the air'); assert.ok(seats.every(q => q.own || !q.kind), 'somebody stays in the chair for the photograph'); assert.ok(up >= 20 - size - 1, 'only ' + up + ' of ' + (20 - size) + ' on the photograph');
  }
  // Nobody touches the crate: it blows up, the day starts again at 17:36, the hold is open by now.
  let blown = 0; const late = play(7, {}, (t, e) => { blown += (e.state.events || []).some(q => q.type === 'no07') && blown < 1 ? 1 : 0; if (blown < 1 && t.v.goal.startsWith('Cho cái thùng') && !t.v.lids) for (let k = 0; k < 4; k++) { const p = e.state.players[k]; p.x = (44 + k) * 64; p.y = 24.5 * 64; } });
  assert.equal(late.v.way, 'that'); assert.ok(late.heard('mình lại bị đưa về 17:36')); assert.equal(late.said.filter(l => l.includes('Mình ngồi trên chuyến 07 rồi')).length, 1);
  // The wrong side in the fog costs a little and is said, and it never kills.
  let turns = 0; const lost = play(7, {}, t => { if (t.v.ask?.who === 'lam' && t.v.ask.text.includes('hướng nào') && turns < 3 && t.v.ask.n !== t.wrongAt) { t.wrongAt = t.v.ask.n; t.lean = (t.lean + 1) % 3; turns++; } });
  assert.equal(lost.v.way, 'that'); assert.ok(lost.heard('Bên đó chỉ có sương')); assert.ok(lost.s.players.slice(0, 4).every(p => p.alive));
  ok('Hạ Cánh: four, six and eight land; blown up once; lost in the fog three times');
}
{ // One person and three machines, blown up while they pull the levers: the places are there again, and somebody takes the other one.
  let laps = 0, stood = 0, seen = 0; const one = play(1, {tinh: 1}, (t, e) => {
    const p = e.state.players, P = e.dungeon.pt; p[0].bot = !t.v.goal.startsWith('Gạt hai cần'); if (p[0].bot || t.v.lids || t.held) return; laps = t.bag.lap || 0;
    if (!laps) for (let k = 0; k < 4; k++) { p[k].x = (50 + k) * 64; p[k].y = 24.5 * 64; } else { p[0].x = P.can1.x; p[0].y = P.can1.y; p[0].hp = p[0].maxHp; stood++; seen += t.v.plates?.look === 'can' ? 1 : 0; }
  }); assert.equal(one.v.onto, 3); assert.equal(laps, 1); assert.ok(seen > stood - 9, 'the levers are not marked any more after a blast: ' + seen + ' of ' + stood); assert.ok(stood / 30 < 24, 'nobody comes to the second lever: ' + Math.round(stood / 30) + ' s');
  // The watch one looks at is on somebody who sleeps, however many go, and it is over with that in the last minute.
  for (const size of [4, 7, 8]) { let seat = null, late = 0; play(1, {tinh: 1}, (t, e) => { const q = t.v.spots.find(o => o.act.startsWith('Xem đồng hồ') && !o.off && !o.done); if (!q) return; seat ||= {...e.state.dg.trek.things.filter(o => o.k === 'ghe').sort((a, b) => gap(a, q) - gap(b, q))[0]}; late += t.v.goal.startsWith('Gạt hai cần') ? 1 : 0; }, {size}); assert.ok(seat && !seat.own && seat.who, size + ' people: nobody sleeps in seat ' + seat?.n); assert.equal(late, 0, 'still a watch to look at in the last minute'); }
  // The third hole: asleep in one's own seat, for whoever it is, and the others go on.
  for (const real of [1, 2]) { let nap = 0, off = 0, eyes = 0; play(1, {tinh: 1}, (t, e) => {
    const p = e.state.players, P = e.dungeon.pt, man = t.v.folk.find(f => f.kind === 'soatve'), i = real - 1, x = P['ghe' + real], has = t.v.naps.includes(i); if (nap && !has) { t.v.onto = 9; return; } for (let k = 0; k < real; k++) p[k].bot = t.v.goal.startsWith('Tìm xem');
    if (has) { nap += 1 / 30; if (nap > .7) off = Math.max(off, gap(p[i], x)); eyes = Math.max(eyes, t.v.lids); } else if (man && Math.abs(man.x - 46 * 64) < 9 * 64) { p[i].x = man.x + Math.cos(man.a) * 120; p[i].y = man.y; } else if (t.v.plates) for (let k = 0; k < real; k++) { p[k].x = P['ghe' + (k + 1)].x; p[k].y = P['ghe' + (k + 1)].y; }
    return Array.from({length: real}, () => ({moveA: 0, pace: 1}));
  }); assert.ok(nap > 2.5, real + ' real: nobody is put to sleep'); assert.ok(off < 6, 'walks about asleep: ' + off); assert.equal(eyes, 0, 'one sleeps and everybody\'s eyes are shut'); }
  // Pushed by people who come and go the crate never gets past the bulkhead, never slides back, and leaves nothing in the way.
  for (const size of [4, 6]) { let top = 0, last = 0, back = 0, wall = null; const go = play(7, {}, (t, e) => { const q = e.state.dg.trek.things.find(o => o.k === 'thungno'), p = e.state.players[2]; if (t.v.goal.startsWith('Đẩy cái thùng')) { top = Math.max(top, q.x); back += q.x < last - 1 ? 1 : 0; last = q.x; if (Math.random() < .02) p.x -= 60; } if (t.v.goal.startsWith('Cho cái thùng')) assert.ok(!e.dungeon.free(24.6 * 64, 24.5 * 64), 'one walks through the crate'); if (t.v.goal === 'Tìm Bé Na') wall ??= e.dungeon.free(24.6 * 64, 24.5 * 64); }, {size}); assert.equal(go.v.way, 'that'); assert.ok(top > 1700 && top < 1760 && !back, 'the crate went to ' + top + ', back ' + back); assert.equal(wall, true, 'a wall where the crate has been'); }
  // Where one looks for Bé Na: the thing that lights up is right there.
  { let places = null; play(7, {}, (t, e) => { if (t.v.goal === 'Tìm Bé Na' && !places) { places = t.v.spots.map(q => ({act: q.act, near: Math.min(...e.state.dg.trek.things.filter(o => o.k === q.lit).map(o => gap(o, q)))})); t.v.onto = 9; } }); assert.equal(places.length, 8); for (const q of places) assert.ok(q.near < 150, '“' + q.act + '” lights up something ' + q.near + ' px away'); }
  // Who sits where on the plane is who lies there in the hotel, and has that face when they talk.
  { const {ASLEEP, WAKES} = Trek.AIR, beds = {}; for (const [, who, n] of fs.readFileSync(R + 'hotel.js', 'utf8').matchAll(/who: '(\w+)',(?: d: \{)? ?act: 'Lay (?:khách|bà) ghế (\d+)'/g)) beds[n] = who; assert.equal(Object.keys(beds).length, 11);
    for (const [n, who] of Object.entries(beds)) assert.equal(WAKES[ASLEEP[n - 5]], who, 'seat ' + n + ' is somebody else in the hotel'); for (const w of Object.values(Tale.WHO)) { const n = /Ghế (\d+)$/.exec(w.name)?.[1]; if (n && w.pic[0] === 'f') assert.equal(WAKES[ASLEEP[n - 5]], w.pic[1], w.name + ' has another face on the plane'); }
    const spoke = new Set(); play(1, {tinh: 1}, (t, e) => { for (const q of [t.v.bark, ...t.calls]) if (/^tinh/.test(q?.who || '')) { spoke.add(q.who); assert.ok(Tale.WHO[q.who]?.pic[1], q.who + ' has no face'); } }); assert.ok(spoke.size, 'nobody says a word when they are woken'); }
  ok('the plane: levers after a blast, whose watch, asleep in the seat, the crate, where to look for her, who is who');
}
console.log('Chuyến Bay 07 passed');
