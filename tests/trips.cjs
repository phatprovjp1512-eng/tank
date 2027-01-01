// Every trip of the guild played to its end by bots in a room of people: the story and its things go
// over the wire as dist/network.js sends them, the guests read, vote and work through their own link.
// Fails if a trip never ends, is lost, a frame is refused, or a guest sees something the host does not.
//   node tests/trips.cjs                    all 17, two people (about a minute and a half, four at a time)
//   node tests/trips.cjs tau:4 dao:8 vua:3  these, with so many people; ANSWER=1 takes the second answer everywhere
'use strict';
const {spawn} = require('child_process'), path = require('path');
global.window = {addEventListener() {}, removeEventListener() {}};
for (const f of ['wire', 'network', 'engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(path.join(__dirname, '../dist', f + '.js'));
// A number lock: everybody sends the number that opens it.
const dial = Tale.prototype.dial; Tale.prototype.dial = function* (who, text, n, right) { this.want = right; return yield* dial.call(this, who, text, n, right); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function play(id, people) {
  let seed = 7; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const q = Quests.get(id), faults = [], bad = m => { if (faults.length < 6) faults.push(m); };
  const join = l => new window.Net((type, data) => { l[type] = data; if (type === 'state') l.frames = (l.frames || 0) + 1; if (type === 'act') l.hears?.(data); });
  const at = {}, host = join(at), code = host.host('Host', 'red'), guests = [], seen = [];
  host.setMode('explore'); host.setQuest(id);
  for (let k = 1; k < people; k++) { const l = {}, g = join(l); g.join(code, 'Guest ' + k, ['green', 'hunter', 'blade', 'engineer', 'puppeteer', 'knight', 'chakram'][k - 1]); guests.push(g); seen.push(l); for (let i = 0; i < 150 && host.guests.length < k; i++) await wait(40); await wait(60); if (host.guests.length < k) throw Error('guest ' + k + ' never gets into the room'); }   // not by the clock: a busy machine takes longer
  // A story in several parts goes on in the same room: the host opens the next chapter, everybody follows.
  let part = 0, bag = {}, total = 0, frames = 0, weight = 0, read = '', s, t;
  for (let page = 0; page < 9; page++) {
  const q = Quests.at(id, part); host.part = part;
  for (const l of [at, ...seen]) delete l.start;
  if (!host.start(1)) throw Error('the room does not start'); for (let k = 0; k < 75 && ![at, ...seen].every(l => l.start); k++) await wait(40);   // a busy machine takes longer
  seen.forEach((l, i) => { if (!l.start) throw Error('guest ' + (i + 1) + ' never comes in'); });
  if (at.start.part !== part) bad('chapter ' + at.start.part + ' instead of ' + part); seen.forEach((l, i) => { if (l.start.part !== part || l.start.quest !== id) bad('guest ' + (i + 1) + ' goes to chapter ' + l.start.part); });
  const info = at.start, side = q.kind === 'drop' ? 'hoi' : 'hero', HE = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'];
  const roster = [...info.names.map((name, i) => ({name, bot: false, tankId: info.tanks[i], team: side})), ...info.crew.map(id => ({name: id, bot: true, tankId: id, team: side}))];
  if (roster.length !== Math.max(Quests.needOf(id), q.seats || 0, people)) bad('a party of ' + roster.length);
  if (q.kind === 'drop') for (let k = 0; roster.length < 20; k++) roster.push({name: 'B' + k, bot: true, tankId: HE[k % 8], team: 'd' + (1 + k % 4)});
  const e = new Engine(roster, 1, 0, q.kind === 'drop' ? {mode: 'royale', cols: 200, rows: 100, zone: true, roundTime: 600, target: 1, lobby: 0, drop: true, story: id, learn: false} : {mode: 'explore', trip: {quest: id, part, bag}, learn: false, target: q.kind === 'dungeon' ? 3 : 1});
  t = Tale.attach(e, id, part, bag); s = e.state; t.early = q.kind === 'drop'; s.tale.quest = id;
  at.hears = d => { if (d.k === 'use') t.use2(d.index); else t.next(d.k === 'pick' ? d.v : -1, d.index, d.n); };
  // A bot's hands move the people; for the story they stay people, who press their own keys.
  // In a house (explore.js) they know where to look: there is no other way to play three hours in a minute. What is asked there is still put to everybody.
  const tick = e.tick.bind(e), house = () => !!t.house && !s.tale.ask && !s.tale.line; e.tick = (dt, inp) => { for (let i = 0; i < people; i++) s.players[i].bot = true; if (t.house || id === 'dao' && part > 3) t.auto = !s.tale.ask?.dial; tick(dt, inp); for (let i = 0; i < people; i++) s.players[i].bot = house(); };
  // What a hero carries: the blanks stay at home (Wire.slim), a guest has to have them all the same.
  const KIT = ['alive', 'down', 'pick', 'air', 'power', 'swift', 'skillTime', 'shadowTime', 'dashLeft', 'guard', 'orbit', 'swing', 'invuln', 'reload', 'help', 'combo', 'cleave'], kit = p => KIT.map(k => typeof p[k] === 'number' ? Math.round(p[k] * 1000) / 1000 : p[k] || 0).join();
  const look = v => ({kit: v.players.filter(p => p.tankId !== 'mob').map(kit).join(' '), goal: v.tale.goal, line: v.tale.line?.text, ask: v.tale.ask?.text, bark: v.tale.bark?.text, why: v.tale.why, known: v.tale.known, lids: Math.round((v.tale.lids || 0) * 20), clues: v.tale.clues || 0, pic: v.tale.line?.pic || '', rank: v.tale.rank || '', plates: v.tale.plates?.list.length || 0, scare: v.tale.scare || '', heads: (v.tale.pops || []).map(q => q.i + q.text).join('|'), emos: (v.tale.emos || []).map(q => q.i + q.k).join(' '), lit: v.tale.spots.map(q => q.lit || '').join(), folk: v.tale.folk.length, spots: v.tale.spots.length, things: v.dg?.trek?.things.length, wards: v.dg?.trek?.wards.length, ground: v.terrain, players: v.players.length,
    mobs: v.players.map((p, i) => p.alive && p.tankId === 'mob' ? [i, p.kind, p.mood || 0, p.hero || '', p.alias?.name || ''].join() : '').filter(Boolean).join(' ')});
  const bytes = [], T0 = Date.now(); let clock = 0, frame = 0, lost = 0, len = 0;
  for (const g of guests.slice(0, 1)) { const take = g.receive.bind(g); g.receive = (l, body) => { len += body.length; take(l, body); }; }
  while (s.phase !== 'end' && !s.tale.onto && clock < 800 && Date.now() - T0 < 100000 && lost < 20) {
    e.step(1 / 30, []); clock += 1 / 30; frame++;
    if (frame % 9 === 0) for (let i = 0; i < people; i++) { const k = Tale.within(s, i); if (k >= 0 && s.tale.spots[k].main) { if (i) guests[i - 1].sendAct('use'); else t.use2(0); } }
    // Something only people do (a cannon to load): whoever is near walks over.
    if (frame % 90 === 0) for (const o of s.tale.spots) if (o.main && o.live && !o.off) { const p = s.players.find((p, i) => i < people && p.alive && !p.air && Math.hypot(p.x - o.x, p.y - o.y) < 900); if (p) { p.x = o.x; p.y = o.y; break; } }
    // Ducks in the rice are found by ear.
    if (frame % 150 === 0 && s.tale.goal.startsWith('Tìm vịt')) { const f = s.tale.folk.find(f => f.kind === 'vit' && f.state === 'tron'), p = s.players.find((p, i) => i < people && p.alive); if (f && p) { p.x = f.x; p.y = f.y + 20; } }
    const now = s.tale.ask || s.tale.line;
    if (now && frame % 4 === 0) { const k = s.tale.ask?.dial ? 1 + t.want : s.tale.ask && t.auto && t.lean != null ? t.lean : s.tale.ask ? Number(process.env.ANSWER || 0) % s.tale.ask.options.length : -1; t.next(k, 0); guests.forEach((g, i) => { const v = seen[i].state?.tale, m = v?.ask || v?.line; if (m && m.n === now.n) g.sendAct(v.ask ? 'pick' : 'go', m.n, k); }); }
    if (frame % 2 || !guests.length) continue;
    const before = seen.map(l => l.frames || 0), want = look(s); len = 0; host.sendState(s);
    for (let w = 0; w < 60 && seen.some((l, i) => (l.frames || 0) === before[i]); w++) await (w < 3 ? new Promise(r => setImmediate(r)) : wait(1));
    seen.forEach((l, i) => { if ((l.frames || 0) === before[i]) { lost++; bad('frame refused at ' + clock.toFixed(1) + ' s by guest ' + (i + 1)); return; } const got = look(l.state); for (const k in want) if (want[k] !== got[k] && !(k === 'players')) bad(k + ' at ' + clock.toFixed(1) + ' s: ' + String(want[k]).slice(0, 70) + ' | ' + String(got[k]).slice(0, 70)); });
    bytes.push(len);
  }
  const mean = Math.round(bytes.reduce((n, v) => n + v, 0) / (bytes.length || 1)); total += clock; frames += bytes.length; weight = Math.max(weight, mean);
  if (mean > (q.kind === 'drop' ? 18000 : 8000)) bad('frames of ' + mean + ' bytes' + (q.parts ? ' in chapter ' + (part + 1) : ''));
  if (q.parts) read += ' ' + (part + 1) + ':' + Math.round(clock) + 's';
  if (s.tale.onto) { part = s.tale.onto - 1; bag = Saga.clean(JSON.parse(JSON.stringify(t.bag))); await wait(20); if (page === 8) bad('the chapters go round in circles'); continue; }
  if (s.phase !== 'end') bad('never ends: ' + s.tale.goal); else if (s.dg?.result !== 'thang') bad('lost: ' + s.dg?.result);
  if (q.parts && !process.env.ANSWER && !s.tale.whole) bad('the truth is not told');
  break; }
  host.close(); guests.forEach(g => g.close());
  console.log((faults.length ? 'FAIL ' : 'ok   ') + id.padEnd(6) + people + ' people · ' + Math.floor(total / 60) + ':' + String(Math.floor(total % 60)).padStart(2, '0') + (s.tale.way ? ' · way ' + s.tale.way : '') + (read && ' · chapters' + read) + ' · ' + frames + ' frames, mean ' + weight + ' bytes' + faults.map(m => '\n     ' + m).join(''));
  process.exit(faults.length ? 1 : 0);
}

if (process.env.TRIP) { const [id, people] = process.env.TRIP.split(':'); play(id, Number(people || 2)).catch(e => { console.log('FAIL ' + process.env.TRIP + ' ' + e.stack.split('\n').slice(0, 4).join('\n')); process.exit(1); }); }
else {
  const asked = process.argv.slice(2).filter(a => !a.startsWith('-')), jobs = asked.length ? asked : ['dao', 'ham', 'nghe', 'vua', 'nhen', ...Quests.LIST.map(q => q.id).filter(id => !['dao', 'ham', 'nghe', 'vua', 'nhen'].includes(id)), 'mo:2'];
  let failed = 0; const total = jobs.length, one = () => new Promise(done => { const job = jobs.shift(); if (!job) return done(false); const c = spawn(process.execPath, [__filename], {env: {...process.env, TRIP: job}, stdio: ['ignore', 'inherit', 'inherit']}); c.on('exit', n => { if (n) failed++; done(true); }); });
  Promise.all([0, 1, 2, 3].map(async () => { while (await one()); })).then(() => { console.log(failed ? failed + ' of ' + total + ' trips failed' : total + ' trips played to the end over the wire'); process.exit(failed ? 1 : 0); });
}
