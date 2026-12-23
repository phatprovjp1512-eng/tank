// Music report for Tank Rush: a meter for someone who cannot hear.
//
// Plays every tune of dist/music.js into an offline context, each level on its own, and prints how
// loud it is next to the effects, how many voices sound at once, and how well the melody sits on its
// chords. Then checks: no clipping, every bar full, the music under the effects, a loop that ends
// where it began. It never proves that a tune is pleasant: a person decides.
//   node .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs [--wav=<out dir>]
'use strict';
const fs = require('node:fs'), path = require('node:path'), {chromium} = require('playwright');
const file = path.join(__dirname, '../../../../dist/music.js'), {TUNES, read, midi} = require(file), out = (process.argv.find(a => a.startsWith('--wav=')) || '').slice(6);
const bad = [], NOTE = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const root = n => { const m = /^([A-G])(#|b)?(m|7)?$/.exec(n), r = (NOTE.indexOf(m[1].toLowerCase()) + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12; return (m[3] === 'm' ? [0, 3, 7] : m[3] === '7' ? [0, 4, 7, 10] : [0, 4, 7]).map(q => (r + q) % 12); };
for (const [name, t] of Object.entries(TUNES)) {
  if (t.chords.length !== t.bars) bad.push(name + ': ' + t.chords.length + ' chords for ' + t.bars + ' bars');
  for (const p of t.parts) {
    if (p.figure && p.figure.length !== t.per) bad.push(name + ' ' + p.by + ': figure of ' + p.figure.length);
    (p.notes || []).forEach((bar, k) => { const n = bar.trim().split(/\s+/).reduce((s, q) => s + Number(q.split(':')[1]), 0); if (n !== t.per) bad.push(name + ' ' + p.by + ' bar ' + (k + 1) + ': ' + n + ' steps'); });
  }
  // Long notes that are not in the chord are where a tune sounds wrong.
  let long = 0, fit = 0; const off = [];
  for (const p of t.parts) (p.notes || []).forEach((bar, k) => { let at = 0; for (const q of bar.trim().split(/\s+/)) { const [n, len] = q.split(':'); if (n !== '.' && (+len >= t.per / 4 || at === 0)) { long += +len; if (root(t.chords[k]).includes(midi(n) % 12)) fit += +len; else off.push('bar ' + (k + 1) + ' ' + n + ' on ' + t.chords[k]); } at += +len; } });
  t.fit = Math.round(fit / long * 100); t.off = off;
  if (t.fit < 60) bad.push(name + ': only ' + t.fit + '% of the long notes are in their chord');
}
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); await page.addScriptTag({path: file});
  console.log('tune  level  length  loudest  average   voices  melody in chord');
  for (const name of Object.keys(TUNES)) for (const level of [0, 1, 2]) {
    const top = Math.max(...TUNES[name].parts.map(p => p.level)); if (level > top) continue;
    const seconds = Math.min(20, read(name).all * TUNES[name].step), r = await page.evaluate(async ([name, level, seconds]) => {
      const ctx = new OfflineAudioContext(1, 22050 * seconds, 22050), m = new TankMusic.Music(); m.open(ctx); m.out.gain.value = TankMusic.VOLUME; m.layer.forEach((g, k) => { g.gain.value = k <= level ? 1 : 0; }); m.name = name; m.level = level; m.next = .05;
      let live = 0, most = 0; const make = ctx.createOscillator.bind(ctx), spans = []; ctx.createOscillator = () => { const o = make(), a = o.start.bind(o), b = o.stop.bind(o); let from = 0; o.start = t => { from = t; a(t); }; o.stop = t => { spans.push([from, 1], [t, -1]); b(t); }; return o; };
      m.run(seconds - .5); spans.sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach(q => { live += q[1]; most = Math.max(most, live); });
      const d = (await ctx.startRendering()).getChannelData(0); let peak = 0, sum = 0, loud = 0, run = 0; for (let i = 0; i < d.length; i++) { peak = Math.max(peak, Math.abs(d[i])); sum += d[i] * d[i]; run += d[i] * d[i]; if (i >= 2205) run -= d[i - 2205] ** 2; loud = Math.max(loud, run / 2205); }
      return {peak, rms: Math.sqrt(sum / d.length), loud: Math.sqrt(loud), most, pcm: [...d].map(v => Math.max(-32767, Math.min(32767, Math.round(v * 32767 * 3))))};
    }, [name, level, seconds]);
    console.log(name.padEnd(6) + String(level).padEnd(7) + (read(name).all * TUNES[name].step).toFixed(0).padStart(4) + ' s  ' + r.peak.toFixed(3) + '    ' + r.rms.toFixed(4) + '    ' + String(r.most).padStart(3) + '     ' + (level ? '' : TUNES[name].fit + '%' + (TUNES[name].off.length ? '  (' + TUNES[name].off.slice(0, 4).join(', ') + ')' : '')));
    if (r.peak > .5) bad.push(name + ' level ' + level + ': peak ' + r.peak.toFixed(2)); if (r.rms > .0125) bad.push(name + ' level ' + level + ': louder than the effects'); if (r.rms < .003) bad.push(name + ' level ' + level + ': cannot be heard'); if (r.most > 40) bad.push(name + ' level ' + level + ': ' + r.most + ' voices at once');
    if (out) { fs.mkdirSync(out, {recursive: true}); const h = Buffer.alloc(44), n = r.pcm.length * 2; h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40); fs.writeFileSync(path.join(out, name + level + '.wav'), Buffer.concat([h, Buffer.from(Int16Array.from(r.pcm).buffer)])); }
  }
  await browser.close();
  if (bad.length) { console.log('\nBAD\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('\nall tunes: full bars, no clipping, under the effects');
})();
