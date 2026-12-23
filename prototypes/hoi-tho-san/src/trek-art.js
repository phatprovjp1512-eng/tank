// Hội Thợ Săn (bản chơi thử): what the story trips look like. Wraps the drawing of a hunt
// (hunt-art.js) for state.dg.hunt.trek: two ships, an ox cart, jars, cannons, barricades, the people
// of the story, lights that look for you, and the line that says what to do next.
(() => {
'use strict';
const {canvas, once, glyph, sheetOf, INK, T, TAU, clamp, BITS} = Arena.dungeonKit, {base, fire, awake, night, boxAt} = HuntArt, {ACT, MOBS} = Dungeon, P = Arena.prototype, hunt = {};
for (const k of ['dungeonStart', 'dungeonFocus', 'dungeonGround', 'dungeonActors', 'dungeonLight', 'dungeonHud', 'dungeonArrows', 'dungeonBurst', 'dungeonMob', 'tank']) hunt[k] = P[k];
const rnd = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rankOf = s => Quests.RANKS[Quests.get(s.dg?.hunt?.quest || s.tale?.quest)?.rank] || Quests.RANKS.B;

// ---- Ships -----------------------------------------------------------------------------------------
// Seen from above and a little from the south: the deck, a rail round it, and the side of the hull.
const HULL = 58, RIM = 14;
const LOOKS = {
  khach: {deck: ['#8f6a45', '#9c764e', '#a88256', '#b08b5e'], joint: '#6d4c32', side: ['#e8e4dc', '#cfc9c4', '#a9a3a8', '#6e6a7c'], band: '#33589a', rail: ['#3a2417', '#f4efe2', '#c7bfb6'], port: '#ffd27a'},
  cuop: {deck: ['#5c3f2c', '#694833', '#74523a', '#7d5a3f'], joint: '#3c281c', side: ['#5a3823', '#472b1b', '#352016', '#22140f'], band: '#7c2038', rail: ['#1c110e', '#7d5232', '#4a2f1e'], port: '#ff8a3a'}
};
function shipArt(sh) {
  return once('tau ' + sh.k, () => {
    const L = LOOKS[sh.k], W = (sh.x1 - sh.x0 + 1) * T, H = (sh.y1 - sh.y0 + 1) * T, half = (sh.y1 - sh.y0) / 2, pad = 24;
    const cutAt = py => Math.max(0, Math.abs(py / T - .5 - half) - half + 3.4), left = py => cutAt(py) * .8 * T, right = py => W - cutAt(py) * 1.8 * T;
    // For a column: how far down (and up) the deck goes there.
    const reach = px => Math.max(0, Math.min(half + .5, half - 3.4 + Math.min(px / T / .8, (W - px) / T / 1.8)));
    return Object.assign(canvas(W + pad * 2, H + pad * 2 + HULL, (c, box) => {
      c.translate(pad, pad);
      // Foam, then the side: planks that run along the ship, a painted band, portholes.
      for (let x = 0; x < W; x += 2) {
        const r = reach(x); if (r <= 0) continue;
        const y = Math.round((half + .5 + r) * T), f = Math.round(3 * Math.sin(x * .05) + 2 * Math.sin(x * .13));
        box('rgba(200, 232, 240, .55)', x, y + HULL - 4 + f, 2, 5); box('rgba(120, 180, 200, .4)', x, y + HULL + 3 + f, 2, 6);
        box(INK, x, y, 2, HULL + 2);
        for (let k = 0; k < 4; k++) box(L.side[k], x, y + 2 + k * 14, 2, 13);
        box(L.band, x, y + 16, 2, 6); box('rgba(255,255,255,.25)', x, y + 16, 2, 1);
      }
      for (let x = 150; x < W - 260; x += 118) { const y = Math.round((half + .5 + reach(x)) * T) + 32; box(INK, x - 9, y - 9, 18, 18); box(INK, x - 11, y - 6, 22, 12); box(L.port, x - 7, y - 7, 14, 14); box('#fff2c8', x - 7, y - 7, 6, 5); }
      // The deck: boards 12 px wide, each its own shade.
      for (let j = 0; j * 12 < H; j++) {
        let x = -Math.floor(rnd(j, 1) * 120);
        for (let q = 0; x < W; q++) {
          const w = 80 + Math.floor(rnd(j, q, 2) * 110), tone = L.deck[Math.floor(rnd(j, q, 3) * 4)];
          for (let py = j * 12; py < Math.min(H, j * 12 + 12); py += 2) {
            const a = Math.max(x, Math.ceil(left(py) / 2) * 2), b = Math.min(x + w, Math.floor(right(py) / 2) * 2); if (b <= a) continue;
            box(py % 12 >= 10 ? L.joint : tone, a, py, b - a, 2);
            if (py % 12 === 0) box('rgba(255, 240, 210, .13)', a, py, b - a, 2);
            if (x + w <= right(py) && x + w > left(py)) box(L.joint, x + w - 2, py, 2, 2);
          }
          if (rnd(j, q, 4) > .5) { const nx = x + 6, ny = j * 12 + 5; if (nx > left(ny) + 8 && nx < right(ny) - 8) { box(L.joint, nx, ny, 2, 2); box(L.joint, x + w - 8, ny, 2, 2); } }
          x += w;
        }
      }
      // The rail: dark, light on top, a post here and there.
      for (let x = 0; x < W; x += 2) {
        const r = reach(x); if (r <= 0) continue;
        for (const [y, s] of [[(half + .5 - r) * T, 1], [(half + .5 + r) * T, -1]]) { const Y = Math.round(y / 2) * 2 - (s > 0 ? RIM : 0) + (s > 0 ? 6 : -8); box(L.rail[0], x, Y - 2, 2, RIM); box(L.rail[2], x, Y, 2, RIM - 4); box(L.rail[1], x, Y, 2, 4); if (x % 64 < 8) { box(L.rail[0], x, Y - 6, 2, RIM + 4); box(L.rail[1], x, Y - 4, 2, 5); } }
      }
      for (let y = 0; y < H; y += 2) { const l = Math.round(left(y) / 2) * 2, r = Math.round(right(y) / 2) * 2; box(L.rail[0], l - 6, y, 12, 2); box(L.rail[1], l - 4, y, 4, 2); box(L.rail[2], l, y, 4, 2); box(L.rail[0], r - 6, y, 12, 2); box(L.rail[1], r - 4, y, 4, 2); box(L.rail[2], r, y, 4, 2); }
      if (sh.k === 'khach') { // the dance floor and a painted name
        const X = 17.5 * T, Y = 8.4 * T; for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) box((i + j) % 2 ? '#7a3f4c' : '#c9a37a', X + i * 32, Y + j * 32, 32, 32); c.strokeStyle = '#ffcf7a'; c.lineWidth = 4; c.strokeRect(X - 4, Y - 4, 328, 200);
      } else { box('rgba(20,10,14,.35)', 21 * T, 3.4 * T, 220, 6); for (let k = 0; k < 5; k++) box('rgba(20,10,14,.3)', (6 + k * 5) * T, (2 + rnd(k, 9) * 7) * T, 70, 4); }
    }), {pad, W, H, reach, half});
  });
}
const shipAt = (sh, t) => { const roll = Math.sin(t * .9 + (sh.k === 'cuop' ? 2 : 0)) * 2, jolt = sh.hurt > 0 ? Math.sin(t * 70) * 5 * sh.hurt : 0; return [Math.round((sh.ox || 0) + jolt), Math.round((sh.oy || 0) + (sh.ox ? roll * 2 : 0))]; };

// ---- Buildings ------------------------------------------------------------------------------------------
// A house w x h cells: a front wall with a door and lit windows under a roof of thatch or tiles.
const house = (w, h, kind) => once('nha' + w + h + kind, () => {
  const W = w * T + 40, base_ = h * T, wall = 46, H = base_ + 84;
  return canvas(W, H, (c, box) => {
    const x0 = 20, y0 = H - wall - 10, ww = w * T;
    box('rgba(8,6,16,.35)', x0 - 6, H - 14, ww + 18, 12);
    box(INK, x0 + 2, y0 - 6, ww - 4, wall + 8);
    const [lo, mid, hi] = {tranh: ['#8a6a48', '#c8a878', '#e0c89c'], ngoi: ['#7c5a48', '#b08a6c', '#d2b08e'], quan: ['#4a3a4c', '#6c5a68', '#8a7884']}[kind];
    box(mid, x0 + 4, y0 - 4, ww - 8, wall + 4); box(hi, x0 + 4, y0 + 10, ww - 8, 3); box(lo, x0 + 4, y0 + wall - 8, ww - 8, 8);
    for (let x = x0 + 4; x < x0 + ww - 8; x += 38) { box('#5a3823', x, y0 - 4, 6, wall + 4); box('#8a5c35', x, y0 - 4, 2, wall + 4); }
    const d = x0 + ww / 2 - 13; box(INK, d - 2, y0 + 6, 30, wall - 6); box('#6b3a28', d, y0 + 8, 26, wall - 8); box('#8c503d', d + 2, y0 + 10, 10, wall - 12); box('#8c503d', d + 14, y0 + 10, 10, wall - 12); box('#ffd27a', d + 21, y0 + 26, 3, 3);
    for (const x of w > 2 ? [x0 + 18, x0 + ww - 44] : [x0 + 12]) { box(INK, x - 2, y0 + 8, 30, 22); box('#ffb84a', x, y0 + 10, 26, 18); box('#fff0b0', x + 2, y0 + 12, 8, 6); box('#7a4a28', x + 12, y0 + 10, 2, 18); box('#7a4a28', x, y0 + 18, 26, 2); }
    // the roof, wider than the walls
    const ry = 8, rh = y0 - ry + 6, tone = kind === 'tranh' ? ['#5e4020', '#8a6430', '#b48a44', '#d8b464'] : kind === 'ngoi' ? ['#5c1e22', '#8c3a30', '#b85c3e', '#dc8a58'] : ['#241c34', '#3a2e50', '#54446c', '#74628c'];
    for (let y = 0; y < rh; y += 2) { const g = Math.max(0, 26 - y * .7); box(INK, g, ry + y, W - g * 2, 2); }
    for (let y = 2; y < rh - 2; y += 2) {
      const g = Math.max(2, 28 - y * .7), row = Math.floor(y / 12), v = y % 12;
      for (let x = Math.ceil(g / 2) * 2; x < W - g; x += 2) { const q = Math.floor((x + (row % 2) * 8) / 16), k = rnd(q, row, w * 7 + h); let i = y < 10 ? 3 : v < 2 ? 0 : k > .72 ? 2 : k < .2 ? 1 : v < 6 ? 2 : 1; if (kind === 'tranh') i = v < 2 ? 1 : rnd(x >> 1, row, 5) > .62 ? 3 : rnd(x >> 1, row, 6) > .5 ? 2 : 1; else if ((x + (row % 2) * 8) % 16 < 2) i = 0; box(tone[i], x, ry + y, 2, 2); }
    }
    box(INK, 24, ry - 4, W - 48, 10); box(tone[2], 26, ry - 2, W - 52, 6); box(tone[3], 26, ry - 2, W - 52, 2);
    if (kind === 'ngoi') for (const s of [0, 1]) { const x = s ? W - 30 : 16; box(INK, x, ry - 12, 14, 14); box(tone[3], x + 2, ry - 10, 10, 10); }
  });
});
// The crown of a tree that lies across the road.
const leaves = () => once('la', () => canvas(160, 140, (c, box) => {
  const clumps = []; for (let k = 0; k < 26; k++) { const a = rnd(k, 1) * TAU, d = Math.sqrt(rnd(k, 2)) * 46; clumps.push([80 + Math.cos(a) * d * 1.15, 72 + Math.sin(a) * d, 17 + rnd(k, 3) * 9]); }
  clumps.sort((p, q) => p[1] - q[1]);
  const disc = (color, x, y, r) => { for (let j = -r; j < r; j += 2) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) / 2) * 2; box(color, Math.round(x / 2) * 2 - w, Math.round((y + j) / 2) * 2, w * 2, 2); } };
  for (const [x, y, r] of clumps) disc(INK, x, y, r + 3); for (const [x, y, r] of clumps) { disc('#1f4a2c', x, y, r); disc('#2f6b36', x - 1, y - 3, r - 4); disc('#4a9040', x - 3, y - 6, r * .55); }
  for (let k = 0; k < 90; k++) { const [x, y, r] = clumps[Math.floor(rnd(k, 5) * 26)], a = rnd(k, 6) * TAU, d = rnd(k, 7) * r * .9; box(rnd(k, 8) > .5 ? '#7cc05a' : '#5fa648', Math.round((x + Math.cos(a) * d - 2) / 2) * 2, Math.round((y + Math.sin(a) * d - 5) / 2) * 2, 4, 2); }
}));
// The furniture of a rich man's house (W x H cells of floor): pillars, counters, shelves, chests, and himself in gold.
const BOOKS = ['#8f2f3a', '#2f5f8f', '#3f7d4f', '#b08a3a', '#6a4a8a', '#a8603a', '#d8c8a0'];
const books = (box, x, y, w, seed) => { for (let a = 0, k = 0; a < w - 5; k++) { const q = 5 + Math.floor(rnd(seed, k, 1) * 5), h = 15 + Math.floor(rnd(seed, k, 2) * 4) * 2, tone = BOOKS[Math.floor(rnd(seed, k, 3) * BOOKS.length)]; if (rnd(seed, k, 4) > .12) { box(tone, x + a, y + 22 - h, q, h); box('rgba(255,255,255,.22)', x + a, y + 22 - h, 2, h); box('rgba(255,230,160,.7)', x + a, y + 25 - h, q, 2); } a += q + 1; } };
const fitting = (kind, W, H, seed) => once('do' + kind + W + H + seed, () => {
  const w = W * T, h = H * T;
  if (kind === 'cot') return canvas(64, 190, (c, box) => {   // foot at the bottom
    box('rgba(8,6,16,.4)', 2, 174, 60, 14); box(INK, 4, 160, 56, 26); box('#6a6d86', 6, 162, 52, 22); box('#9a9db6', 6, 162, 52, 5); box('#4a4c62', 6, 178, 52, 6);
    box(INK, 11, 18, 42, 144); for (const [x, q, tone] of [[13, 38, '#7c2038'], [17, 12, '#a83248'], [19, 5, '#d05a68'], [43, 8, '#571528']]) box(tone, x, 20, q, 140);
    for (const y of [28, 142]) { box(INK, 9, y - 2, 46, 14); box('#af7625', 11, y, 42, 10); box('#f7d76d', 11, y, 42, 3); box('#fff2c0', 17, y, 6, 3); }
    for (let k = 0; k < 5; k++) { const y = 52 + k * 17; box('#e0a93a', 26 + (k % 2 ? 8 : 0), y, 8, 4); box('#e0a93a', 24 + (k % 2 ? 12 : 0), y + 4, 4, 5); }
    box(INK, 2, 2, 60, 18); box('#5a3823', 4, 4, 56, 14); box('#8c5c3c', 4, 4, 56, 4); });
  if (kind === 'tuong') return canvas(w, 250, (c, box) => {
    box('rgba(8,6,16,.42)', 4, 236, w - 8, 14); box(INK, 6, 174, w - 12, 72); box('#5a5d76', 8, 176, w - 16, 68); box('#8f92aa', 8, 176, w - 16, 16); box('#abaec4', 8, 176, w - 16, 4); box('#3e4056', 8, 236, w - 16, 8);
    box(INK, w / 2 - 38, 200, 76, 26); box('#af7625', w / 2 - 36, 202, 72, 22); box('#f7d76d', w / 2 - 36, 202, 72, 3); box('#77451c', w / 2 - 28, 210, 56, 3); box('#77451c', w / 2 - 20, 216, 40, 3);
    const info = SpriteSheets.manifest.characters.chuyen.nguoi, img = SpriteSheets.images[info.file], g = canvas(info.cellW, info.cellH, () => {}), q = g.getContext('2d');
    q.drawImage(img, 0, -info.rowOrder.indexOf('baho') * info.cellH);
    // Gold: the same picture, light and dark only, on a ramp of yellows.
    const d = q.getImageData(0, 0, g.width, g.height), ramp = [[60, 34, 14], [119, 69, 28], [175, 118, 37], [224, 169, 58], [247, 215, 109], [255, 242, 192]];
    for (let k = 0; k < d.data.length; k += 4) if (d.data[k + 3]) { const l = (d.data[k] * .3 + d.data[k + 1] * .59 + d.data[k + 2] * .11) / 256, [a, b, e] = ramp[Math.min(5, Math.floor(l * 6.4))]; d.data[k] = a; d.data[k + 1] = b; d.data[k + 2] = e; }
    q.putImageData(d, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(g, Math.round(w / 2 - info.anchor[0] * 3), 188 - info.anchor[1] * 3, info.cellW * 3, info.cellH * 3); });
  if (kind === 'bep') return canvas(w, 104, (c, box) => {
    box('rgba(8,6,16,.4)', 4, 94, w - 6, 10); box(INK, 2, 30, w - 4, 70); box('#8a5a34', 4, 32, w - 8, 26); box('#b7874f', 4, 32, w - 8, 4); box('#5a3823', 4, 58, w - 8, 40); for (let x = 8; x < w - 30; x += 46) { box('#72452a', x, 63, 40, 29); box('#8c5c3c', x, 63, 40, 3); box(INK, x + 17, 74, 6, 4); }
    if (seed % 2) { box(INK, 14, 12, 44, 34); box('#3e4056', 16, 14, 40, 30); box('#72758d', 16, 14, 40, 5); box('#d8935c', 20, 16, 32, 4); box(INK, 76, 26, 30, 16); box('#e4c396', 78, 28, 26, 12); box('#c5533a', 82, 24, 8, 8); box('#e0703a', 94, 26, 8, 6); box(INK, 122, 20, 20, 26); box('#c8d2d4', 124, 22, 16, 22); box('#ffffff', 126, 22, 4, 16); }
    else { box(INK, 20, 24, 54, 20); box('#4a9a48', 22, 26, 16, 14); box('#7ccf62', 24, 26, 6, 6); box('#e0703a', 40, 28, 12, 12); box('#e8d05a', 54, 26, 16, 14); box(INK, 96, 10, 34, 36); box('#af7625', 98, 12, 30, 32); box('#f7d76d', 98, 12, 30, 5); box(INK, 144, 28, 34, 6); box('#d6dbe6', 146, 29, 22, 3); } });
  if (kind === 'ke') return canvas(w, h > 64 ? h + 60 : 132, (c, box) => {
    const H0 = h > 64 ? h + 60 : 132, front = 106, top = H0 - front - 8;
    box('rgba(8,6,16,.42)', 4, H0 - 12, w - 6, 12); box(INK, 2, 0, w - 4, H0 - 6); box('#5a3823', 4, 2, w - 8, H0 - 10);
    if (top > 20) { box('#7a5232', 4, 2, w - 8, top - 2); box('#9b7049', 4, 2, w - 8, 4); for (let y = 12; y < top - 22; y += 34) { box(INK, 12, y, 40, 22); box('#d8c8a0', 14, y + 2, 36, 18); box('#f6eccb', 14, y + 2, 36, 4); box('#8f2f3a', 28, y + 2, 6, 18); } } else { box('#9b7049', 4, 2, w - 8, 12); box('#b7874f', 4, 2, w - 8, 4); }
    for (let k = 0; k < 3; k++) { const y = top + 16 + k * 30; box('#2a1a14', 8, y, w - 16, 26); books(box, 11, y + 3, w - 22, seed * 7 + k); box('#8c5c3c', 6, y + 26, w - 12, 4); } });
  return canvas(w, 104, (c, box) => {   // the treasury
    box('rgba(8,6,16,.4)', 4, 92, w - 6, 12);
    const chest = (x, y, open) => { box(INK, x, y, 58, 44); box('#7a4a2a', x + 2, y + 2, 54, 40); box('#a0683a', x + 2, y + 2, 54, 5); for (const a of [6, 44]) { box('#af7625', x + a, y + 2, 8, 40); box('#f7d76d', x + a, y + 2, 8, 4); } box(INK, x + 24, y + 16, 10, 12); box('#f7d76d', x + 26, y + 18, 6, 8); if (open) { box(INK, x, y - 16, 58, 20); box('#5a3823', x + 2, y - 14, 54, 10); for (let k = 0; k < 9; k++) { box('#dda83b', x + 5 + k * 5.4, y - 8 + (k % 3) * 2, 6, 6); box('#fff2c0', x + 5 + k * 5.4, y - 8 + (k % 3) * 2, 2, 2); } } };
    chest(4, 54, seed % 2 === 0); chest(66, 54, seed % 2 === 1);
    box(INK, 44, 8, 40, 46); box('#33589a', 46, 10, 36, 42); box('#5a86c8', 48, 12, 10, 34); box('#e8ecf6', 46, 24, 36, 5); box('#e8ecf6', 46, 36, 36, 3); box(INK, 52, 2, 24, 10); box('#7a9ad0', 54, 4, 20, 6); });
});

// A mast with its yard and a furled sail; the pirates' carries a black flag.
const mast = kind => once('cot' + kind, () => canvas(260, 330, (c, box) => {
  const X = 130;
  box('rgba(8,6,16,.4)', X - 26, 312, 58, 12); box(INK, X - 12, 296, 26, 26); box('#5a3823', X - 10, 298, 22, 22); box('#8a5c35', X - 10, 298, 6, 22);
  box(INK, X - 8, 6, 17, 300); box('#7a5334', X - 6, 8, 13, 298); box('#a07048', X - 6, 8, 4, 298); box('#4a2f1e', X + 4, 8, 3, 298);
  for (let y = 60; y < 290; y += 46) { box(INK, X - 9, y, 19, 7); box('#c9b48a', X - 7, y + 1, 15, 4); }
  const [a, b, d] = kind === 'cuop' ? ['#3a2e34', '#524048', '#241a22'] : ['#e8e2d2', '#ffffff', '#b8b2ac'];
  box(INK, 14, 64, 232, 12); box('#8a5c35', 16, 66, 228, 8); box('#b8854f', 16, 66, 228, 2);
  for (let x = 24; x < 236; x += 2) { const u = Math.sin((x - 24) / 212 * Math.PI * 5) ** 2, h = 14 + Math.round(u * 10); box(INK, x, 74, 2, h + 3); box(a, x, 75, 2, h); box(b, x, 75, 2, 5); box(d, x, 70 + h, 2, 4); }
  for (let x = 38; x < 236; x += 42) box('#7a5334', x, 72, 4, 24);
}));
const cabin = (w, h, kind) => once('buong' + w + h + kind, () => {
  const W = w * T, H = h * T, up = 52;
  return canvas(W + 20, H + up + 16, (c, box) => {
    const [wall, lit, dark, roof, top, trim] = kind === 'cuop' ? ['#4a2f1e', '#6b4428', '#2e1c14', '#5a3b2a', '#74523a', '#7c2038'] : ['#dcd6cc', '#f8f4ea', '#a39ca2', '#8e4a3a', '#b0604a', '#33589a'];
    box('rgba(8,6,16,.4)', 8, H + up - 4, W + 8, 14);
    box(INK, 4, 0, W + 4, H + up + 4); box(roof, 6, 2, W, H - 26); box(top, 6, 2, W, 6);
    for (let y = 12; y < H - 30; y += 14) box('rgba(20,10,14,.28)', 6, y, W, 2);
    box(INK, 4, H - 24, W + 4, 5); box(trim, 6, H - 22, W, 8);
    box(wall, 6, H - 14, W, up + 14); box(lit, 6, H - 14, W, 4); box(dark, 6, H + up - 6, W, 8);
    for (let x = 30; x < W - 30; x += 56) { if (Math.abs(x + 12 - W / 2) < 30) continue; box(INK, x - 2, H + 2, 28, 26); box('#ffb84a', x, H + 4, 24, 22); box('#fff0b0', x + 2, H + 6, 8, 8); box(dark, x + 11, H + 4, 2, 22); }
    const d = W / 2 - 14; box(INK, d - 2, H - 4, 36, up + 6); box(kind === 'cuop' ? '#6b1f2a' : '#7a4a28', d, H - 2, 32, up + 2); box('rgba(255,240,210,.3)', d + 2, H, 28, 3); box('#ffd27a', d + 24, H + 22, 4, 4);
  });
});

// ---- Things --------------------------------------------------------------------------------------------
const jar = (look, open) => once('hu' + look + open, () => canvas(56, 74, (c, box) => {
  const [lo, mid, hi] = [['#2a7658', '#7fc75c', '#c0e97c'], ['#a8641c', '#f0a83c', '#ffe08a'], ['#8c2044', '#e05878', '#ffc2d0'], ['#1f5f9a', '#52b0e2', '#c6eeff']][look % 4];
  box('rgba(8,6,16,.4)', 6, 62, 46, 10);
  const rows = [30, 36, 40, 42, 44, 44, 44, 44, 44, 42, 40, 36];
  rows.forEach((w, k) => { box(INK, 27 - w / 2, 18 + k * 4, w + 2, 5); });
  rows.forEach((w, k) => { const x = 28 - w / 2, y = 19 + k * 4; box(open ? 'rgba(170, 214, 230, .5)' : mid, x, y, w, 4); if (!open) { box(hi, x + 3, y, 6, 4); box(lo, x + w - 7, y, 7, 4); } else { box('#e8f8ff', x + 3, y, 3, 4); box('#6f9ab0', x + w - 4, y, 4, 4); } });
  if (!open) { box(INK, 20, 36, 4, 7); box(INK, 32, 36, 4, 7); box('#ffffff', 20, 36, 2, 2); box('#ffffff', 32, 36, 2, 2); box(INK, 25, 47, 6, 2); box(INK, 12, 8, 32, 12); box('#7a4a28', 14, 10, 28, 8); box('#b8854f', 14, 10, 28, 3); box('#c5233a', 14, 15, 28, 2); }
  else { for (const [x, y] of [[8, 60], [44, 58], [2, 66]]) { box(INK, x - 1, y - 1, 9, 7); box('#c6eeff', x, y, 7, 5); } }
}));
const cannon = () => once('phao', () => canvas(64, 84, (c, box) => {
  box('rgba(8,6,16,.4)', 6, 66, 54, 14);
  for (const x of [6, 46]) { box(INK, x, 46, 14, 26); box('#6b4428', x + 2, 48, 10, 22); box('#a07048', x + 2, 48, 4, 22); box('#dda83b', x + 5, 57, 4, 4); }
  box(INK, 14, 36, 36, 34); box('#5a3823', 16, 38, 32, 30); box('#8a5c35', 16, 38, 32, 4);
  const w = [16, 18, 18, 18, 20, 20, 22, 22, 24, 24, 26, 26, 24]; w.forEach((q, k) => box(INK, 32 - q / 2 - 2, 6 + k * 4, q + 4, 5)); w.forEach((q, k) => { box('#2b2d3d', 32 - q / 2, 7 + k * 4, q, 4); box('#6a7184', 32 - q / 2 + 2, 7 + k * 4, 5, 4); box('#98a0b2', 32 - q / 2 + 3, 7 + k * 4, 2, 4); });
  box(INK, 21, 2, 22, 8); box('#474c5e', 23, 4, 18, 4); box('#0b0a14', 26, 4, 12, 3); box('#dda83b', 20, 30, 24, 3); box('#dda83b', 19, 46, 26, 3);
}));
const kegs = (box, n) => { for (let k = 0; k < n; k++) { const x = -34 + k * 24, y = k % 2 ? -14 : 0; box(INK, x - 1, y - 11, 24, 14); box('#6b4428', x, y - 10, 22, 12); box('#a07048', x, y - 10, 22, 4); box('#e4c396', x + 17, y - 10, 5, 12); box('#8a5c35', x + 18, y - 6, 3, 4); } };
const buffalo = f => once('trau' + f, () => canvas(110, 84, (c, box) => {
  const s = [0, 5, 0, -5][f], y = f % 2 ? 1 : 0;
  box('rgba(8,6,16,.4)', 10, 74, 88, 9);
  for (const [x, d, tone] of [[24, -s, '#2c2832'], [66, s, '#2c2832'], [18, s, '#3e3944'], [72, -s, '#3e3944']]) { box(INK, x + d - 1, 52, 13, 26); box(tone, x + d, 52, 11, 23); box('#17121f', x + d, 73, 11, 4); }
  const rows = [[16, 60], [12, 72], [9, 78], [8, 81], [8, 82], [8, 82], [9, 80], [11, 74], [15, 64]];
  rows.forEach(([x, w], k) => box(INK, x - 2, 20 + y + k * 4, w + 4, 6)); rows.forEach(([x, w], k) => { box(['#6e6874', '#625c68', '#565060', '#4c4654', '#4c4654', '#443e4c', '#3e3944', '#38333e', '#322d38'][k], x, 21 + y + k * 4, w, 4); });
  box('#8a8490', 20, 22 + y, 40, 2); box(INK, 4, 24 + y, 5, 26); box('#4c4654', 5, 24 + y, 3, 22);
  box(INK, 78, 22 + y, 28, 28); box('#565060', 80, 24 + y, 24, 24); box('#6e6874', 80, 24 + y, 20, 5); box('#8e8894', 94, 38 + y, 11, 9); box(INK, 101, 41 + y, 3, 3); box(INK, 90, 30 + y, 5, 5); box('#ffffff', 90, 30 + y, 2, 2);
  for (const [x, yy, w] of [[74, 18, 10], [68, 13, 9], [65, 7, 6]]) { box(INK, x - 1, yy + y - 1, w + 2, 7); box('#e8dcc0', x, yy + y, w, 5); } for (const [x, yy, w] of [[96, 18, 8], [101, 13, 7], [104, 7, 5]]) { box(INK, x - 1, yy + y - 1, w + 2, 7); box('#c9b896', x, yy + y, w, 5); }
  box(INK, 60, 18 + y, 9, 34); box('#8a5c35', 61, 19 + y, 6, 32); box('#c5233a', 84, 48 + y, 14, 3); box('#ffcf40', 90, 50 + y, 6, 6);
}));
const wheel = (box, x, y, a, broken) => {
  for (let k = 0; k < 24; k++) { const q = k / 24 * TAU; if (broken && k > 15) continue; box(INK, x + Math.cos(q) * 19 - 4, y + Math.sin(q) * 19 - 4, 8, 8); } for (let k = 0; k < 24; k++) { const q = k / 24 * TAU; if (broken && k > 15) continue; box(k % 4 ? '#8a5c35' : '#b8854f', x + Math.cos(q) * 19 - 2.5, y + Math.sin(q) * 19 - 2.5, 5, 5); }
  for (let k = 0; k < 6; k++) { const q = a + k / 6 * TAU; if (broken && k > 3) continue; for (let r = 4; r < 17; r += 3) box('#6b4428', x + Math.cos(q) * r - 1.5, y + Math.sin(q) * r - 1.5, 3, 3); } box(INK, x - 5, y - 5, 10, 10); box('#dda83b', x - 3, y - 3, 6, 6);
};
const barricade = (box, w, h, up, side) => {
  // Sharpened stakes with boards across them; in a row, or one behind the other.
  const stake = (x, y, tall) => { box(INK, x - 1, y - tall - 1, 13, tall + 3); box('#7a5334', x, y - tall + 8, 11, tall - 8); box('#a87850', x, y - tall + 8, 4, tall - 8); for (let k = 0; k < 5; k++) box('#e4c396', x + k, y - tall + 8 - k * 2, 11 - k * 2, 2); };
  const tall = up > 1 ? 62 : 48;
  if (!side) { for (let x = -w / 2; x < w / 2 - 8; x += 17) stake(x, h / 2, tall - (Math.floor(x / 17) % 2 ? 6 : 0)); for (const y of up > 1 ? [-44, -26, -8] : [-30, -10]) { box(INK, -w / 2 - 4, h / 2 + y - 1, w + 8, 10); box('#8a5c35', -w / 2 - 3, h / 2 + y, w + 6, 8); box('#c99a5e', -w / 2 - 3, h / 2 + y, w + 6, 2); if (up > 1) for (let x = -w / 2 + 6; x < w / 2; x += 34) box('#98a0b2', x, h / 2 + y + 3, 3, 3); } }
  else for (let y = -h / 2 + 14; y <= h / 2; y += 17) { stake(-6, y, tall); if (Math.floor(y / 17) % 2) { box(INK, -11, y - 22, 23, 9); box('#8a5c35', -10, y - 21, 21, 7); box('#c99a5e', -10, y - 21, 21, 2); } }
};
const glass = crack => once('guong' + crack, () => canvas(150, 214, (c, box) => {
  box('rgba(8,6,16,.4)', 20, 198, 112, 12); box(INK, 16, 10, 118, 194); box(INK, 26, 2, 98, 210);
  box('#4a2a78', 18, 12, 114, 190); box('#7a4cb0', 18, 12, 114, 5); box('#7a4cb0', 18, 12, 5, 190); box('#2c1650', 127, 12, 5, 190);
  for (let k = 0; k < 9; k++) { box('#c9a4ff', 21, 24 + k * 20, 6, 6); box('#a070d8', 122, 24 + k * 20, 6, 6); }
  for (let y = 0; y < 166; y += 2) { const v = y / 166; box(`rgb(${70 + 80 * (1 - v) | 0}, ${66 + 86 * (1 - v) | 0}, ${130 + 80 * (1 - v) | 0})`, 32, 24 + y, 86, 2); }
  for (let k = 0; k < 54; k++) { box('rgba(240, 236, 255, .38)', 40 + k, 110 - k * 1.4, 10, 3); box('rgba(240, 236, 255, .2)', 62 + k * .9, 170 - k * 1.4, 5, 3); }
  if (crack) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; for (const [a, r] of [[.3, 70], [1.3, 60], [2.2, 64], [3.3, 48], [4.2, 74], [5.3, 66]]) { c.beginPath(); c.moveTo(75, 104); let x = 75, y = 104; for (let k = 1; k < 5; k++) { x = 75 + Math.cos(a + (rnd(k, r) - .5) * .5) * r * k / 5; y = 104 + Math.sin(a + (rnd(k, r) - .5) * .5) * r * k / 5; c.lineTo(clamp(x, 33, 117), clamp(y, 25, 188)); } c.stroke(); } c.fillStyle = '#0b0a14'; c.beginPath(); c.moveTo(66, 98); c.lineTo(80, 92); c.lineTo(88, 108); c.lineTo(74, 116); c.closePath(); c.fill(); }
  box(INK, 58, 0, 34, 14); box('#c9a4ff', 60, 2, 30, 10); box('#ead6ff', 60, 2, 30, 3); box('#6a2cb8', 71, 5, 8, 5);
}));
const mushroom = off => once('nam nay' + off, () => canvas(120, 80, (c, box) => {
  box('rgba(8,6,16,.35)', 16, 60, 92, 14); const st = [30, 34, 38, 40]; st.forEach((w, k) => { box(INK, 59 - w / 2, 44 + k * 5, w + 2, 7); }); st.forEach((w, k) => { box('#eddebe', 60 - w / 2, 45 + k * 5, w, 5); box('#a28a79', 60 + w / 2 - 8, 45 + k * 5, 8, 5); });
  const [a, b, d, e] = off ? ['#4a4458', '#5e586e', '#38324a', '#7a7488'] : ['#ff8a3a', '#ffb45a', '#c4521e', '#fff2c8'], rows = [40, 62, 78, 90, 98, 102, 104, 102, 96, 80];
  rows.forEach((w, k) => box(INK, 60 - w / 2 - 2, 6 + k * 4, w + 4, 6)); rows.forEach((w, k) => { const x = 60 - w / 2, y = 7 + k * 4; box(k > 7 ? d : a, x, y, w, 4); if (k < 7) box(b, x + 4, y, w * .45, 4); if (k < 8) box(d, x + w - 10, y, 10, 4); });
  for (const [x, y, r] of [[34, 22, 12], [62, 12, 14], [84, 26, 12], [54, 32, 10]]) { box(e, x, y, r, 6); box(e, x + 2, y - 2, r - 4, 10); }
}));

