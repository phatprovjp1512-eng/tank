// Explosions, dust and hit sparks (dist/blast-art.js), without a browser: a canvas that only checks
// what it is asked to do. Every kind of burst, in every colour, in the calm setting too:
//   - runs from the first to the last frame without an error or a broken number;
//   - ends, and leaves nothing behind (no burst, no spark, no smoke that never goes);
//   - stays near its place: nothing opaque is drawn far outside the reach it was given;
//   - a fire does not hide what stands in it for long: smoke is under everybody's feet by half time;
//   - a hundred at once stay within a fixed amount of drawing.
//   node tests/blast.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const code = fs.readFileSync(path.join(__dirname, '../dist/blast-art.js'), 'utf8'), errors = [];
const fail = m => { if (errors.length < 20) errors.push(m); };
const whole = (...v) => { if (!v.every(Number.isFinite)) throw new Error('a broken number: ' + v.join(', ')); };
let calls = 0, watch = null;
const context = el => ({
  createImageData: (w, h) => { whole(w, h); return {data: new world.Uint8ClampedArray(w * h * 4)}; }, putImageData() {}, save() {}, restore() {},
  createRadialGradient: (...v) => { whole(...v); return {addColorStop(k, color) { whole(k); }}; },
  set fillStyle(v) { if (!v || typeof v === 'string' && !/^(#[0-9a-f]{6}|rgba?\([\d., ]+\))$/i.test(v)) throw new Error('a broken colour: ' + v); },
  set globalAlpha(v) { whole(v); }, get globalAlpha() { return 1; },
  fillRect(x, y, w, h) { whole(x, y, w, h); calls++; },
  drawImage(img, x, y, w = img.width, h = img.height) { whole(x, y, w, h); if (!(img.width > 0 && img.height > 0)) throw new Error('an empty picture'); calls++; watch?.(x + w / 2, y + h / 2, w); }
});
const document = {createElement: () => { const el = {width: 0, height: 0}, c = context(el); el.getContext = () => c; return el; }};
const world = vm.createContext({document, performance});
world.Uint8ClampedArray = vm.runInContext('Uint8ClampedArray', world);
vm.runInContext('class Arena {}\n' + code + '\nthis.Arena = Arena;', world);
const arena = (theme, reduced) => Object.assign(new world.Arena(), {ctx: context(), blasts: [], particles: [], s: {mapTheme: theme}, reduced});
const all = () => true, KINDS = ['lua', 'dien', 'may', 'bui', 'gam', 'co', 'tan', 'vo', 'trung'];
const frame = (a, dt) => { a.blastGround(dt, all); a.drawBlasts(all); a.drawParticles(dt, all); a.blastLight((...v) => whole(...v)); };
let runs = 0;
for (const reduced of [false, true]) for (const theme of ['hamda', 'langmo', undefined]) for (const kind of KINDS)
  for (const opt of [{}, {heavy: true, wait: .3}, {tone: ['#7fc75c', '#c0e97c', '#2a7658']}, {tone: 'dat', color: '#ff8095'}, {tone: '#a855f7'}, {tone: 'no-such-tone'}]) for (const r of [12, 50, 170]) {
    const a = arena(theme, reduced), name = [kind, theme, JSON.stringify(opt), r, reduced ? 'calm' : ''].join(' ');
    runs++;
    try {
      a.blast(kind, 500, 400, r, {color: '#ffffff', ...opt});
      let far = 0, t = 0;
      watch = (x, y, w) => { if (w < r * 3) far = Math.max(far, Math.hypot(x - 500, y - 400)); };
      for (; t < 5 && (a.blasts.length || a.particles.length); t += 1 / 30) frame(a, 1 / 30);
      watch = null;
      if (a.blasts.length || a.particles.length) fail(name + ': still there after 5 s');
      if (far > r * 1.35 + 45) fail(name + ': drawn ' + Math.round(far) + ' px away');
    } catch (e) { fail(name + ': ' + e.message); }
  }
// One long frame, as after a hidden tab, must not break anything either.
try { const a = arena('hamda', false); for (const kind of KINDS) a.blast(kind, 0, 0, 60, {color: '#ffffff'}); frame(a, 1 / 60); frame(a, 4); frame(a, 4); if (a.blasts.length) fail('a long frame leaves bursts behind'); } catch (e) { fail('long frame: ' + e.message); }
{ // Smoke of a barrel: what is still drawn over the heroes after .55 s covers little of the ground.
  const a = arena('hamda', false); let over = 0, frames = 0;
  a.blast('lua', 0, 0, 112);
  for (let t = 0; t < 1.6; t += 1 / 60) { a.blastGround(1 / 60, all); if (t > .55) { watch = (x, y, w) => { over += w * w * .5; }; frames++; } a.drawBlasts(all); watch = null; }
  const part = over / frames / (Math.PI * 112 * 112);
  if (part > .1) fail('smoke of a barrel hides ' + Math.round(part * 100) + '% of its circle after half a second');
}
{ const a = arena('hamda', false); for (let k = 0; k < 100; k++) a.blast('lua', k * 9, 0, 112); calls = 0; let most = 0; for (let k = 0; k < 40; k++) { calls = 0; frame(a, 1 / 60); most = Math.max(most, calls); } if (a.blasts.length > 61) fail('too many bursts are kept'); if (most > 12000) fail('100 barrels ask for ' + most + ' drawings in one frame'); console.log('100 barrels at once: at most ' + most + ' small drawings in a frame'); }
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Explosions: ' + runs + ' bursts of ' + KINDS.length + ' kinds ran, ended and stayed in their place');
