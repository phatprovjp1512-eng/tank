// What stands is walked round: the things of every trip, every room of the dungeon and every house have their foot in
// the walls, on the host and on a guest; what has been carried off blocks nobody; nobody ends up inside one.
//   node tests/do-vat.cjs            everything, about 40 seconds
//   node tests/do-vat.cjs dao:2 ham  these only
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
global.window = {addEventListener() {}, removeEventListener() {}};
for (const f of ['wire', 'network', 'engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require('../dist/' + f + '.js');
const Engine = global.Engine || window.Engine, T = 64, R = 17;
const only = process.argv.slice(2), dice = n => { let t = n; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };

// ---- A new thing has to be one or the other: it stands (Dungeon.STANDS) or one may walk over it (here, and why)
const FLAT = {
  bap: 'maize: one pushes through it', sen: 'lotus leaves on water', toi: 'a path of stones', lua: 'a small fire, it burns (ward)', to: 'a nest in a tree', caubien: 'planks on water', thanhroi: 'planks on the ground', giaytim: 'a sheet of paper', than: 'coal to pick up',
  khoa: 'a lock on a wall', bay: 'a snare on the ground', giot: 'a drop to pick up', luoi: 'a net on the ground', tra: 'a cup to pick up', napsan: 'a hatch in the floor', thuyen: 'a boat on the water', vach: 'a line on the ground', cua: 'a door: its wall is a door (k d)', buonglai: 'the inside of the cockpit, its walls are blocks',
  chaucay: 'hangs', hoi: 'steam', rao: 'a fence: it stops monsters only, on purpose', phong: 'a room drawn over the ground', nha: 'a house: its wall is a block (k h)', xe: 'the cart: its ward pushes people out (hull)', kem: 'the cake: its ward is solid (hard)', giuong: 'a bed one lies down in: its own rule', gamgiuong: 'under a bed: its own rule', ghe: 'a seat one sits down in', thungno: 'a barrel: its wall is a prop (k p)', xeday: '', vali: '', kienhang: '', hopden: 'to pick up'
};
const src = ['tales', 'tales-light', 'hunts', 'flight', 'landing', 'saga', 'trek', 'bus', 'ward', 'wharf', 'duo'].filter(f => fs.existsSync(path.join(__dirname, '../dist', f + '.js'))).map(f => fs.readFileSync(path.join(__dirname, '../dist', f + '.js'), 'utf8')).join('\n');
const kinds = new Set([...src.matchAll(/\bd\.thing\('([a-z0-9]+)'/g), ...src.matchAll(/things\.push\(\{k: '([a-z0-9]+)'/g)].map(m => m[1]));
for (const k of kinds) assert(Dungeon.STANDS[k] || k in FLAT, 'the thing “' + k + '” is new: give it a foot (Dungeon.STANDS) or say in this test why one walks over it');
assert(kinds.size > 30, 'the things are found in the code');

// ---- One look at a running game
const near = (p, w) => Math.hypot(p.x - Math.max(w.x, Math.min(p.x, w.x + w.w)), p.y - Math.max(w.y, Math.min(p.y, w.y + w.h)));
function look(s, where, deep) {
  const W = s.walls, feet = W.filter(w => w.k === 't' && w.x > -1000), want = [];
  for (const q of Dungeon.standing(s)) for (const [x, y, w, h] of Dungeon.feet(q)) {
    want.push(q.k);
    assert(feet.some(f => Math.abs(f.x - q.x - x) <= 1 && Math.abs(f.y - q.y - y) <= 1 && f.w === w && f.h === h), where + ': “' + q.k + '” at ' + Math.round(q.x) + ',' + Math.round(q.y) + ' has no wall under it');
  }
  assert.equal(feet.length, want.length, where + ': a wall stands where nothing is');
  for (const p of s.players) if (p.alive && !p.away && p.team === 'hero' && !(p.air > 0) && !p.hidden) for (const w of feet) { const g = near(p, w); if (g < R - 5) deep.set(p, (deep.get(p) || 0) + 1); else if (deep.get(p)) deep.set(p, Math.max(0, deep.get(p) - 1)); }
  return feet.length;
}
// What a guest builds from the walls that come over the wire.
function guest(s, where) {
  const g = JSON.parse(JSON.stringify({walls: s.walls.filter(w => w.k !== 't'), terrain: s.terrain, worldW: s.worldW, worldH: s.worldH, plan: s.plan, dg: {...s.dg, trek: s.dg?.trek && {things: s.dg.trek.things.map(q => ({k: q.k, x: q.x, y: q.y, n: q.n, cut: q.cut}))}}, tale: s.tale && {things: s.tale.things}, chests: s.chests, shop: s.shop}));
  if (!g.plan) return;
  Engine.kit.indexWalls(g.walls, g.worldW, g.worldH); Dungeon.settle(g);
  const list = S => S.walls.filter(w => w.k === 't' && w.x > -1000).map(w => [w.x, w.y, w.w, w.h].join()).sort();
  assert.deepEqual(list(g), list(s), where + ': a guest walks round the same things');
}

// ---- The lands
const said = [], tick = Date.now(), wanted = id => !only.length || only.some(o => o.split(':')[0] === id);
const LANDS = [];
for (const q of [...new Set(['dao', 'mo', ...Quests.LIST.map(q => q.id)])]) if (q !== 'ham') for (let part = 0; part < (Quests.get(q).parts?.length || 1); part++) LANDS.push([q, part]);
function land(id, part) {
  dice(31 + part); const where = id + ':' + part, deep = new Map();
  const e = new Engine(['red', 'hunter', 'engineer', 'knight'].map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k % 4})), 1, 0, {mode: 'explore', trip: {quest: id, part, bag: {}}, learn: false, target: 1}), s = e.state;
  const t = Tale.attach(e, id, part, {}); if (t) t.auto = true;
  let most = 0, sent = '';
  for (let k = 0; k < 30 * 220 && s.phase !== 'end' && s.phase !== 'over'; k++) {
    for (const h of s.players) if (h.team === 'hero') h.invuln = Math.max(h.invuln || 0, 0.1);
    e.step(1 / 30, []);
    if (k % 15 || s.phase !== 'play') continue;   // before that nobody moves
    const key = s.walls._stand || ''; if (key !== sent) { sent = key; guest(s, where); }
    // What was put down in this very step gets its wall at the start of the next.
    try { most = Math.max(most, look(s, where, deep)); } catch { e.step(1 / 30, []); most = Math.max(most, look(s, where, deep)); }
  }
  for (const [p, n] of deep) assert(n < 6, where + ': ' + p.name + ' stands inside a thing at ' + Math.round(p.x) + ',' + Math.round(p.y));
  said.push(where + ' ' + most);
}
const jobs = LANDS.filter(([id, part]) => !only.length || only.includes(id) || only.includes(id + ':' + part));
for (const [id, part] of jobs) land(id, part);

// ---- The dungeon: every floor, what stands in the rooms, and a stall is bought at from in front of it
// Bots play a floor: no frame leaves the host with a chest or a stall that has no wall yet (the guests would have one).
if (wanted('ham')) for (let n = 0, came = 0; n < 3; n++) {
  dice(900 + n); const e = new Engine(['red', 'hunter', 'engineer', 'knight'].map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k})), 3, 0, {mode: 'explore', trip: {}, learn: false}), s = e.state; let was = s.chests.length;
  for (let k = 0; k < 30 * 150 && s.phase !== 'end' && s.round < 2; k++) { for (const h of s.players) if (h.team === 'hero') h.invuln = .1; e.step(1 / 30, []); if (s.phase === 'play') assert(!Dungeon.settle(s), 'Hầm Ngục, step ' + k + ': something stands there without a wall'); if (s.chests.length > was) came++; was = s.chests.length; }
  if (n === 2) assert(came > 2, 'chests came out while they played: ' + came);
}
if (wanted('ham')) for (let n = 0; n < 12; n++) {
  dice(700 + n);
  const e = new Engine([{name: 'A', tankId: 'red', team: 'hero', color: 1}, {name: 'B', tankId: 'knight', team: 'hero', color: 2}], 3, 0, {mode: 'explore', trip: {}, learn: false}), s = e.state, d = e.dungeon, where = 'Hầm Ngục ' + n;
  for (let k = 0; k < n % 3; k++) e.newRound();
  for (let k = 0; k < 120 && s.phase !== 'play'; k++) e.step(1 / 30, []);
  e.step(1 / 30, []); const deep = new Map(), most = look(s, where, deep); guest(s, where);
  assert(most >= 8, where + ': the rooms are furnished');
  // Every chest and stall can be reached: one walks at it from four sides and gets near enough from one.
  for (const q of [...s.chests, ...s.shop]) {
    const [x, y, w, h] = Dungeon.feet({k: s.chests.includes(q) ? 'ruongxu' : Dungeon.GOODS[q.id].event ? q.id : 'quay'})[0], box = {x: q.x + x, y: q.y + y, w, h};
    const ways = [[q.x, box.y + h + R + 2], [q.x, box.y - R - 2], [box.x - R - 2, box.y + h / 2], [box.x + w + R + 2, box.y + h / 2]].filter(([a, b]) => !s.walls.some(o => near({x: a, y: b}, o) < R));
    assert(ways.length, where + ': one can stand beside ' + (q.id || 'the chest'));
    // And the computer finds the way there: following `waypoint` from all round it ends up leaning on the thing.
    const r = d.rooms.find(r => q.x > r.x0 * T && q.x < (r.x1 + 1) * T && q.y > r.y0 * T && q.y < (r.y1 + 1) * T);
    for (const [u, v] of [[.5, .85], [.5, .15], [.15, .5], [.85, .5], [.2, .8]]) {
      const p = {x: (r.x0 + (r.x1 + 1 - r.x0) * u) * T, y: (r.y0 + (r.y1 + 1 - r.y0) * v) * T}; Engine.kit.separateFromWalls(p, s.walls);
      let t = 0;
      for (; t < 400 && near(p, box) > R + 6; t++) { const o = Engine.kit.waypoint(e, p, q), a = Math.atan2(o.y - p.y, o.x - p.x), g = Math.min(6, Math.hypot(o.x - p.x, o.y - p.y)); p.x += Math.cos(a) * g; p.y += Math.sin(a) * g; Engine.kit.separateFromWalls(p, s.walls); }
      assert(t < 400, where + ': the way to ' + (q.id || 'the chest') + ' stops ' + Math.round(near(p, box)) + ' px short of it');
    }
  }
  const chest = s.chests.find(c => c.k !== 'gia'), walls = s.walls.length;
  if (chest) { const k = s.chests.indexOf(chest); s.chests.splice(k, 1); e.step(1 / 30, []); look(s, where + ' (a chest gone)', deep); assert.equal(s.walls.length, walls, 'a thing that has gone leaves its place in the list'); s.chests.splice(k, 0, chest); e.step(1 / 30, []); look(s, where + ' (and back)', deep); }
  // Somebody walking straight at a brazier goes no further than its rim.
  const thing = s.walls.find(o => o.k === 't' && o.x > 0), p = s.players[0];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const from = {x: thing.x + thing.w / 2 - dx * 90, y: thing.y + thing.h / 2 - dy * 90}, tr = Engine.kit.trace(s.walls, from, dx * 180, dy * 180, R); assert(tr.fraction < 1, where + ': nobody walks through it'); }
}

