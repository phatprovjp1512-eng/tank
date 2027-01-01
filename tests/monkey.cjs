// People do not play the way a script hopes. Here they wander off, stand still, press every key at the wrong moment, walk
// out just when they should sit, rush past every line, or leave in the middle; and only then somebody plays properly.
// Fails when the story can no longer be finished, when nobody is told what to do, when it stays dark, when somebody
// stands inside a wall or nowhere, and when a line has a hole in it.
//   node tests/monkey.cjs                    Chuyến Bay 07, all eight parts, every manner, 1 and 2 people (about two minutes, four at a time)
//   node tests/monkey.cjs dao:2 kinh vit     these; dao:2 is one part of it. LOI=lang,dung MANY=1,3,8 SEEDS=3 FREE=200 (seconds of nonsense) V=1 (all goals)
'use strict';
const {spawn} = require('child_process'), path = require('path');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(path.join(__dirname, '../dist', f + '.js'));
const T = 64, HE = ['red', 'hunter', 'engineer', 'knight', 'blade', 'green', 'puppeteer', 'chakram'], gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MANNERS = {
  lang: 'wanders about, presses whatever is near',
  dung: 'stands still and only reads',
  luc: 'goes to everything there is and presses it',
  nguoc: 'leaves the place they should be at, and walks up to whoever should not see them',
  lao: 'skips every line and rushes from one thing to the next',
  roi: 'two of them, and one leaves in the middle'
};

