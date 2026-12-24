'use strict';
// Pictures for the buttons of a match: what you attack with, your Q, and the small tools.
// Each is drawn once on a 24 x 24 grid in code; a dark line goes round it by itself.
(() => {
const INK = '#14101d', N = 24;
const STEEL = ['#ffffff', '#cdd8ee', '#8d9cc0', '#55618a'], GOLD = ['#fff3b0', '#ffcf40', '#d6901e', '#8a5010'], WOOD = ['#e8b070', '#b87840', '#7c4a26', '#522e18'];
const CYAN = ['#ffffff', '#a6f4ff', '#3cc0ea', '#1b6c9e'], JADE = ['#e4fff4', '#8ff0cd', '#36b08e', '#176050'], RED = ['#ffb3a6', '#f0485a', '#a8243f', '#63142c'];
const BRONZE = ['#ffe9c0', '#f5a850', '#bd6a2a', '#74391a'], IRON = ['#a9b0cc', '#6d7598', '#474d70', '#2e3252'], PURPLE = ['#f2dfff', '#c793ff', '#8d52d6', '#4d2a85'];

function pen(c) {
  const dot = (color, x, y, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const each = (test, color) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (test(x, y)) dot(typeof color === 'function' ? color(x, y) : color, x, y); };
  return {
    dot, each,
    line: (color, x0, y0, x1, y1, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) dot(color, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, w, w); },
    disc: (color, cx, cy, r) => each((x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r + .3, color),
    ring: (color, cx, cy, r, w, from = 0, to = 7) => each((x, y) => { const d = Math.hypot(x - cx, y - cy), a = (Math.atan2(y - cy, x - cx) + Math.PI * 4 - from) % (Math.PI * 2); return d <= r + .25 && d > r - w + .25 && a <= to; }, color),
    // Rows of letters, one palette colour a letter; '.' is empty.
    rows: (x0, y0, map, rows) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') dot(map[ch], x0 + x, y0 + y); }))
  };
}
// A blade along a diagonal, up to the right: lit edge above, dark edge below.
function blade(p, x, y, n, tone, w = 2) {
  for (let k = 0; k <= n; k++) { p.dot(tone[2], x + k, y - k + 1, w, 1); p.dot(tone[1], x + k, y - k, w, 1); p.dot(tone[0], x + k, y - k - 1, w - 1, 1); }
}
const mirror = c => { const el = document.createElement('canvas'); el.width = el.height = N; el.getContext('2d').drawImage(c.canvas, 0, 0); c.clearRect(0, 0, N, N); c.save(); c.translate(N, 0); c.scale(-1, 1); c.drawImage(el, 0, 0); c.restore(); };

const ART = {
  // ---- Attacks -------------------------------------------------------------------------------------
  gun(p) {
    p.rows(1, 5, {a: IRON[0], b: IRON[1], c: IRON[2], d: IRON[3], w: WOOD[0], x: WOOD[1], y: WOOD[2], g: GOLD[1], h: GOLD[2]}, [
      '..aaaaaaaaaaaaa...',
      '.abbbbbbbbbbbbba..',
      '.bccbcbcbccccccb..',
      '.bbbbbbbbbbbbbbb..',
      '.dcccccccccccddd..',
      '..dddddcccddd.....',
      '..wxxyd.d..d......',
      '..wxxy.g.d.d......',
      '.wxxy...ddd.......',
      '.wxxy.............',
      'wxxy..............',
      'wxxyy.............',
      'yyyy..............']);
    for (const [x, y, w, h, c] of [[17, 7, 3, 3, GOLD[0]], [20, 8, 3, 1, GOLD[1]], [18, 4, 1, 3, GOLD[1]], [18, 10, 1, 3, GOLD[1]], [20, 5, 1, 1, GOLD[2]], [21, 4, 1, 1, GOLD[2]], [20, 11, 1, 1, GOLD[2]], [21, 12, 1, 1, GOLD[2]]]) p.dot(c, x, y, w, h);
  },
  javelin(p) {
    p.line(WOOD[2], 2, 21, 15, 8, 2); p.line(WOOD[0], 2, 20, 15, 7);
    for (const k of [4, 5, 8, 9]) p.dot(JADE[2], 2 + k, 21 - k, 2, 1);
    p.each((x, y) => { const u = (x - y + 1) / 2 - 5.2, v = (x + y - 23.5) / 2; return u > -1 && u < 5 && Math.abs(v) <= 1.9 - Math.max(0, u - .6) * .42; }, (x, y) => x + y < 23 ? STEEL[0] : x + y < 25 ? STEEL[1] : STEEL[2]);
    p.line(JADE[1], 13, 11, 18, 14, 2); p.line(JADE[2], 14, 12, 19, 17); p.dot(JADE[2], 19, 15, 2, 1);
  },
  orb(p) {
    p.disc(CYAN[3], 11.5, 11.5, 7.6); p.disc(CYAN[2], 11, 11, 6.6); p.disc(CYAN[1], 10.4, 10.4, 4.6); p.disc(CYAN[0], 9.6, 9.6, 2.5);
    p.rows(12, 12, {a: CYAN[1], b: CYAN[2]}, ['..a', '.a.', 'a..']);
    for (const [x, y] of [[20, 4], [3, 18], [20, 19]]) { p.dot(CYAN[1], x - 1, y, 3, 1); p.dot(CYAN[1], x, y - 1, 1, 3); p.dot(CYAN[0], x, y); }
    p.line(CYAN[1], 2, 6, 5, 3); p.line(CYAN[2], 18, 21, 21, 15);
  },
  swords(p, c) {
    const one = tone => { blade(p, 8, 14, 12, tone); p.line(GOLD[1], 4, 12, 10, 18, 1); p.line(GOLD[2], 4, 13, 9, 18, 1); p.line('#7c3b7a', 3, 19, 6, 16, 2); p.dot(GOLD[1], 2, 20, 2, 2); };
    one(['#e6f2ff', '#a7c4ea', '#5f7fb8']); mirror(c); one(STEEL);
  },
  knife(p) {
    p.each((x, y) => { const u = (x - y) / 2, v = (x + y - 23) / 2; return u > -1 && u < 9.6 && v > -1.6 && v < 2.4 - Math.max(0, u - 4) * .42; }, (x, y) => x + y < 22 ? STEEL[0] : x + y < 25 ? STEEL[1] : STEEL[2]);
    p.line(IRON[3], 9, 11, 13, 15, 1); p.line(IRON[1], 8, 11, 12, 15, 1);
    p.line(WOOD[2], 4, 18, 9, 13, 3); p.line(WOOD[0], 4, 18, 9, 13); p.disc(GOLD[2], 3.5, 19.5, 1.6); p.dot(INK, 3, 19);
    p.line(RED[1], 4, 21, 9, 21); p.line(RED[1], 9, 21, 13, 18); p.line(RED[1], 13, 18, 17, 19); p.line(RED[2], 17, 19, 21, 17);
  },
  sword(p) {
    p.ring('#fff3b8', 6, 17, 16, 2, -Math.PI * .2, .98); p.ring(GOLD[2], 6, 17, 14, 1, -Math.PI * .16, .8);
    blade(p, 7, 15, 13, STEEL, 3); p.line(STEEL[2], 9, 15, 18, 6); p.dot(STEEL[0], 20, 1, 2, 2);
    p.line(GOLD[2], 3, 12, 11, 20, 2); p.line(GOLD[0], 3, 11, 11, 19); p.line(RED[2], 3, 20, 6, 17, 2); p.dot(GOLD[1], 1, 21, 2, 2);
  },
  rings(p) {
    p.ring(BRONZE[2], 11.5, 11.5, 8.4, 3.2); p.ring(BRONZE[1], 11.2, 11.2, 7.9, 2); p.ring(BRONZE[0], 11, 11, 7.8, 1, Math.PI, 1.6);
    for (const [x, y, dx, dy] of [[11, 1, 1, 0], [21, 11, 0, 1], [11, 21, -1, 0], [1, 11, 0, -1]]) for (let k = 0; k < 4; k++) p.dot(k < 2 ? STEEL[0] : STEEL[1], x + dx * k + (dy ? 0 : 0), y + dy * k, dy ? 2 : 1, dy ? 1 : 2);
    p.disc(JADE[2], 11.5, 11.5, 2); p.dot(JADE[0], 11, 10);
  },
  // ---- Q -------------------------------------------------------------------------------------------
  roll(p) {
    p.ring('#ffffff', 13, 12, 9.4, 2.4, Math.PI * 1.02, Math.PI * 1.5); p.ring('#a9e4ff', 13, 12, 7.4, 1, Math.PI * 1.02, Math.PI * 1.5);
    p.rows(1, 11, {a: '#ffffff', b: '#a9e4ff'}, ['aaaaaaa', '.aaaab.', '..aab..', '...b...']);
    // A hero tucked into a ball.
    p.disc(RED[2], 13, 12.3, 4.6); p.disc(RED[1], 12.6, 12.6, 3.6); p.each((x, y) => (x - 14) ** 2 + (y - 10) ** 2 <= 10, '#7a4a2c'); p.each((x, y) => (x - 13.6) ** 2 + (y - 9.2) ** 2 <= 3.4, '#a86a3e');
    p.dot('#f2c79c', 12, 12, 3, 2); p.dot(INK, 13, 12); p.dot(RED[0], 9, 13, 2, 1);
    for (const [x, y, w] of [[0, 4, 5], [0, 19, 4]]) p.dot('#7fc4ee', x, y, w, 1);
  },
  leap(p) {
    p.each((x, y) => ((x - 11.5) / 11) ** 2 + ((y - 19) / 4) ** 2 <= 1 && ((x - 11.5) / 8.4) ** 2 + ((y - 19) / 2.4) ** 2 > 1, (x, y) => y > 19 ? RED[2] : RED[1]);
    p.dot(WOOD[0], 11, 0, 1, 10); p.dot(WOOD[2], 12, 0, 1, 10); p.dot(JADE[1], 10, 3, 4, 1); p.dot(JADE[2], 10, 4, 4, 1);
    p.rows(8, 9, {a: STEEL[0], b: STEEL[1], c: STEEL[2]}, ['.aabbcc.', 'aaabbccc', '.aabbcc.', '.aabbcc.', '..abbc..', '..abbc..', '..abbc..', '...bb...', '...bb...', '...bc...']);
    for (const x of [3, 18]) p.rows(x, 3, {a: '#ffffff', b: '#a9e4ff'}, ['aaa', 'aab', 'aab', '.b.']);
  },
  drone(p) {
    for (const [x, y] of [[4, 6], [19, 6], [4, 17], [19, 17]]) { p.line(IRON[2], x, y, 11.5, 11.5, 2); }
    for (const [x, y] of [[4, 5], [19, 5], [4, 18], [19, 18]]) { p.each((a, b) => ((a - x) / 4.4) ** 2 + ((b - y) / 2.2) ** 2 <= 1, CYAN[2]); p.each((a, b) => ((a - x) / 3.4) ** 2 + ((b - y + .4) / 1.3) ** 2 <= 1, CYAN[1]); p.dot(IRON[3], x - 0, y - 0, 1, 1); }
    p.disc(IRON[2], 11.5, 11.8, 5.2); p.disc(IRON[1], 11.3, 11.2, 4.4); p.disc(IRON[0], 10.6, 10, 2.3); p.disc(IRON[3], 11.5, 12.6, 2.5); p.disc(RED[1], 11.5, 12.6, 1.5); p.dot('#ffe0da', 11, 12);
  },
  dash(p) {
    const cut = (x, tone) => { for (let k = 0; k < 12; k++) { const w = k < 2 || k > 9 ? 2 : 3; p.dot(tone[1], x + Math.round(Math.sin(k / 11 * Math.PI) * 5), 6 + k, w, 1); p.dot(tone[0], x + Math.round(Math.sin(k / 11 * Math.PI) * 5) + w - 1, 6 + k, 1, 1); } };
    cut(1, ['#33527c', '#27406a']); cut(6, ['#6ea4d8', '#4a7cb8']); cut(12, ['#ffffff', '#bfe4ff']);
    p.dot('#bfe4ff', 0, 11, 5, 1); p.dot('#6ea4d8', 1, 14, 4, 1); p.dot('#ffffff', 19, 11, 4, 2); p.dot('#bfe4ff', 19, 13, 2, 1);
  },
  puppet(p) {
    p.dot(WOOD[1], 3, 2, 18, 2); p.dot(WOOD[0], 3, 1, 18, 1); p.dot(WOOD[2], 10, 0, 4, 4); p.dot(WOOD[0], 10, 0, 3, 1);
    for (const [x, h] of [[5, 11], [18, 11], [11, 4]]) p.dot('#d9cdf5', x, 4, 1, h);
    p.disc(WOOD[2], 11.5, 10, 3.8); p.disc(WOOD[0], 11.2, 9.6, 3.2); p.dot(INK, 9, 9, 1, 2); p.dot(INK, 13, 9, 1, 2); p.dot(RED[1], 10, 12, 3, 1);
    p.dot(PURPLE[2], 8, 14, 8, 5); p.dot(PURPLE[1], 8, 14, 7, 1); p.dot(PURPLE[3], 11, 15, 1, 4); p.dot(WOOD[1], 5, 15, 3, 2); p.dot(WOOD[1], 16, 15, 3, 2); p.dot(WOOD[0], 4, 15, 2, 3); p.dot(WOOD[0], 18, 15, 2, 3);
    p.dot(WOOD[1], 8, 19, 3, 3); p.dot(WOOD[1], 13, 19, 3, 3); p.dot(WOOD[2], 8, 22, 3, 1); p.dot(WOOD[2], 13, 22, 3, 1);
  },
  guard(p) {
    const inside = (x, y, g) => { const w = y < 13 ? 8.4 - g : 8.4 - g - ((y - 13) / 9) ** 1.6 * 8.4; return y >= 2 + g && Math.abs(x - 10.5) <= w && y <= 22 - g * 1.3; };
    p.each((x, y) => inside(x, y, 0), (x, y) => x + y < 16 ? GOLD[0] : x < 11 ? GOLD[1] : GOLD[2]);
    p.each((x, y) => inside(x, y, 2), (x, y) => x < 11 ? '#5b86d8' : '#3a5aa8'); p.dot('#a8c6ff', 4, 5, 6, 1); p.dot('#a8c6ff', 4, 5, 1, 7);
    p.dot(GOLD[1], 10, 6, 2, 12); p.dot(GOLD[1], 6, 10, 10, 2); p.dot(GOLD[0], 10, 6, 1, 12);
    p.rows(18, 1, {a: GOLD[0], b: GOLD[1]}, ['..a.a', '...b.', '.abab', '..b..', '.a.a.']);
  },
  orbit(p) {
    p.ring('#f5a85088', 11.5, 11.5, 9, 1);
    for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) { const x = 11.5 + Math.cos(a) * 7.4, y = 12 + Math.sin(a) * 7.4; p.ring(BRONZE[2], x, y, 4, 2); p.ring(BRONZE[0], x - .3, y - .3, 3.8, 1.2, Math.PI * .8, 2.6); p.ring(BRONZE[1], x, y, 3.9, 1.3, Math.PI * 1.9, 3); }
    p.disc(JADE[2], 11.5, 12, 2.2); p.dot(JADE[0], 11, 11, 1, 1);
  },
  // ---- Tools ---------------------------------------------------------------------------------------
  hand(p) {
    p.rows(4, 2, {a: '#ffffff', b: '#e6def2', c: '#b0a4cc', r: RED[1], s: RED[2]}, [
      '......aab.......',
      '......aab.aab...',
      '...aabaab.aab...',
      '...aabaab.aabaab',
      '...aabaab.aabaab',
      '...aabaabbaabaab',
      '...aabaabbaabaab',
      'aa.aababaaaabaab',
      'aabaaaaaaaaaaaab',
      '.aabaaaaaaaaaaab',
      '..aabaaaaaaaaaab',
      '..baaaaaaaaaaabc',
      '...baaaaaaaaaabc',
      '....baaaaaaaabc.',
      '.....bbaaaaabcc.',
      '.....rrrrrrrrr..',
      '.....rrrrrrrss..',
      '.....sssssssss..']);
  },
  reload(p) {
    p.ring('#ffffff', 11.5, 11.5, 10, 2.6, -Math.PI * .42, Math.PI * 1.62); p.ring('#b9b0dc', 11.5, 11.5, 8, 1, -Math.PI * .42, Math.PI * 1.62);
    p.rows(8, 0, {a: '#ffffff', b: '#b9b0dc'}, ['...a..', '..aa..', '.aaa..', 'aaaa..', '.aaab.', '..aab.', '...ab.']);
    p.rows(9, 7, {a: GOLD[0], b: GOLD[1], c: GOLD[2], r: BRONZE[1], s: BRONZE[2]}, ['..rs..', '.rrss.', '.rrss.', '.abbc.', '.abbc.', '.abbc.', '.abbc.', 'aabbcc']);
  },
  map(p) {
    const P = ['#fff4d2', '#eccf92', '#c79a58', '#8a6233'];
    for (let k = 0; k < 3; k++) for (let x = 0; x < 6; x++) { const y = k % 2 ? 5 - Math.round(x / 3) : 3 + Math.round(x / 3); p.dot(k % 2 ? P[1] : P[0], 3 + k * 6 + x, y, 1, 15); p.dot(P[2], 3 + k * 6 + x, y + 15, 1, 1); }
    p.dot(P[2], 9, 5, 1, 15); p.dot(P[2], 15, 4, 1, 15);
    for (const [x, y] of [[5, 15], [7, 14], [10, 13], [12, 11], [13, 9]]) p.dot('#5a86c8', x, y, 2, 1);
    p.rows(15, 6, {a: RED[1], b: RED[2]}, ['a...a', '.a.a.', '..a..', '.b.b.', 'b...b']);
  }
};
const ATTACK = {red: 'gun', green: 'gun', hunter: 'javelin', engineer: 'orb', blade: 'swords', puppeteer: 'knife', knight: 'sword', chakram: 'rings'};

const made = {}; (globalThis.Repaint ??= []).push(() => { for (const k in made) delete made[k]; });
function icon(name) {
  if (made[name]) return made[name];
  const el = document.createElement('canvas'); el.width = el.height = N;
  const c = el.getContext('2d', {willReadFrequently: true});
  ART[name](pen(c), c);
  // The dark line round it.
  const img = c.getImageData(0, 0, N, N), a = img.data, full = (x, y) => x >= 0 && y >= 0 && x < N && y < N && a[(x + y * N) * 4 + 3] > 200, edge = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) edge.push([x, y]);
  c.fillStyle = INK; for (const [x, y] of edge) c.fillRect(x, y, 1, 1);
  return made[name] = el;
}
// Puts a picture into a <canvas width=24 height=24>, once per change.
function show(el, name) {
  if (!el || el.dataset.icon === name) return;
  el.dataset.icon = name;
  const c = el.getContext('2d'); c.clearRect(0, 0, N, N); if (name) c.drawImage(icon(name), 0, 0);
}
// On a phone the big button aims by itself: four corners on the ground round whoever it is on.
if (typeof Arena !== 'undefined') Arena.prototype.drawLock = function (p, t) {
  const c = this.ctx, r = Math.round(Math.max(18, (p.r || 15) + 7) + (this.reduced ? 0 : Math.sin(t * 7) * 1.5)), x = Math.round(p.x), y = Math.round(p.y + 6), q = Math.round(r * .62), n = Math.max(6, Math.round(r * .4));
  for (const [color, g] of [[INK, 1], ['#ff5a4a', 0]]) {
    c.fillStyle = color;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      c.fillRect(x + a * r - (a > 0 ? n : 0) - g, y + b * q - (b > 0 ? 3 : 0) - g, n + g * 2, 3 + g * 2);
      c.fillRect(x + a * r - (a > 0 ? 3 : 0) - g, y + b * q - (b > 0 ? n * .7 : 0) - g, 3 + g * 2, n * .7 + g * 2);
    }
  }
};
window.HudArt = {icon, show, ATTACK, names: Object.keys(ART)};
})();
