// Sound report for Tank Rush: a meter for someone who cannot hear.
//
// Renders every case of sound() in dist/app.js offline (Chromium OfflineAudioContext) and prints
// its length, peak, loudest-moment level and brightness, then checks:
//   - a cue nothing in dist/ asks for, and a cue asked for that has no case (it falls to the
//     default beep);
//   - a cue that clips alone, one far louder or quieter than the rest;
//   - a crowded moment (many shots and hits at once), summed the way the game plays it.
// It reads the code, changes nothing, and never proves that a sound is pleasant: a person decides.
//
//   node .claude/skills/tank-rush-feel-audio/scripts/sound-report.cjs [--quiet]
//
// Exit 1 only when a cue is missing its case or clips on its own.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, 'dist', f), 'utf8');
const app = read('app.js'), render = read('render.js'), engine = read('engine.js');
const quiet = process.argv.includes('--quiet');

// The functions are lifted out of the app's closure by name; if they are renamed, say so.
function lift(name) {
  const at = app.indexOf('function ' + name + '(');
  if (at < 0) throw new Error('no function ' + name + '() in dist/app.js: update sound-report.cjs');
  let depth = 0;
  for (let k = app.indexOf('{', at); k < app.length; k++) {
    if (app[k] === '{') depth++;
    else if (app[k] === '}' && !--depth) return app.slice(at, k + 1);
  }
  throw new Error('unbalanced ' + name + '()');
}
const toneSrc = lift('tone') + '\nlet hissBuffer = null;\n' + lift('hiss'), soundSrc = lift('sound');
const cues = [...soundSrc.matchAll(/case '([A-Za-z]+)':/g)].map(m => m[1]);

// Everything the code can ask for: literal names, plus engine events that reach this.sound(type).
const all = (text, re) => [...text.matchAll(re)].map(m => m[1]);
const literal = new Set([
  ...all(app, /\bsound\('([A-Za-z]+)'\)/g),
  ...all(render, /this\.sound\([^;]*?'([A-Za-z]+)'/g),
  ...[...render.matchAll(/this\.sound\(([^;]*)\)/g)].flatMap(m => all(m[1], /'([A-Za-z]+)'/g)),
]);
const events = new Set(all(engine, /this\.emit\('([A-Za-z]+)'/g));
// 'click' is the default case of sound() on purpose.
const missing = [...literal].filter(c => c !== 'click' && !cues.includes(c) && !events.has(c));
const byDefault = [...events].filter(e => !cues.includes(e) && !literal.has(e));
// Some events are picked at run time (emit(a ? 'x' : 'y')), so any quoted mention counts as used.
const mentioned = c => (engine + render).includes("'" + c + "'") || literal.has(c);
const unused = cues.filter(c => !mentioned(c));

(async () => {
  let chromium;
  try { ({chromium} = require('playwright')); } catch { console.log('Playwright is not installed: nothing measured.'); process.exit(0); }
  const browser = await chromium.launch(), page = await browser.newPage();
  const rows = await page.evaluate(async ({toneSrc, soundSrc, cues}) => {
    const RATE = 44100;
    // Render a list of [cue, startSecond] into one buffer, exactly as tone() wires it.
    const render = async (plan, seconds) => {
      const ctx = new OfflineAudioContext(1, Math.ceil(RATE * seconds), RATE);
      for (const [cue, at] of plan) {
        const audio = {state: 'running', currentTime: at, destination: ctx.destination,
          sampleRate: RATE, createOscillator: () => ctx.createOscillator(), createGain: () => ctx.createGain(),
          createBuffer: (...a) => ctx.createBuffer(...a), createBufferSource: () => ctx.createBufferSource(), createBiquadFilter: () => ctx.createBiquadFilter()};
        new Function('audio', 'audible', toneSrc + '\n' + soundSrc + '\nsound(' + JSON.stringify(cue) + ');')(audio, true);
      }
      return (await ctx.startRendering()).getChannelData(0);
    };
    const db = v => v > 0 ? 20 * Math.log10(v) : -120;
    const measure = d => {
      let peak = 0, last = 0, cross = 0, loud = 0;
      const win = Math.round(RATE * .05);
      for (let k = 0; k < d.length; k++) {
        const v = Math.abs(d[k]);
        if (v > peak) peak = v;
        if (v > .001) last = k;
        if (k && (d[k] > 0) !== (d[k - 1] > 0)) cross++;
      }
      for (let k = 0; k < d.length; k += win) {
        let sum = 0;
        const end = Math.min(d.length, k + win);
        for (let j = k; j < end; j++) sum += d[j] * d[j];
        loud = Math.max(loud, Math.sqrt(sum / (end - k)));
      }
      return {ms: Math.round(last / RATE * 1000), peak: db(peak), loud: db(loud), hz: last ? Math.round(cross / 2 / (last / RATE)) : 0, over: d.reduce((n, v) => n + (Math.abs(v) > 1), 0)};
    };
    const out = {cues: [], crowd: []};
    for (const cue of cues) out.cues.push({cue, ...measure(await render([[cue, 0]], 2))});
    // Crowded moments: the same cue n times inside 100 ms, then a mixed fight.
    const spread = (list, span) => list.map((c, k) => [c, k * span / list.length]);
    const times = (c, n) => Array(n).fill(c);
    for (const [name, list, span] of [
      ['8 shots in 100 ms', times('shoot', 8), .1],
      ['20 shots in 100 ms', times('shoot', 20), .1],
      ['4 explosions together', times('explode', 4), .02],
      ['20-player fight: 12 shots, 8 hits, 6 bounces, 2 explosions in 200 ms', [...times('shoot', 12), ...times('hit', 8), ...times('bounce', 6), ...times('explode', 2)], .2],
    ]) out.crowd.push({name, ...measure(await render(spread(list, span), 2))});
    return out;
  }, {toneSrc, soundSrc, cues});
  await browser.close();

  const mid = [...rows.cues].map(r => r.loud).sort((a, b) => a - b)[rows.cues.length >> 1];
  const n = (v, w = 6) => v.toFixed(1).padStart(w);
  if (!quiet) {
    console.log('cue'.padEnd(16) + '   ms  peak dB  loud dB  ~Hz');
    for (const r of [...rows.cues].sort((a, b) => b.loud - a.loud))
      console.log(r.cue.padEnd(16) + String(r.ms).padStart(5) + n(r.peak, 9) + n(r.loud, 9) + String(r.hz).padStart(6) +
        (r.loud > mid + 9 ? '  loud' : r.loud < mid - 12 ? '  quiet' : ''));
  }
  console.log('\n' + rows.cues.length + ' cues, middle loudness ' + n(mid).trim() + ' dB (loudest 50 ms, RMS)');
  console.log('Crowded moments (over 0 dB = clipping):');
  for (const r of rows.crowd) console.log('  ' + n(r.peak) + ' dB peak' + (r.over ? ', ' + r.over + ' samples clipped' : '') + '  ' + r.name);
  if (byDefault.length) console.log('Engine events with no cue of their own (silent or handled elsewhere in burst()): ' + byDefault.join(', '));
  if (unused.length) console.log('Cues nothing asks for: ' + unused.join(', '));
  const clipped = rows.cues.filter(r => r.over).map(r => r.cue);
  if (missing.length) console.log('MISSING a case (plays the default beep): ' + missing.join(', '));
  if (clipped.length) console.log('CLIPS on its own: ' + clipped.join(', '));
  process.exit(missing.length || clipped.length ? 1 : 0);
})();
