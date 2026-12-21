// Trains the bots: every pair of heroes (mirror pairs too) plays 1v1 rounds on random 15x9 mazes,
// half with 3 hearts and half with health + armor, and every bot learns from each round (see
// learnRound in dist/engine.js). After each batch it measures the learned bots against bots that
// play the default tactics (same hero pairs, nobody learning during the check) and prints the
// learned side's win rate: 50% means nothing learned yet.
//   node tests/train.cjs [batches] [games per pair per batch] [--fresh] [--write]
//   --fresh  start from the default tactics instead of what dist/engine.js already ships
//   --write  save what was learned into the TRAINED block of dist/engine.js
// With --brawl it trains crowd fights instead (the 'all/f' memory): 7-hero Hỗn Chiến rounds, every
// bot learning; the second number is then games per batch. The check plays Hỗn Chiến rounds where
// each bot is randomly learned or default and prints both win rates (1 in 7 = 14%).
//   node tests/train.cjs [batches] [games per batch] --brawl [--fresh] [--write]
// With --team it trains Đấu Đội instead (the 'all/g' memory): 4v4 matches, each team 4 different
// heroes of those 7, every bot learning. The check pits a learned team against a default team and
// prints the learned team's win rate (50% = no better), overall and for teams with each hero.
//   node tests/train.cjs [batches] [games per batch] --team [--fresh] [--write]
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');
// ENGINE=path trains (and with --write writes into) another copy of the engine.
const ENGINE = process.env.ENGINE ? path.resolve(process.env.ENGINE) : path.join(__dirname, '..', 'dist/engine.js');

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

// Hỗn Chiến (same map as GAME_MODES.brawl in dist/app.js), one round. `yardstick[i]`: hero i plays
// the default tactics. Returns the winner's index in `heroes`, or -1.
const BRAWL = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight'];
function brawl(heroes, opts, yardstick = []) {
  const o = {mode: 'brawl', cols: 25, rows: 15, zone: true, roundTime: 180, ...opts};
  const e = new Engine(heroes.map((tankId, i) => ({name: 'B' + i, bot: true, tankId, untrained: !!yardstick[i]})), 1, 0, o);
  for (let f = 0; f < 60 * 240 && e.state.phase !== 'end' && e.state.phase !== 'round'; f++) e.step(1 / 60);
  return e.state.winner;
}
const shuffled = list => [...list].sort(() => Math.random() - 0.5);

// Đấu Đội (same map as GAME_MODES.team in dist/app.js), one match. With `yardstick` set to 'A' or
// 'B', that team plays the default tactics. Returns the winning team ('A', 'B') or '' for a draw.
function team(a, b, opts, yardstick = '') {
  const o = {mode: 'team', cols: 21, rows: 11, roundTime: 240, goal: 15, ...opts};
  const roster = [...a.map(tankId => ({tankId, team: 'A'})), ...b.map(tankId => ({tankId, team: 'B'}))]
    .map((r, i) => ({...r, name: 'T' + i, bot: true, untrained: r.team === yardstick}));
  const e = new Engine(roster, 1, 0, o);
  for (let f = 0; f < 60 * 400 && e.state.phase !== 'end'; f++) e.step(1 / 60);
  return e.state.winner >= 0 ? e.state.players[e.state.winner].team : '';
}