function play(id, part, manner, people, seed, bag = {}) {
  let z = seed * 7919 + part * 31 + people; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
  const q = Quests.at(id, part), drop = q.kind === 'drop', size = Math.max(Quests.needOf(id), q.seats || 0, people), FREE = +process.env.FREE || 150, faults = [], bad = m => { if (!faults.includes(m) && faults.length < 6) faults.push(m); };
  const ro = Array.from({length: size}, (_, k) => ({name: 'P' + k, bot: k >= people, tankId: HE[(k * 3 + seed) % 8], team: drop ? 'hoi' : 'hero', color: k}));
  if (drop) for (let k = 0; ro.length < 20; k++) ro.push({name: 'B' + k, bot: true, tankId: HE[k % 8], team: 'd' + (1 + k % 4), color: k % 4});
  const e = new Engine(ro, 1, 0, drop ? {mode: 'royale', cols: 129, rows: 89, zone: true, roundTime: 600, target: 1, lobby: 0, drop: true, story: id, learn: false} : {mode: 'explore', trip: {quest: id, part, bag}, learn: false, target: q.kind === 'tale' ? 1 : undefined});
  const t = Tale.attach(e, id, part, bag), s = e.state, v = s.tale; t.early = drop; const rnd = (a, b) => a + Math.random() * (b - a);
  const who = Array.from({length: people}, (_, i) => ({i, a: 0, until: 0, at: null, press: 0, read: 0, seen: new Map(), left: false}));
  // Hands: good ones are those of a bot, for the story they stay people who press their own keys.
  let good = false; const tick = e.tick.bind(e); e.tick = (dt, inp) => { if (good) for (const w of who) s.players[w.i].bot = true; tick(dt, inp); if (good && !t.auto) for (const w of who) if (!w.left) s.players[w.i].bot = false; };
  let clock = 0, frame = 0, dark = 0, idle = 0, fixed = 0, blockedFor = 0, at0 = 0, goals = [], lastGoal = '', laps = 0;
  const go = (w, p, to) => { const d = e.dungeon; return {moveA: d?.way ? d.way(w.m ??= {p, r: 16}, to) : Math.atan2(to.y - p.y, to.x - p.x), pace: 1}; };
  const LONG = drop ? 760 : 900;
  while (s.phase !== 'end' && !v.onto && clock < FREE + LONG) {
    if (!good && clock > FREE) { good = true; at0 = clock; if (part > 3 && id === 'dao') t.auto = true; }   // a house and a number lock: the bots know what to look for, and it has to be possible from wherever the nonsense left it
    const inputs = [];
    for (const w of who) {
      const p = s.players[w.i]; if (w.left) continue; if (manner === 'roi' && w.i === people - 1 && people > 1 && clock > FREE * 0.4) { w.left = true; p.bot = true; continue; }
      const now = v.ask || v.line;
      if (now) { if (w.n !== now.n) { w.n = now.n; w.read = manner === 'lao' ? 0 : rnd(0.1, 0.5); } if ((w.read -= 1 / 30) <= 0) t.next(v.ask ? Math.floor(rnd(0, v.ask.options.length)) : -1, w.i, now.n); inputs[w.i] = {moveA: rnd(0, 6.3), pace: 1, fire: Math.random() < 0.1}; continue; }
      if (!p.alive || p.down) continue;
      if (good) { if (frame % 9 === 0) { const k = Tale.within(s, w.i); if (k >= 0 && v.spots[k].main) t.use2(w.i); } continue; }
      let inp = {}, style = manner; if (style === 'roi') style = 'luc';
      if (clock > w.until) { w.until = clock + rnd(0.4, 1.8); w.a = rnd(0, 6.29); w.shoot = Math.random() < 0.15; w.skill = Math.random() < 0.06; }
      if (style === 'lang') inp = {moveA: w.a, pace: 1, fire: w.shoot && frame % 6 < 3, skill: w.skill, a: w.a};
      else if (style === 'luc' || style === 'lao') {
        const l = v.spots.filter(o => !o.off && (style === 'luc' || o.main)); if (!w.at || !l.includes(w.at) || clock > w.giveUp) { w.at = l.sort((a, b) => (w.seen.get(a) || 0) - (w.seen.get(b) || 0) || gap(p, a) - gap(p, b))[0]; w.giveUp = clock + 14; if (w.at) w.seen.set(w.at, (w.seen.get(w.at) || 0) + 1); }
        const free = v.plates && style === 'lao' ? v.plates.list.filter(o => !o.on || o.on === p).sort((a, b) => gap(p, a) - gap(p, b))[0] : null, to = free || w.at; inp = to ? gap(p, to) > 22 ? go(w, p, to) : {} : {moveA: w.a, pace: 1};
      } else if (style === 'nguoc') {
        const man = v.folk.find(f => /soatve|linh/.test(f.kind) && !f.hide), l = v.plates?.list, near = l && l.slice().sort((a, b) => gap(p, a) - gap(p, b))[0];
        inp = man ? go(w, p, {x: man.x + Math.cos(man.a) * 90, y: man.y + Math.sin(man.a) * 90}) : near && gap(p, near) < 260 ? {moveA: Math.atan2(p.y - near.y, p.x - near.x) + rnd(-0.6, 0.6), pace: 1} : {moveA: w.a, pace: 1};
      }
      inputs[w.i] = inp;
      if (style !== 'dung' && (w.press -= 1 / 30) <= 0) { w.press = rnd(0.2, 0.9); const k = Tale.within(s, w.i); if (k >= 0 && !v.spots[k].off) { t.use2(w.i); w.at = null; } }
    }
    // Two things only people do: ducks in the rice are found by ear, and a cannon has to be loaded.
    if (good && frame % 150 === 0) { const p = s.players[0], f = v.goal.startsWith('Tìm vịt') ? v.folk.find(f => f.kind === 'vit' && f.state === 'tron') : v.spots.find(o => o.main && o.live && !o.off); if (p.alive && !p.air && f) { p.x = f.x; p.y = f.y + (f.kind ? 20 : 0); if (!f.kind) t.use2(0); } }
    if (good) for (const [p, o] of t.hands) if (!p.bot && gap(p, o) > o.r * 0.6) { p.x = o.x; p.y = o.y; }   // and they stay until it is done
    try { e.step(1 / 30, inputs); } catch (err) { bad('throws at ' + clock.toFixed(1) + ' s: ' + err.stack.split('\n').slice(0, 3).join(' | ')); break; }
    clock += 1 / 30; frame++;
    if (v.goal !== lastGoal) { lastGoal = v.goal; goals.push(Math.round(clock) + 's ' + v.goal); if (process.env.V) console.log('   ' + goals.at(-1)); }
    // ---- What must never be
    for (const p of s.players) if (!Number.isFinite(p.x + p.y + (p.hp ?? 0))) bad('somebody is nowhere at ' + clock.toFixed(1));
    for (const f of v.folk) if (!Number.isFinite(f.x + f.y)) bad(f.kind + ' is nowhere at ' + clock.toFixed(1));
    const text = [v.line?.text, v.ask?.text, v.bark?.text, v.goal, v.why, v.note, ...(v.ask?.options || []).map(o => o.t), ...v.pops.map(o => o.text), ...v.spots.map(o => o.act)].filter(Boolean).join(' ¶ '); if (/undefined|NaN|\[object|[{}|]/.test(text)) bad('a hole in a line: ' + text.slice(0, 90));
    const said = v.line || v.ask; dark = (v.lids || 0) > 0.95 && !said ? dark + 1 / 30 : 0; if (dark > 12) { bad('dark for 12 s at ' + clock.toFixed(0) + ' s'); dark = 0; }
    fixed = v.held && !said ? fixed + 1 / 30 : 0; if (fixed > 2) bad('the world stands still and nobody speaks, ' + clock.toFixed(0) + ' s');
    idle = q.kind === 'trek' && !v.goal && !said && !(v.lids > 0.3) && s.phase === 'play' && !v.end ? idle + 1 / 30 : 0; if (idle > 16) { bad('16 s without knowing what to do, at ' + clock.toFixed(0) + ' s after “' + (goals.at(-2) || '') + '”'); idle = 0; }
    if (!drop && e.dungeon?.free && frame % 10 === 0) for (const w of who) { const p = s.players[w.i]; w.stuck = p.alive && !p.hop && !p.air && !v.lids && !e.dungeon.free(p.x, p.y) && !(v.plates?.list || []).some(o => gap(o, p) < 60) ? (w.stuck || 0) + 1 : 0; if (w.stuck > 9) { bad('somebody stands inside a wall at ' + (p.x / T).toFixed(1) + ',' + (p.y / T).toFixed(1) + ' · “' + v.goal + '”'); w.stuck = 0; } }
    if (!drop && e.dungeon?.piece && frame % 30 === 0 && !v.held) for (const o of v.spots) if (o.main && !o.off && !o.live) { const D = e.dungeon, homes = new Set(D.heroes.filter(h => h.alive).map(h => D.piece(h)).filter(Boolean)), ways = [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]].some(([a, b]) => e.dungeon.free(o.x + a, o.y + b) && homes.has(D.piece({x: o.x + a, y: o.y + b}))); o.far = ways ? 0 : (o.far || 0) + 1; if (o.far === 8) bad('nobody can get to “' + o.act + '” at ' + (o.x / T).toFixed(1) + ',' + (o.y / T).toFixed(1)); }
  }
  const end = v.onto ? 'part ' + v.onto : s.phase === 'end' ? 'end ' + (s.dg?.result || '') + ' ' + (v.way || '') : '';
  if (!end && !faults.some(f => f.startsWith('throws'))) bad('cannot be finished: “' + v.goal + '” · ' + JSON.stringify({spots: v.spots.filter(o => o.main).map(o => o.act), lids: v.lids, plates: !!v.plates}));
  return {id, part, manner, people, seed, clock: Math.round(clock), after: at0 ? Math.round(clock - at0) : 0, end, faults, goals, bag: Saga.clean(t.bag)};
}

