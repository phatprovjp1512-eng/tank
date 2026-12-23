// The music as data, no sound card needed: every bar full, every sign and note known, every tune the
// game asks for there, nothing in a tune louder than an effect, levels that only add. How it sounds
// in numbers: .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs (needs Playwright).
'use strict';
const fs = require('fs'), path = require('path'), {TUNES, VOLUME, read, midi} = require('../dist/music.js');
const bad = [], app = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
for (const [name, t] of Object.entries(TUNES)) {
  if (t.chords.length !== t.bars) bad.push(`${name}: ${t.chords.length} chords, ${t.bars} bars`);
  for (const p of t.parts) {
    if (p.figure && (p.figure.length !== t.per || !/^[0-9x.]+$/.test(p.figure))) bad.push(`${name} ${p.by}: figure ${p.figure}`);
    if (!p.figure === !p.notes) bad.push(`${name} ${p.by}: needs notes or a figure`);
    (p.notes || []).forEach((bar, k) => {
      const all = bar.trim().split(/\s+/).map(q => q.split(':')), n = all.reduce((s, q) => s + Number(q[1]), 0);
      if (n !== t.per) bad.push(`${name} ${p.by} bar ${k + 1}: ${n} steps of ${t.per}`);
      for (const [note] of all) if (note !== '.' && !midi(note)) bad.push(`${name} ${p.by} bar ${k + 1}: ${note}?`);
    });
    if (p.notes && t.bars % p.notes.length && p.notes.length > t.bars) bad.push(`${name} ${p.by}: longer than the tune`);
  }
  const s = read(name), flat = s.steps.flat();
  if (s.steps.length !== t.per * t.bars) bad.push(`${name}: ${s.steps.length} steps`);
  if (!flat.length || flat.some(e => !(e.vol > 0 && e.vol * VOLUME < .06 && [0, 1, 2].includes(e.level) && e.len > 0 && (e.n === 0 || e.n > 24 && e.n < 110)))) bad.push(`${name}: a note out of range`);
  if (!flat.some(e => e.level === 0)) bad.push(`${name}: silent at level 0`);
  if (Math.max(...s.steps.map(q => q.length)) > 12) bad.push(`${name}: too many notes at once`);
}
const conduct = app.slice(app.indexOf('function conduct()'), app.indexOf('setInterval(conduct'));
for (const name of ['quan', 'trum', 'tran']) if (!conduct.includes(`'${name}'`) || !TUNES[name]) bad.push('the game and the tunes disagree about ' + name);
for (const f of [1, 2, 3]) if (!TUNES['ham' + f]) bad.push('floor ' + f + ' has no tune');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`music: ${Object.keys(TUNES).length} tunes, bars full, notes in range`);
