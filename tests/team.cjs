// Đấu Đội bot test: 4v4 matches on the Đấu Đội map (GAME_MODES.team.opts in dist/app.js).
// Each team gets 4 different heroes drawn at random from the 7 of Hỗn Chiến (no Vòng Đao); the
// same hero can be on both teams. Bots play bots, not people. They play what they have learned
// (the TRAINED block in dist/engine.js) and learn nothing during the test.
//   node tests/team.cjs [games]                                default 1000 games
//   node tests/team.cjs 500 "Engine.CHARACTERS.blade.hp=140"   try a change without editing
//   HEROES=red,hunter,knight,blade,engineer node tests/team.cjs  pick the hero pool (4 or more)
//   DEFAULT=1 node tests/team.cjs                              every bot plays the default tactics
//   COLS=19 ROWS=11 GOAL=15 TIME=240 node tests/team.cjs       try another map size, goal or time
//   LAYOUT=1 node tests/team.cjs                               one map only (Engine.maps.TEAM_LAYOUTS), not a random one
// Prints how often a team with each hero wins (a hero in half the teams of an even field: 50%),
// its kills and deaths per match, and the match length, score and draws.
'use strict';
const path = require('path');
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');

const num = (key, fallback) => Number.isFinite(+process.env[key]) && process.env[key] !== undefined ? +process.env[key] : fallback;
// Same as GAME_MODES.team.opts in dist/app.js.
const OPTS = {mode: 'team', cols: num('COLS', 21), rows: num('ROWS', 11), roundTime: num('TIME', 240), goal: num('GOAL', 15), learn: false,
  layout: num('LAYOUT', undefined)};
const HEROES = (process.env.HEROES || 'red,green,hunter,engineer,blade,puppeteer,knight').split(',');

function playGames(count, tweak, untrained) {
  require(path.join(__dirname, '..', 'dist/engine.js'));
  if (tweak) eval(tweak);
  const out = [];
  const draw = () => [...HEROES].sort(() => Math.random() - 0.5).slice(0, 4);
  for (let g = 0; g < count; g++) {
    const teams = {A: draw(), B: draw()};
    const roster = ['A', 'B'].flatMap(team => teams[team].map((tankId, k) => ({name: team + k, bot: true, tankId, team, untrained})));
    const e = new Engine(roster, 1, 0, OPTS);
    let f = 0;
    for (; f < 60 * (OPTS.roundTime + 120) && e.state.phase !== 'end'; f++) e.step(1 / 60);
    const s = e.state, won = s.winner >= 0 ? s.players[s.winner].team : '';
    out.push({won, seconds: f / 60, score: [s.teamScore.A, s.teamScore.B], overtime: s.overtime,
      heroes: s.players.map(p => [p.tankId, p.team === won ? 1 : won ? 0 : 0.5, p.kills || 0, p.deaths || 0])});
  }
  return out;
}

if (!isMainThread) {
  parentPort.postMessage(playGames(workerData.count, workerData.tweak, workerData.untrained));
} else {
  const total = +process.argv[2] || 1000, tweak = process.argv[3] || '', untrained = !!process.env.DEFAULT;
  const threads = Math.max(1, Math.min(os.cpus().length, 8));
  const started = Date.now();
  Promise.all(Array.from({length: threads}, (_, k) => new Promise((done, fail) => {
    const count = Math.floor(total / threads) + (k < total % threads ? 1 : 0);
    const w = new Worker(__filename, {workerData: {count, tweak, untrained}});
    w.on('message', done);
    w.on('error', fail);
  }))).then(parts => {
    const games = parts.flat(), stat = {};
    for (const h of HEROES) stat[h] = {teams: 0, wins: 0, kills: 0, deaths: 0};
    let draws = 0, overtime = 0, seconds = 0, points = 0, margin = 0;
    for (const g of games) {
      seconds += g.seconds;
      points += g.score[0] + g.score[1];
      margin += Math.abs(g.score[0] - g.score[1]);
      if (!g.won) draws++;
      if (g.overtime) overtime++;
      for (const [h, result, kills, deaths] of g.heroes) {
        const st = stat[h];
        st.teams++;
        st.wins += result;
        st.kills += kills;
        st.deaths += deaths;
      }
    }
    const n = games.length;
    const extra = [tweak && 'with ' + tweak, untrained && 'default tactics', Number.isInteger(OPTS.layout) && 'map ' + OPTS.layout].filter(Boolean).join(', ');
    console.log(`${n} Đấu Đội matches on ${OPTS.cols}x${OPTS.rows}, first to ${OPTS.goal} in ${OPTS.roundTime} s ` +
      `(avg ${(seconds / n).toFixed(0)} s, ${(points / n).toFixed(1)} points, margin ${(margin / n).toFixed(1)}, ` +
      `${overtime} overtime, ${draws} draws) in ${((Date.now() - started) / 1000).toFixed(0)} s${extra ? ' ' + extra : ''}`);
    console.log('hero        team win  kills  deaths');
    const pct = x => (100 * x).toFixed(1).padStart(5) + '%';
    for (const h of [...HEROES].sort((a, b) => stat[b].wins / stat[b].teams - stat[a].wins / stat[a].teams)) {
      const st = stat[h];
      console.log(`${h.padEnd(10)}  ${pct(st.wins / st.teams)}   ${(st.kills / st.teams).toFixed(2).padStart(5)}  ${(st.deaths / st.teams).toFixed(2).padStart(5)}`);
    }
  });
}