if (!isMainThread) {
  require(ENGINE);
  if (process.env.TWEAK) eval(process.env.TWEAK);  // e.g. TWEAK="Engine.LEARN.rate=0.5"
  const {memory, version, jobs, check, crowd, squad} = workerData;
  Engine.loadBotMemory({version, memory});
  const out = [];
  if (squad) {
    for (let g = 0; g < jobs; g++) {
      const a = shuffled(BRAWL).slice(0, 4), b = shuffled(BRAWL).slice(0, 4);
      if (!check) { team(a, b, {}); continue; }
      // Check: one team plays the defaults, the other what it learned; nobody learns.
      const plain = Math.random() < 0.5 ? 'A' : 'B', w = team(a, b, {learn: false}, plain);
      for (const [side, list] of [['A', a], ['B', b]]) {
        for (const h of list) out.push([h, side !== plain, w === side ? 1 : w ? 0 : 0.5]);
      }
    }
    parentPort.postMessage({out, memory: check ? null : Engine.botMemory().memory});
    return;
  }
  if (crowd) {
    for (let g = 0; g < jobs; g++) {
      const heroes = shuffled(BRAWL);
      if (!check) { brawl(heroes, {}); continue; }
      // Check: about half the bots play the defaults; nobody learns.
      const yardstick = heroes.map(() => Math.random() < 0.5), w = brawl(heroes, {learn: false}, yardstick);
      heroes.forEach((h, i) => out.push([h, !yardstick[i], w === i]));
    }
    parentPort.postMessage({out, memory: check ? null : Engine.botMemory().memory});
    return;
  }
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
  const squad = flags.includes('--team'), crowd = squad || flags.includes('--brawl');
  const groupKey = squad ? 'all/g' : 'all/f';
  if (flags.includes('--fresh')) {
    if (!crowd) memory = {};
    else for (const hero in memory) delete memory[hero][groupKey];  // forget crowd fights or Đấu Đội only
  }
  // Nam and Nữ share one memory ('red'), so only one of them trains.
  const heroes = [...new Set(Object.keys(Engine.SKILLS).map(Engine.learnerId))], threads = Math.max(1, Math.min(os.cpus().length, 8));
  const pairs = [];
  for (let i = 0; i < heroes.length; i++) for (let j = i; j < heroes.length; j++) pairs.push([heroes[i], heroes[j]]);
  const run = (slices, check) => Promise.all(slices.map(jobs => new Promise((done, fail) => {
    const w = new Worker(__filename, {workerData: {memory, version, jobs, check, crowd, squad}});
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
  const write = () => {
    if (!flags.includes('--write')) return;
    const r = v => Math.round(v * 1000) / 1000;
    const body = heroes.map(hero => {
      const keys = Engine.TACTIC_KEYS[hero];
      const own = key => Engine.learnerId(key.split('/')[0]) === key.split('/')[0];  // no 'green/...' keys
      const entries = Object.keys(memory[hero] || {}).filter(own).sort().map(key => {
        const e = memory[hero][key];
        const xs = keys.map(k => r(e.x[k] ?? NaN));
        while (xs.length && Number.isNaN(xs[xs.length - 1])) xs.pop();  // a duel never learns 'crowd'
        return `      '${key}': [${[Math.round(e.n), r(e.base), ...xs].join(', ')}]`;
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
  };
  if (crowd) {
    // Crowd fights (Đấu Đội): every worker plays whole Hỗn Chiến rounds (4v4 matches), so all of
    // them change every hero's 'all/f' ('all/g') entry. Each starts from the same memory; their
    // changes are added together.
    const perBatch = nums[1] || (squad ? 160 : 400), perCheck = +process.env.CHECK || (squad ? 240 : 400);
    const split = count => Array.from({length: threads}, (_, k) => Math.floor(count / threads) + (k < count % threads ? 1 : 0));
    const checkCrowd = async () => {
      const rows = (await run(split(perCheck), true)).flatMap(p => p.out), per = {};
      for (const [h, learned, won] of rows) {
        const st = per[h] ||= {learned: [0, 0], plain: [0, 0]};
        const side = learned ? st.learned : st.plain;
        side[0] += won; side[1]++;
      }
      const sum = side => BRAWL.reduce((t, h) => [t[0] + per[h][side][0], t[1] + per[h][side][1]], [0, 0]);
      return {per, learned: sum('learned'), plain: sum('plain')};
    };
    (async () => {
      const started = Date.now();
      const rate = ([w, n]) => pct(n ? w / n : 0);
      console.log(squad ? `Đấu Đội: win rate of learned / default teams (${perCheck} matches each check, 50% = no better)` :
        `Hỗn Chiến: win rate of learned / default bots (${perCheck} rounds each check, 1 in 7 = 14%)`);
      console.log((squad ? 'matches learned' : 'rounds learned ') + '    all      ' + BRAWL.map(h => h.slice(0, 7).padStart(11)).join(''));
      const line = async learned => {
        const c = await checkCrowd();
        console.log(String(learned).padStart(14), ' ', rate(c.learned) + '/' + rate(c.plain).trim(), ' ' +
          BRAWL.map(h => (rate(c.per[h].learned) + '/' + rate(c.per[h].plain).trim()).padStart(11)).join(''));
      };
      await line(Math.round(memory.red?.[groupKey]?.n || 0));
      for (let b = 1; b <= batches; b++) {
        const before = JSON.parse(JSON.stringify(memory)), parts = await run(split(perBatch), false);
        for (const hero of heroes) {
          const old = before[hero]?.[groupKey] || {n: 0, base: 0.5, x: {}};
          const news = parts.map(p => p.memory[hero]?.[groupKey]).filter(Boolean);
          if (!news.length) continue;
          const entry = {n: old.n, base: old.base, x: {...old.x}};
          for (const e of news) {
            entry.n += e.n - old.n;
            entry.base += (e.base - old.base) / news.length;
            for (const k in e.x) entry.x[k] = Math.min(1, Math.max(0, (entry.x[k] ?? e.x[k]) + e.x[k] - (old.x[k] ?? e.x[k])));
          }
          (memory[hero] ||= {})[groupKey] = entry;
        }
        await line(Math.round(memory.red?.[groupKey]?.n || 0));
      }
      console.log(`done in ${((Date.now() - started) / 1000).toFixed(0)} s`);
      write();
    })();
    return;
  }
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
    write();
  })();
}
