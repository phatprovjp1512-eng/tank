// Explosions, dust and hit sparks (part of Arena, render.js). Pixel art made by the code below: no
// smooth circles, no see-through smoke. Every burst has three beats:
//   flash   one or two frames, the brightest and smallest
//   body    puffs that shoot out fast and slow down, cooling from white to their own dark
//   after   smoke that breaks up into holes, sparks that fall, a mark that stays on the ground
//
// What it is made of tells what it was: fire is powder (barrels, Thuốc Nổ, monsters that blow up),
// dust is weight (stamps, falling rocks, roars), cyan is only ever Kỹ Sư's machine, and a boss
// bursts into its own stuff. The ring runs out to exactly the reach of the damage.
//
//   arena.blast('lua', x, y, 84)              see RECIPES for the kinds
//   arena.blast('no', x, y, 90, {tone: [...], wait: .2})
//
// blastGround draws what lies on the floor (before the warnings, so it never hides one) and moves
// the time on; drawBlasts draws what is in the air. Pictures only: no rule of the match is here.
(() => {
'use strict';
const TAU = Math.PI * 2, INK = '#14101d';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const roll = (lo, hi) => lo + Math.random() * (hi - lo);
const out = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
const grain = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});

// Colours from the edge to the light: [edge, shade, body, light]. A puff walks down the list as it
// cools. `glow` puffs shine from the inside, the others are lit from the upper left like the walls.
const SMOKE = [['#33293f', '#544a63', '#776c86', '#a097ab'], ['#2b2537', '#453d55', '#625872', '#857b93']];
const TONES = {
  lua: {glow: 4, steps: [
    ['#ffe08a', '#fff4cc', '#ffffff', '#ffffff'], ['#f08a2a', '#ffc24a', '#ffe98f', '#fffbe0'],
    ['#b93a1c', '#ec7424', '#ffb53c', '#ffe98f'], ['#5e2028', '#a8341f', '#dd6222', '#ffa838'],
    ['#33222f', '#58303a', '#7d4a48', '#a86f5c'], ...SMOKE]},
  dien: {glow: 5, steps: [
    ['#a8f0ff', '#e2fbff', '#ffffff', '#ffffff'], ['#3fb8f5', '#8be6ff', '#d6f9ff', '#ffffff'],
    ['#2a7fe0', '#4fc4fa', '#a4eeff', '#f2fdff'], ['#1f4fae', '#2f86e4', '#5fd2ff', '#c9f7ff'],
    ['#1b2f6b', '#24509f', '#3a86d8', '#7fd6ff']]},
  hamda: {steps: [['#8c879e', '#a8a3b6', '#c4bfcc', '#dcd7de'], ['#7b768e', '#928da4', '#aaa5b7', '#c2bdca'], ['#6b6780', '#7f7a92', '#938ea5', '#a8a3b6']]},
  hangnam: {steps: [['#8b8781', '#a8a395', '#c6c0ab', '#e0dac2'], ['#74737a', '#8e8c8c', '#a8a59c', '#c3bfad'], ['#5f6070', '#74747f', '#8a8a8e', '#a2a19d']]},
  langmo: {steps: [['#ad7c54', '#c99868', '#e3b885', '#f5d6a8'], ['#94674a', '#af805a', '#c99a70', '#e0b88a'], ['#7d553f', '#956a4d', '#ad8060', '#c69a76']]},
  dat: {steps: [['#8a7458', '#b39b78', '#d8c4a0', '#f6e9cd'], ['#6f5d4b', '#94806a', '#b9a58b', '#dccdb2'], ['#5d4f45', '#7b6b5d', '#9b8a78', '#bcae9b']]}
};
// Tones for a monster bursting into its own stuff: one row for each of its colours, so that a puff
// is never two colours at once.
const mix = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), at = s => Math.round((p >> s & 255) + ((q >> s & 255) - (p >> s & 255)) * k); return '#' + ((1 << 24) + (at(16) << 16) + (at(8) << 8) + at(0)).toString(16).slice(1); };
function toneOf(color) {
  const w = k => mix(color, '#ffffff', k), d = k => mix(color, INK, k);
  TONES[color] ??= {glow: 1, steps: [[w(.35), w(.7), '#ffffff', '#ffffff'], [d(.34), color, w(.34), w(.7)], [d(.52), d(.2), color, w(.34)], [d(.68), d(.42), d(.2), color]]};
  return color;
}

