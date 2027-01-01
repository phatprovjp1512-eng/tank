// How long a story takes somebody who plays it for the first time.
//   node .claude/skills/tank-rush-long-mystery/scripts/gio-choi.cjs [quest] [seed]
// Choices are left to chance, as with people. A run that stops at a false ending says so and turns back there, like a player who takes the job again.
// Bots walk and fight the whole way (measured), then what bots do not do is added: reading, looking into things, wondering
// where to go. The three kinds of player below are assumptions, not measurements: change them when real people have been timed.
const R = require('path').join(__dirname, '../../../../dist') + '/';
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
const PLAYERS = {
  // words a second, how much longer the ways and fights take than for a bot, share of the other things looked into, seconds to find each next step
  'chơi vội': {read: 4.6, move: 1.2, look: 0.25, find: 18}, 'chơi thường': {read: 3.4, move: 1.45, look: 0.55, find: 38}, 'xem kỹ': {read: 2.7, move: 1.7, look: 0.9, find: 58}
};
const [id = 'dao', seed = '1'] = process.argv.slice(2), HERO = ['red', 'hunter', 'engineer', 'blade'];
let z = +seed * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const words = x => !x || typeof x === 'function' ? 0 : typeof x === 'string' ? x.split(/\s+/).filter(Boolean).length : Object.values(x).reduce((n, o) => n + words(o), 0);
let part = 0, bag = {}, back = 0; const total = {}, row = (a, ...l) => console.log(String(a).padEnd(30) + l.map(x => String(x).padStart(13)).join(''));
row('phần', 'bot (phút)', 'chữ', 'bước tìm', 'đồ để xem', ...Object.keys(PLAYERS));
for (let page = 0; page < 12; page++) {
  const q = Quests.at(id, part), drop = q.kind === 'drop', party = HERO.map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: drop ? 'hoi' : 'hero', color: k}));
  if (drop) for (let k = 0; k < 16; k++) party.push({name: 'B' + k, bot: true, tankId: HERO[k % 4], team: 'd' + (1 + k % 4), color: k % 4});
  const e = new Engine(party, 1, 0, drop ? {mode: 'royale', cols: 129, rows: 89, zone: true, roundTime: 600, target: 1, lobby: 0, drop: true, story: id, learn: false} : {mode: 'explore', trip: {quest: id, part, bag}, learn: false, target: 1}), t = Tale.attach(e, id, part, bag, {ways: {}, shards: []}), s = e.state; t.early = drop; t.auto = true; if (back) t.lean = 0;
  let clock = 0, move = 0, read = 0, seen = -1, steps = 0, spot = null, goal = '', papers = new Set();
  while (s.phase !== 'end' && !t.v.onto && clock < 2400) {
    e.step(1 / 30, []); clock += 1 / 30; if (!t.held) move += 1 / 30;
    for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l && l.n > seen) { seen = l.n; read += words(l.text); if (l.pic?.startsWith('doc_') && !papers.has(l.pic)) { papers.add(l.pic); read += words(Explore.DOCS[l.pic.slice(4)]?.l) + words(Explore.DOCS[l.pic.slice(4)]?.t); } }
    const next = t.house?.next(), now = t.house ? next?.q?.id || next?.D?.id || next?.room || '' : t.v.goal.replace(/[·\d].*/, ''); if (now !== spot) { spot = now; if (now) steps++; }
  }
  // The rest of the house: what the shortest way never touches.
  const H = t.house?.H, way = new Set((H?.path || []).map(w => w.split(':')[0])); let more = 0, moreWords = 0;
  if (H) for (const r of Object.values(H.rooms)) for (const x of r.things) if (!way.has(x.id)) for (const lay of [x.d, x.n]) { if (lay === false) continue; const v = {...x, ...lay}; if (!Explore.live(v)) continue; more++; moreWords += words(v.pop) + words(v.say) + (v.doc ? words(Explore.DOCS[v.doc]?.l) + words(Explore.DOCS[v.doc]?.note) : 0); if (!x.d && !x.n) break; }
  const min = Object.entries(PLAYERS).map(([k, p]) => { const m = (move * p.move + read / p.read + steps * p.find * (H ? 1 : 0.35) + p.look * (more * 4 + moreWords / p.read)) / 60; total[k] = (total[k] || 0) + m; return Math.round(m); });
  row((part + 1) + ' ' + (q.part || q.name || ''), (clock / 60).toFixed(1), read, steps, more, ...min.map(m => m + ' phút'));
  if (!t.v.onto && clock < 2400 && t.v.whole === false && !back) { console.log('  kết giả (' + t.v.way + '), truyện chưa xong: quay lại phần ' + (part + 1) + ' và chọn đường kia'); back = 1; bag = Saga.clean({...bag, ...t.keeps}); continue; }
  back = 0; if (!t.v.onto) { if (clock >= 2400) { console.log('KẸT ở: ' + t.v.goal); process.exitCode = 1; } break; } part = t.v.onto - 1; bag = Saga.clean(t.bag);
}
row('cả truyện', '', '', '', '', ...Object.values(total).map(m => Math.floor(m / 60) + ' giờ ' + String(Math.round(m % 60)).padStart(2, '0')));
