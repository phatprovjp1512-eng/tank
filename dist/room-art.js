// What makes a quiet room of Hầm Ngục a place of its own (part of Arena, render.js): something laid
// or spilt on the floor, and small things standing round it. Event rooms (EVENTS in dungeon.js), the
// chest room, the trial. Pictures only: nothing here can be bumped into, so nothing here is large.
// The stands themselves (basin, stone hand, oath stones, cage) are dungeonStand in boss-art.js.
(() => {
'use strict';
const {canvas, once, INK, T, TAU} = Arena.dungeonKit;
const cut = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const soft = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), z = (i, j) => cut(a + i, b + j, s); return (z(0, 0) * (1 - p) + z(1, 0) * p) * (1 - q) + (z(0, 1) * (1 - p) + z(1, 1) * p) * q; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
const inks = {}, ink = (hex, a = 1) => inks[hex + a] ??= (() => { const n = parseInt(hex.slice(1), 16); return (Math.round(a * 255) << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })();
// A picture from a rule: paint(x, y) with (0, 0) in the middle gives a colour or nothing.
const field = (w, h, paint) => canvas(w, h, c => {
  const img = c.createImageData(w, h), px = new Uint32Array(img.data.buffer);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) px[i] = paint(x - w / 2, y - h / 2) || 0;
  c.putImageData(img, 0, 0);
});
const over = (el, draw) => { const c = el.getContext('2d'); draw((color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + el.width / 2), Math.round(y + el.height / 2), w, h); }); return el; };

const moss = (box, x, y, r, s) => { for (let k = 0; k < r * 3; k++) { const a = cut(k, r, s) * TAU, d = Math.sqrt(cut(r, k, s + 1)) * r, g = cut(k, s, 3); box(g < .3 ? '#2c4a3c' : g < .75 ? '#4a7449' : '#7fae5c', x + Math.cos(a) * d, y + Math.sin(a) * d * .55, g < .5 ? 4 : 3, 2); } };

