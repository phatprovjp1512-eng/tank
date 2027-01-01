// The escort of the liner Hải Âu (dist/tales.js, S.tau): a light story that must stay light.
//   node tests/tau.cjs     a few seconds, no browser
// The cake may be lost and the trip is still won; the Mate counts what is really left; whoever
// steals a strawberry is found out; both answers get home; nobody speaks longer than two short sentences.
'use strict';
const assert = require('assert'), path = require('path');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(path.join(__dirname, '../dist', f + '.js'));
const play = (seed, lean, each = () => {}) => {
  Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const e = new Engine(['red', 'hunter'].map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 1, 0, {mode: 'explore', trip: {quest: 'tau', part: 0, bag: {}}, learn: false, target: 1}), t = Tale.attach(e, 'tau', 0, {});
  t.auto = true; t.lean = lean; const said = []; let n = -1, clock = 0;
  for (; e.state.phase !== 'end' && clock < 600; clock += 1 / 30) {
    e.step(1 / 30, []); const cake = e.state.dg.trek.things.find(q => q.k === 'kem'), ward = e.state.dg.trek.wards.find(w => w.id === 'kem');
    each(e, t, cake, ward, said);
    for (const l of [t.v.line, t.v.ask, t.v.bark]) if (l && l.n > n) { n = l.n; said.push(l.text); assert.ok(l.text.length <= 125, 'too long: ' + l.text); }
    if (cake && ward?.alive && !cake.moved) assert.ok(cake.n >= 1 && cake.n <= 12, 'strawberries: ' + cake.n);
  }
  const cake = e.state.dg.trek.things.find(q => q.k === 'kem');
  return {e, t, said, cake, heard: s => said.some(q => q.includes(s)), clock};
};
const ok = m => console.log('ok   ' + m);
{ // Nobody lays a hand on it: all twelve. The two clues say the same two letters, and he comes for it himself.
  const r = play(3, 0, (e, t, cake, ward) => { if (ward) ward.hp = ward.max; });
  assert.deepEqual([r.e.state.dg.result, r.t.v.way, r.cake.n, r.cake.s], ['thang', 'tra', 12, 0]);
  for (const s of ['Người nhận sẽ tự tới lấy', 'Góc này ký C.N., chắc là tên chủ cũ', 'ghi đúng hai chữ: C.N.', 'trên bánh cũng C.N.', '…C.N. là Cá Nóc', 'Mừng sinh nhật con', 'Đủ mười hai trái', 'đứa nào làm nát vậy', 'Lính của ông.']) assert.ok(r.heard(s), 'never said: ' + s);
  assert.ok(r.t.v.extra.some(q => q.text === 'Bánh kem còn 12 trái dâu' && q.dong === 12));
  assert.ok(Math.hypot(r.cake.x - r.e.dungeon.pt.noc.x, r.cake.y - r.e.dungeon.pt.noc.y) < 400, 'the cake crosses the plank'); assert.ok(r.cake.lit, 'and its candle burns');
  ok('all twelve strawberries: the cake reaches the one it is for');
}
{ // Flat on its face: a joke, not a defeat. The other answer, the scarf.
  const r = play(5, 1, (e, t, cake, ward) => { if (ward && !ward.safe && ward.alive) e.dungeon.dent(ward, 99999); });
  assert.deepEqual([r.e.state.dg.result, r.t.v.way, r.cake.n, r.cake.s], ['thang', 'bat', 0, 2]);
  for (const s of ['Xẹp rồi. Thôi, vẫn ăn được', 'Sao nó xẹp vậy', 'Khăn này bà đan cho con à', 'Không còn trái dâu nào']) assert.ok(r.heard(s), 'never said: ' + s);
  assert.ok(r.t.v.extra.some(q => q.text.startsWith('Bánh xẹp') && q.dong === 1));
  ok('a flat cake loses strawberries, not the trip');
}
{ // One strawberry goes before the pirates come: the Mate notices at once and remembers at the end.
  let bitten = false;
  const r = play(8, 0, (e, t, cake, ward) => { if (ward) ward.hp = ward.max; const q = t.v.spots.find(o => o.act === 'Ăn vụng một trái dâu' && !o.done && !o.off); if (q && !bitten) { const p = e.state.players[0]; p.x = q.x; p.y = q.y; if (!(t.v.busy || []).some(b => b.i === 0)) t.use2(0); } if (cake?.n === 11) bitten = true; });
  assert.ok(bitten, 'the strawberry can be stolen'); assert.equal(r.cake.n, 11); assert.equal(r.e.state.dg.result, 'thang');
  assert.ok(r.heard('Mười một? Mới mất một trái') && r.heard('Mép ' + r.e.state.players[0].name + ' còn dính kem'), 'the thief is found out');
  ok('a stolen strawberry is noticed, twice');
}
console.log('Tàu Hải Âu passed');
