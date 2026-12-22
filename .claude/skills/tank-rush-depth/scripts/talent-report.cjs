// Which talents (Tài Lẻ) change a fight, and which are a wasted pick.
//
//   node .claude/skills/tank-rush-depth/scripts/talent-report.cjs [fights per hero] [options]
//
//   --with no,doc     the hero already has these: does a new pick work better with them?
//   --hero blade      one hero only (default: all of them, Nữ left out because she equals Nam)
//   --only no,gai     measure only these talents
//   --max             take each talent as often as allowed instead of once
//   --floor 2         which floor (default 3: on the first two the bots win nearly every fight)
//
// One bot hero, one closed fight room, the same seeds for every line, so two lines differ by the
// talent and by the chances that follow from it. Rows are sorted by the share of fights won. The
// bots are the engine's own: they do not play around a talent, so a talent that asks for a plan
// looks weaker here than it is. The first line says what chance alone can do; smaller differences
// mean nothing. Tay Buôn only pays coins, so its row shows the same thing: how far a talent that
// does nothing in a fight still moves.
'use strict';
const path = require('node:path'), {fork} = require('node:child_process'), os = require('node:os');
const args = process.argv.slice(2), flag = n => args.includes('--' + n), value = n => { const i = args.indexOf('--' + n); return i < 0 ? '' : args[i + 1] || ''; };
const root = path.resolve(__dirname, '../../../..');
require(path.join(root, 'dist/engine.js')); require(path.join(root, 'dist/dungeon.js'));
const D = globalThis.Dungeon, T = 64, CAP = 90;
const fights = Number(args.find((a, i) => /^\d+$/.test(a) && !String(args[i - 1]).startsWith('--'))) || 12, floor = Number(value('floor')) || 3;
const base = value('with').split(',').filter(Boolean), only = value('only').split(',').filter(Boolean);
const heroes = value('hero') ? value('hero').split(',') : ['red', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'];
for (const id of [...base, ...only]) if (!D.TALENTS[id]) { console.error('Không có Tài Lẻ "' + id + '". Có: ' + Object.keys(D.TALENTS).join(' ')); process.exit(1); }

// The same row of random numbers for the same seed.
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function fight(hero, perks, seed) {
  Math.random = seeded(seed);
  const e = new Engine([{name: 'Bot', bot: true, tankId: hero, color: 0, team: 'hero'}], 3, 0, {mode: 'explore', learn: false}), s = e.state, d = e.dungeon;
  d.offer = p => { p.pick = ''; };
  for (let k = 1; k < floor; k++) e.newRound();
  for (let k = 0; k < 900 && s.phase !== 'play'; k++) e.step(1 / 30, []);
  const p = s.players[0], room = d.rooms.find(r => r.k === 'fight');
  p.perks = [...perks]; p.pick = ''; d.hero[0].owed = 0; d.refit(p, 0); p.hp = p.maxHp; p.armor = p.maxArmor;
  // Everybody meets the same room, whatever chance did before.
  Math.random = seeded(seed + 7919);
  Object.assign(p, {x: (room.x0 + room.x1 + 1) / 2 * T, y: (room.y0 + room.y1 + 1) / 2 * T, vx: 0, vy: 0}); d.hero[0].prev = null;
  let hurt = 0, time = 0;
  const damage = e.damage;
  e.damage = function (i, by, amount, opts) { const q = s.players[i], was = q.hp + q.armor, r = damage.call(this, i, by, amount, opts); if (i === 0) hurt += Math.max(0, was - q.hp - q.armor); return r; };
  for (let k = 0; k < 6 && !d.fight; k++) e.step(1 / 30, []);
  if (!d.fight) return null;
  const up = () => p.alive || d.hero[0].second && d.count(p, 'lai');
  while (d.fight && up() && s.phase === 'play' && time < CAP) { e.step(1 / 30, []); time += 1 / 30; }
  return {won: p.alive && !d.fight, time, hurt};
}

if (process.argv[2] === '--worker') {
  process.on('message', job => { const out = []; for (const hero of job.heroes) for (let k = 0; k < job.fights; k++) out.push(fight(hero, job.perks, 1000 + k * 101)); process.send({id: job.id, out: out.filter(Boolean)}); });
} else {
  const party = Object.keys(D.TALENTS).filter(id => !D.TALENTS[id].party && (!only.length || only.includes(id)));
  const room = id => D.TALENTS[id].max - base.filter(q => q === id).length;
  const jobs = [{id: '', perks: base}, ...party.filter(id => room(id) > 0).map(id => ({id, perks: [...base, ...Array(flag('max') ? room(id) : 1).fill(id)]}))].map(j => ({...j, heroes, fights}));
  const rows = new Map(), queue = [...jobs], started = Date.now();
  const extra = ['--floor', String(floor)];
  let alive = 0;
  for (let k = 0; k < Math.min(os.cpus().length, jobs.length); k++) {
    const w = fork(__filename, ['--worker', ...extra]); alive++;
    const next = () => { const j = queue.shift(); if (j) w.send(j); else { w.disconnect(); if (!--alive) print(); } };
    w.on('message', m => { rows.set(m.id, m.out); next(); });
    w.on('exit', code => { if (code) { console.error('Một tiến trình đo bị lỗi.'); process.exit(1); } });
    next();
  }
  const mean = list => list.length ? list.reduce((a, b) => a + b, 0) / list.length : NaN;
  // Half the width of the 95 % band of a difference between two means of such a list.
  const band = list => { const m = mean(list); return 1.96 * Math.sqrt(2 * mean(list.map(v => (v - m) ** 2)) / list.length); };
  const print = () => {
    const zero = rows.get(''), won0 = mean(zero.map(r => +r.won)), time0 = mean(zero.filter(r => r.won).map(r => r.time)), hurt0 = mean(zero.map(r => r.hurt));
    const n = zero.length, noise = band(zero.map(r => +r.won)) * 100, noiseTime = band(zero.filter(r => r.won).map(r => r.time)) / time0, noiseHurt = band(zero.map(r => r.hurt)) / hurt0;
    console.log('Tầng ' + floor + ', một phòng, ' + n + ' trận mỗi dòng' + (base.length ? ', đã có sẵn: ' + base.map(id => D.TALENTS[id].name).join(', ') : '') + '. Số liệu của bot, không phải người.');
    console.log('Gốc'.padEnd(18) + 'thắng ' + (won0 * 100).toFixed(0) + '%   dọn phòng ' + time0.toFixed(1) + ' s   mất ' + hurt0.toFixed(0) + ' máu và giáp');
    if (zero.filter(r => r.won).length < 10) console.log('Quá ít trận thắng để so thời gian: tăng số trận hoặc chọn tầng thấp hơn.');
    console.log('May rủi'.padEnd(18) + 'thắng ±' + noise.toFixed(0) + ' điểm, thời gian ±' + (noiseTime * 100).toFixed(0) + '%, mất máu ±' + (noiseHurt * 100).toFixed(0) + '%: lệch ít hơn thế thì đừng kết luận');
    const list = [...rows].filter(([id]) => id).map(([id, out]) => ({id, won: mean(out.map(r => +r.won)) - won0, time: mean(out.filter(r => r.won).map(r => r.time)) / time0 - 1, hurt: mean(out.map(r => r.hurt)) / hurt0 - 1}));
    const sign = (v, k = 100) => (v > 0 ? '+' : '') + (v * k).toFixed(0);
    for (const r of list.sort((a, b) => b.won - a.won || a.time - b.time)) {
      const t = D.TALENTS[r.id], times = flag('max') && t.max > 1 ? ' x' + room(r.id) : '';
      console.log((t.name + times).padEnd(18) + ('thắng ' + sign(r.won) + ' điểm').padEnd(20) + ('thời gian ' + sign(r.time) + '%').padEnd(20) + ('mất máu ' + sign(r.hurt) + '%').padEnd(18) + (Math.abs(r.won * 100) < noise && Math.abs(r.time) < noiseTime && Math.abs(r.hurt) < noiseHurt ? 'không thấy khác' : ''));
    }
    console.log(((Date.now() - started) / 1000).toFixed(0) + ' giây');
  };
}
