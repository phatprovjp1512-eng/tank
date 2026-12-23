// Hầm Ngục: what do the monsters die of? A fight where nearly everything dies of aimed blows is
// "keep away and shoot", however many talents there are. Run it before and after a change of the
// core of the fight.
//
//   node .claude/skills/tank-rush-identity/scripts/kill-source.cjs [runs] [--size 1-4] [--tier 0-8]
//
// Bots play, and bots never use a barrel on purpose, so compare two builds with each other; the
// numbers are not what people do. 20 runs of one hero take about 40 s, a party of four three times that.
'use strict';
const path = require('path'), dist = path.join(__dirname, '../../../../dist');
require(path.join(dist, 'engine.js')); require(path.join(dist, 'dungeon.js'));
const args = process.argv.slice(2), value = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : Number(args[i + 1]); };
const runs = /^\d+$/.test(args[0]) ? Number(args[0]) : 20, size = value('size', 1), tier = value('tier', 0);
const HEROES = ['red', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'], LIMIT = 1800;
const kills = {}, dealt = {}, rooms = [];
let dead = 0;
for (let r = 0; r < runs; r++) {
  const party = Array.from({length: size}, () => HEROES[Math.floor(Math.random() * HEROES.length)]);
  const e = new Engine(party.map((tankId, k) => ({name: 'Bot ' + k, bot: true, tankId, color: k, team: 'hero'})), 3, 0, {mode: 'explore', learn: false, trip: {tier}});
  const s = e.state, d = e.dungeon, boom = d.boom, damage = e.damage;
  let source = '';
  d.boom = function (...a) { const was = source; source = 'thùng, nổ'; try { return boom.apply(this, a); } finally { source = was; } };
  e.damage = function (i, by, amount, opts = {}) {
    const p = s.players[i], hp = p.hp, was = p.alive, out = damage.call(this, i, by, amount, opts);
    if (i >= size && was) {
      const k = source || (by < 0 ? 'chông' : opts.dot ? 'độc, lửa' : opts.auto || opts.shot?.auto ? 'đồ tự đánh' : 'đòn của tướng');
      dealt[k] = (dealt[k] || 0) + Math.max(0, hp - Math.max(0, p.hp));
      if (!p.alive || p.hp <= 0) { kills[k] = (kills[k] || 0) + 1; dead++; }
    }
    return out;
  };
  let t = 0, room = null, since = 0, before = 0;
  while (s.phase !== 'end' && t < LIMIT) {
    e.step(1 / 30, []); t += 1 / 30;
    if (d.fight !== room) { if (room?.k === 'fight') rooms.push([t - since, dead - before]); room = d.fight; since = t; before = dead; }
  }
}
const share = o => { const all = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / all * 100).toFixed(1) + '%').join(' | '); };
const mean = k => (rooms.reduce((a, b) => a + b[k], 0) / (rooms.length || 1)).toFixed(1);
console.log(size + ' tướng, ' + runs + ' lượt, ' + dead + ' quái chết');
console.log('  hạ vì:      ' + share(kills));
console.log('  sát thương: ' + share(dealt));
console.log('  phòng đánh thường: ' + mean(0) + ' giây, ' + mean(1) + ' quái (' + rooms.length + ' phòng)');