const args = process.argv.slice(2);
if (process.env.ONE) { const [id, part, manner, people, seed] = process.env.ONE.split(','); const r = play(id, +part, manner, +people, +seed, JSON.parse(process.env.BAG || '{}')); console.log('R' + JSON.stringify(r)); process.exit(0); }
(async () => {
  const what = (args.length ? args : ['dao']).flatMap(a => { const [id, k] = a.split(':'), parts = Quests.get(id).parts?.length || 1; return k ? [[id, +k - 1]] : Array.from({length: parts}, (_, p) => [id, p]); });
  const jobs = []; for (const [id, part] of what) for (const m of (process.env.LOI || Object.keys(MANNERS).join()).split(',')) for (const n of (process.env.MANY || '1,2').split(',').map(Number)) for (let k = 1; k <= (+process.env.SEEDS || 1); k++) if (m !== 'roi' || n > 1) jobs.push([id, part, m, n, k]);
  let left = jobs.length, wrong = 0; const longest = {};
  const work = async () => { while (jobs.length) { const j = jobs.shift(); await new Promise(done => { let out = ''; const c = spawn(process.execPath, [__filename], {env: {...process.env, ONE: j.join()}}); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); const stop = setTimeout(() => c.kill(), 170000); c.on('close', () => { clearTimeout(stop);
    const line = out.split('\n').find(l => l.startsWith('R{')), r = line && JSON.parse(line.slice(1)), name = j[0] + (Quests.get(j[0]).parts ? ':' + (j[1] + 1) : '') + ' ' + j[2] + ' ×' + j[3] + ' #' + j[4]; left--;
    if (!r) { wrong++; console.log('LỖI  ' + name + ' · ' + out.slice(-400)); } else { longest[j[0] + ':' + (j[1] + 1)] = Math.max(longest[j[0] + ':' + (j[1] + 1)] || 0, r.after); if (r.faults.length) { wrong++; console.log('LỖI  ' + name + ' · ' + r.clock + ' s · ' + (r.end || 'no end') + '\n       ' + r.faults.join('\n       ')); } else if (process.env.ALL) console.log('ok   ' + name + ' · ' + r.clock + ' s, ' + r.after + ' of it played properly · ' + r.end); } done(); }); }); } };
  const n = jobs.length; await Promise.all([1, 2, 3, 4].map(work)); console.log((wrong ? wrong + ' of ' : 'all ') + n + ' ' + (wrong ? 'went wrong' : 'can be finished whatever people do') + ' · seconds from there: ' + JSON.stringify(longest)); process.exit(wrong ? 1 : 0);
})();