// ---- People ---------------------------------------------------------------------------------------------
const ACTS = {dung: [0, 2, 1.4], di: [2, 4, 9], lam: [6, 4, 5], vui: [10, 2, 4], so: [12, 1, 1]};
// One picture of somebody, their feet at (0, 0). Returns how tall they are.
function person(c, f, t) {
  const cast = window.SpriteSheets?.manifest.characters, act = f.act || 'dung';
  if (f.sheet === 'h') { shadowHero(c, f.kind, f.a || 0, act === 'di', t, f.scale || 1, f.shade); return 46 * (f.scale || 1); }
  let info = null, row = 0, col = 0, scale = f.scale || 1, foot = null;
  if (f.sheet === 'q' || f.sheet === 'm' || f.kind === 'noc') {
    const art = sheetOf(f.kind); if (!art) return 0;
    info = art.info; row = art.row; scale *= art.zoom * (f.kind === 'noc' ? 1.3 : 1); col = act === 'di' ? Math.floor(t * 9) % 6 : act === 'so' ? 11 : act === 'vui' ? 9 + Math.floor(t * 3) % 2 : Math.floor(t * 1.6) % 2; foot = art.top * scale;
  } else if (f.sheet === 't') { info = cast?.quantro?.thu; row = info?.rowOrder.indexOf(f.kind); col = act === 'di' ? 2 + Math.floor(t * 10) % 4 : act === 'vui' ? 7 : act === 'lam' ? 6 : Math.floor(t * 1.6) % 2; foot = 30 * scale; }
  else { info = cast?.chuyen?.nguoi; row = info?.rowOrder.indexOf(f.kind); const [a, n, v] = ACTS[act] || ACTS.dung; col = a + Math.floor(t * v) % n; foot = 46 * scale; }
  if (!info || row < 0 || !SpriteSheets.ready(info.file)) return 0;
  const img = f.shade ? shadeOf(info.file) : SpriteSheets.images[info.file], [ax, ay] = info.anchor;
  c.save(); if (Math.cos(f.a || 0) < -.05) c.scale(-1, 1); c.scale(scale, scale);
  c.drawImage(img, col * info.cellW, row * info.cellH, info.cellW, info.cellH, -ax, -ay, info.cellW, info.cellH); c.restore();
  return foot;
}
const shadeOf = file => once('toi ' + file, () => { const img = SpriteSheets.images[file]; return canvas(img.naturalWidth, img.naturalHeight, c => { c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(34, 14, 74, .62)'; c.fillRect(0, 0, img.naturalWidth, img.naturalHeight); }); });
// Somebody's shadow: the hero, dark, with a violet edge.
function shadowHero(c, id, a, moving, t, scale = 1, shade = true, o = {}) {
  const el = once('bong', () => canvas(96, 96, () => {})), g = el.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 96, 96);
  window.HeroArt?.drawHeroSprite(g, id || 'green', {aimAngle: a, moveAngle: a, walk: t * 9, moving, frame: Math.floor(t * 7), recoil: o.recoil || 0, time: t, shield: 0, showShadow: false, ringsHeld: 2, footX: 48, footY: 72, scale: 1, ...o});
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (shade) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.white ? '#ffffff' : o.red ? 'rgba(200, 40, 90, .7)' : 'rgba(30, 12, 66, .74)'; g.fillRect(0, 0, 96, 96); g.globalCompositeOperation = 'source-over'; }
  if (shade) { const rim = once('bong vien', () => canvas(96, 96, () => {})), r = rim.getContext('2d'); r.globalCompositeOperation = 'copy'; r.drawImage(el, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#b07cff'; r.fillRect(0, 0, 96, 96); for (const [x, y] of [[-1, 0], [1, 0], [0, -1]]) c.drawImage(rim, -48 * scale + x, -72 * scale + y, 96 * scale, 96 * scale); }
  c.drawImage(el, -48 * scale, -72 * scale, 96 * scale, 96 * scale);
}
globalThis.TrekArt = {person, shadeOf, shadowHero};

// Something small lying about.
const small = {
  giot: (c, q, t) => { const y = Math.round(Math.abs(Math.sin(t * 4 + q.x)) * -3), b = boxAt(c, q.x, q.y); b('rgba(8,6,16,.3)', -7, 3, 14, 4); b(INK, -7, -6 + y, 14, 11); b('#7fc75c', -6, -5 + y, 12, 9); b('#c0e97c', -5, -5 + y, 5, 4); b('#ffffff', -4, -4 + y, 2, 2); },
  gio: (c, q) => { const b = boxAt(c, q.x, q.y); b('rgba(8,6,16,.35)', -20, 2, 42, 8); b(INK, -19, -15, 38, 20); b('#a07048', -17, -13, 34, 16); for (let k = 0; k < 6; k++) b(k % 2 ? '#c99a5e' : '#7a5334', -17 + k * 6, -9, 5, 10); for (const [x, y, a, d] of [[-12, -24, '#e05878', '#ffc2d0'], [1, -27, '#f0a83c', '#ffe08a'], [8, -20, '#52b0e2', '#c6eeff']]) { b(INK, x - 1, y - 1, 14, 14); b(a, x, y, 12, 12); b(d, x + 2, y + 2, 5, 3); b(INK, x + 2, y + 7, 9, 1); } },
  khoa: (c, q, t) => { const y = Math.round(Math.sin(t * 3) * 3) - 16, b = boxAt(c, q.x, q.y); b('rgba(8,6,16,.35)', -9, 2, 18, 5); b(INK, -14, y - 6, 13, 13); b('#ffcf40', -12, y - 4, 9, 9); b(INK, -9, y - 1, 3, 3); b(INK, -3, y - 3, 19, 6); b('#ffcf40', -2, y - 2, 17, 3); b(INK, 7, y + 1, 9, 7); b('#d6961e', 8, y + 1, 3, 5); b('#d6961e', 12, y + 1, 3, 5); },
  so: (c, q, t) => { const b = boxAt(c, q.x, q.y); b('rgba(8,6,16,.4)', -36, 4, 76, 10); b(INK, -36, -22, 72, 28); b('#5a2a22', -34, -20, 68, 24); b('#8c503d', -34, -20, 68, 9); b('#c98263', -34, -20, 68, 2); if (q.took) return; b(INK, -15, -36, 30, 19); b('#7c2038', -13, -34, 26, 15); b('#b0384a', -13, -34, 8, 15); b('#f6eccb', -4, -31, 13, 4); if (Math.floor(t * 2) % 3 === 0) b('#ffffff', 8, -33, 3, 3); },
  vang: (c, q) => { const b = boxAt(c, q.x, q.y); b('rgba(8,6,16,.4)', -34, 6, 72, 10); b(INK, -34, -32, 68, 40); b('#6b4428', -32, -14, 64, 20); b('#916339', -32, -14, 64, 4); b('#dda83b', -32, 2, 64, 4); if (q.took) { b('#22140f', -30, -30, 60, 16); return; } b('#af7625', -30, -30, 60, 17); for (let k = 0; k < 9; k++) { b('#ffcf40', -28 + k * 6.4, -30 + (k * 5 % 9), 7, 6); b('#fff4b8', -28 + k * 6.4, -30 + (k * 5 % 9), 3, 2); } },
  giaytim: (c, q, t) => { const b = boxAt(c, q.x, q.y), y = Math.round(Math.sin(t * 2.4) * 2) - 30; b('rgba(168, 92, 255, .25)', -22, y - 10, 44, 38); b(INK, -11, y - 7, 22, 26); b('#b07cff', -9, y - 5, 18, 22); b('#ead6ff', -9, y - 5, 18, 3); for (let k = 0; k < 4; k++) b('#4a2a78', -6, y + 1 + k * 4, 12 - k * 2, 1); },
  lua: (c, q, t, quiet) => { const b = boxAt(c, q.x, q.y), f = quiet ? 1 : Math.floor(t * 9 + q.x) % 4; b(INK, -3, -26, 7, 30); b('#7a5334', -2, -25, 5, 28); b('#ee6a1c', -7 + f % 2, -40, 13, 15); b('#ffae34', -5, -44 - f, 9, 17); b('#fff2c8', -2, -36, 4, 8); }
};

Object.assign(P, {
  dungeonStart(s) { hunt.dungeonStart.call(this, s); if (s.dg.hunt?.trek) { this.goalAt = 0; this.goalText = ''; this.noteAt = 0; } },
  propOff(p, s) { const sh = s.dg.trek?.ships.length ? s.dg.trek.ships.find(q => p.y / T < q.y1 + 1 && p.y / T >= q.y0) : null, sp = sh || s.plan.ships?.find(q => p.y / T < q.y1 + 1 && p.y / T >= q.y0); return !sp || sp.k === 'khach' ? [0, 0] : sp.on === false ? null : shipAt(sp, this.artTime || 0); },
  dungeonFocus(s, target) { const q = s.tale?.look; return q ? {x: q.x, y: q.y} : hunt.dungeonFocus.call(this, s, target); },

  // ---- Flat on the ground
  dungeonGround(s, t, dt, inView) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonGround.call(this, s, t, dt, inView); return; }
    const c = this.ctx; this.artTime = t;
    for (const sh of s.plan.ships || []) {
      if (sh.on === false) continue;
      const art = shipArt(sh), [ox, oy] = shipAt(sh, t); c.drawImage(art, Math.round(sh.x0 * T + ox - art.pad), Math.round(sh.y0 * T + oy - art.pad));
      if (sh.planks > 0) for (const x of [33, 51]) { const y1 = 25.2 * T, len = 7 * T * sh.planks; const b = boxAt(c, x * T, y1); b('rgba(8,6,16,.4)', 6, -len + 8, 124, len); b(INK, -2, -len - 2, 132, len + 4); for (let k = 0; k < 8; k++) { b(k % 2 ? '#8a5c35' : '#9c6c42', k * 16, -len, 15, len); b('#c99a5e', k * 16, -len, 2, len); } for (let y = 30; y < len; y += 70) { b('#5a3823', 0, -y, 128, 7); } }
    }
    // Where a guard looks.
    for (const e of tr.eyes) {
      if (!inView(e.x, e.y, 320)) continue;
      const n = 11, u = e.doubt || 0, edge = u > .02 ? `255, ${Math.round(210 - 150 * u)}, ${Math.round(110 - 60 * u)}` : '255, 222, 130';
      const g = c.createRadialGradient(e.x, e.y, 10, e.x, e.y, e.r); g.addColorStop(0, `rgba(${edge}, ${.5 + .2 * u})`); g.addColorStop(.7, `rgba(${edge}, ${.26 + .2 * u})`); g.addColorStop(1, `rgba(${edge}, .14)`); c.fillStyle = g;
      c.beginPath(); c.moveTo(e.x, e.y); for (let k = 0; k < n; k++) { const a = e.a + (k / (n - 1) - .5) * 2 * e.w, r = Math.min(e.r, e.rays[k] ?? e.r); c.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } c.closePath(); c.fill();
      c.strokeStyle = `rgba(${edge}, .8)`; c.lineWidth = 2.5; c.stroke();
    }
    for (const q of tr.things) if (q.k === 'lua' && inView(q.x, q.y, 80)) { const g = c.createRadialGradient(q.x, q.y - 30, 4, q.x, q.y - 30, 90); g.addColorStop(0, 'rgba(255, 150, 50, .4)'); g.addColorStop(1, 'rgba(255, 150, 50, 0)'); c.fillStyle = g; c.fillRect(q.x - 90, q.y - 120, 180, 180); }
    // Places where something can be done.
    const v = s.tale;
    if (v) (v.spots || []).forEach((q, k) => { if (q.off || !inView(q.x, q.y, 100)) return; const near = v.near === k, r = Math.min(46, q.r * .6) + (near ? 4 : 0); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(q.x, q.y + 6, r, r * .5, 0, 0, TAU); c.stroke(); c.strokeStyle = near ? '#ffffff' : q.main ? '#ffcf40' : '#a9f0ff'; c.lineWidth = 3; c.setLineDash([12, 8]); c.lineDashOffset = -t * 26; c.beginPath(); c.ellipse(q.x, q.y + 6, r, r * .5, 0, 0, TAU); c.stroke(); c.setLineDash([]); });
    hunt.dungeonGround.call(this, s, t, dt, inView);
  },

  // ---- What stands
  dungeonActors(s, me, t, dt, inView) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonActors.call(this, s, me, t, dt, inView); return; }
    const c = this.ctx, add = [], put = (x, y, pad, draw) => { if (inView(x, y, pad)) add.push([y, draw]); }, quiet = this.reduced, meP = s.players[me];
    for (const q of tr.things) this.trekThing(q, s, t, put, quiet);
    for (const q of tr.pads) put(q.x, q.y + 10, 90, () => { const u = q.jolt > 0 ? Math.sin(q.jolt * 26) * q.jolt * .7 : quiet ? 0 : Math.sin(t * 3 + q.x) * .02; c.save(); c.translate(q.x, q.y + 22); c.scale(1 + u, 1 - u); c.drawImage(mushroom(!!q.off), -60, -70); c.restore(); if (!q.off && (!meP || Math.hypot(meP.x - q.x, meP.y - q.y) < 420)) { const k = Math.round(Math.abs(Math.sin(t * 4)) * 6), b = boxAt(c, q.x, q.y - 62 - k); for (let i = 0; i < 6; i++) { b(INK, -i * 2 - 2, i * 2 - 1, i * 4 + 4, 4); } for (let i = 0; i < 5; i++) b('#fff2c8', -i * 2, i * 2 + 1, i * 4 + 1, 2); } });
    // Things nobody can walk through, drawn here instead of by the scenery.
    for (const w of s.walls) if (w.k === 'h') this.trekBlock(w, s, t, put);
    for (const w of tr.wards) put(w.x, w.y + (w.wide ? w.tall / 2 : w.r * .7) + 1, 200, () => { const top = w.wide ? w.tall / 2 + 74 : w.id === 'dinh' ? 150 : w.id === 'man' ? 62 : 108, f = clamp(w.hp / w.max, 0, 1), W = w.id === 'man' ? 52 : 96, X = Math.round(w.x - W / 2), Y = Math.round(w.y - top); c.fillStyle = INK; c.fillRect(X - 3, Y - 3, W + 6, 12); c.fillStyle = w.hurt > 0 ? '#ffffff' : '#3a3457'; c.fillRect(X - 1, Y - 1, W + 2, 8); c.fillStyle = f > .5 ? '#5fd35a' : f > .25 ? '#ffcf40' : '#ff5a4a'; c.fillRect(X, Y, Math.round(W * f), 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X, Y, Math.round(W * f), 2); this.outlined(w.name, w.x, Y - 6, '#f6eccb', 11); });
    for (const f of s.tale?.folk || []) if (!f.hide) put(f.x, f.y + 12, 90, () => this.trekFolk(f, t, meP));
    const had = this.trekMix; this.trekMix = add;
    // The gate home and everybody else, in the order they stand.
    const w8 = s.dg.stairs; let word = null; if (w8) { const R = rankOf(s); this.gateOpen = Math.min(1, (this.gateOpen || 0) + dt * 1.6); put(w8.x, w8.y - 20, 160, () => { word = HuntArt.gate(c, w8.x, w8.y - 20, t, this.gateOpen, 'VỀ HỘI', R.gate[3], R.gate); }); } else this.gateOpen = 0;
    this.roomThings = (q, w, view, list) => list.push(...add);
    try { base.dungeonActors.call(this, s, me, t, dt, inView); } finally { delete this.roomThings; this.trekMix = had; }
    if (word) this.outlined(word.word, word.x, word.y + Math.sin(t * 4) * 2, word.color, 14);
    // Shots and light on top: masts' flags, words above heads, markers.
    this.trekOver(s, me, t, inView);
    for (const q of this.hunt.pops) { q.t -= dt; if (q.t > 0 && q.p.alive) this.outlined(q.text, q.p.x, q.p.y - q.top - 14 - Math.min(1, (q.life - q.t) * 9) * 10, q.color, q.size); } this.hunt.pops = this.hunt.pops.filter(q => q.t > 0);
  },
  trekThing(q, s, t, put, quiet) {
    const c = this.ctx, b = boxAt(c, q.x, q.y);
    if (small[q.k]) { put(q.x, q.y + 4, 80, () => small[q.k](c, q, t, quiet)); return; }
    if (q.k === 'hu') put(q.x, q.y + 12, 80, () => { const wob = q.full && !quiet ? Math.round(Math.sin(t * 7 + q.x) * 1.4) : 0; c.drawImage(jar(q.look || 0, !q.full), Math.round(q.x - 28 + wob), Math.round(q.y - 52)); });
    else if (q.k === 'phao') put(q.x, q.y + 16, 90, () => { c.drawImage(cannon(), Math.round(q.x - 32), Math.round(q.y - 54 + (q.jolt > 0 ? q.jolt * 40 : 0))); if (q.jolt > 0) q.jolt = Math.max(0, q.jolt - .016); if (!q.load) this.outlined('đang nạp…', q.x, q.y - 60, '#cfe0ff', 11); });
    else if (q.k === 'go') put(q.x, q.y + 6, 70, () => { b('rgba(8,6,16,.35)', -38, -2, 80, 10); if (q.n > 0) kegs(b, Math.min(3, q.n + 1)); });
    else if (q.k === 'xe') put(q.x, q.y + 30, 190, () => this.trekCart(q, t));
    else if (q.k === 'cay') { if (!q.cut) put(q.x, q.y + 46, 160, () => this.trekTree(q, false)); else put(q.x, q.y - 60, 200, () => this.trekTree(q, true)); }
    else if (q.k === 'rao') { if (q.up > 0) { const w = q.w || {wide: q.side ? 34 : q.long, tall: q.side ? q.long : 34}; if (q.side) { for (let k = 0; k < 3; k++) { const h = w.tall / 3, y = q.y - w.tall / 2 + h * (k + .5); put(q.x, y + h / 2, 120, () => barricade(boxAt(c, q.x, y), w.wide, h, q.up, true)); } } else put(q.x, q.y + w.tall / 2, 160, () => barricade(b, w.wide, w.tall, q.up, false)); } else put(q.x, q.y, 130, () => { for (const k of [-1, 0, 1]) { const x = q.side ? 0 : k * q.long / 3, y = q.side ? k * q.long / 3 : 0; b(INK, x - 5, y - 13, 12, 17); b('#7a5334', x - 4, y - 12, 10, 14); b('#e4c396', x - 4, y - 12, 10, 3); } }); }
    else if (q.k === 'keng') put(q.x, q.y + 8, 80, () => { const w = Math.round(Math.sin(t * 2) * 1.5); for (const x of [-22, 17]) { b(INK, x - 1, -62, 7, 66); b('#7a5334', x, -61, 5, 64); } b(INK, -28, -66, 57, 8); b('#a07048', -27, -65, 55, 6); b(INK, -12 + w, -52, 26, 26); b('#af7625', -10 + w, -50, 22, 22); b('#f7d76d', -8 + w, -48, 9, 7); b('#77451c', -2 + w, -42, 7, 7); });
    else if (q.k === 'lo') put(q.x, q.y + 14, 120, () => { const big = q.lit > 1 ? 2.3 : 1.5; b('rgba(8,6,16,.4)', -44, 4, 90, 12); if (q.lit) { c.save(); c.translate(0, -26); fire(b, quiet ? 0 : t, big); c.restore(); } b(INK, -36, -22, 72, 32); b('#af7625', -34, -20, 68, 26); b('#f7d76d', -34, -20, 68, 5); b('#77451c', -34, 0, 68, 6); for (const x of [-26, -4, 18]) { b('#77451c', x, -11, 9, 9); b('#dda83b', x + 2, -9, 5, 5); } for (const x of [-34, 24]) { b(INK, x, 4, 11, 13); b('#af7625', x + 2, 4, 7, 11); } });
    else if (q.k === 'guong') put(q.x, q.y + 20, 180, () => { const g = c.createRadialGradient(q.x, q.y - 80, 20, q.x, q.y - 80, 170); g.addColorStop(0, 'rgba(176, 124, 255, .4)'); g.addColorStop(1, 'rgba(176, 124, 255, 0)'); c.fillStyle = g; c.fillRect(q.x - 170, q.y - 250, 340, 340); c.drawImage(glass(q.crack ? 1 : 0), Math.round(q.x - 75), Math.round(q.y - 190)); });
    else if (q.k === 'hoi') this.trekHall(q, t, put);
  },
  // The ox cart: the box in the back breathes, and something looks out of it.
  trekCart(q, t) {
    const c = this.ctx, left = Math.cos(q.a) < 0, step = q.go && !this.reduced ? Math.floor(q.dist / 14) % 4 : 0;
    c.save(); c.translate(Math.round(q.x), Math.round(q.y)); if (left) c.scale(-1, 1);
    const b = boxAt(c, 0, 0), up = step % 2, puff = q.sound === 'ngay' ? Math.round(Math.sin(t * 2.2) * 1.5) : q.sound === 'khoc' ? Math.round(Math.sin(t * 24) * 1.5) : 0;
    b('rgba(8,6,16,.38)', -78, 24, 130, 14);
    c.drawImage(buffalo(step), 34, -44);
    b(INK, 20, 0, 66, 7); b('#7a5334', 20, 1, 66, 5);
    b(INK, -82, -8, 114, 28); b('#6b4428', -80, -6, 110, 24); b('#916339', -80, -6, 110, 5); for (let x = -76; x < 28; x += 18) b('#45291b', x, -1, 2, 19);
    // the box
    b(INK, -72, -64 - puff, 78, 60 + puff); b('#8a5c35', -70, -62 - puff, 74, 56 + puff); for (let k = 0; k < 4; k++) { b('#b7874f', -68 + k * 18, -58 - puff, 15, 50 + puff); b('#dcb277', -68 + k * 18, -58 - puff, 2, 50 + puff); }
    b('#5a3823', -70, -40 - puff, 74, 5); b('#98a0b2', -40, -44 - puff, 12, 13); b('#474c5e', -36, -40 - puff, 4, 5);
    if (q.open) { b(INK, -78, -88, 82, 12); b('#8a5c35', -76, -86, 78, 8); b('#2a1420', -66, -60, 66, 14); } else { b(INK, -76, -72 - puff, 86, 11); b('#a07048', -74, -70 - puff, 82, 7); b('#dcb277', -74, -70 - puff, 82, 2); for (const x of [-60, -20]) { b(INK, x, -31, 11, 7); if (q.sound === 'khoc' || Math.sin(t * .7) > -.6) { b('#9ff0c8', x + 2, -29, 3, 3); b('#9ff0c8', x + 6, -29, 3, 3); } } }
    for (const [x, broke] of [[-56, !q.wheel], [8, false]]) wheel(b, x, broke ? 26 : 20, q.dist / 19, broke);
    c.restore();
    if (q.sound === 'ngay') for (let k = 0; k < 2; k++) { const u = (t * .4 + k / 2) % 1; c.globalAlpha = Math.sin(u * Math.PI); this.outlined('z', q.x + (left ? 30 : -30) + u * 16, q.y - 78 - u * 24, '#cfe6ff', 11 + Math.round(u * 6)); c.globalAlpha = 1; }
  },
  trekTree(q, cut) {
    const c = this.ctx, log = (x, y, w, tilt) => { c.save(); c.translate(q.x + x, q.y + y); c.rotate(tilt); const b = boxAt(c, 0, 0); b('rgba(8,6,16,.35)', -w / 2, 8, w, 14); b(INK, -w / 2 - 2, -17, w + 4, 34); b('#543524', -w / 2, -15, w, 30); b('#7a5334', -w / 2, -13, w, 12); b('#9b7049', -w / 2, -11, w, 4); for (let k = -w / 2 + 10; k < w / 2 - 12; k += 26) b('#3a2418', k, -2 + (k & 7), 14, 3); b(INK, w / 2 - 3, -17, 12, 34); b('#e4c396', w / 2 - 1, -15, 8, 30); b('#b8854f', w / 2 + 1, -7, 4, 14); c.restore(); }, crown_ = (x, y) => c.drawImage(leaves(), Math.round(q.x + x - 80), Math.round(q.y + y - 70));
    if (cut) { log(-50, -96, 110, .25); log(60, 96, 100, -.2); crown_(-120, -108); return; }
    c.save(); log(0, 0, 210, 1.35); c.restore(); crown_(-26, -118);
  },
  // The guild, the wrong way round: a cold fire, a table, a board with nothing on it.
  trekHall(q, t, put) {
    const c = this.ctx, X = q.x, Y = q.y;
    put(X - 30, Y - 190, 160, () => { const b = boxAt(c, X - 30, Y - 210); b(INK, -96, -84, 194, 92); b('#2c2648', -92, -80, 186, 84); b('#403866', -92, -80, 186, 6); for (let k = 0; k < 6; k++) { const x = -80 + (k % 3) * 58, y = -66 + Math.floor(k / 3) * 34; b('#5b4c86', x, y, 44, 26); b('#7c6cac', x, y, 44, 3); b('#2c2648', x + 6, y + 9, 26, 2); b('#2c2648', x + 6, y + 15, 18, 2); } });
    put(X + 230, Y - 90, 120, () => { const b = boxAt(c, X + 230, Y - 90); b('rgba(8,6,16,.4)', -66, -4, 136, 12); b(INK, -66, -44, 132, 46); b('#3a3058', -64, -30, 128, 30); b('#5c4c8a', -64, -42, 128, 14); b('#8c7cbc', -64, -42, 128, 3); b('#b0a2dc', -20, -48, 26, 9); });
    for (const [x, y] of [[-200, 60], [-210, -70], [180, 120]]) put(X + x, Y + y, 60, () => { const b = boxAt(c, X + x, Y + y); b('rgba(8,6,16,.4)', -26, -2, 54, 9); b(INK, -26, -30, 52, 32); b('#4a3f74', -24, -28, 48, 12); b('#6c5ea0', -24, -28, 48, 3); b('#2e2650', -20, -16, 8, 16); b('#2e2650', 12, -16, 8, 16); });
  },
  trekBlock(w, s, t, put) {
    const c = this.ctx, cw = Math.round((w.w + 8) / T) || 1, ch = Math.round((w.h + 8) / T) || 1, x0 = Math.floor(w.x / T) * T, y0 = Math.floor(w.y / T) * T, foot = w.y + w.h, theme = s.mapTheme, cx = x0 + Math.max(1, Math.round(w.w / T)) * T / 2;
    if (theme === 'bien') {
      const sh = s.plan.ships.find(q => y0 / T >= q.y0 && y0 / T <= q.y1), own = sh?.k || 'khach'; if (sh?.on === false) return;
      const [ox, oy] = sh ? shipAt(sh, t) : [0, 0];
      if (w.w < 64) { put(cx + ox, foot + oy, 340, () => { const x = Math.round(cx + ox), y = Math.round(foot + oy); c.save(); c.translate(x, y); if (sh?.broken) c.rotate(.12); c.drawImage(mast(own), -130, -318); if (own === 'cuop') { const b = boxAt(c, 0, 0); for (let k = 0; k < 66; k += 3) { const q = Math.round(Math.sin(t * 4 + k * .13) * 4 * k / 66); b(INK, 9 + k, -314 + q, 3, 44); b('#241a22', 9 + k, -312 + q, 3, 40); } const q = Math.round(Math.sin(t * 4 + 4.5) * 2.4); b('#f4f0e4', 30, -304 + q, 20, 14); b('#f4f0e4', 34, -292 + q, 12, 6); b(INK, 33, -299 + q, 5, 5); b(INK, 42, -299 + q, 5, 5); for (const [a, d] of [[24, -282], [52, -282]]) b('#f4f0e4', a, d + q, 6, 4); b('#f4f0e4', 30, -282 + q, 22, 3); } else for (let k = 0; k < 9; k++) { const b = boxAt(c, 0, 0), u = k / 8, X = -110 + 220 * u, Yy = -236 + Math.sin(u * Math.PI) * 40; b(INK, X - 4, Yy - 4, 9, 11); b(['#ffcf40', '#ff8a5a', '#8df2ff'][k % 3], X - 3, Yy - 3, 7, 9); b('#ffffff', X - 2, Yy - 2, 2, 3); } c.restore(); }); return; }
      const W = Math.round((w.w + 8) / T), H = Math.round((w.h + 8) / T); put(cx + ox, foot + oy, 260, () => c.drawImage(cabin(W, H, own), Math.round(x0 + ox - 6), Math.round(y0 + oy - 52))); return;
    }
    const W = Math.max(1, Math.round((w.w + 10) / T)), H = Math.max(1, Math.round((w.h + 10) / T));
    if (theme === 'guong') { put(cx, foot, 90, () => { const b = boxAt(c, x0 + T, y0 + 50); b('rgba(8,6,16,.4)', -58, -6, 118, 16); b(INK, -56, -26, 112, 32); b('#4a4470', -54, -24, 108, 26); b('#6c64ac', -54, -24, 108, 5); b('#191430', -40, -30, 80, 16); const f = Math.floor(t * 6) % 3; for (const [x, h] of [[-18, 22 + f * 4], [0, 34 - f * 3], [16, 20 + f * 3]]) { b('#5a48b0', x - 7, -24 - h, 14, h); b('#9a8cf0', x - 4, -20 - h * .7, 8, h * .6); b('#e6e2ff', x - 2, -20 - h * .4, 4, h * .3); } }); return; }
    if (theme === 'phu') {
      const X = x0 / T, Y = y0 / T, low = Y < 18, kind = W === 2 && H === 2 ? 'tuong' : low && X < 36 ? 'bep' : low && X < 58 ? 'ke' : low ? 'kho' : 'cot', art = fitting(kind, W, H, Math.round(X + Y * 3) % 7);
      put(cx, foot - 4, 240, () => c.drawImage(art, Math.round(cx - art.width / 2), Math.round(y0 + H * T - art.height + 4))); return;
    }
    const kind = theme === 'dam' ? W > 3 ? 'ngoi' : 'tranh' : W > 2 ? 'ngoi' : 'tranh', art = house(W, H, kind);
    put(cx, foot - 4, 260, () => { c.drawImage(art, Math.round(cx - art.width / 2), Math.round(y0 + H * T - art.height + 8)); if (theme === 'dam' && W > 3) { const b = boxAt(c, cx, y0 + H * T - 40); b(INK, -34, -38, 68, 20); b('#841e2d', -32, -36, 64, 16); b('#f7d76d', -32, -36, 64, 2); this.outlined('NHÀ CHUNG', cx, y0 + H * T - 65, '#ffe27a', 9); } });
  },
  trekFolk(f, t, meP) {
    const c = this.ctx, up = f.jump > 0 ? Math.sin(clamp(f.jump / (f.leap || .35), 0, 1) * Math.PI) * (f.leap ? 90 : 16) : 0;
    c.fillStyle = 'rgba(8, 6, 16, .38)'; c.beginPath(); c.ellipse(Math.round(f.x), Math.round(f.y + 12), 15 * (f.scale || 1) * (f.big ? 1.7 : 1), 6 * (f.scale || 1) * (f.big ? 1.5 : 1), 0, 0, TAU); c.fill();
    c.save(); c.translate(Math.round(f.x), Math.round(f.y + 14 - up));
    const tall = person(c, f, (f.t || 0) + t);
    if (f.tied) { const b = boxAt(c, 0, 0); for (const y of [-34, -26, -18]) { b(INK, -25, y - 1, 50, 6); b('#e4c396', -24, y, 48, 4); b('#a07048', -24, y + 3, 48, 1); } }
    c.restore();
    if (f.name && meP && Math.hypot(meP.x - f.x, meP.y - f.y) < 210) this.outlined(f.name, Math.round(f.x), Math.round(f.y + 28), f.shade ? '#d9b8ff' : '#ffe9b8', 10);
    f.tall = tall;
  },
  // Words and arrows over everything that stands.
  trekOver(s, me, t, inView) {
    const c = this.ctx, v = s.tale, meP = s.players[me]; if (!v) return;
    for (const e of s.dg.trek?.eyes || []) if (e.doubt > .04 && inView(e.x, e.y, 80)) { const y = e.y - 62; if (e.doubt < .98) { c.fillStyle = INK; c.fillRect(e.x - 17, y - 3, 34, 9); c.fillStyle = '#3a3457'; c.fillRect(e.x - 15, y - 1, 30, 5); c.fillStyle = e.doubt > .6 ? '#ff5a4a' : '#ffcf40'; c.fillRect(e.x - 15, y - 1, 30 * e.doubt, 5); } this.outlined(e.doubt > .6 ? '!' : '?', e.x, y - 8, e.doubt > .6 ? '#ff5a4a' : '#ffcf40', 18); }
    if (v.held) return;
    const bounce = Math.round(Math.abs(Math.sin(t * 4)) * -7);
    const pin = (x, y, color) => { const b = boxAt(c, x, y + bounce); for (let k = 0; k < 9; k++) b(INK, -10 + k, -20 + k * 2, 21 - k * 2, 4); b(INK, -11, -24, 23, 7); b(color, -9, -22, 19, 5); for (let k = 0; k < 7; k++) b(color, -8 + k, -17 + k * 2, 17 - k * 2, 2); b('rgba(255,255,255,.6)', -7, -21, 6, 3); };
    (v.spots || []).forEach((q, k) => { if (q.off || !inView(q.x, q.y, 80)) return; const near = v.near === k; if (!near) pin(q.x, q.y - 62, q.main ? '#ffcf40' : '#a9f0ff'); });
    for (const m of v.marks || []) if (m && inView(m.x, m.y, 60) && !(v.spots || []).some(q => !q.off && Math.hypot(q.x - m.x, q.y - m.y) < 70)) pin(m.x, m.y - 58, '#ffcf40');
    const q = v.busy;
    if (q) { c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.arc(q.x, q.y - 14, 34, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffcf40'; c.beginPath(); c.arc(q.x, q.y - 14, 34, -Math.PI / 2, -Math.PI / 2 + TAU * q.p); c.stroke(); }
    else { const n = v.spots?.[v.near]; if (n && !n.off) { const key = this.pad ? 'ĐÁNH' : 'E', y = n.y - 58; c.font = '900 13px VN, sans-serif'; const w = c.measureText(n.act).width + (this.pad ? 62 : 38), x = Math.round(n.x - w / 2); c.fillStyle = INK; c.fillRect(x - 3, y - 17, w + 6, 28); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y - 15, w + 2, 24); c.fillStyle = '#ffcf40'; c.fillRect(x + 2, y - 12, this.pad ? 46 : 20, 18); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(key, x + (this.pad ? 25 : 12), y + 2); c.textAlign = 'left'; c.fillStyle = '#fff2c8'; c.fillText(n.act, x + (this.pad ? 54 : 28), y + 2); } }
  },
  // A shadow with somebody's face: it fights the way they do.
  shadowMob(p, i, t, dt) {
    const c = this.ctx, def = MOBS[p.kind], big = def.big === 2, S = big ? 1.5 : 1; let tr = this.tracks[i];
    if (!tr || tr.kind !== p.kind || Math.hypot(p.x - tr.x, p.y - tr.y) > 260) tr = this.tracks[i] = {kind: p.kind, x: p.x, y: p.y, dist: 0, hp: p.hp, flash: 0, left: false};
    const lost = tr.hp - p.hp; tr.hp = p.hp; tr.x = p.x; tr.y = p.y; if (lost > .5) this.dungeonNumber(tr, p, lost, 46 * S); tr.flash = Math.max(0, tr.flash - dt);
    const at = clamp(p.at || 0, 0, 1), lift = p.act === ACT.air ? Math.sin(at * Math.PI) * 80 : 0, rise = p.act === ACT.rise ? at : 1, foot = Math.round(p.y + 16);
    c.fillStyle = 'rgba(40, 10, 80, .5)'; c.beginPath(); c.ellipse(p.x, foot, 20 * S, 8 * S, 0, 0, TAU); c.fill();
    c.save(); c.globalAlpha = rise; c.translate(Math.round(p.x) + (p.act === ACT.wind && at > .7 ? Math.round(Math.sin(t * 60)) : 0), foot - Math.round(lift));
    shadowHero(c, p.hero, p.a, p.act === ACT.move, t, S, true, {recoil: p.act === ACT.strike ? 1 - at : 0, white: tr.flash > 0, red: p.act === ACT.wind && at > .5 && Math.floor(t * 16) % 2}); c.restore();
    if (!this.reduced && Math.random() < dt * 12) this.particles.push({x: p.x + (Math.random() - .5) * 26 * S, y: foot - Math.random() * 40 * S, vx: 0, vy: -26, ttl: .5, color: Math.random() < .5 ? '#8a5cff' : '#3a1c78', size: 3});
    if (big) this.bossExtra(p, tr, {top: 46, zoom: 1}, Math.round(p.x), foot, lift, t, dt);
    else if (p.hp < p.maxHp && p.act !== ACT.rise) { const y = foot - 60 - Math.round(lift); c.fillStyle = INK; c.fillRect(p.x - 16, y - 1, 32, 5); c.fillStyle = '#c08bff'; c.fillRect(p.x - 15, y, Math.max(1, Math.round(30 * p.hp / p.maxHp)), 3); }
  },
  // A hero in the air after a bounce.
  tank(p, i, ...a) {
    const lift = p.hop?.lift || 0;
    if (!lift) { hunt.tank.call(this, p, i, ...a); return; }
    const c = this.ctx; c.fillStyle = 'rgba(8,6,16,.35)'; c.beginPath(); c.ellipse(p.x, p.y + 14, 14, 6, 0, 0, TAU); c.fill();
    c.save(); c.translate(0, -Math.round(lift)); hunt.tank.call(this, p, i, ...a); c.restore();
  },

  // ---- Light
  trekLamps(s, lamp, t) {
    const tr = s.dg.trek; if (!tr) return;
    const flick = this.reduced ? 0 : Math.sin(t * 9) * 6;
    for (const q of tr.things) { if (q.k === 'lua') lamp(q.x, q.y - 30, 150 + flick, .9); else if (q.k === 'lo' && q.lit) lamp(q.x, q.y - 40, 420 + flick, 1); else if (q.k === 'guong') lamp(q.x, q.y - 80, 240, .9); else if (q.k === 'xe') lamp(q.x, q.y - 20, 190, .7); }
    for (const e of tr.eyes) lamp(e.x + Math.cos(e.a) * 110, e.y + Math.sin(e.a) * 110, 170, .7);
    for (const f of s.tale?.folk || []) if (!f.hide) lamp(f.x, f.y - 10, 130, .7);
    for (const w of tr.wards) if (!w.wide) lamp(w.x, w.y, 260, .9);
    for (const sh of s.plan.ships || []) if (sh.on !== false) for (let k = 0; k < 6; k++) { const x = (sh.x0 + 5 + k * (sh.x1 - sh.x0 - 12) / 5) * T + (sh.ox || 0); lamp(x, (sh.y0 + (k % 2 ? 3 : 9)) * T + (sh.oy || 0), sh.k === 'khach' ? 400 + flick : 300 + flick, sh.k === 'khach' ? .92 : .8); }
    if (s.mapTheme === 'dam') for (const w of s.walls) if (w.k === 'h') lamp(w.x + w.w / 2, w.y + w.h, 230 + flick, .9);
    if (s.mapTheme === 'phu') for (const q of s.plan.rooms) lamp(q.x, q.y, 330 + flick, .55);
  },
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    hunt.dungeonLight.call(this, s, target, Z, camX, camY, t, dt);
    if (!s.dg.hunt?.trek) return;
    const tone = {nhot: 'rgba(255, 150, 200, .06)', guong: 'rgba(120, 90, 255, .12)'}[s.mapTheme]; if (tone) { this.ctx.fillStyle = tone; this.ctx.fillRect(0, 0, this.W, this.H); }
  },

  // ---- Words on top
  dungeonHud(s, me, t, dt) {
    if (!s.dg.hunt?.trek) { hunt.dungeonHud.call(this, s, me, t, dt); if (s.tale) this.taleHud(s, me, t, dt); return; }
    base.dungeonHud.call(this, {...awake(s), phase: s.phase === 'countdown' ? 'wait' : s.phase}, me, t, dt);
    if (s.phase === 'countdown') { this.taleCard(s, t); return; }
    this.taleHud(s, me, t, dt);
  },
  // The first thing you read: what kind of trip, how hard, what it is called.
  taleCard(s, t) {
    const q = Quests.get(s.tale?.quest || s.dg?.hunt?.quest) || Quests.get(s.quest); if (!q) return;
    const c = this.ctx, R = Quests.RANKS[q.rank], HW = this.hudW, X = HW / 2, low = this.hudH - 576;
    c.fillStyle = 'rgba(12, 8, 22, .78)'; c.fillRect(0, low + 366, HW, 104); c.fillStyle = R.color; c.fillRect(0, low + 366, HW, 3); c.fillRect(0, low + 467, HW, 3);
    this.outlined(R.name.toUpperCase() + ' · ' + q.type.toUpperCase(), X, low + 392, R.color, this.fit(15)); this.outlined(q.title.toUpperCase(), X, low + 428, '#fff2c8', this.fit(32)); this.outlined(q.hint || '', X, low + 454, '#cfe0ff', this.fit(13));
  },
  // What to do next, and what must not break.
  taleHud(s, me, t, dt) {
    const v = s.tale; if (!v || s.phase !== 'play' || s.dg?.intro || !s.dg && s.players[me]?.air) return;
    const c = this.ctx, {x: TX, w: TW, y: TY} = this.top, chief = s.dg && s.players.some(p => p.alive && p.tankId === 'mob' && !p.mood && MOBS[p.kind]?.big), R = rankOf(s);
    if (v.goal !== this.goalText) { this.goalText = v.goal; this.goalAt = 1.6; } this.goalAt = Math.max(0, (this.goalAt || 0) - dt);
    let y = TY + (chief ? 58 : s.dg?.hunt ? 6 : 34);
    if (v.goal && !v.held) {
      const size = this.fit(15); c.font = '900 ' + size + 'px VN, sans-serif'; const w = Math.min(TW, c.measureText(v.goal).width + 54), hot = this.goalAt > .9 && Math.floor(t * 10) % 2, in_ = this.goalAt > 1.4 ? (this.goalAt - 1.4) * 60 : 0;
      c.fillStyle = 'rgba(16, 12, 26, .86)'; c.fillRect(TX - w / 2, y - in_, w, 28); c.fillStyle = hot ? '#ffffff' : R.color; c.fillRect(TX - w / 2, y - in_, w, 2); c.fillRect(TX - w / 2, y + 26 - in_, w, 2);
      glyph(c, ['  #  ', ' ### ', '#####', ' ### ', '  #  '], TX - w / 2 + 17, y + 14 - in_, R.color, 2);
      c.save(); c.beginPath(); c.rect(TX - w / 2 + 28, y - in_, w - 32, 28); c.clip(); this.outlined(v.goal, TX + 12, y + 14 + size * .36 - in_, '#f6eccb', size); c.restore(); y += 34;
    }
    for (const b of v.bars || []) { const w = Math.min(210, TW - 20), x = TX - w / 2; c.fillStyle = INK; c.fillRect(x - 3, y, w + 6, 17); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y + 2, w + 2, 13); c.fillStyle = b.color; c.fillRect(x, y + 3, w * b.v, 11); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y + 3, w * b.v, 3); this.outlined(b.name, TX, y + 13, '#ffffff', 11); y += 21; }
    if (v.note && !v.held) this.outlined(v.note, TX, y + 14, '#cfe0ff', this.fit(12));
  },
  dungeonArrows(s, me, t) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonArrows.call(this, s, me, t); return; }
    const meP = s.players[me], v = s.tale; if (!meP || v?.held) return;
    const goals = [], R = rankOf(s);
    for (const p of s.players) if (p.team === 'hero' && !p.away && p !== meP && !p.alive) goals.push([p.x, p.y, '#5fd35a', '+']);
    if (s.dg.stairs) goals.push([s.dg.stairs.x, s.dg.stairs.y, R.gate[3], '']);
    else for (const m of v?.marks || []) if (m) goals.push([m.x, m.y, '#ffcf40', '']);
    const foes = s.players.filter(p => p.alive && p.tankId === 'mob' && !p.mood); if (foes.length && foes.length <= 4) for (const p of foes) goals.push([p.x, p.y, '#ff5a4a', '!']);
    for (const w of tr.wards) if (w.hurt > 0 || w.hp / w.max < .3 && w.alive) goals.push([w.x, w.y, '#ff9a5a', '!']);
    this.edgeArrows(goals, meP, t);
  },
  edgeArrows(goals, meP, t) {
    const c = this.ctx, Z = this.zoom / this.ui, W = this.hudW, H = this.hudH;
    for (const [x, y, color, mark] of goals) {
      const px = (x - this.camX) * Z, py = (y - this.camY) * Z; if (px > 24 && px < W - 24 && py > 24 && py < H - 24) continue;
      const a = Math.atan2(py - H / 2, px - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 44) / Math.abs(Math.sin(a) || 1e-6)), ax = Math.round(W / 2 + Math.cos(a) * k), ay = Math.max(this.top.y + 92, Math.round(H / 2 + Math.sin(a) * k)), push = Math.sin(t * 6) * 3;
      c.save(); c.translate(ax + Math.cos(a) * push, ay + Math.sin(a) * push); c.rotate(a); c.fillStyle = INK; c.beginPath(); c.moveTo(21, 0); c.lineTo(-10, -16); c.lineTo(-5, 0); c.lineTo(-10, 16); c.closePath(); c.fill(); c.fillStyle = color; c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, -11); c.lineTo(-2, 0); c.lineTo(-6, 11); c.closePath(); c.fill(); c.restore();
      if (mark) this.outlined(mark, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18 + 6, color, 16); this.outlined(Math.round(Math.hypot(x - meP.x, y - meP.y) / 64) + ' bước', ax - Math.cos(a) * 44, ay - Math.sin(a) * 34 + 4, '#f6eccb', 11);
    }
  },
  trekMap(s, X, Y, dot, t, u, full) {
    const v = s.tale; if (!v) return;
    for (const w of s.dg.trek?.wards || []) dot(X(w.x), Y(w.y), w.hurt > 0 ? '#ffffff' : '#5fd35a', u * 1.8);
    for (const f of v.folk) if (!f.hide && f.name) dot(X(f.x), Y(f.y), '#ffd9a0', u * 1.3);
    for (const m of v.marks || []) if (m) dot(X(m.x), Y(m.y), Math.floor(t * 4) % 2 ? '#ffcf40' : '#ffffff', u * 2.4);
    for (const q of s.dg.trek?.things || []) if (q.k === 'xe') dot(X(q.x), Y(q.y), '#ffb84a', u * 2.2);
  },

  dungeonBurst(ev) {
    if (!this.s?.tale) return hunt.dungeonBurst.call(this, ev);
    const {x, y, type, player, item} = ev, me = this.s.players[this.me], close = !me || Math.hypot(me.x - x, me.y - y) < 900, calm = this.reduced;
    const play = n => { const now = performance.now(), last = this.played ??= {}; if (now - (last[n] || 0) > 70) { last[n] = now; this.sound(n); } }, say = (text, color, ttl = 1.4) => this.labels.push({x, y: y - 44, text, color, ttl}), shake = v => { if (!calm && close) this.shake = Math.max(this.shake, v); };
    const shout = (text, color) => { this.banner = {text: String(text).toUpperCase(), ttl: 2.6}; this.bannerColor = color; }, spray = (n, colors, speed, size = 4, life = .5, up = 60) => { for (let k = 0; k < (calm ? n / 3 : n); k++) { const a = Math.random() * TAU, v = speed * (.35 + Math.random() * .65); this.particles.push({x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, ttl: life * (.6 + Math.random() * .4), color: colors[k % colors.length], size}); } };
    switch (type) {
      case 'nghi': if (item) shout(item, '#8dffb0'); play('co'); spray(16, ['#8dffb0', '#ffffff'], 90, 3, .7, 70); return true;
      case 'vaxe': play('vung'); spray(6, ['#b7874f', '#6b4428', '#ffffff'], 120, 4, .3); return true;
      case 'thung': if (!item && player === -1 && this.s.dg?.trek) { play('no'); this.blast('bui', x, y, 110, {heavy: true}); spray(26, ['#b7874f', '#6b4428', '#dcb277'], 240, 6, .7, 110); shake(.6); return true; } break;
      case 'vamat': shout('MẤT ' + ({xe: 'XE TRÂU', dinh: 'NHÀ CHUNG', rao: 'MỘT HÀNG RÀO', man: 'MẬN BÊN KIA'}[item] || 'ĐỒ PHẢI GIỮ') + '!', '#ff7a6a'); return true;
      case 'nay': play('leap'); this.blast('bui', x, y, 60); return true;
      case 'dapdat': play('land'); this.blast('bui', x, y + 8, 64, {heavy: true}); shake(.2); return true;
      case 'ngoam': play('cut'); spray(5, ['#ffffff', '#ffd0a0'], 120, 3, .2, 20); return true;
      case 'baodong': shout('BỊ PHÁT HIỆN!', '#ff5a4a'); play('goi'); play('dot'); shake(.3); return true;
      case 'mocong2': if (item) shout(item, '#ffcf40'); else shout('CỔNG VỀ HỘI ĐÃ MỞ', rankOf(this.s).gate[3]); play('mocong'); return true;
      case 'hutmot': shout(item || 'THỬ LẠI', '#ffb27a'); play('guc'); return true;
      case 'gop': say('GỘP!', '#c0e97c', 1); play('roi'); spray(14, ['#7fc75c', '#c0e97c'], 130); return true;
      case 'an': say('MĂM!', '#c0e97c', .9); play('tim'); spray(8, ['#7fc75c', '#c0e97c', '#ffffff'], 70, 3); return true;
      case 'vohu': play('thung'); this.blast('tan', x, y, 40, {tone: ['#c6eeff', '#ffffff', '#7fc75c']}); spray(18, ['#c6eeff', '#ffffff', '#8fb8c8'], 190, 4, .5, 80); shake(.15); return true;
      case 'gaybanh': say('RẮC! GÃY BÁNH!', '#ff9a7a', 1.8); play('no'); this.blast('bui', x, y + 20, 90, {heavy: true}); shake(.4); return true;
      case 'go': say(item || '', '#ffe27a', 1.4); play('nutthe'); return true;
      case 'phaono': play('no'); this.blast('lua', x, y, 60); shake(.55); return true;
      case 'mocua': say('CẠCH!', '#ffe27a', 1); play('cong'); return true;
      case 'dem': shout(item || 'ĐÊM XUỐNG', '#ffcf7a'); play('trumRa'); return true;
      case 'gam': play('gam'); shake(.5); return true;
      case 'xongviec': play('nutthe'); return true;
      case 'viecmoi': if (item) shout(item, '#ffcf40'); play('qday'); return true;
      case 'manhthu': shout('ĐƯỢC MỘT MẢNH THƯ TÍM', '#d9b8ff'); play('tai'); spray(30, ['#b07cff', '#ead6ff', '#ffffff'], 150, 4, .9, 90); return true;
      case 'timra': if (this.s.dg?.hunt?.trek) { shout(item, '#ffe9b8'); return true; } break;
    }
    return this.s.dg ? hunt.dungeonBurst.call(this, ev) : false;
  }
});
})();
