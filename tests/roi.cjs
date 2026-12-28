// "Rơi Sang Thế Giới Khác", the opening (dist/arrive.js) without a screen: the night bus, the clearing, and the small dungeon at the end of it.
// Both of the two once as the one who leads, every answer there is, alone or two together, and taken up again from wherever one may stop.
//   node tests/roi.cjs [seed] [v]      v: every line that is said
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'arrive']) require(R + f + '.js');
const [seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const ok = t => console.log('ok   ' + t), log = (...l) => loud && console.log(...l);
let rolls = 0; { const P = Engine.prototype, use = P.useSkill; P.useSkill = function (...a) { const did = use.apply(this, a); if (did) rolls++; return did; }; }
const start = (part, bag, crew) => { const e = new Engine(crew.map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: 'roi', part: part - 1, bag}, learn: false, target: 1}), t = Tale.attach(e, 'roi', part - 1, bag); t.auto = true; return {e, t, d: e.dungeon}; };
function play(part, {bag = {}, crew = ['red', 'green'], lean = 0, quiet = false, stop = null, nosy = false} = {}) {
  const {e, t, d} = start(part, bag, crew), s = e.state, seen = []; let clock = 0, n = -1, aim = '', since = 0, looks = false;
  while (!t.v.onto && s.phase !== 'end' && clock < 900) {
    t.leans = t.lean = lean; if (nosy && t.house && !looks) { looks = true; require('./to-mo.cjs')(t.house); }
    e.step(1 / 30, []); clock += 1 / 30; const h = t.house, me = d.heroes[0];
    if (Math.round(clock * 30) % 60 === 0) e.useSkill(me, s.players.indexOf(me), {}); assert.equal(rolls, 0, 'somebody has a skill before the guild'); if (Explore.bare(t.v)) assert.ok(!s.bullets.length, 'a shot out of empty hands');
    for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l && l.n > n) { n = l.n; seen.push(l.text); if (!quiet) log(Math.round(clock) + 's  ' + (l.who || '·') + ': ' + l.text + (l.options ? '  {' + l.options.map(o => o.t).join(' | ') + '}' : '')); }
    if (h) { const nx = h.next(), k = nx ? nx.q?.id || nx.room : ''; if (k !== aim) { aim = k; since = clock; } assert.ok(clock - since < 150, 'stuck at ' + k); }
    if (stop && stop(t, h)) break;
  }
  return {e, t, d, clock, seen};
}
const through = (r, part, what) => assert.ok(part === 1 ? r.t.v.onto === 2 : r.e.state.dg.result === 'thang', 'part ' + part + ' ' + what + ' not through: ' + r.e.state.dg.result + ' after ' + Math.round(r.clock) + ' s, ' + r.seen.pop());

{ // Within reach, and nothing in the way.
  const H = Explore.HOUSES.xedem, {d} = start(1, {}, ['red', 'green']), bad = [];
  for (const k in H.rooms) { const r = H.rooms[k], home = d.piece(d.pt[k]); for (const q of r.things) if (Explore.live(q)) { let near = 1e9; for (let x = r.X0 + 20; x < r.X1; x += 12) for (let y = r.Y0 + 20; y < r.Y1; y += 12) if (d.free(x, y) && d.piece({x, y}) === home) near = Math.min(near, Math.hypot(x - q.sx, y - q.sy)); if (near > 44) bad.push(k + '.' + q.id + ' ' + Math.round(near)); } }
  assert.deepEqual(bad, []); ok('everything on the bus and in the clearing is within reach');
}
let k = 0; for (const [crew, lean] of [[['red', 'green'], 0], [['green', 'red'], 1], [['red', 'green'], 2]]) {
  const a = play(1, {crew, lean, nosy: k === 1, quiet: k > 0}); through(a, 1, crew + ' ' + lean); const b = play(2, {crew, lean, bag: Saga.clean(JSON.parse(JSON.stringify(a.t.bag))), quiet: k > 0}); through(b, 2, crew + ' ' + lean); k++;
  for (const must of ['Anh có sao không?', 'Đây là đâu vậy?']) assert.ok(a.seen.includes(must), 'never said: ' + must); assert.equal(b.e.state.target, 1); assert.ok(b.t.v.end, 'no end');
  ok(crew + ', answer ' + lean + ': ' + Math.round(a.clock) + ' s and ' + Math.round(b.clock) + ' s');
}
{ const list = []; let last = ''; play(1, {quiet: true, stop: (t, h) => { const key = h && [...h.f].sort().join(); if (key && key !== last && !h.busy) { last = key; list.push(JSON.parse(JSON.stringify(t.bag))); } }}); for (const bag of list) through(play(1, {bag, quiet: true}), 1, 'taken up again at ' + bag.x); ok('taken up again from ' + list.length + ' places'); }
{ let won = 0; for (let i = 0; i < 12; i++) won += play(2, {quiet: true}).e.state.dg.result === 'thang'; assert.ok(won >= 11, 'the first dungeon is too hard: ' + won + '/12'); ok('the small dungeon: ' + won + ' of 12 times'); }