// A name in TONES or one colour; anything else gives '', and the burst takes its usual look.
const known = tone => TONES[tone] ? tone : /^#[0-9a-f]{6}$/i.test(tone) ? toneOf(tone) : '';

// ---- Sprites, painted the first time they are needed ----------------------------------------------
const art = new Map(); (globalThis.Repaint ??= []).push(() => art.clear());
const painted = (key, make) => {
  let v = art.get(key);
  if (!v) { if (art.size > 1100) art.clear(); art.set(key, v = make()); }
  return v;
};
// Paints one pixel at a time: color(dx, dy) from the middle, '' for nothing.
function dots(w, h, color) {
  const el = canvas(w, h), c = el.getContext('2d'), img = c.createImageData(w, h), rgb = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = color(x - (w >> 1), y - (h >> 1), x, y);
    if (!v) continue;
    let n = rgb.get(v); if (n === undefined) rgb.set(v, n = parseInt(v.slice(1), 16));
    const i = (y * w + x) * 4;
    img.data[i] = n >> 16; img.data[i + 1] = n >> 8 & 255; img.data[i + 2] = n & 255; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return el;
}
// The shape of a puff, r px, one byte for each pixel: 0 nothing, 1 edge, 2 shade, 3 body, 4 light.
// Fire is one ball that shines from inside; smoke is a clump of smaller balls lit from the upper
// left. This is the slow part, so it is worked out ahead (see warm) and shared by all colours.
const SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 21, 24, 28, 32, 36], sized = r => { let k = 0; while (k < SIZES.length - 1 && SIZES[k + 1] <= r) k++; return SIZES[k]; };
const shapes = new Map();
function shape(glow, r, v) {
  const key = (glow ? 1000 : 0) + r * 10 + v;
  let map = shapes.get(key);
  if (map) return map;
  const size = r * 2 + 3, mid = r + 1;
  shapes.set(key, map = new Uint8Array(size * size));
  // The balls of a clump: a large one low in the middle, smaller ones round its top and sides.
  const balls = glow || r < 5 ? null : [[0, r * .16, r * .74, 0], ...Array.from({length: 6}, (_, k) => { const a = -Math.PI / 2 + (k - 2.5) * (.86 + .1 * grain(k, v)) + v * .3, q = r * (.3 + .13 * grain(v, k, 5)); return [Math.cos(a) * (r - q), Math.sin(a) * (r - q), q, r * .3 * grain(k, v, 9)]; })];
  for (let i = 0, y = -mid; y <= mid; y++) for (let x = -mid; x <= mid; x++, i++) {
    const d = Math.sqrt(x * x + y * y);
    if (d > r + 1) continue;
    let l = 0;
    if (balls) {
      let high = -1;
      for (const [cx, cy, q, up] of balls) { const dx = x - cx, dy = y - cy, z = q * q - dx * dx - dy * dy; if (z >= 0) { const h = Math.sqrt(z) + up; if (h > high) { high = h; l = (-.52 * dx - .8 * dy) / q; } } }
      if (high < 0) continue;
    } else {
      const a = r < 4 ? 0 : Math.atan2(y, x), rim = r < 4 ? r + .3 : r * (.9 + .07 * Math.sin(a * 3 + v * 1.9) + .05 * Math.sin(a * 5 - v * 2.7)) + .3;
      if (d > rim) continue;
      if (glow) { const q = Math.sqrt((x + r * .16) ** 2 + (y + r * .1) ** 2) / rim; map[i] = q < .38 ? 4 : q < .66 ? 3 : q < .88 ? 2 : 1; continue; }
      l = (-.55 * x - .83 * y) / rim;
    }
    l -= .3 * y / r;
    map[i] = l > .56 ? 4 : l > .04 ? 3 : l > -.5 ? 2 : 1;
  }
  return map;
}
// Every shape a burst can ask for, a few at a time, so that the first one costs nothing.
const ahead = [];
for (let v = 0; v < 2; v++) {
  for (const r of [162, 91]) ahead.push(() => cracks(r, v, 0));                                  // a boss
  for (const r of [112, 84, 50]) for (const k of [0, 1]) ahead.push(() => star('lua', Math.round(r * .62 * (k ? 1 : .8)), 9, v), () => scorch(Math.round(r * .8), v, k * 2), () => scorch(Math.round(r * .8), v, k * 2 + 1));  // barrel, Thuốc Nổ, hero
}
for (const r of SIZES) for (const glow of [true, false]) for (let v = 0; v < 4; v++) ahead.push(() => shape(glow, r, v));
const warm = ms => { const end = performance.now() + ms; while (ahead.length && performance.now() < end) ahead.pop()(); };
// One puff in its colours. bite 0-5: how far it has broken up. A frame spends at most a few ms on
// new pictures: after that a puff keeps the one it had (`old`) for a frame longer.
let spent = 0;
const rgba = hex => { const n = parseInt(hex.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
function puff(tone, step, r, bite, v, old) {
  const set = TONES[tone];
  step = Math.min(step, set.steps.length - 1); r = sized(r);
  const key = 'p' + tone + step + '|' + r + '|' + bite + '|' + v;
  if (old && spent > 2.5 && !art.has(key)) return old;
  return painted(key, () => {
    const began = performance.now(), map = shape(step < (set.glow || 0), r, v), size = r * 2 + 3, mid = r + 1, el = canvas(size, size), c = el.getContext('2d'), img = c.createImageData(size, size), px = new Uint32Array(img.data.buffer), inks = (set.inks ??= set.steps.map(row => row.map(rgba)))[step];
    // Holes: one that grows from a side, and crumbs.
    const bx = mid + [.5, -.45, .1, -.15][v] * r, by = mid + [-.35, -.3, .5, -.55][v] * r, hole = bite && r > 2 ? (r * (.2 + bite * .2)) ** 2 : -1, wave = r * .5, crumbs = bite > 1 && r > 2 ? bite * .06 : 0;
    for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
      const n = map[i];
      if (!n) continue;
      if (hole > 0) { const dx = x - bx, dy = y - by; if (dx * dx + dy * dy + wave * ((x * 7 + y * 5 >> 2) % 5 - 2) < hole) continue; }
      if (crumbs && grain(x / 3 | 0, y / 3 | 0, v) < crumbs) continue;
      px[i] = inks[n - 1];
    }
    c.putImageData(img, 0, 0);
    spent += performance.now() - began;
    return el;
  });
}
// The flash: a white star with n rays.
function star(tone, r, n, v) {
  return painted('s' + tone + r + '|' + n + '|' + v, () => {
    const [edge, , body] = TONES[tone].steps[tone === 'lua' || tone === 'dien' ? 1 : 0];
    return dots(r * 2 + 3, r * 2 + 3, (x, y) => {
      if (x * x + y * y > r * r) return '';
      const a = Math.atan2(y, x) + v * .5, k = Math.abs(Math.cos(a * n / 2)), long = .72 + .28 * Math.sin(Math.round(a / TAU * n) * 2.4 + v), rim = r * (.4 + .6 * long * k ** 7), d = Math.hypot(x, y);
      return d > rim ? '' : d < rim * .66 ? '#ffffff' : d < rim * .86 ? body : edge;
    });
  });
}
// Four rays only, long and thin: metal or a shot on a body.
function spark(r, color, turned) {
  return painted('k' + r + color + turned, () => dots(r * 2 + 1, r * 2 + 1, (x, y) => {
    const p = Math.abs(turned ? x + y : x) * (turned ? .72 : 1), q = Math.abs(turned ? x - y : y) * (turned ? .72 : 1), d = Math.min(p, q), l = Math.max(p, q), wide = Math.max(0, r * .3 * (1 - l / r) ** 1.4);
    return l > r || d > wide + .5 ? '' : d <= wide * .62 && l < r * .8 ? '#ffffff' : color;
  }));
}
// Burnt ground, or ground a stamp has cracked. worn 0-3: how much of it is gone.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function scorch(r, v, worn) {
  // Worked out in blocks of 2 px: how far each lies towards the ragged rim, and when it goes.
  const w = r + 2, h = Math.round(r * .7) + 2;
  const left = painted('B' + r + '|' + v, () => {
    const map = new Uint8Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const dx = (x * 2 - w) / r, dy = (y * 2 - h) / r / .7, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1.02) continue;
      const a = Math.atan2(dy, dx), q = d / (.68 + .05 * Math.sin(a * 2 + v * 3) + .1 * Math.sin(a * 7 + v * 2) + .1 * Math.sin(a * 11 - v) + .07 * Math.sin(a * 19 + v)), b = (BAYER[(x & 3) + (y & 3) * 4] + .5) / 16;
      if (q <= 1 && !(q > .62 && b < (q - .62) * 2.4)) map[i] = Math.min(4, 1 + Math.floor(b / .27));
    }
    return map;
  });
  return painted('b' + r + '|' + v + '|' + worn, () => {
    const el = canvas(w * 2, h * 2), c = el.getContext('2d');
    c.fillStyle = INK;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (left[y * w + x] > worn) { let n = 1; while (x + n < w && left[y * w + x + n] > worn) n++; c.fillRect(x * 2, y * 2, n * 2, 2); x += n; }
    return el;
  });
}
function cracks(r, v, worn) {
  return painted('c' + r + '|' + v + '|' + worn, () => {
    const el = canvas(r * 2 + 6, Math.round(r * 1.6) + 6), c = el.getContext('2d'), n = 7;
    const walk = (x, y, a, length, wide) => {
      for (let l = 0; l < length; l += 2) {
        if (l % 14 < 2) a += (grain(l, a * 10, v) - .5) * 1.1;
        x += Math.cos(a) * 2; y += Math.sin(a) * 1.5;
        const w = Math.max(1, Math.round(wide * (1 - l / length) + .4));
        if (worn && grain(x >> 2, y >> 2, v) < worn * .28) continue;
        c.fillStyle = 'rgba(255, 246, 225, .22)'; c.fillRect(Math.round(x), Math.round(y) + w, w, 1);
        c.fillStyle = INK; c.fillRect(Math.round(x), Math.round(y), w, w);
        if (wide > 2 && l > length * .3 && l < length * .3 + 2) walk(x, y, a + (grain(v, l) < .5 ? .8 : -.8), length * .4, 2);
      }
    };
    for (let k = 0; k < n; k++) walk(el.width / 2, el.height / 2, k / n * TAU + grain(k, v) * .7, r * (.5 + .45 * grain(v, k, 3)), 4);
    return el;
  });
}
const glows = {};
const glow = color => glows[color] ??= (() => {
  const el = canvas(64, 64), c = el.getContext('2d'), g = c.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(' + color + ', .75)'); g.addColorStop(.45, 'rgba(' + color + ', .3)'); g.addColorStop(1, 'rgba(' + color + ', 0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return el;
})();

// ---- What each kind is made of --------------------------------------------------------------------
// One puff: starts at `born`, flies out to `far` px along `a`, r px at its largest, and walks through
// `steps` (indexes into its tones) over its life. rise: px a second upwards. from: where it starts.
// whole: the part of its life before it begins to break up. Puffs of a burst with `sink` go under
// everybody's feet from that part of their life on: smoke must not hide a monster or a warning.
const puffOf = (b, born, life, a, far, r, steps, rise = 0, from = 0, whole = .55, tone = b.tones[b.puffs.length % b.tones.length]) => b.puffs.push({born, life, a, far, r, steps, rise, from, whole, tone, v: Math.floor(Math.random() * 4)});
const around = (n, fn) => { const turn = Math.random() * TAU; for (let k = 0; k < n; k++) fn(turn + (k + roll(-.28, .28)) / n * TAU, k); };
const FIRE = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], HOT = [0, 0, 1, 1, 2, 2, 3];

