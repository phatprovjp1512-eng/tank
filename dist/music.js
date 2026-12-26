// The music, made on the spot with Web Audio: no files, no samples. Each tune is a few lines of
// notes below; the parts of a tune have a level, and the game asks for more or fewer of them, so a
// quiet cellar becomes a fight without the tune starting over.
//
//   quan   the inn: 6/8, G major, a flute and a plucked bass
//   ham1   Hầm Đá: D minor, slow, dripping       ham2  Hang Nấm: bells, E minor with a low second
//   ham3   Lăng Mộ Cổ: a reed over a hand drum   trum  a boss: fast, moves up with the floor
//   tran   every other mode
//
// Level 0 is walking about, 1 a fight, 2 the last stretch of a boss. Quieter than any effect on
// purpose: what you must hear (a warning, a hit) is an effect. Pictures of loudness:
//   node .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs
(function (root) {
'use strict';
const SEMI = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
const midi = name => { const m = /^([a-g])(#|b)?(\d)$/.exec(name); return m ? 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : 0; };
const hertz = n => 440 * 2 ** ((n - 69) / 12);
// "d5:4 .:2" -> [[step, midi, length] ...]; a bar is a string, bars are played one after the other.
const line = (bars, per) => bars.flatMap((bar, k) => { let at = k * per; return bar.trim().split(/\s+/).map(q => { const [n, len] = q.split(':'), note = [at, n === '.' ? 0 : midi(n), +len]; at += +len; return note; }).filter(q => q[1]); });
const CHORD = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10]};
const chord = name => { const m = /^([A-G])(#|b)?(m|7)?$/.exec(name); return {root: 36 + SEMI[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), tones: CHORD[m[3] || '']}; };

// part: {by: instrument, level, vol, up: semitones, ...} with either `notes` (written out) or
// `chords` played by a `figure`: one sign a step: digits pick a chord tone (0 root, 1 third, 2 fifth,
// 3 the octave ...), x is the drum itself, . is nothing.
const TUNES = {
  quan: {step: .118, per: 12, bars: 24, chords: 'G G C G Em C D D C D Bm Em C D G G G G C G Em C D G'.split(' '), parts: [
    {by: 'flute', level: 0, vol: .034, notes: ['d5:4 b4:2 g4:4 a4:2', 'b4:4 d5:2 g5:6', 'e5:4 d5:2 c5:4 e5:2', 'd5:10 .:2', 'b4:4 d5:2 e5:4 g5:2', 'e5:4 d5:2 b4:4 a4:2', 'a4:4 b4:2 d5:4 e5:2', 'a4:8 .:4',
      'g5:4 e5:2 c5:4 e5:2', 'f#5:4 d5:2 a4:6', 'f#5:4 d5:2 b4:4 d5:2', 'e5:6 g5:6', 'e5:4 c5:2 g4:4 c5:2', 'd5:4 a4:2 f#4:4 a4:2', 'b4:4 a4:2 g4:6', 'g4:8 .:4']},
    {by: 'bell', level: 0, vol: .012, notes: [...Array(16).fill('.:12'), 'g5:6 d5:6', 'b5:6 g5:6', 'c6:6 g5:6', 'b5:12', 'g5:6 b5:6', 'c6:4 b5:2 g5:6', 'a5:6 f#5:6', 'g5:12']},
    {by: 'pluck', level: 0, vol: .021, up: 12, figure: '0.....2.....'},
    {by: 'pluck', level: 0, vol: .0125, up: 24, figure: '..1.2...1.2.'},
    {by: 'hat', level: 0, vol: .006, figure: 'x...x.x...x.'}]},
  ham1: {step: .139, per: 16, bars: 16, chords: 'Dm Dm Bb C Dm Gm A A Dm Dm Bb C Gm Dm A Dm'.split(' '), parts: [
    {by: 'pad', level: 0, vol: .015, up: 12, figure: '0...............', long: 15}, {by: 'pad', level: 0, vol: .009, up: 12, figure: '2...............', long: 15},
    {by: 'drip', level: 0, vol: .024, notes: ['.:4 d5:4 a4:4 f4:4', 'e4:8 .:8', '.:4 d5:4 bb4:4 f4:4', 'g4:8 .:8', '.:4 f5:4 d5:4 a4:4', 'bb4:6 a4:2 g4:8', 'a4:8 c#5:8', 'e5:6 .:10', '.:16', '.:8 a5:4 f5:4', '.:16', '.:8 g5:4 e5:4', '.:4 d5:4 bb4:8', '.:4 a4:4 f4:8', 'e4:4 a4:4 c#5:8', 'd5:8 .:8']},
    {by: 'bass', level: 1, vol: .03, figure: '0.00..0.0.00..3.'}, {by: 'kick', level: 1, vol: .085, figure: 'x.......x.x.....'}, {by: 'snare', level: 1, vol: .03, figure: '....x.......x..x'}, {by: 'hat', level: 1, vol: .011, figure: 'x.x.x.x.x.x.x.xx'},
    {by: 'pulse', level: 1, vol: .0105, up: 24, figure: '0.2.3.2.1.2.3.2.'}]},
  ham2: {step: .144, per: 16, bars: 16, chords: 'Em F Em D Em C Am B Em F Em D C Am B Em'.split(' '), parts: [
    {by: 'pad', level: 0, vol: .013, up: 12, figure: '0...............', long: 15},
    {by: 'bell', level: 0, vol: .021, notes: ['b4:6 e5:6 g5:4', 'a5:4 f5:4 c5:8', 'b4:6 e5:6 b5:4', 'a5:8 f#5:8', 'g5:6 e5:6 b4:4', 'c5:6 e5:6 g5:4', 'a5:4 e5:4 c5:8', 'd#5:8 b4:8']},
    {by: 'drip', level: 0, vol: .011, up: 36, figure: '..0.....2...1...'},
    {by: 'bass', level: 1, vol: .03, figure: '0..0..0.0..0..2.'}, {by: 'kick', level: 1, vol: .085, figure: 'x..x....x..x....'}, {by: 'snare', level: 1, vol: .028, figure: '....x.......x...'}, {by: 'hat', level: 1, vol: .011, figure: '..x...x...x...x.'},
    {by: 'pulse', level: 1, vol: .0095, up: 24, figure: '0.1.2.3.2.1.0.2.'}]},
  ham3: {step: .15, per: 16, bars: 16, chords: 'A Bb A Gm A Dm Bb A A Bb A Gm Dm Gm Bb A'.split(' '), parts: [
    {by: 'pad', level: 0, vol: .013, up: 12, figure: '0...............', long: 15},
    {by: 'reed', level: 0, vol: .02, notes: ['a4:3 bb4:3 c#5:6 .:4', 'd5:3 c#5:3 bb4:6 .:4', 'c#5:3 d5:3 e5:4 f5:2 e5:4', 'd5:3 c#5:1 bb4:4 g4:4 .:4', 'a4:3 c#5:3 e5:6 .:4', 'f5:3 e5:3 d5:6 .:4', 'bb4:3 c#5:3 d5:2 c#5:4 bb4:4', 'a4:12 .:4']},
    {by: 'tom', level: 0, vol: .042, figure: 'x.....x...x.....'}, {by: 'hat', level: 0, vol: .007, figure: '...x....x....x..'},
    {by: 'bass', level: 1, vol: .03, figure: '0..0..0...0.0.0.'}, {by: 'kick', level: 1, vol: .08, figure: 'x.....x...x.....'}, {by: 'snare', level: 1, vol: .028, figure: '....x.......x.x.'}, {by: 'pulse', level: 1, vol: .0095, up: 24, figure: '0..2..3.2..1..2.'}]},
  trum: {step: .102, per: 16, bars: 32, chords: 'Em Em C D Em G A B Em Em C D Em G A B C D Em Em C D B B C D Em Em C D B B'.split(' '), parts: [
    {by: 'bass', level: 0, vol: .034, figure: '0.000.000.000.03'}, {by: 'kick', level: 0, vol: .095, figure: 'x...x...x...x.x.'}, {by: 'hat', level: 0, vol: .012, figure: '..x...x...x...xx'},
    {by: 'snare', level: 1, vol: .036, figure: '....x.......x...'},
    {by: 'lead', level: 1, vol: .0185, notes: ['e5:4 b4:2 e5:2 g5:4 f#5:4', 'e5:6 d5:2 b4:8', 'c5:4 g4:2 c5:2 e5:4 d5:4', 'd5:6 e5:2 f#5:8', 'e5:4 b4:2 e5:2 g5:4 a5:4', 'b5:6 a5:2 g5:8', 'a5:4 g5:4 e5:4 c#5:4', 'd#5:8 f#5:8',
      '.:16', '.:16', '.:16', '.:16', 'e5:4 b4:2 e5:2 g5:4 a5:4', 'b5:6 a5:2 g5:8', 'a5:4 g5:4 e5:4 c#5:4', 'd#5:8 f#5:8',
      'g5:8 e5:4 c5:4', 'a5:8 f#5:4 d5:4', 'b5:12 a5:2 g5:2', 'e5:16', 'g5:8 a5:4 g5:4', 'f#5:8 d5:4 a4:4', 'b4:4 d#5:4 f#5:4 a5:4', 'b5:12 .:4',
      'g5:8 e5:4 c5:4', 'a5:8 f#5:4 d5:4', 'b5:12 a5:2 g5:2', 'e5:16', '.:16', '.:16', 'b4:4 d#5:4 f#5:4 a5:4', 'b5:12 .:4']},
    {by: 'pulse', level: 1, vol: .008, up: 24, figure: '0.2.0.2.1.2.1.2.'}, {by: 'pulse', level: 2, vol: .012, up: 36, figure: '0123210123213210'}]},
  ve07: {step: .162, per: 12, bars: 16, chords: 'Am Am F E Am C Dm E Am Am F E Dm Am E Am'.split(' '), parts: [   // Chuyến Bay 07: a music box, a little out of breath
    {by: 'bell', level: 0, vol: .02, notes: ['e5:3 c5:3 a4:6', 'b4:3 c5:3 e5:6', 'f5:3 c5:3 a4:6', 'e5:6 g#4:6', 'a5:3 e5:3 c5:6', 'g5:3 e5:3 c5:6', 'f5:3 d5:3 a4:6', 'g#4:6 .:6', 'e5:3 c5:3 a4:6', 'b4:3 c5:3 e5:6', 'a5:3 f5:3 c5:6', 'b5:6 g#5:6', 'a5:3 f5:3 d5:6', 'c5:3 a4:3 e4:6', 'g#4:6 b4:6', 'a4:9 .:3']},
    {by: 'pad', level: 0, vol: .011, up: 12, figure: '0...........', long: 11}, {by: 'pad', level: 0, vol: .007, up: 12, figure: '1...........', long: 11}, {by: 'drip', level: 0, vol: .008, up: 36, figure: '......2...1.'},
    {by: 'bass', level: 1, vol: .028, figure: '0.....0..0..'}, {by: 'tom', level: 1, vol: .04, figure: 'x.....x.....'}, {by: 'hat', level: 1, vol: .009, figure: '..x..x..x..x'}, {by: 'pulse', level: 1, vol: .008, up: 24, figure: '0.1.2.1.2.1.'}]},
  tran: {step: .119, per: 16, bars: 16, chords: 'Am F C G Am F Dm E Am F C G Dm F E E'.split(' '), parts: [
    {by: 'bass', level: 0, vol: .026, figure: '0..00.0.0..00.2.'}, {by: 'kick', level: 0, vol: .07, figure: 'x.......x.x.....'}, {by: 'hat', level: 0, vol: .009, figure: '..x...x...x...x.'},
    {by: 'pluck', level: 0, vol: .015, up: 12, notes: ['a4:2 c5:2 e5:4 d5:2 c5:2 d5:4', 'c5:4 a4:4 f4:8', 'g4:2 c5:2 e5:4 g5:4 e5:4', 'd5:8 b4:4 g4:4', 'a4:2 c5:2 e5:4 a5:4 g5:4', 'f5:4 e5:2 c5:2 a4:8', 'd5:4 f5:4 a5:4 f5:4', 'e5:8 g#4:8']},
    {by: 'snare', level: 1, vol: .024, figure: '....x.......x...'}, {by: 'pulse', level: 1, vol: .008, up: 24, figure: '0.2.3.2.1.2.3.2.'}]}
};
// A tune as plain events, worked out once: {by, level, vol, at (step), n (midi), len}.
const score = {};
function read(name) {
  if (score[name]) return score[name];
  const tune = TUNES[name], all = tune.per * tune.bars, steps = Array.from({length: all}, () => []), chords = tune.chords.map(chord);
  for (const p of tune.parts) {
    const put = (at, n, len) => steps[at].push({by: p.by, level: p.level, vol: p.vol, n, len});
    if (p.notes) { const long = p.notes.length * tune.per; for (const [at, n, len] of line(p.notes, tune.per)) if (long * 2 === all) { put(at, n + (p.up || 0), len); put(at + long, n + (p.up || 0), len); } else put(at, n + (p.up || 0), len); }
    else for (let bar = 0; bar < tune.bars; bar++) [...p.figure].forEach((sign, k) => {
      if (sign === '.') return;
      const {root: low, tones} = chords[bar], q = +sign || 0;
      put(bar * tune.per + k, sign === 'x' ? 0 : low + tones[q % 3] + 12 * Math.floor(q / 3) + (p.up || 0), p.long || 2);
    });
  }
  return score[name] = {...tune, all, steps};
}

// ---- The players ---------------------------------------------------------------------------------
// wave, cut (low-pass), attack, how long it rings, how much goes to the echo.
const BY = {
  flute: ['triangle', 0, .03, 1, .22], bell: ['sine', 0, .004, 3.2, .45, 2.76], pluck: ['triangle', 0, .004, .9, .1], pad: ['sawtooth', 420, .5, 1, .1], drip: ['sine', 0, .004, 2.2, .6, 2],
  reed: ['square', 1500, .04, 1, .3], bass: ['square', 520, .005, .9, 0], pulse: ['square', 2400, .004, .8, .12], lead: ['sawtooth', 2300, .012, 1, .22]
};
// Set by music-report.cjs: the average of a tune a little under the loudest moment of a middling effect.
const VOLUME = .55;
class Music {
  constructor() { this.name = ''; this.level = 0; this.want = 0; this.up = 0; this.loud = 1; this.step = 0; this.next = 0; this.timer = 0; }
  // Everything goes through one volume; levels above 0 have a volume of their own that glides.
  open(ctx) {
    if (this.ctx === ctx) return;
    this.ctx = ctx; this.out = ctx.createGain(); this.out.gain.value = 0; this.out.connect(ctx.desk || ctx.destination);
    this.layer = [0, 1, 2].map(k => { const g = ctx.createGain(); g.gain.value = k ? 0 : 1; g.connect(this.out); return g; });
    this.echo = ctx.createDelay(1); this.echo.delayTime.value = .31; const back = ctx.createGain(), wet = ctx.createGain(), dull = ctx.createBiquadFilter(); back.gain.value = .34; wet.gain.value = .8; dull.type = 'lowpass'; dull.frequency.value = 1900;
    this.echo.connect(dull); dull.connect(back); back.connect(this.echo); dull.connect(wet); wet.connect(this.out);
    this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = this.noise.getChannelData(0); let v = 7; for (let i = 0; i < d.length; i++) { v = v * 16807 % 2147483647; d[i] = v / 1073741823.5 - 1; }
  }
  // What the game wants now. Called often; does nothing when nothing changed.
  // up: semitones. loud: 0-1, for behind a menu. A new tune starts once the old one has faded.
  ask(ctx, name, {level = 0, up = 0, loud = 1} = {}) {
    if (!ctx || ctx.state !== 'running') return;
    this.open(ctx);
    const t = ctx.currentTime;
    if (name !== this.name || up !== this.up) {
      const gap = this.name ? .7 : 0;
      this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(0, t, .16);
      this.name = name; this.up = up; this.step = 0; this.next = t + gap + .06; this.loud = -1; this.level = -1; this.due = t + gap;
    }
    if (loud !== this.loud && t >= (this.due || 0)) { this.loud = loud; this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(name ? loud * VOLUME : 0, t, .25); }
    if (level !== this.level) { this.level = level; this.layer.forEach((g, k) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(k <= level ? 1 : 0, t, k <= level ? .18 : .7); }); }
    if (name && !this.timer) this.timer = setInterval(() => this.run(), 60);
    if (!name && this.timer) { clearInterval(this.timer); this.timer = 0; }
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = 0; this.name = ''; if (this.ctx) { const t = this.ctx.currentTime; this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(0, t, .08); } }
  run(ahead = .22) {
    const {ctx} = this, tune = read(this.name);
    if (ctx.state !== 'running' && !ctx.startRendering) return;
    if (this.next < ctx.currentTime - .3) this.next = ctx.currentTime + .05;   // the page was asleep
    while (this.next < ctx.currentTime + ahead) {
      const step = tune.step * (this.level === 2 ? .94 : 1);
      for (const e of tune.steps[this.step]) if (e.level <= Math.max(0, this.level)) this.note(e, this.next, step);
      this.step = (this.step + 1) % tune.all; this.next += step;
    }
  }
  note(e, t, step) {
    const {ctx} = this, to = this.layer[e.level], gain = ctx.createGain();
    gain.connect(to);
    if (BY[e.by]) {
      const [wave, low, attack, ring, wet, over] = BY[e.by], f = hertz(e.n + this.up), len = Math.max(.07, e.len * step * ring * (ring > 1 ? 1 : .94)), osc = ctx.createOscillator();
      osc.type = wave; osc.frequency.value = f;
      gain.gain.setValueAtTime(.0001, t); gain.gain.linearRampToValueAtTime(e.vol, t + attack);
      if (ring > 1 || e.by === 'pluck' || e.by === 'pulse' || e.by === 'bass') gain.gain.exponentialRampToValueAtTime(.0002, t + len);
      else { gain.gain.setValueAtTime(e.vol, t + Math.max(attack, len - .08)); gain.gain.linearRampToValueAtTime(.0001, t + len); }
      if (e.by === 'flute' || e.by === 'reed' || e.by === 'lead') { const lfo = ctx.createOscillator(), deep = ctx.createGain(); lfo.frequency.value = 5.2; deep.gain.setValueAtTime(0, t); deep.gain.linearRampToValueAtTime(f * .006, t + Math.min(.4, len)); lfo.connect(deep); deep.connect(osc.frequency); lfo.start(t); lfo.stop(t + len + .05); }
      let from = osc;
      if (low) { const dull = ctx.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = low; osc.connect(dull); from = dull; }
      from.connect(gain); osc.start(t); osc.stop(t + len + .05);
      if (over) { const top = ctx.createOscillator(), soft = ctx.createGain(); top.type = 'sine'; top.frequency.value = f * over; soft.gain.setValueAtTime(e.vol * .35, t); soft.gain.exponentialRampToValueAtTime(.0002, t + len * .4); top.connect(soft); soft.connect(to); top.start(t); top.stop(t + len * .4 + .05); }
      if (wet) { const send = ctx.createGain(); send.gain.value = wet; gain.connect(send); send.connect(this.echo); }
      return;
    }
    if (e.by === 'kick' || e.by === 'tom') {
      const osc = ctx.createOscillator(), [from, down, len] = e.by === 'kick' ? [150, 42, .16] : [210, 96, .2];
      osc.type = 'sine'; osc.frequency.setValueAtTime(from, t); osc.frequency.exponentialRampToValueAtTime(down, t + len * .7);
      gain.gain.setValueAtTime(e.vol, t); gain.gain.exponentialRampToValueAtTime(.0002, t + len); osc.connect(gain); osc.start(t); osc.stop(t + len + .02);
      return;
    }
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), [kind, f, len] = e.by === 'snare' ? ['bandpass', 1900, .13] : ['highpass', 7200, .045];
    src.buffer = this.noise; band.type = kind; band.frequency.value = f; if (kind === 'bandpass') band.Q.value = .6;
    gain.gain.setValueAtTime(e.vol, t); gain.gain.exponentialRampToValueAtTime(.0002, t + len);
    src.connect(band); band.connect(gain); src.start(t, (this.step * .037) % .3); src.stop(t + len + .02);
  }
}
const api = {Music, TUNES, VOLUME, read, midi};
if (typeof module === 'object' && module.exports) module.exports = api; else root.TankMusic = api;
})(typeof globalThis === 'object' ? globalThis : this);
