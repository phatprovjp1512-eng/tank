// Trains the bots: every pair of heroes (mirror pairs too) plays 1v1 rounds on random 15x9 mazes,
// half with 3 hearts and half with health + armor, and every bot learns from each round (see
// learnRound in dist/engine.js). After each batch it measures the learned bots against bots that
// play the default tactics (same hero pairs, nobody learning during the check) and prints the
// learned side's win rate: 50% means nothing learned yet.
//   node tests/train.cjs [batches] [games per pair per batch] [--fresh] [--write]
//   --fresh  start from the default tactics instead of what dist/engine.js already ships
//   --write  save what was learned into the TRAINED block of dist/engine.js
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');
const ENGINE = path.join(__dirname, '..', 'dist/engine.js');

// One round of a against b; returns 0 when a wins, 1 when b wins, -1 for a draw. With `yardstick`,
// b plays the default tactics. `swap` puts b in the first spawn.
function duel(a, b, hearts, opts, swap = false) {
  const o = {mode: 'quick', cols: 15, rows: 9, zone: false, speedMul: 1.16, roundTime: hearts ? 0 : 60, ...opts};
  if (hearts) o.hearts = 3;
  const roster = [{name: 'A', bot: true, tankId: a}, {name: 'B', bot: true, tankId: b, untrained: !!opts.yardstick}];
  if (swap) roster.reverse();
  const e = new Engine(roster, 1, 0, o);
  for (let f = 0; f < 60 * 150 && e.state.phase !== 'end' && e.state.phase !== 'round'; f++) e.step(1 / 60);
  const w = e.state.winner;
  return w < 0 ? -1 : swap ? 1 - w : w;
}

if (!isMainThread) {
  require(ENGINE);
  if (process.env.TWEAK) eval(process.env.TWEAK);  // e.g. TWEAK="Engine.LEARN.rate=0.5"
  const {memory, version, jobs, check} = workerData;
  Engine.loadBotMemory({version, memory});
  const out = [];
  for (const [a, b, hearts, swap] of jobs) {
    // Training: both bots learn. Check: a plays what it learned, b the defaults, nobody learns.
    out.push([a, b, hearts, check ? duel(a, b, hearts, {learn: false, yardstick: true}, swap) : duel(a, b, hearts, {}, swap)]);
  }
  parentPort.postMessage({out, memory: check ? null : Engine.botMemory().memory});
} else {
  require(ENGINE);
  const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), nums = args.filter(a => !a.startsWith('--')).map(Number);
  const batches = Number.isFinite(nums[0]) ? nums[0] : 10, perPair = nums[1] || 60;
  let {version, memory} = Engine.botMemory();
  if (flags.includes('--fresh')) memory = {};
  // Nam and Nữ share one memory ('red'), so only one of them trains.
  const heroes = [...new Set(Object.keys(Engine.SKILLS).map(Engine.learnerId))], threads = Math.max(1, Math.min(os.cpus().length, 8));
  const pairs = [];
  for (let i = 0; i < heroes.length; i++) for (let j = i; j < heroes.length; j++) pairs.push([heroes[i], heroes[j]]);
  const run = (slices, check) => Promise.all(slices.map(jobs => new Promise((done, fail) => {
    const w = new Worker(__filename, {workerData: {memory, version, jobs, check}});
    w.on('message', done);
    w.on('error', fail);
  })));
  // A pair always trains in the same worker, so workers never touch the same memory entry.
  const trainSlices = () => Array.from({length: threads}, (_, k) => pairs.filter((_, n) => n % threads === k)
    .flatMap(([a, b]) => Array.from({length: perPair}, (_, g) => [a, b, g % 4 < 2, g % 2 === 1])));
  const checkJobs = [];
  const perCheck = +process.env.CHECK || 24;  // games per ordered pair in each check
  for (const a of heroes) for (const b of heroes) for (let g = 0; g < perCheck; g++) checkJobs.push([a, b, g % 2 === 0, g % 4 < 2]);
  const check = async () => {
    const parts = await run(Array.from({length: threads}, (_, k) => checkJobs.filter((_, n) => n % threads === k)), true);
    const games = parts.flatMap(p => p.out), per = {};
    let won = 0;
    for (const [a, , , w] of games) {
      const score = w === 0 ? 1 : w === 1 ? 0 : 0.5;
      won += score;
      (per[a] ||= [0, 0])[0] += score; per[a][1]++;
    }
    return {all: won / games.length, per};
  };
  const pct = x => (100 * x).toFixed(0).padStart(3) + '%';
  (async () => {
    const started = Date.now();
    let c = await check();
    console.log(`learned vs default tactics (${checkJobs.length} games each check, 50% = no better)`);
    console.log('rounds/matchup  all  ' + heroes.map(h => h.slice(0, 6).padStart(7)).join(''));
    const line = rounds => console.log(String(rounds).padStart(14), ' ', pct(c.all), ' ' + heroes.map(h => '   ' + pct(c.per[h][0] / c.per[h][1])).join(''));
    line(0);
    for (let b = 1; b <= batches; b++) {
      const parts = await run(trainSlices(), false);
      // Each worker sends back the whole memory; keep only the entries of the pairs it trained.
      parts.forEach((part, k) => {
        for (const [x, y] of pairs.filter((_, n) => n % threads === k)) {
          for (const [hero, foe] of [[x, y], [y, x]]) {
            for (const mode of ['/t', '/m']) {
              const entry = part.memory[hero]?.[foe + mode];
              if (entry) (memory[hero] ||= {})[foe + mode] = entry;
            }
          }
        }
      });
      c = await check();
      line(b * perPair / 2);  // rounds each (hero, foe hero, mode) entry learned from
    }
    console.log(`done in ${((Date.now() - started) / 1000).toFixed(0)} s`);
    if (flags.includes('--write')) {
      const r = v => Math.round(v * 1000) / 1000;
      const body = heroes.map(hero => {
        const keys = Engine.TACTIC_KEYS[hero];
        const own = key => Engine.learnerId(key.split('/')[0]) === key.split('/')[0];  // no 'green/...' keys
        const entries = Object.keys(memory[hero] || {}).filter(own).sort().map(key => {
          const e = memory[hero][key];
          return `      '${key}': [${[Math.round(e.n), r(e.base), ...keys.map(k => r(e.x[k] ?? NaN))].join(', ')}]`;
        });
        return `    // ${hero}: [rounds, average score, ${keys.join(', ')}]\n    ${hero}: {\n${entries.join(',\n')}\n    }`;
      }).join(',\n');
      const src = fs.readFileSync(ENGINE, 'utf8');
      const begin = '  // BEGIN TRAINED\n', end = '  // END TRAINED\n';
      const from = src.indexOf(begin), to = src.indexOf(end);
      if (from < 0 || to < from) throw new Error('TRAINED markers not found');
      const old = /TRAINED_VERSION = (\d+)/.exec(src.slice(from, to));
      const block = `${begin}  const TRAINED_VERSION = ${(old ? +old[1] : 0) + 1};\n  const TRAINED = {\n${body}\n  };\n${end}`;
      fs.writeFileSync(ENGINE, src.slice(0, from) + block + src.slice(to + end.length));
      console.log('wrote the TRAINED block into dist/engine.js');
    }
  })();
}