// What lies on the floor of a room, painted (assets/art-src/chuyen-di/ham.py), from its middle.
const LAID = {
  suoi: [['h_da0', -196, 26], ['h_da1', -180, 42], ['h_da0', -82, -72], ['h_da0', 160, -58], ['h_da1', 205, 24], ['h_da0', 134, 72], ['h_da1', -52, 79], ['h_da1', 98, 81], ['h_sen', -130, -20], ['h_sen', 150, 14], ['h_sen', -40, 48]],
  // The hand has been fed before: seven channels that lead to it, and some who came too often.
  mau: [['h_sanmau', 0, 0], ['h_so', -214, 78], ['h_so', 212, 84], ['h_xuong', -190, 94], ['h_xuong', 184, 100], ['h_so', 226, -66]],
  // Three stones, one oath.
  the: [['h_santhe', 0, 10]],
  tu: [['h_xichdat', -190, 66], ['h_xichdat', 62, 70], ['h_so', -112, 40], ['h_xuong', -90, 46], ['h_xuong', 118, 30]],
  // A carpet nobody rolled up when they left.
  ruong: [['h_sanruong', 0, 0]],
  // The chest stands on something.
  chest: [['h_sanchest', 0, 0]]
};
const FLOORS = {
  // Water that found its way in: a pool with a soft edge, stones and moss round it.
  suoi: () => over(field(560, 214, (x, y) => {
    const far = Math.hypot(x / 214, y / 74) + (soft(x / 34, y / 22, 3) - .5) * .36;
    if (far > 1.08) return far < 1.3 && bayer(x, y) > (far - 1.08) / .24 ? ink('#1d2a3c', .5) : 0;
    if (far > 1) return ink('#16243a');
    const lit = soft(x / 26 + 9, y / 7, 8), deep = 1 - far;
    if (far > .965) return ink(y < 0 ? '#12496e' : '#7fd8ea');
    return ink(lit > .8 && deep > .1 ? '#52c2e2' : deep > .5 + (bayer(x, y) - .5) * .16 ? '#184b7d' : deep > .2 + (bayer(x, y) - .5) * .14 ? '#1f6596' : '#2784b7');
  }), box => {
    for (const [x, y, r, s] of [[-214, 6, 20, 1], [-170, 56, 24, 2], [200, 40, 26, 3], [214, -14, 16, 4], [-120, -70, 18, 5], [110, -72, 22, 6], [20, 80, 22, 7]]) moss(box, x, y, r, s);
  }),
  // Straw, chains, the marks of those who counted the days.
  tu: () => over(field(430, 230, (x, y) => {
    const d = Math.hypot(x / 176, (y - 14) / 78) + (soft(x / 20, y / 12, 4) - .5) * .5;
    if (d > 1) return 0;
    const lean = soft(x / 40, y / 24, 2) > .5 ? 1 : -1, line = soft((x + lean * y) / 9, (y - lean * x * .3) / 1.7, 6) * .7 + soft(x / 26, y / 15, 11) * .45;
    if (d > .82 && bayer(x, y) < (d - .82) * 5) return 0;
    return ink(line > .86 ? '#d9b063' : line > .62 ? '#a87c3f' : line > .42 ? '#86602f' : '#5d4326');
  }), box => {
    for (let k = 0; k < 4; k++) { box('#b9b3cc', 100 + k * 6, -62, 2, 16); } box('#b9b3cc', 97, -56, 24, 2);
  }),
  // The trial: scratched into the floor by those who lost it. Pale: red on the floor means a blow is coming.
  trial: () => over(field(480, 270, (x, y) => {
    const Y = y / .56, d = Math.hypot(x, Y), a = Math.atan2(Y, x), worn = soft(x / 14, y / 10, 2);
    if (Math.abs(d - 214) < 4) return worn > .3 ? ink('#cfc8de', .5) : 0;
    if (Math.abs(d - 192) < 1.6) return worn > .4 ? ink('#cfc8de', .36) : 0;
    if (d < 192 && d > 60) { const q = ((a / TAU + 1.05) * 5 % 1 - .5) * TAU / 5 * d; if (Math.abs(q) < 2 && worn > .34) return ink('#cfc8de', .3); }
    if (Math.abs(d - 60) < 2) return ink('#cfc8de', .42);
    return 0;
  }), box => { const w = [' ##### ', '#######', '#  #  #', '#  #  #', '#######', ' # # # ']; w.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') box('rgba(207, 200, 222, .5)', -21 + i * 6, -17 + j * 6, 6, 6); })); })
};
// Things that stand are in dungeon.js (DRESS: where; STANDS: how much floor). Flames flicker, so they are drawn live.
const flame = (box, x, y, t, k, big) => { if (box.fire(x, y, t + k * .37, big ? .8 : .45)) return; const f = Math.floor(t * 9 + k * 3) % 4, h = (big ? 15 : 7) + [0, 2, 1, 3][f], w = big ? 9 : 4, lean = [0, 1, 0, -1][f]; box('#b93a1c', x - w / 2 - 1, y - h * .7, w + 2, h * .7); box('#ee6a1c', x - w / 2 + lean, y - h, w, h); box('#ffb53c', x - w / 2 + 1, y - h * .7, w - 2, h * .7); box('#fff2b0', x - 1, y - h * .4, 2, h * .4); };
// Each is painted; what burns or floats is added here, at the place the picture leaves for it.
const DRAW = {
  nen(box, t, k) { const tall = cut(k, 2, 1) < .5; box.put(tall ? 'h_nen1' : 'h_nen0'); flame(box, 0, tall ? -16 : -11, t, k); },
  chan(box, t, k) { box.put('h_chan'); for (const [a, y] of [[-12, -54], [0, -57], [12, -54]]) flame(box, a, y, t, k + a); },
  lochan(box, t, k) { box.put('h_lochan'); for (const a of [-8, 0, 8]) flame(box, a, -30, t, k + a, true); },
  nam(box, t, k) { box.put('h_nam'); const b = t * .5 + k * .37, u = b % 1; box('rgba(160,240,255,' + (.8 * (1 - u)).toFixed(2) + ')', 6 + Math.sin(b * 9) * 5, -28 - u * 26, 2, 2); },
  dalan(box) { box.put('h_dalan'); },
  rom(box) { box.put('h_rom'); }
};
const WARM = {nen: 34, chan: 70, lochan: 92}, warm = () => once('room warm', () => canvas(96, 96, c => { const g = c.createRadialGradient(48, 48, 4, 48, 48, 48); g.addColorStop(0, 'rgba(255,170,80,.5)'); g.addColorStop(.5, 'rgba(255,130,50,.16)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }));

const spots = (scene, s) => {
  const plan = s.plan;
  if (scene.roomSpots?.plan !== plan) scene.roomSpots = {plan, list: Dungeon.dress(s).map(({kind, x, y, free, things}) => ({kind, x, y, things, floor: kind !== 'trial' || [-150, -75, 0, 75, 150].every(a => free(x + a, y) && free(x + a, y - 60) && free(x + a, y + 60))}))};
  return scene.roomSpots.list;
};
Object.assign(Arena.prototype, {
  // Under everybody's feet, before spikes and warnings.
  roomFloors(s, t, inView) {
    const c = this.ctx;
    for (const {kind: k, x, y, floor, things} of spots(this, s)) {
      if (!inView(x, y, 330)) continue;
      if (floor && FLOORS[k]) { const el = once('room floor ' + k, FLOORS[k]); c.drawImage(el, Math.round(x - el.width / 2), Math.round(y - el.height / 2)); }
      if (floor) for (const [name, a, b] of LAID[k] || []) HuntArt.goods(c, name, x + a, y + b);
      if (k === 'suoi' && !this.reduced) for (let q = 0; q < 9; q++) { const u = (t * .35 + q * .23) % 1, a = -170 + cut(q, 3, 1) * 340, b = -44 + cut(q, 4, 1) * 88; if (Math.hypot(a / 200, b / 66) < .86) { c.fillStyle = 'rgba(214,250,255,' + (.8 * Math.sin(u * Math.PI)).toFixed(2) + ')'; c.fillRect(Math.round(x + a + u * 10), Math.round(y + b), 10 - Math.round(u * 5), 1); } }
      if (!this.reduced) for (const [kind, X, Y] of things) if (WARM[kind]) { const q = WARM[kind] * (1 + .06 * Math.sin(t * 11 + X)); c.drawImage(warm(), X - q, Y - q * .7, q * 2, q * 1.4); }
    }
  },
  // In depth order with everybody else.
  roomThings(s, t, inView, list) {
    const c = this.ctx;
    for (const {things} of spots(this, s)) things.forEach(([kind, X, Y], n) => {
      if (inView(X, Y, 70)) list.push([Y, () => DRAW[kind](Object.assign((color, u, v, w, h) => { c.fillStyle = color; c.fillRect(Math.round(X + u), Math.round(Y + v), Math.round(w), Math.round(h)); }, {fire: (u, v, at, big) => FxArt.flame(c, X + u, Y + v, at, big), put: name => HuntArt.goods(c, name, X, Y)}), this.reduced ? 0 : t, n)]);
    });
  }
});
})();
