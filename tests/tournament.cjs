// Round-robin bot tournament: every pair of heroes fights 1v1 duels on random 15x9 mazes,
// half in heart mode (3 hearts, like Bắn Nhanh) and half in health + armor mode (60 s rounds).
// One game = one round (first death wins; time out = draw). Bots play bots, not people.
// Bots play what they have learned so far (the TRAINED block in dist/engine.js) and learn
// nothing during the tournament, so every game is measured with the same bots.
//   node tests/tournament.cjs [games]                 default 1000 games, spread over all pairs
//   node tests/tournament.cjs 300 "Engine.CHARACTERS.blade.hp=100"   try a change without editing
// Prints each hero's win rate (draws count half) in both modes, and the matchup table.
'use strict';
const path = require('path');
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');

function playGames(jobs, tweak) {
  require(path.join(__dirname, '..', 'dist/engine.js'));
  if (tweak) eval(tweak);
  const out = [];
  for (const [a, b, hearts] of jobs) {
    const opts = {mode: 'quick', cols: 15, rows: 9, zone: false, speedMul: 1.16, roundTime: hearts ? 0 : 60, learn: false};
    if (hearts) opts.hearts = 3;
    const e = new Engine([a, b].map((t, i) => ({name: 'B' + i, bot: true, tankId: t})), 1, 0, opts);
    let f = 0;
    for (; f < 60 * 150 && e.state.phase !== 'end' && e.state.phase !== 'round'; f++) e.step(1 / 60);
    out.push([a, b, hearts, e.state.winner, f / 60]);
  }
  return out;
}

if (!isMainThread) {
  parentPort.postMessage(playGames(workerData.jobs, workerData.tweak));
} else {
  require(path.join(__dirname, '..', 'dist/engine.js'));
  const total = +process.argv[2] || 1000, tweak = process.argv[3] || '';
  const heroes = Object.keys(Engine.SKILLS);
  const pairs = [];
  for (let i = 0; i < heroes.length; i++) for (let j = i + 1; j < heroes.length; j++) pairs.push([heroes[i], heroes[j]]);
  const jobs = [];
  for (let n = 0; jobs.length < total; n++) {
    const [a, b] = pairs[n % pairs.length], round = Math.floor(n / pairs.length);
    // Swap spawn sides every other game, and alternate the two modes.
    jobs.push(round % 2 ? [b, a, round % 4 < 2] : [a, b, round % 4 < 2]);
  }
  const threads = Math.max(1, Math.min(os.cpus().length, 8));
  const slices = Array.from({length: threads}, (_, k) => jobs.filter((_, n) => n % threads === k));
  const started = Date.now();
  Promise.all(slices.map(slice => new Promise((done, fail) => {
    const w = new Worker(__filename, {workerData: {jobs: slice, tweak}});
    w.on('message', done);
    w.on('error', fail);
  }))).then(parts => {
    const games = parts.flat();
    const stat = {}, vs = {};
    for (const h of heroes) stat[h] = {hearts: [0, 0], health: [0, 0]};
    for (const [a, b, hearts, w] of games) {
      const mode = hearts ? 'hearts' : 'health';
      const sa = w === 0 ? 1 : w === 1 ? 0 : 0.5;
      stat[a][mode][0] += sa; stat[a][mode][1]++;
      stat[b][mode][0] += 1 - sa; stat[b][mode][1]++;
      (vs[a] ||= {})[b] ||= [0, 0]; (vs[b] ||= {})[a] ||= [0, 0];
      vs[a][b][0] += sa; vs[a][b][1]++;
      vs[b][a][0] += 1 - sa; vs[b][a][1]++;
    }
    const draws = games.filter(g => g[3] < 0).length;
    const avg = mode => { const g = games.filter(x => x[2] === mode); return (g.reduce((t, x) => t + x[4], 0) / (g.length || 1)).toFixed(0); };
    const pct = ([w, n]) => n ? (100 * w / n).toFixed(0).padStart(3) + '%' : '  - ';
    const rows = heroes.map(h => {
      const s = stat[h], all = [s.hearts[0] + s.health[0], s.hearts[1] + s.health[1]];
      return {h, all, s};
    }).sort((x, y) => y.all[0] / y.all[1] - x.all[0] / x.all[1]);
    console.log(`${games.length} games (${draws} draws, avg ${avg(true)} s with hearts, ${avg(false)} s with health) in ${((Date.now() - started) / 1000).toFixed(0)} s${tweak ? ' with ' + tweak : ''}`);
    console.log('hero       total  tim   máu   games');
    for (const {h, all, s} of rows) console.log(h.padEnd(10), pct(all), ' ', pct(s.hearts), pct(s.health), String(all[1]).padStart(6));
    console.log('\nwin rate of row vs column');
    console.log(''.padEnd(10) + heroes.map(h => h.slice(0, 6).padStart(7)).join(''));
    for (const a of heroes) console.log(a.padEnd(10) + heroes.map(b => a === b ? '      ·' : '   ' + pct(vs[a][b] || [0, 0])).join(''));
  });
}