// (named here: what lies flat, hangs on a wall or over one's head, is part of a door or is handled by the story)
// ---- The houses: every piece of furniture has its box (explore.js: FOOT) or is named here; where one stands for it is free
const LOW = new Set(`0 1 2 3 bacthem0 bacuot bangxe bantruc bialuat bongchu bongvach canhtau canhxe chaitrua chanlo chiaroi chieugac chieumung chuongban chuongnho cuacuon6 cuada cualuoi cuaquan cuasan cuasau cuaxe cuonso datbang dau daugiay daychuong dayrem denbang dendo dentoa denxe dep diabanh diemuot donghotd dongrom dotrenban duoiden gamgiuong ghexetruoc giaydat giayghe giengtroi goibang guocdep hoa hocda hopcc hopcom hopdien khoptoa kinhtruoc loben loctoc loethep manten2 mausap2 mepr miengham mocdung namsan neon nguoi nhiptho obanh ongthong phieu sangcuoi saodung soky tayvin thachmon thangsat tmdung ungmon vachson vachtruot vancau vangoi vetbun vetkeo vetkhoi vetluot`.split(' '));
if (!only.length || only.includes('nha')) for (const H of Object.values(Explore.HOUSES)) {
  const loose = new Set(), inside = [];
  for (const r of Object.values(H.rooms)) for (const q of r.things) {
    if (!q.wall && !q.rect && !LOW.has(String(q.k))) loose.add(q.k);
    if (!q.act && !q.hide || q.wall) continue;
    for (const o of H.solids) if (o !== q && o.room === q.room && !o.if && !q.if && (o.lay ?? 2) === (q.lay ?? 2) && o.d !== false && o.n !== false && near({x: q.sx, y: q.sy}, o.rect) < 6) inside.push(q.id + ' in ' + o.id);
  }
  if (process.env.LIST) console.log(H.id, [...loose].join(' '), '|', inside.join(', '));
  else { assert.equal([...loose].join(' '), '', H.id + ': furniture without a box (explore.js: FOOT, or the list in this test)'); assert.equal(inside.join(', '), '', H.id + ': one would have to stand inside something'); }
}
console.log('Đồ vật: everything that stands is walked round' + (said.length ? ' (' + said.length + ' lands, ' + Math.round((Date.now() - tick) / 1000) + ' s)' : ''));
if (process.env.SHOW) console.log(said.join(' | '));
process.exit(0);
