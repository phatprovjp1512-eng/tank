// "Chuyến Xe Không Điểm Đến", the dark story of the two (dist/bus.js, dist/ward.js, dist/wharf.js) without a screen: a brother and a sister go the
// whole way by themselves, each of them once as the one who leads, with every answer there is to give, alone or two together.
//   node tests/mo-dau.cjs [part, or 'lien': all of them on end] [seed] [v]      v: every line that is said
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
const [only = '', seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const T = 64, HOUSE = {1: 'xesuong', 2: 'yvien', 3: 'ben'}, ok = t => console.log('ok   ' + t), log = (...l) => loud && console.log(...l);
const start = (part, bag = {}, crew = ['red', 'green']) => { const e = new Engine(crew.map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: 'mo', part: part - 1, bag}, learn: false, target: 1}), t = Tale.attach(e, 'mo', part - 1, bag); t.auto = true; return {e, t, d: e.dungeon}; };

// Everything can be stood in front of, and every paper, item and clue that is named exists.
function within(part) {
  const id = HOUSE[part], H = Explore.HOUSES[id], {d} = start(part), bad = [];
  for (const k in H.rooms) {
    const r = H.rooms[k], home = d.piece(d.pt[k]);
    for (const q of r.things) if (Explore.live({...q, ...q.d}) || Explore.live({...q, ...q.n})) { let near = 1e9; for (let x = r.X0 + 20; x < r.X1; x += 12) for (let y = r.Y0 + 20; y < r.Y1; y += 12) if (d.free(x, y) && d.piece({x, y}) === home) near = Math.min(near, Math.hypot(x - q.sx, y - q.sy)); if (near > q.r - 14) bad.push(k + ' ' + q.id + ' ' + q.k + ' ' + Math.round(near) + '/' + q.r); }
    for (const D of r.doors) { const E = D.A.room === k ? D.A : D.B; if (!d.free(E.x, E.y) || d.piece(E) !== home) bad.push('door ' + D.id + ' in ' + k); }
    for (const q of r.things) for (const o of [q, q.d, q.n]) if (o) { for (const i of (o.get || '').split(' ').concat((o.need || '').split(' ')).filter(Boolean)) if (!Explore.ITEMS[i]) bad.push('no item ' + i); if (o.doc && !Explore.DOCS[o.doc]) bad.push('no paper ' + o.doc); if (o.find && !Saga.CLUES.mo.some(c => c.id === o.find)) bad.push('no clue ' + o.find); }
  }
  // Behind crates, where the square and all those beside it are taken: whoever can walk out of there by hand also does when the machine plays them.
  let nooks = 0; for (const k in H.rooms) {
    const r = H.rooms[k], f = d.fieldTo(d.pt[k]), G = 6, near = (x, y) => [-1, 0, 1].some(a => [-1, 0, 1].some(b => d.free(x + a * T, y + b * T))), done = new Set();
    for (let x = r.X0 + G; x < r.X1; x += G) for (let y = r.Y0 + G; y < r.Y1; y += G) {
      if (near(x, y) || done.has(x + ',' + y)) continue; const seen = new Set([x + ',' + y]), way = [[x, y]]; let out = false;
      while (way.length) { const [a, b] = way.pop(); if (d.free(a, b)) out = true; else for (const [u, v] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const c = a + u + ',' + (b + v); if (!seen.has(c) && a + u > r.X0 && a + u < r.X1 && b + v > r.Y0 && b + v < r.Y1 && d.clear({x: a, y: b}, {x: a + u, y: b + v}, 18)) { seen.add(c); way.push([a + u, b + v]); } } }
      for (const c of seen) done.add(c); if (!out) continue; nooks++; for (const c of seen) { const [a, b] = c.split(',').map(Number); const q = {x: a, y: b}, z = !near(a, b) && d.nook(q, f); if (z !== false && !(z && d.clear(q, z, 15))) { bad.push(k + ': no way out of ' + Math.round(a - r.X0) + ',' + Math.round(b - r.Y0)); break; } }
    }
  }
  assert.deepEqual(bad, []); ok(id + ': ' + Object.keys(H.rooms).length + ' rooms, ' + Object.keys(H.ids).length + ' things, all within reach' + (nooks ? ', ' + nooks + ' corners behind crates to walk out of' : ''));
}