const DUSTY = ['bui', 'gam', 'co'];
const RECIPES = {
  // Powder: a ball of fire that boils over, jets that trail smoke, a burnt patch.
  lua(b, few) {
    const {r} = b, s = Math.sqrt(r / 84);
    b.sink = .46; b.star = {r: Math.round(r * .62), n: 9, life: .06}; b.glow = {color: '255, 150, 60', r: r * 1.7, life: .3}; b.light = {r: r * 3.2, life: .42};
    b.ring = {tones: ['#fff8dc', '#ffd978', '#f08a2a'], life: .2, wide: 3};
    b.mark = {make: scorch, r: Math.round(r * .8), alpha: .5, born: .05, life: 2.6};
    around(few ? 5 : 9, a => puffOf(b, roll(0, .035), roll(.56, 1.02) * s, a, r * roll(.42, .72), r * roll(.16, .29), FIRE, 26, r * .1, .62));
    around(few ? 3 : 5, a => puffOf(b, roll(0, .02), roll(.34, .42) * s, a, r * roll(.18, .3), r * roll(.3, .36), HOT, 16, 0, .7));
    // What is left in the middle once the fire is out: smoke that climbs away.
    around(few ? 2 : 4, a => puffOf(b, roll(.14, .24), roll(.62, .9) * s, a, r * roll(.12, .34), r * roll(.15, .21), [3, 4, 5, 5, 6, 6], 50, r * .05, .5));
    if (!few) around(5, a => { const long = r * roll(.8, .98); for (let q = 0; q < 4; q++) puffOf(b, .02 + q * .028, (.34 + .07 * (3 - q)) * s, a, long * (.52 + .16 * q), r * (.15 - .024 * q), [1, 2, 3, 4, 5, 6], 26, r * .2, .6); });
    b.sparks = [few ? 5 : 16, ['#fffbe0', '#ffd35a', '#f28a2c', '#a8341f'], r * 3.3, 3];
  },
  // Only the smoke of something that has already gone up: thick, dark, slow, climbing away.
  khoi(b, few) {
    const {r} = b;
    around(few ? 5 : 10, a => puffOf(b, roll(0, .1), roll(.9, 1.5), a, r * roll(.3, .7), r * roll(.16, .27), [3, 4, 4, 5, 5, 6, 6], 64, r * .1, .5));
    around(few ? 2 : 5, a => puffOf(b, roll(.12, .3), roll(1.1, 1.7), a, r * roll(.08, .3), r * roll(.2, .28), [4, 4, 5, 5, 6, 6], 90, r * .04, .45));
  },
  // Kỹ Sư's orb: the same burst in her own light, quick, no smoke, small bolts instead.
  dien(b, few) {
    const {r} = b;
    b.tones = ['dien']; b.star = {r: Math.round(r * .7), n: 8, life: .05}; b.glow = {color: '95, 210, 255', r: r * 1.6, life: .22}; b.light = {r: r * 2.6, life: .26};
    b.ring = {tones: ['#ffffff', '#a8f0ff', '#2f9bea'], life: .2, wide: 2}; b.bolts = few ? 0 : 5;
    around(few ? 4 : 7, a => puffOf(b, roll(0, .02), roll(.24, .34), a, r * roll(.42, .62), r * roll(.2, .28), [0, 1, 2, 3, 4], 0, r * .1));
    around(3, a => puffOf(b, 0, roll(.2, .26), a, r * .16, r * .34, [0, 0, 1, 2, 3], 0));
    b.sparks = [few ? 3 : 9, ['#ffffff', '#c9f7ff', '#5fd2ff', '#2a7fe0'], r * 4, 2];
  },
  // The drone is a machine: its light first, then the fuel and the smoke.
  may(b, few) {
    const {r} = b;
    RECIPES.dien(b, few);
    around(few ? 3 : 7, a => puffOf(b, roll(.05, .1), roll(.55, .8), a, r * roll(.3, .55), r * roll(.17, .26), [1, 2, 3, 4, 5, 5, 6, 6], 34, r * .1, .6, 'lua'));
    b.mark = {make: scorch, r: Math.round(r * .7), alpha: .45, born: .05, life: 2};
    if (!few) for (let k = 0; k < 7; k++) b.chips.push([['#c6dae6', '#6f7fa6', '#ff9a4a'][k % 3], 3]);
  },
  // Weight on the floor: dust rolls out along the ground, stones hop. heavy: the floor cracks.
  bui(b, few) {
    const {r} = b, n = Math.max(8, Math.round(r / (few ? 9 : 4.4)));
    b.low = true;
    b.ring = {tones: [TONES[b.tones[0]].steps[0][3], TONES[b.tones[0]].steps[0][2], TONES[b.tones[0]].steps[1][2]], life: .2, wide: b.heavy ? 4 : 3};
    around(n, a => puffOf(b, roll(0, .02), roll(.4, .62), a, r * roll(.8, .97), Math.min(16, r * roll(.12, .19)), [0, 1, 1, 2, 2], 5, r * .3, .34));
    if (!few) around(Math.round(n * .7), a => puffOf(b, roll(.02, .07), roll(.34, .5), a, r * roll(.45, .72), Math.min(12, r * roll(.09, .14)), [1, 1, 2, 2], 8, r * .15, .3));
    if (b.heavy) { b.mark = {make: cracks, r: Math.round(r * .95), alpha: .9, born: 0, life: 1.8}; if (r < 120) b.star = {r: Math.round(r * .4), n: 7, life: .04}; }
    if (!few) for (let k = 0; k < (b.heavy ? 14 : 6); k++) b.chips.push([TONES[b.tones[0]].steps[k % 3][k % 2 + 1], k % 3 ? 3 : 4]);
  },
  // A shout: rings of pushed air, one after the other, and the dust it lifts.
  gam(b, few) {
    b.low = true; b.ring = {tones: ['#fff2dc', '#ffc49a', '#d8694a'], life: .42, wide: 4, broken: .25, more: few ? 1 : 3};
    around(few ? 8 : 18, a => puffOf(b, roll(.02, .14), roll(.4, .56), a, b.r * roll(.55, .95), roll(5, 10), [0, 1, 1, 2], 20, b.r * .3));
  },
  // The revive flag: a clean ring and a little dust, nothing that looks like a blow.
  co(b) {
    b.low = true; b.ring = {tones: ['#ffffff', '#ffe27a', '#8fca6f'], life: .5, wide: 3, broken: .2, more: 2};
    around(8, a => puffOf(b, 0, roll(.34, .46), a, 34, roll(4, 7), [0, 1, 2], 18, 12));
  },
  // A small monster is gone: one soft pop of its own colour.
  tan(b, few) {
    around(few ? 3 : 6, a => puffOf(b, roll(0, .03), roll(.26, .38), a, b.r * roll(.4, .72), b.r * roll(.24, .34), [0, 1, 2, 2, 3], 26, b.r * .1));
  },
  // A large one bursts.
  vo(b, few) {
    const {r} = b;
    b.star = {r: Math.round(r * .7), n: 10, life: .07}; b.light = {r: r * 3, life: .4}; b.ring = {tones: ['#ffffff', TONES[b.tones[0]].steps[1][3], TONES[b.tones[0]].steps[1][2]], life: .26, wide: 4};
    around(few ? 6 : 13, a => puffOf(b, roll(0, .05), roll(.5, .8), a, r * roll(.5, .82), r * roll(.13, .22), [0, 1, 1, 2, 2, 3], 18, r * .1));
    around(few ? 3 : 6, a => puffOf(b, 0, roll(.4, .5), a, r * .24, r * roll(.28, .34), [0, 0, 1, 1, 2, 3], 14));
    if (!few) for (let k = 0; k < 22; k++) b.chips.push([TONES[b.tones[k % b.tones.length]].steps[1 + k % 2][1 + k % 3], 3 + k % 3]);
  },
  // Something struck a body.
  trung(b) { b.hit = {r: b.r, color: b.color, life: .1, turned: Math.random() < .5}; }
};

