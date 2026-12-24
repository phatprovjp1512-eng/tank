// What stays after a run (dist/journey.js): pay, goals, unlocks, storage that may be broken.
const assert = require('node:assert/strict');
require('../dist/engine.js'); require('../dist/dungeon.js'); require('../dist/journey.js');
const J = globalThis.Journey, P = globalThis.DungeonPrep, B = globalThis.DungeonBosses;
const seeded = (s = 7) => () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
let serial = 1;
const run = (o = {}) => ({id: serial++, won: false, floor: 1, cleared: 3, tier: 0, secs: 200, deeds: [], saved: '', coins: 5, hero: 'red', kills: 20, saves: 0, falls: 1, meal: 'khong', boss: 'vua', ...o});

// A new player: three goals, nobody rescued, nothing open; the first trip brings a cage.
{
  const j = J.load(null);
  assert.equal(j.goals.length, 3); assert.deepEqual(j.goals.map(g => g.k), ['quai', 'phong', 'trum']);
  assert.deepEqual(J.trip(j).lost, ['bep', 'tho', 'thu']); assert.equal(J.trip(j).tier, 0);
  assert.equal(J.buy(j, 'mon', 'xoi'), false, 'no cook yet');
  assert.ok(J.mealOpen(j, 'khong') && !J.mealOpen(j, 'xoi'));
}
// Every run pays, a lost one too, and only once.
{
  const j = J.load(null), r = run({cleared: 4, saved: 'tho'}), bill = J.record(j, r, seeded());
  assert.ok(bill.total >= 10 && j.dong === bill.total && j.runs === 1 && j.wins === 0);
  assert.equal(J.record(j, r), null, 'the same run again'); assert.equal(j.runs, 1);
  assert.deepEqual(j.folk, ['tho']); assert.ok(bill.news.some(n => n.k === 'nguoi' && n.id === 'tho'));
  assert.equal(j.met.vua.seen, 1); assert.equal(j.met.vua.won, 0, 'met, not beaten');
  assert.equal(J.trip(j).bosses[0], 'lo', 'the other one next time');
  j.dong = 25; assert.ok(J.buy(j, 'do', 'den')); assert.equal(j.dong, 25 - J.DECOR.den.cost); assert.ok(!J.buy(j, 'do', 'den') && !J.buy(j, 'thu', 'vit') && !J.buy(j, 'tai', 'hoi') && !J.buy(j, 'do', 'constructor'));
}
// What an older save bought in the workshop is gone from the game: the coins come back, once, and Cô Thợ Rèn says so.
{
  const old = {...J.fresh(), dong: 10, folk: ['tho'], open: ['hoi', 'say', 'say', 'constructor', 7], goals: [{k: 'tai', at: 0}, {k: 'hop', at: 0}, {k: 'divat', at: 1}]}, j = J.load(JSON.stringify(old));
  assert.equal(j.dong, 10 + 20 + 35); assert.equal(j.open, undefined); assert.ok(j.told.includes('hoan'));
  assert.ok(j.goals.length === 3 && j.goals.every(g => J.GOALS[g.k]), 'three jobs that still exist');
  assert.equal(J.load(J.text(j)).dong, 65, 'only once'); assert.ok(!J.load(null).told.includes('hoan'));
}
// A won run opens the next level; medals pay the first time only; pets of bosses.
{
  const j = J.load(null), deeds = [['vua', 1 | 2, 40], ['cua', 1, 60], ['nghe', 1 | 16, 70]];
  const first = J.record(j, run({won: true, floor: 3, deeds, secs: 900}), seeded(3));
  assert.equal(j.tier, 1); assert.equal(j.lvl, 1); assert.equal(first.news.filter(n => n.k === 'chuong').length, 2);
  const second = J.record(j, run({won: true, floor: 3, deeds, secs: 800}), seeded(3));
  assert.equal(second.news.filter(n => n.k === 'chuong').length, 0); assert.ok(second.total < first.total); assert.equal(j.best.time, 800);
  assert.equal(j.tier, 1, 'won below your level: no new level');
  J.record(j, run({won: true, floor: 3, tier: 1, deeds, secs: 999}), seeded(3));
  assert.equal(j.tier, 2); assert.equal(j.best.tier, 1); assert.deepEqual(j.pets.sort(), ['nghecon', 'nhotcon']); assert.equal(j.met.vua.won, 3); assert.equal(j.met.vua.secs, 40);
  assert.ok(J.rank(j, 'red').k >= 2);
}
// Goals: progress is kept, finished ones pay and are replaced by another kind, one swap a run.
{
  const j = J.load(null), a = J.record(j, run({kills: 50}), seeded());
  assert.equal(a.goals[0].to, 50); assert.ok(!a.goals[0].done); assert.equal(j.goals[0].n, 50);
  const b = J.record(j, run({kills: 50}), seeded()); assert.ok(b.goals[0].done && b.paid.some(q => q.text.includes('Quét Hầm'))); assert.equal(j.done, 1);
  assert.equal(j.goals.length, 3); assert.ok(!j.goals.some(g => g.k === 'quai'), 'not the same one again');
  const k = j.goals[0].k; assert.ok(J.swap(j, k, seeded())); assert.ok(j.goals.length === 3 && !j.goals.some(g => g.k === k)); assert.ok(!J.swap(j, j.goals[0].k, seeded()), 'one swap a run');
  J.record(j, run(), seeded()); assert.equal(j.swaps, 1);
  j.goals = [{k: 'tuong', n: 0, p: 'hunter'}, {k: 'phong', n: 0}, {k: 'quai', n: 0}];
  J.record(j, run({hero: 'red'}), seeded()); assert.equal(j.goals.find(g => g.k === 'tuong').n, 0, 'another hero does not count');
  J.record(j, run({hero: 'hunter'}), seeded()); assert.equal(j.goals.find(g => g.k === 'tuong').n, 3);
}
// Every goal can be asked for and finished, whatever comes up over a thousand boards.
{
  const seen = new Set(), rnd = seeded(99), j = J.load(null); j.folk = ['bep', 'tho', 'thu']; j.tier = 1; j.best.floor = 3; j.runs = 5;
  for (let k = 0; k < 1500; k++) { j.goals = []; J.deal(j, [], rnd); assert.equal(new Set(j.goals.map(g => g.k)).size, 3); for (const g of j.goals) { seen.add(g.k); assert.ok(J.goalText(g).length < 90); } }
  assert.deepEqual([...seen].sort(), Object.keys(J.GOALS).sort());
  const best = run({won: true, floor: 3, cleared: 20, kills: 200, saves: 9, falls: 0, coins: 99, meal: 'xoi', tier: 1, hero: 'red', deeds: [['vua', 31, 30], ['cua', 31, 30], ['nghe', 31, 30]]});
  for (const [k, g] of Object.entries(J.GOALS)) assert.ok(g.add(best, j) > 0, k);
}
// Broken, old or edited storage never throws and never gives more than it says.
for (const bad of ['', '{', '[]', '7', 'null', '{"v":1}', '{"dong":-5,"tier":99,"lvl":50,"open":["manh","hoi","hoi","constructor","__proto__"],"goals":[{"k":"constructor"},{"k":"quai","n":1e9},{"k":"quai"},{"k":"tuong","p":"nobody"}],"met":{"vua":{"bits":999},"x":{}},"pets":["meo","toString"],"pet":"coc","meal":"xoi","best":7,"heroes":{"red":7},"last":"x","folk":["khach","tho"]}']) {
  const j = J.load(bad); assert.equal(j.goals.length, 3); assert.ok(j.dong >= 0 && j.tier <= 8 && j.lvl <= j.tier && j.goals.every(g => J.GOALS[g.k] && g.n < J.GOALS[g.k].need));
  assert.equal(j.open, undefined); assert.equal(j.meal, 'khong'); assert.equal(j.pet, ''); assert.deepEqual(J.load(J.text(j)), j, 'reading back what was written changes nothing');
  J.record(j, run({deeds: [['vua', 1, 20]]})); JSON.parse(J.text(j));
}
// A real match read off its last state, the trip accepted by the engine, meals included.
{
  const j = J.load(null); j.folk = ['bep']; j.open = ['hoi']; j.meal = 'xoi';
  const e = new Engine([{name: 'A', bot: true, tankId: 'red', color: 0, team: 'hero', meal: j.meal}], 3, 0, {mode: 'explore', learn: false, trip: J.trip(j)}), s = e.state;
  while (s.phase !== 'play') e.step(1 / 30);
  assert.equal(s.dg.folk || 'tho', 'tho'); s.dg.flags = 0;
  for (let k = 0; k < 30 * 40; k++) e.step(1 / 30);
  s.players[0].invuln = 0; for (let k = 0; k < 600 && s.phase !== 'end'; k++) { s.dg.flags = 0; s.players[0].hp = Math.min(s.players[0].hp, 1); s.players[0].armor = 0; e.damage(0, -1, 99); e.step(1 / 30); }
  assert.equal(s.phase, 'end');
  const r = J.read(s, 0, 'xoi'); assert.equal(r.hero, 'red'); assert.equal(r.won, false); assert.ok(r.falls >= 1 && r.floor === 1);
  assert.ok(J.record(j, r).total >= 0); assert.equal(j.runs, 1);
}
// The inn (dist/camp.js): every hero has a corner and a job, and from the door you can walk to a
// place where each counter, each person and each hero can be used, whatever has been bought.
{
  require('../dist/camp.js');
  const C = globalThis.Camp, R = 18, G = 8, W = Math.floor(C.W / G), H = Math.floor(C.H / G);
  assert.deepEqual([...C.HEROES].sort(), [...J.HEROES].sort(), 'a hero without a corner');
  for (const [id, p] of Object.entries(C.JOBS)) assert.ok(p.job && p.x > 30 && p.x < C.W - 30 && p.y > C.WALL + 20 && p.y < C.H - 14, id + ' stands outside');
  // Choosing: a tap on somebody's chest means that one, a tap on bare floor nobody.
  assert.deepEqual([...C.ORDER].sort(), [...C.HEROES].sort());
  for (const id of C.HEROES) { const p = C.JOBS[id]; for (const [dx, dy] of [[0, -28], [-14, -8], [14, -46]]) assert.equal(C.heroAt(p.x + dx, p.y + dy, 26), id, 'a finger on ' + id + ' finds somebody else'); assert.ok(new Set([0, 1, 2].map(k => C.say(J.load(null), id, k).text)).size === 3, id + ' has too little to say'); }
  assert.equal(C.heroAt(C.DOOR, 330, 26), '');
  const all = {folk: [...J.FOLK_IDS], decor: Object.keys(P.DECOR || J.DECOR)};
  for (const [name, o] of [['new', {}], ['home', {folk: all.folk}], ['full', all]]) {
    const j = Object.assign(J.load(null), o); C.decor = j.decor;
    const {walls} = C.map(globalThis.Engine.kit), free = new Uint8Array(W * H), seen = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = x * G + G / 2, py = y * G + G / 2; free[y * W + x] = walls.every(b => Math.hypot(px - Math.max(b.x, Math.min(b.x + b.w, px)), py - Math.max(b.y, Math.min(b.y + b.h, py))) >= R); }
    const go = [Math.floor(C.START[1] / G) * W + Math.floor(C.START[0] / G)]; assert.ok(free[go[0]], name + ': the door is blocked'); seen[go[0]] = 1;
    while (go.length) { const n = go.pop(); for (const d of [1, -1, W, -W]) if (free[n + d] && !seen[n + d]) { seen[n + d] = 1; go.push(n + d); } }
    for (const id of C.HEROES) { const [x, y] = C.out(id); assert.ok(seen[Math.floor(y / G) * W + Math.floor(x / G)], name + ': ' + id + ' steps out into a wall'); }
    for (const hero of ['red', 'knight']) {
      const list = C.spots(j, hero), cells = new Map();
      for (let n = 0; n < W * H; n++) if (seen[n]) { const q = C.near(list, n % W * G + G / 2, Math.floor(n / W) * G + G / 2); if (q) cells.set(q, (cells.get(q) || 0) + 1); }
      for (const q of list) assert.ok(cells.get(q) >= 12, name + ': no room to use ' + q.id + ' ' + (q.hero || q.boss || '') + ' (' + (cells.get(q) || 0) + ')');
      if (process.env.CELLS && hero === 'red') console.log(name, list.map(q => q.id + (q.hero ? ':' + q.hero : '') + ' ' + cells.get(q)).join(', '), '· shut in:', free.reduce((a, v, n) => a + (v && !seen[n] ? 1 : 0), 0));
    }
  }
  C.decor = [];
}
// A trip of the guild that is not the old dungeon: the hero and the goals count it, rooms and floors do not.
{
  const j = J.load(null), n = j.dong;
  let r = J.stroll(j, run({kills: 50, cleared: 9, floor: 3, tier: 4, deeds: [['vua', 9, 80]]}), seeded());
  assert.equal(j.runs, 1); assert.deepEqual([j.heroes.red.runs, j.heroes.red.boss, j.heroes.red.kills], [1, 1, 50]);
  assert.deepEqual([j.met.vua.won, j.met.vua.bits, j.met.vua.secs], [1, 9, 80]);
  assert.deepEqual(j.goals.map(g => [g.k, g.n]), [['quai', 50], ['phong', 0], ['trum', 1]]); assert.equal(j.best.floor, 0); assert.equal(j.tier, 0); assert.equal(r.paid.length, 0); assert.equal(j.dong, n);
  r = J.stroll(j, run({kills: 40, deeds: [['vua', 1, 0]]}), seeded()); assert.ok(r.goals[0].done && r.paid.some(q => q.text.includes('Quét Hầm'))); assert.ok(j.dong > n); assert.equal(j.met.vua.secs, 80, 'no time is not the best time'); assert.equal(j.goals.length, 3);
  assert.ok(r.news.some(q => q.k === 'danh') || J.stroll(j, run({deeds: [['vua', 1, 90]]}), seeded()).news.some(q => q.k === 'danh'), 'the title grows');
  assert.ok(j.pets.length || (J.stroll(j, run({deeds: [['vua', 1, 90]]}), seeded()), j.pets.includes('nhotcon')), 'the little one follows after three');
  // The island: nothing but who went.
  const k = j.runs; assert.equal(J.stroll(j, {hero: 'blade'}, seeded()).paid.length, 0); assert.equal(j.runs, k + 1); assert.equal(j.heroes.blade.runs, 1);
}
// Prices: a lost run opens something in at most a few runs; the whole inn is not a second job.
{
  const all = [...Object.values(P.MEALS), ...Object.values(J.PETS), ...Object.values(J.DECOR)].reduce((n, q) => n + (q.cost || 0), 0);
  let rnd = seeded(5), j = J.load(null), runs = 0; j.folk = ['bep', 'tho', 'thu'];
  while (runs < 400 && J.next(j)) { const won = rnd() < .35, n = won ? 3 : Math.floor(rnd() * 3); J.record(j, run({won, floor: Math.min(3, n + 1), cleared: 4 + n * 5, kills: 60 + n * 60, hero: J.HEROES[runs % 8], tier: Math.min(j.lvl, 2), deeds: B.FLOORS.slice(0, n).map(f => [f[Math.floor(rnd() * 2)], 1 + 2 * Math.floor(rnd() * 16), 60])}), rnd); runs++; for (let q; (q = J.next(j)) && q.cost <= j.dong;) assert.ok(J.buy(j, q.kind, q.id)); }
  assert.ok(runs >= 8 && runs <= 40, 'everything open after ' + runs + ' runs (' + all + ' Đồng Cổ)');
  console.log('Hành Trình: pay, goals, unlocks, storage, the way round the inn passed · everything (' + all + ' Đồng Cổ) is open after about ' + runs + ' runs');
}
