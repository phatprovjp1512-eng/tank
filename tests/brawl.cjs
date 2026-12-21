// Hỗn Chiến bot test: 7 bots, one of each hero but Vòng Đao, fight free-for-all rounds on the
// Hỗn Chiến map (25x15 maze, health + armor, small storm). One game = one round; the last hero
// standing wins it. Bots play bots, not people. They play what they have learned (the TRAINED
// block in dist/engine.js) and learn nothing during the test, so every game uses the same bots.
//   node tests/brawl.cjs [games]                       default 1000 games
//   node tests/brawl.cjs 500 "Engine.CHARACTERS.blade.hp=140"   try a change without editing
//   HEROES=red,hunter,chakram node tests/brawl.cjs     pick the heroes (default: the 7 of Hỗn Chiến)
//   DEFAULT=1 node tests/brawl.cjs                     every bot plays the default tactics
// Prints each hero's win rate (1 in 7 = 14%), how often it finishes in the top 3, its average
// place (1 = winner, 7 = first to fall) and kills per round.
'use strict';
const path = require('path');
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');

// Same as GAME_MODES.brawl.opts in dist/app.js (target 1: one round per game).
const OPTS = {mode: 'brawl', cols: 25, rows: 15, zone: true, roundTime: 180, learn: false};
const HEROES = (process.env.HEROES || 'red,green,hunter,engineer,blade,puppeteer,knight').split(',');

function playGames(count, tweak, untrained) {
  require(path.join(__dirname, '..', 'dist/engine.js'));
  if (tweak) eval(tweak);
  const out = [];
  for (let g = 0; g < count; g++) {
    const order = [...HEROES].sort(() => Math.random() - 0.5);  // spawn spots go by roster order
    const e = new Engine(order.map((tankId, i) => ({name: 'B' + i, bot: true, tankId, untrained})), 1, 0, OPTS);
    const fell = [];
    let f = 0;
    for (; f < 60 * 240 && e.state.phase !== 'end' && e.state.phase !== 'round'; f++) {
      e.step(1 / 60);
      e.state.players.forEach((p, i) => { if (!p.alive && !fell.includes(i)) fell.push(i); });
    }
    const s = e.state;
    // Place: the winner is 1st, the first to fall is last. Heroes still up at a time out share 1st.
    const place = s.players.map((p, i) => fell.includes(i) ? order.length - fell.indexOf(i) : 1);
    out.push({winner: s.winner >= 0 ? order[s.winner] : null, seconds: f / 60,
      heroes: order.map((h, i) => [h, place[i], s.players[i].kills || 0])});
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
    for (const h of HEROES) stat[h] = {games: 0, wins: 0, top3: 0, place: 0, kills: 0};
    let draws = 0, seconds = 0;
    for (const g of games) {
      seconds += g.seconds;
      if (!g.winner) draws++;
      for (const [h, place, kills] of g.heroes) {
        const st = stat[h];
        st.games++;
        st.wins += g.winner === h ? 1 : 0;
        st.top3 += place <= 3 ? 1 : 0;
        st.place += place;
        st.kills += kills;
      }
    }
    const extra = [tweak && 'with ' + tweak, untrained && 'default tactics'].filter(Boolean).join(', ');
    console.log(`${games.length} Hỗn Chiến rounds, ${HEROES.length} heroes (${draws} draws, avg ${(seconds / games.length).toFixed(0)} s) ` +
      `in ${((Date.now() - started) / 1000).toFixed(0)} s${extra ? ' ' + extra : ''}`);
    console.log('hero        win   top 3  place  kills');
    const pct = x => (100 * x).toFixed(1).padStart(5) + '%';
    for (const h of [...HEROES].sort((a, b) => stat[b].wins / stat[b].games - stat[a].wins / stat[a].games)) {
      const st = stat[h];
      console.log(`${h.padEnd(10)} ${pct(st.wins / st.games)} ${pct(st.top3 / st.games)}  ${(st.place / st.games).toFixed(2)}   ${(st.kills / st.games).toFixed(2)}`);
    }
  });
}