// Nobody rolls with empty hands: the skill comes back with the gun that is found in there (explore.js: unskilled).
let rolls = 0; { const P = Engine.prototype, use = P.useSkill; P.useSkill = function (...a) { const did = use.apply(this, a); if (did) rolls++; return did; }; }
// From one end of a part to the other. lean: which answer is given to a question that has no right one.
const beds = {}; { const P = Explore.House.prototype, bed = P.bed; P.bed = function (why) { beds[why] = (beds[why] || 0) + 1; return bed.call(this, why); }; }
function play(part, {bag = {}, crew, lean = 0, quiet = false, stop = null, slip = 0, nosy = false} = {}) {
  const {e, t, d} = start(part, bag, crew), s = e.state, seen = new Map(); let clock = 0, n = -1, words = 0, last = '', aim = '', since = 0, looks = false, stood = 0; const deeds = {}, hands = [], from = d.heroes.map(p => ({x: p.x, y: p.y}));
  while (!t.v.onto && s.phase !== 'end' && clock < 2400) {
    if (t.leans !== lean) { t.leans = t.lean = lean; t.slip = slip; }
    if (nosy && t.house && !looks) { looks = true; require('./to-mo.cjs')(t.house); }   // looks into everything before it does what has to be done
    e.step(1 / 30, []); clock += 1 / 30; const h = t.house;
    // Empty hands or not, in the order it happens; nothing flies out of empty ones.
    { const no = Explore.bare(t.v); if (clock > 0.2 && no !== hands[hands.length - 1]) hands.push(no); if (no && Math.round(clock * 30) % 60 === 0) { const had = rolls; e.useSkill(d.heroes[0], s.players.indexOf(d.heroes[0]), {}); assert.equal(rolls, had, 'a skill out of empty hands in part ' + part); } if (no) assert.ok(!s.bullets.some(b => d.heroes.includes(s.players[b.owner])), 'a shot out of empty hands in part ' + part); }
    for (const l of [t.v.line, t.v.ask, t.v.bark]) if (l && l.n > n) { n = l.n; words += l.text.split(/\s+/).length; seen.set(l.text, l.who); if (!quiet) log('      ' + l.who + (l.pic ? ' [' + l.pic + ']' : '') + ': ' + l.text + (l.options ? '  {' + l.options.map(o => o.t).join(' | ') + '}' : '')); }
    for (const q of t.v.pops) if (q.n > n) { n = q.n; words += q.text.split(/\s+/).length; seen.set(q.text, 'pop'); if (!quiet) log('      (' + q.text + ')'); }
    if (t.v.goal !== last) { last = t.v.goal; if (!quiet) log(Math.round(clock) + 's ▸ ' + last + ' — ' + t.v.why); }
    if (h) { const nx = h.next(), k = nx ? nx.q?.id || nx.D?.id || nx.room : ''; if (k !== aim) { if (!quiet) log(Math.round(clock) + 's   → ' + k + ' (' + h.room() + ')'); aim = k; since = clock; } if (t.v.ask) since = clock;   // asked once more, after a wrong answer and the fight it costs: slow, not stuck
      assert.ok(clock - since < 240, 'stuck at ' + k + ' in ' + h.room() + (h.lost ? ', no way there' : '') + ' busy ' + h.busy + ' lock ' + h.lock + ' ' + [...h.f].join()); }
    // What a hero does with their own hands (tale.js: run, grip): they went there first, and are free to walk again afterwards.
    d.heroes.forEach((p, i) => { if (!p.hop) from[i] = {x: p.x, y: p.y}; });
    for (const q of t.v.acts) { const i = d.heroes.indexOf(s.players[q.i]); deeds[q.k] ??= Math.round(Math.hypot(d.heroes[i].x - from[i].x, d.heroes[i].y - from[i].y)); }
    stood = !t.held && d.heroes.some(p => p.hop && p.hop.d >= 12) ? stood + 1 / 30 : 0; assert.ok(stood < 12, 'a hero is held fast for ' + Math.round(stood) + ' s in part ' + part + ', after "' + [...seen.keys()].pop() + '"');
    if (stop && stop(t, h, clock)) break;
  }
  if (!stop) assert.deepEqual(t.v.acts, [], 'hands still held at the end of part ' + part);
  return {e, t, d, clock, words, seen, deeds, hands};
}
// Every place where one may stop and come back: the bag as it is written then, and the rest of the part from there.
function cuts(part, crew) {
  const list = []; let last = ''; play(part, {crew, quiet: true, stop: (t, h) => { const k = h && [...h.f].sort().join(); if (k && k !== last && !h.busy) { last = k; list.push(JSON.parse(JSON.stringify(t.bag))); } }}); let n = 0;
  for (const bag of list) { const r = play(part, {crew, bag, quiet: true}); through(r, part, 'taken up again at ' + bag.x); n++; } return n;
}
const through = (r, part, what) => assert.ok(r.t.v.onto === part + 1 || part === 3 && r.t.s.dg.result === 'thang', 'part ' + part + ' ' + what + ' not through: ' + r.t.s.dg.result + ' ' + r.t.v.end);
// All three parts in one go, as the game does it: what is in the pocket of one part is what the next one starts with.
function whole(crew, lean) {
  let bag = {}, secs = 0; for (const part of [1, 2, 3]) { const r = play(part, {crew, lean, bag, quiet: true}); through(r, part, 'after the one before, ' + crew); assert.ok(r.clock > 60, 'part ' + part + ' is over as soon as it begins'); secs += r.clock; bag = Saga.clean(JSON.parse(JSON.stringify(r.t.bag))); } return secs;
}
module.exports = {start, play, within, cuts, beds, ok, log, HOUSE};
if (require.main === module) {
  if (!only || only === 'lien') { let secs = 0; for (const [crew, lean] of [[['red', 'green'], 0], [['green', 'red'], 1], [['red'], 2]]) secs += whole(crew, lean); ok('all three parts one after another, 3 times: ' + Math.round(secs / 3) + ' s each'); }
  for (const part of [1, 2, 3]) {
    if (only && +only !== part || only === 'lien' || !Tale.SCRIPTS['mo' + part]) continue; within(part);
    for (const crew of [['red', 'green'], ['green', 'red']]) for (const lean of [0, 1, 2]) {
      const r = play(part, {crew, lean, quiet: lean > 0 || crew[0] === 'green'}); through(r, part, crew[0] + ' ' + lean);
      // (part 2, what is done about Chị Thảo: the machine picks that one itself)
      assert.deepEqual(r.hands, {1: [true], 2: [true, false], 3: [false, true, false, true]}[part], 'part ' + part + ': what is in the hands');
      const did = {1: [['niu', 'cam', 'cao'], ['cao'], ['cao']], 2: [[], [], ['nam']], 3: [[], [], []]}[part][lean]; for (const k of did) assert.ok(k in r.deeds, 'part ' + part + ', ' + crew[0] + ', answer ' + lean + ': nobody is seen doing "' + k + '", only ' + JSON.stringify(r.deeds)); if (part === 1 && !lean) assert.ok(r.deeds.niu > 40, 'took hold of the coat without running up: ' + r.deeds.niu);
      ok('part ' + part + ', ' + crew[0] + ' leads, answer ' + lean + ': ' + Math.round(r.clock) + ' s, ' + r.words + ' words, hands ' + (Object.keys(r.deeds).join() || '-') + ', clues ' + (r.t.v.known || r.t.known || '') + ', ' + JSON.stringify({...r.t.bag, x: ''}).replace(/"m_\w+":1,?/g, ''));
    }
    { let secs = 0, n = 0; for (const crew of [['red', 'green'], ['green', 'red']]) for (const lean of [0, 1, 2]) { const r = play(part, {crew, lean, quiet: true, nosy: true, bag: part > 1 ? {giu: 1, x: 'i_kepcavat'} : {}}); through(r, part, crew[0] + ' looking into everything ' + lean); secs += r.clock; n++; } ok('part ' + part + ', looking into everything: ' + n + ' times through, ' + Math.round(secs / n) + ' s each'); }
    // With wrong answers, alone, and taken up again wherever one may have stopped.
    for (const k in beds) delete beds[k]; let secs = 0, n = 0; for (const crew of [['red'], ['green'], ['red', 'green'], ['green', 'red']]) for (const lean of [0, 1, 2]) { const r = play(part, {crew, lean, quiet: true, slip: 0.7}); through(r, part, crew + ' answering wrong ' + lean); secs += r.clock; n++; }
    ok('part ' + part + ', wrong answers, alone or two: ' + n + ' times through, ' + Math.round(secs / n) + ' s each, woke up again: ' + JSON.stringify(beds)); ok('part ' + part + ', taken up again at ' + cuts(part, ['red', 'green']) + ' places');
  }
}
