// The closed places where bosses are fought: every one shuts, holds everybody, opens again.
//   node tests/arenas.cjs                 all of it, four at a time (under a minute)
//   node tests/arenas.cjs tau:4 lang:2:1  these trips only, quest:people:answer
'use strict';
const {spawn} = require('child_process'), path = require('path');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates', 'wire']) require(path.join(__dirname, '../dist', f + '.js'));
const T = 64, COLS = 96, ROWS = 48, HUNTS = ['vua', 'nhen', 'cua', 'lo', 'nghe', 'tuong'], HE = ['red', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram', 'green'];
let faults = 0; const bad = m => { if (faults++ < 12) console.log('FAIL ' + m); };
const seeded = n => { Math.random = () => { n += 0x6D2B79F5; let r = Math.imul(n ^ n >>> 15, 1 | n); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
function trip(quest, size, part = 0, bot = true) {
  const e = new Engine(Array.from({length: size}, (_, k) => ({name: 'P' + k, bot, tankId: HE[k % 8], color: k % 8, team: 'hero'})), 1, 0, {mode: 'explore', learn: false, trip: {tier: 0, quest, part}});
  const t = Tale.attach(e, quest, part, {}, {ways: {}, shards: []}); t.auto = true; return {e, t, s: e.state, d: e.dungeon};
}
const cell = p => Math.floor(p.x / T) + Math.floor(p.y / T) * COLS;
const flood = (from, open) => { const seen = new Uint8Array(COLS * ROWS), list = [from]; seen[from] = 1; for (const c of list) for (const k of [1, -1, COLS, -COLS]) if (c + k >= 0 && c + k < seen.length && open(c + k) && !seen[c + k]) { seen[c + k] = 1; list.push(c + k); } return seen; };

// ---- The ground: in every land, one way in, wide enough to fight in, and really shut.
function ground(rounds) {
  let n = 0, least = 1e9, most = 0;
  for (const quest of HUNTS) for (let k = 0; k < rounds; k++) {
    seeded(k * 977 + quest.length * 31 + quest.charCodeAt(0)); const {d, s} = trip(quest, 1), r = d.ring, name = quest + ' land ' + k; n++;
    if (!r) { bad(name + ': no arena'); continue; }
    const cells = r.cells.reduce((a, b) => a + b, 0), w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1; least = Math.min(least, cells); most = Math.max(most, cells);
    if (cells < 100 || w < 11 || h < 8) bad(name + ': only ' + cells + ' cells, ' + w + ' x ' + h);
    if (w > 34 || h > 24) bad(name + ': ' + w + ' x ' + h + ' is no arena');
    if (d.within(s.players[0]) || d.within(r.out)) bad(name + ': the camp or the way in lies inside');
    if (!d.within(d.lair) || !d.within(r.at)) bad(name + ': the boss does not live in it');
    const open = flood(cell(s.players[0]), c => d.cells()[c] !== 1);
    if (!open[cell(r.at)] || !open[cell(r.out)]) bad(name + ': nobody can walk in');
    d.bolt(r.doors, true); const shut = flood(cell(r.at), c => d.cells()[c] !== 1);
    for (let c = 0; c < shut.length; c++) if (shut[c] && !r.cells[c]) { bad(name + ': a hole in the wall'); break; }
  }
  console.log('ok   ground: ' + n + ' lands, ' + least + ' to ' + most + ' cells to fight in');
}

// ---- The rules, with people at the keys.
function rules() {
  seeded(5); const {e, d, s} = trip('vua', 3), run = (sec, each) => { for (let k = 0; k < sec * 30 && s.phase !== 'end'; k++) { each?.(); e.step(1 / 30, []); } };
  run(2); const team = s.players.slice(0, 3), [a, b, c] = team, on = () => !!d.ring.on, near = () => ({x: d.ring.at.x - 160, y: d.ring.at.y, dash: null}), hale = () => team.forEach(p => { p.maxHp = p.hp = 1e6; p.dash = null; });
  team.forEach(p => { p.bot = false; }); hale();
  // It sleeps and the way stands open; one of them wakes it, and everybody is in there with it.
  run(1); if (on() || s.dg.hunt.ring) bad('it is shut before anything has happened');
  Object.assign(a, near()); d.boss.rouse(); run(1);
  if (!on()) bad('it does not shut when the boss wakes'); if (![a, b, c].every(p => d.within(p))) bad('whoever is late stays outside');
  if (!s.dg.hunt.ring || s.dg.shut[d.ring.doors[0]] !== '1') bad('the guests are not told that it is shut');
  // Thrown over the wall by a leap or a push: back in at once.
  Object.assign(a, {x: d.ring.out.x, y: d.ring.out.y, dash: null}); run(0.2); if (!d.within(a)) bad('one can stand outside a shut arena');
  // Everybody falls: open again, they wake up in front of the door, it waits in the middle with what it had left.
  const hp = d.boss.p.hp = Math.round(d.boss.p.maxHp * 0.5), flags = s.dg.flags; let woke = null;   // where they are the moment they are up again: monsters may push somebody about later
  run(40, () => { if (!on() && !woke && team.every(p => p.alive && !p.down)) woke = team.every(p => !d.within(p)); if (on()) team.forEach((p, i) => { p.maxHp = 100; p.invuln = p.armor = 0; e.damage(i, -1, 999, {pierceArmor: true, dot: true}); }); else hale(); });
  if (on()) bad('it stays shut when everybody has fallen'); if (s.phase === 'end' || s.dg.flags !== flags - 1) bad('one defeat costs ' + (flags - s.dg.flags) + ' flags');
  if (!woke || !team.every(p => p.alive)) bad('they do not wake up in front of the door'); if (!d.within(d.boss.p)) bad('the boss walked out'); if (d.boss.p.hp < hp) bad('the boss loses health while it waits');
  // The first one back waits for the others, and is told so, but not for ever.
  Object.assign(a, near()); run(Hunt.HUNT.late - 2); if (on()) bad('it shuts before the others are there'); if (!d.ring.text) bad('nobody is told that it waits');
  run(3); if (!on()) bad('it waits for ever'); if (![b, c].every(p => d.within(p))) bad('the others stay outside the second time');
  run(4); if (!d.within(d.boss.p)) bad('the boss is outside');
  const boss = d.boss; run(60, () => { hale(); if (!boss.gone) { Object.assign(a, {x: boss.p.x + 60, y: boss.p.y}); boss.p.hp = Math.min(boss.p.hp, 2); team.forEach(p => { p.bot = true; }); } });
  if (!boss.gone) bad('the boss cannot be beaten'); if (on() || s.dg.hunt.ring) bad('it stays shut after the victory');
  if (!faults) console.log('ok   rules: open while it sleeps, shut when it wakes, nobody outside, open after a defeat and after the victory');
}

// ---- Whole trips played by bots.
function play(job) {
  const [quest, size = '1', lean = '0', part = quest === 'dao' ? '3' : '0'] = job.split(':'); seeded(quest.charCodeAt(0) * 7919 + quest.charCodeAt(1) * 31 + Number(size) * 7 + Number(lean));
  const {e, t, s} = trip(quest, Number(size), Number(part)), locks = []; t.lean = Number(lean); let time = 0, out = 0, loose = 0, open = 0, untold = 0, big = 0;
  const emit = e.emit; e.emit = function (type, ...a) { if (type === 'khoasan') locks.push({t: time, to: 0, look: a[2]}); if (type === 'mosan' && locks.length) locks.at(-1).to = time; return emit.call(this, type, ...a); };
  while (s.phase !== 'end' && !s.tale.onto && time < 1500) {
    e.step(1 / 30, []); if (!t.held) time += 1 / 30; const d = e.dungeon, r = d.ring;
    if (!!s.dg.hunt?.ring !== !!r?.on) untold++;
    if (!r?.on) { if (d.boss && !d.boss.gone && !d.boss.calm && !d.boss.lurk && !d.boss.yielded && d.boss.def.big === 2) big += 1 / 30; continue; }
    for (const p of d.heroes) if (!p.away && !p.air && !p.dash && !p.hop && !d.within(p)) out++;
    for (const m of d.mobs) if (!m.up && !m.gone && !m.calm && !d.within(m.p)) loose++;
    if (r.doors.some(k => s.dg.shut[k] !== '1')) open++;
  }
  const say = quest + ' x' + size + (lean === '1' ? ' (second answer)' : ''), l = locks.map(q => Math.round((q.to || time) - q.t) + ' s').join(', ');
  if (s.phase !== 'end' && !s.tale.onto) bad(say + ' never ends: ' + s.tale.goal);
  if (!locks.length) bad(say + ': the arena never shuts'); if (s.dg.result === 'thang' && locks.some(q => !q.to)) bad(say + ': it is still shut at the end');
  if (out) bad(say + ': people outside, ' + out + ' times'); if (loose) bad(say + ': monsters outside, ' + loose + ' times'); if (open) bad(say + ': a door stands open'); if (untold) bad(say + ': the picture does not know, ' + untold + ' times');
  if (big > 12) bad(say + ': a boss is loose for ' + Math.round(big) + ' s');
  if (!faults) console.log('ok   ' + say.padEnd(24) + (locks[0]?.look || '').padEnd(11) + 'shut for ' + l + (s.dg.result === 'thua' ? ' · lost' : ''));
}

const job = process.env.JOB;
if (job) { if (job === 'ground') ground(30); else if (job === 'rules') rules(); else play(job); process.exit(faults ? 1 : 0); }
else {
  const asked = process.argv.slice(2), jobs = asked.length ? asked : ['ground', 'rules', ...['tau', 'nhot', 'xe', 'phu', 'guong', 'dao', 'lang:1:1', 'lang:4:1', ...HUNTS].flatMap(q => q.includes(':') ? [q] : [q + ':1', q + ':4']), 'tau:8', 'guong:8', 'vua:8', 'xe:2:1', 'phu:4:1'], total = jobs.length;
  let failed = 0; const one = () => new Promise(done => { const j = jobs.shift(); if (!j) return done(false); const c = spawn(process.execPath, [__filename], {env: {...process.env, JOB: j}, stdio: 'inherit'}); c.on('close', code => { if (code) failed++; done(true); }); });
  Promise.all([0, 1, 2, 3].map(async () => { while (await one()); })).then(() => { console.log(failed ? failed + ' of ' + total + ' checks failed' : total + ' checks passed'); process.exit(failed ? 1 : 0); });
}
