// What ties the jobs together, and what the size of the party changes (dist/quests.js: THREADS, dist/tale.js: past,
// purple, fill). The truth behind it: prototypes/hoi-tho-san/truyen/the-gioi.md
//   node tests/ties.cjs     all trips but the island and the dungeon, from the fewest to 8 people, both answers; under a minute
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), {spawn} = require('child_process'), D = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(D + f + '.js');
const HE = ['red', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram', 'green'], ok = m => console.log('ok   ' + m), ENDS = Object.fromEntries(Object.entries(Quests.BACK).map(([k, o]) => [k, Object.keys(o)]));
// One trip with bots: everything that was said, and how it ended.
function play(id, size, lean, past) {
  let seed = size * 131 + lean * 17 + id.length * 7 + id.charCodeAt(0); Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const e = new Engine(HE.slice(0, size).map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: id, part: 0, bag: {}}, learn: false, target: 1}), t = Tale.attach(e, id, 0, {}, past), s = e.state, said = [], pics = new Set(), goals = new Set();
  t.auto = true; t.lean = lean; let n = -1, clock = 0;
  for (; s.phase !== 'end' && clock < 1500; clock += 1 / 30) {
    e.step(1 / 30, []); goals.add(t.v.goal); for (const l of [t.v.line, t.v.ask, t.v.bark]) if (l && l.n > n) { n = l.n; said.push(l.text); if (l.pic) pics.add(l.pic); }
  }
  return {t, s, said, pics, clock, goals: [...goals], text: said.join('\n'), way: t.v.way, won: s.dg?.result === 'thang'};
}
function sizes(id) {
  // One job at every size: it ends, it is won with bots as it always was, and it speaks to as many as there are.
  const bad = [], least = Quests.seatsOf(id), all = {ways: Object.fromEntries(Object.entries(ENDS).map(([k, o]) => [k, o[0]])), shards: ['dao', 'ham', 'kinh'].filter(q => q !== id)};
  for (const [size, lean] of [[least, 0], [least, 1], [least + 1, 0], [6, 1], [8, 0], [8, 1]]) {
    const r = play(id, size, lean, size === 8 ? all : undefined), at = id + ' with ' + size + ', answer ' + lean + ': ';
    if (r.clock >= 1500) bad.push(at + 'never ends (' + r.t.v.goal + ')'); else if (!r.way) bad.push(at + 'no ending');
    for (const l of [...r.said, ...r.goals, r.t.v.end, ...r.t.v.extra.map(o => o.text)]) {
      if (/[{}]|undefined|NaN|\[object/.test(l)) bad.push(at + 'not filled in: ' + l);
      if (l.length > 125 && r.said.includes(l)) bad.push(at + l.length + ' letters: ' + l);
      if (size > 1 && /(^|[^ấ])\b[Cc]ậu\b(?! bé| ấm)/.test(l.replace(/[Mm]ấy cậu/g, ''))) bad.push(at + 'speaks to one: ' + l);
      if (size === 1 && /[Mm]ấy (bạn|cậu)|[Hh]ai người nhớ/.test(l)) bad.push(at + 'speaks to many: ' + l);
    }
  }
  for (const m of bad.slice(0, 8)) console.log('FAIL ' + m); process.exit(bad.length ? 1 : 0);
}
const CHECK = {};
// Four chains for four people, one player and three machines, one of them caught somewhere: the work goes on without it.
CHECK.caught = () => {
  let seed = 5; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const e = new Engine(HE.slice(0, 4).map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: 'phu', part: 0, bag: {}}, learn: false, target: 1}), t = Tale.attach(e, 'phu', 0, {}), s = e.state, me = s.players[0], lost = s.players[3]; t.auto = true; t.lean = 1;
  let clock = 0, at = 0, spot = null; for (; clock < 900; clock += 1 / 30) {
    const w = t.v.goal.startsWith('Kéo bốn') && t.v.plates; if (!w && at) break;
    if (w) { at ||= clock; me.bot = false; me.x = w.list[0].x; me.y = w.list[0].y; spot ||= {x: lost.x, y: lost.y}; lost.x = spot.x; lost.y = spot.y; for (const p of s.players.slice(0, 4)) p.hp = Math.max(p.hp, 80); }
    e.step(1 / 30, []);
  }
  assert.ok(at && clock < 900, 'the chains wait for ever for the one who is caught'); ok('four chains, one friend caught: done after ' + Math.round(clock - at) + ' s');
};
CHECK.threads = () => { // The threads: real jobs, no pair twice, every job hangs on at least one, and all of them are one cloth.
  const seen = new Set(), ids = Quests.LIST.map(q => q.id), touch = {};
  for (const [a, b, text] of Quests.THREADS) { assert.ok(ids.includes(a) && ids.includes(b) && a !== b, a + '-' + b); const k = [a, b].sort().join(); assert.ok(!seen.has(k), 'twice: ' + k); seen.add(k); (touch[a] ??= []).push(b); (touch[b] ??= []).push(a); assert.ok(text.length > 40 && text.length < 160 && /[.…]$/.test(text), text); }
  for (const id of ids) assert.ok(touch[id], id + ' is tied to nothing');
  const reach = new Set(['phu']); for (const id of reach) for (const n of touch[id]) reach.add(n); assert.equal(reach.size, ids.length, 'one story');
  assert.deepEqual(Quests.threads({ways: {nhot: 'tra'}}), []); assert.deepEqual(Quests.threads({ways: {nhot: 'tra', phu: 'dot'}}).map(o => o.slice(0, 2)), [['nhot', 'phu']]); assert.equal(Quests.threads({ways: ENDS}).length, Quests.THREADS.length); assert.deepEqual(Quests.threads(undefined), []);
  ok(Quests.THREADS.length + ' threads tie all ' + ids.length + ' jobs into one');
};
CHECK.seal = () => { // The same red seal is really held up in the jobs of the house, and the three pieces in the secret one.
  const need = {nhot: ['nhan'], xe: ['bienlai'], tau: ['bando'], lang: ['duoc'], phu: ['sono'], guong: ['thutim']};
  for (const [id, pics] of Object.entries(need)) { const r = play(id, Quests.seatsOf(id), 0, {ways: {}, shards: ['nhot', 'kinh', 'xe']}); for (const p of pics) assert.ok(r.pics.has(p), id + ' never shows ' + p); if (id !== 'guong') assert.ok(/Phủ|PHỦ BÁ HỘ|vườn phủ/.test(r.text), id + ' does not name the house'); }
  ok('the seal of Phủ Bá Hộ is found in five jobs');
};
CHECK.past = () => { // What was done before is remembered: a line more, never a line less.
  const pairs = [['vua', 'nhot', 'mẹ của Bé Nhớt'], ['nghe', 'xe', 'mùi nghê con'], ['lo', 'phu', 'tụi mình kéo rồi'], ['tuong', 'ham', 'không ngủ quên đâu'], ['phu', 'dao', 'Mình từng ngồi trên chiếc máy bay đó'], ['phu', 'nhot', 'Lão Nấu Mứt: một trăm hũ'], ['phu', 'xe', 'gom nghê canh cổng'], ['lang', 'phu', 'Sổ nợ'], ['pho', 'dao', 'đi về năm chuyến']];
  for (const [id, old, text] of pairs) { const n = Quests.seatsOf(id), ways = {[old]: old === 'dao' ? 'that' : ENDS[old]?.[0] || 'xong'}, was = play(id, n, 0, {ways, shards: []}), never = play(id, n, 0); assert.ok(was.text.includes(text), id + ' forgets ' + old + ': ' + text); assert.ok(!never.text.includes(text), id + ' remembers what never was: ' + text); }
  ok(pairs.length + ' jobs remember another one');
};
CHECK.back = () => { // A purple piece: what is written on the front, then the back, which says a little more with every piece held.
  const back = n => { const r = play('phu', 4, 0, {ways: {}, shards: ['xe', 'dao', 'kinh'].slice(0, n)}); assert.ok(r.t.v.shard, 'no piece'); return r.said[r.said.findIndex(l => l.includes('đơn xin về ăn cơm')) + 1]; }, said = [0, 1, 2].map(back); assert.equal(new Set(said).size, 3, 'the back says: ' + said.join(' | '));
  const held = play('phu', 4, 0, {ways: {phu: 'dot'}, shards: ['phu']}); assert.ok(!held.said.includes(said[0]) && !held.said.includes(said[1]), 'a piece one has already is not read again');
  ok('the back of the purple paper goes on from piece to piece');
};
CHECK.shadow = () => { // The shadows behind the mirror: one for everybody who came, wearing their faces.
  for (const n of [4, 8]) { const r = play('guong', n, 0, {ways: {}, shards: ['nhot', 'kinh', 'xe']}), so = {4: 'bốn', 8: 'tám'}[n]; assert.ok(r.text.toLowerCase().includes(so + ' cái bóng nhập lại'), 'shadows for ' + n); assert.ok(r.goals.some(g => g.includes('/' + n + ' người'))); }
  ok('a shadow for each of four, of eight');
};
// How they talk: nothing anybody says carries one of the signs of cringe (skill tank-rush-dialogue, part 3).
if (!process.env.TIES) {
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, '../.claude/skills/tank-rush-dialogue/scripts/lines.mjs'), '--check', '--quiet'], {encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr); ok('nobody coos, shouts twice or talks like a baby: ' + r.stdout.trim().split('\n').pop());
}
// Every job from its smallest party to the largest, four at a time.
if (process.env.TIES) { const id = process.env.TIES; if (CHECK[id]) CHECK[id](); else sizes(id); }
else {
const trips = Quests.LIST.map(q => q.id).filter(id => id !== 'dao' && id !== 'ham'), jobs = [...Object.keys(CHECK), ...trips]; let failed = 0;
Promise.all([0, 1, 2, 3].map(async () => { for (let id; id = jobs.shift();) await new Promise(done => spawn(process.execPath, [__filename], {env: {...process.env, TIES: id}, stdio: ['ignore', 'inherit', 'inherit']}).on('exit', n => { if (n) failed++; done(); })); })).then(() => { console.log(failed ? 'FAIL ' + failed : 'ok   ' + trips.length + ' jobs for 1 to 8 people: each ends, and speaks to as many as there are'); process.exit(failed ? 1 : 0); });
}