Object.assign(Arena.prototype, {
  // tone: a name in TONES, a colour or a list of colours; wait: seconds until it goes off; heavy: cracks the floor.
  blast(kind, x, y, r, opt = {}) {
    if (this.blasts.length > 60) this.blasts.splice(0, this.blasts.length - 60);
    const b = {kind, x, y, r, t: -(opt.wait || 0), puffs: [], chips: [], low: false, heavy: opt.heavy, color: opt.color, turn: Math.floor(Math.random() * 2), seed: Math.random() * 99, tones: Array.isArray(opt.tone) ? opt.tone.slice(0, 2).map(toneOf) : [known(opt.tone) || (DUSTY.includes(kind) ? TONES[this.s?.mapTheme] ? this.s.mapTheme : 'dat' : 'lua')]};
    const crowd = this.blasts.length > 26;
    RECIPES[kind](b, this.reduced || crowd);
    if (this.reduced) b.star = b.light = null;
    if (crowd) b.ring = null;
    b.puffs.sort((p, q) => p.far * Math.sin(p.a) - q.far * Math.sin(q.a));
    b.life = Math.max(.1, ...b.puffs.map(p => p.born + p.life), b.mark ? b.mark.born + b.mark.life : 0, b.ring ? b.ring.life * (1 + .3 * (b.ring.more || 1)) : 0);
    this.blasts.push(b);
  },
  // The moment it goes off: things that fly are ordinary particles.
  blastBits(b) {
    if (b.sparks) {
      const [n, ramp, speed, size] = b.sparks;
      for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = speed * roll(.45, 1.1), life = roll(.3, .62); this.particles.push({x: b.x + Math.cos(a) * b.r * .2, y: b.y + Math.sin(a) * b.r * .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, ttl: life, life, ramp, color: ramp[0], size: k % 3 ? size : size + 1, drag: 3.4, g: 170, tail: .03}); }
    }
    for (const [color, size] of b.chips) { const a = Math.random() * TAU, v = b.r * roll(1, 2.6); this.particles.push({x: b.x + Math.cos(a) * b.r * .3, y: b.y + Math.sin(a) * b.r * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - roll(110, 210), ttl: roll(.42, .7), color, size, drag: 1.2, g: 620}); }
  },
  blastRing(b, ring, t, r) {
    const c = this.ctx, k = t / ring.life;
    if (k < 0 || k >= 1) return;
    const R = r * (.34 + .66 * out(k * 1.15)), w = Math.max(2, Math.round(ring.wide * (1.25 - k))), gaps = (ring.broken || 0) + Math.max(0, k - .45) * 1.5, n = Math.ceil(TAU * R / w);
    c.fillStyle = ring.tones[k < .28 ? 0 : k < .62 ? 1 : 2];
    for (let i = 0; i < n; i++) {
      if (gaps && grain(Math.floor(i * w / 9), Math.round(b.seed)) < gaps) continue;
      const a = i / n * TAU;
      c.fillRect(Math.round(b.x + Math.cos(a) * R - w / 2), Math.round(b.y + Math.sin(a) * R - w / 2), w, w);
    }
  },
  blastGround(dt, inView) {
    const c = this.ctx;
    spent = 0;
    if (ahead.length) warm(1.2);
    let n = 0;
    for (const b of this.blasts) {
      const before = b.t;
      b.t += dt;
      if (b.t >= b.life) continue;
      this.blasts[n++] = b;
      if (b.t < 0) continue;
      if (!b.lit) { b.lit = true; if (before < 0) b.t = 0; if (!this.reduced) this.blastBits(b); b.boom?.(); }
      if (!inView(b.x, b.y, b.r * 1.7)) continue;
      const m = b.mark, x = Math.round(b.x), y = Math.round(b.y);
      if (m && b.t > m.born) {
        const k = (b.t - m.born) / m.life, el = m.make(m.r, b.turn, k < .55 ? 0 : Math.min(3, 1 + Math.floor((k - .55) / .15)));
        c.globalAlpha = m.alpha; c.drawImage(el, x - (el.width >> 1), y - (el.height >> 1)); c.globalAlpha = 1;
      }
      if (b.glow && b.t < b.glow.life) {
        const R = b.glow.r;
        c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.globalAlpha = (1 - b.t / b.glow.life) ** 1.5;
        c.drawImage(glow(b.glow.color), x - R, y - R, R * 2, R * 2); c.restore();
      }
      if (b.film) { this.filmDraw(b, true); continue; }   // pictures drawn beforehand (fx-art.js)
      if (b.low || b.sink) this.blastPuffs(b, this.blastMid(b), true);
      if (b.ring) for (let k = 0; k < (b.ring.more || 1); k++) this.blastRing(b, b.ring, b.t - k * b.ring.life * .3, b.r * (1 - .12 * k));
    }
    this.blasts.length = n;
  },
  blastPut(el, x, y) { this.ctx.drawImage(el, Math.round(x) - (el.width >> 1), Math.round(y) - (el.height >> 1)); },
  blastMid(b) { return b.y - (b.kind === 'lua' || b.kind === 'vo' ? b.r * .08 : 0); },
  blastPuffs(b, mid, under) {
    for (const p of b.puffs) {
      const u = (b.t - p.born) / p.life;
      if (u < 0 || u >= 1 || under !== (b.low || u > (b.sink || 1))) continue;
      const far = p.from + (p.far - p.from) * out(u * 1.9), size = Math.round(p.r * (.45 + .55 * out(u * 4)) * (u > p.whole ? 1 - (u - p.whole) / (1 - p.whole) * .4 : 1));
      if (size < 1) continue;
      const step = p.steps[Math.min(p.steps.length - 1, Math.floor(u * p.steps.length))], bite = u > p.whole ? Math.min(5, 1 + Math.floor((u - p.whole) / (1 - p.whole) * 5)) : 0;
      this.blastPut(p.el = puff(p.tone, step, size, bite, p.v, p.el), b.x + Math.cos(p.a) * far, mid + Math.sin(p.a) * far * (b.low ? 1 : .9) - p.rise * u * p.life);
    }
  },
  drawBlasts(inView) {
    for (const b of this.blasts) {
      if (b.t < 0 || !inView(b.x, b.y, b.r * 1.7)) continue;
      if (b.film) { this.filmDraw(b, false); continue; }
      const mid = this.blastMid(b);
      this.blastPuffs(b, mid, false);
      if (b.star && b.t < b.star.life) this.blastPut(star(b.tones[0], Math.round(b.star.r * (b.t < b.star.life * .4 ? .8 : 1)), b.star.n, b.turn), b.x, mid);
      if (b.bolts && b.t < .2) this.blastBolts(b);
      if (b.hit && b.t < b.hit.life) { const k = b.t / b.hit.life; this.blastPut(spark(Math.max(3, Math.round(b.hit.r * (k < .35 ? 1 : 1 - (k - .35) * .9))), b.hit.color, b.hit.turned), b.x, b.y); }
    }
  },
  // Short crooked bolts, redrawn every other frame.
  blastBolts(b) {
    const c = this.ctx, turn = Math.floor(b.t * 30);
    for (let k = 0; k < b.bolts; k++) {
      let a = k / b.bolts * TAU + b.seed + turn * .4, x = b.x + Math.cos(a) * b.r * .3, y = b.y + Math.sin(a) * b.r * .3;
      for (let l = 0; l < 4; l++) {
        const bend = a + (grain(k, l, turn + b.seed) - .5) * 2.2, long = b.r * .19;
        for (let q = 0; q < long; q += 2) { c.fillStyle = l < 2 ? '#ffffff' : '#8be6ff'; c.fillRect(Math.round(x), Math.round(y), 2, 2); x += Math.cos(bend) * 2; y += Math.sin(bend) * 2; }
      }
    }
  },
  // How much light the bursts throw into a dark room right now: calls lamp(x, y, reach, strength).
  blastLight(lamp) {
    for (const b of this.blasts) if (b.light && b.t >= 0 && b.t < b.light.life) lamp(b.x, b.y, b.light.r, .95 * (1 - b.t / b.light.life));
  },
  // Every loose bit: squares by default; g pulls it down, drag slows it, ramp cools it through a row
  // of colours, tail draws it as a streak of that many seconds.
  drawParticles(dt, inView) {
    const c = this.ctx;
    let n = 0;
    for (const p of this.particles) {
      if (p.g) p.vy += p.g * dt;
      if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
      if (p.ttl <= 0) continue;
      if (inView(p.x, p.y, 20)) {
        const size = Math.ceil(p.size * Math.min(1, p.ttl * 6));
        c.fillStyle = p.ramp ? p.ramp[Math.min(p.ramp.length - 1, Math.floor((1 - p.ttl / p.life) * p.ramp.length))] : p.color;
        if (p.tail) { const dx = p.vx * p.tail, dy = p.vy * p.tail, m = Math.ceil(Math.hypot(dx, dy) / 2); for (let k = m; k > 0; k--) { const w = Math.max(1, Math.round(size * (1 - k / (m + 1)))); c.fillRect(Math.round(p.x - dx * k / m), Math.round(p.y - dy * k / m), w, w); } }
        c.fillRect(Math.round(p.x), Math.round(p.y), size, size);
      }
      this.particles[n++] = p;
    }
    this.particles.length = n;
  }
});
})();
