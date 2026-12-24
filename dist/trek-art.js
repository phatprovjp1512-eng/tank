// Hội Thợ Săn: what the story trips look like. Wraps the drawing of a hunt
// (hunt-art.js) for state.dg.hunt.trek: two ships, an ox cart, jars, cannons, barricades, the people
// of the story, lights that look for you, and the line that says what to do next.
(() => {
'use strict';
const {canvas, once, glyph, sheetOf, INK, T, TAU, clamp, BITS} = Arena.dungeonKit, {base, goods, piece, flame, COLD, awake, night, boxAt} = HuntArt, {ACT, MOBS} = Dungeon, P = Arena.prototype, hunt = {};
for (const k of ['dungeonStart', 'dungeonFocus', 'dungeonGround', 'dungeonActors', 'dungeonLight', 'dungeonHud', 'dungeonArrows', 'dungeonBurst', 'dungeonMob', 'tank']) hunt[k] = P[k];
const rnd = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// A story in parts: the rank it turned out to have, once it has (saga.js: reveal).
const rankOf = s => Quests.RANKS[s.tale?.rank || Quests.get(s.dg?.hunt?.quest || s.tale?.quest)?.rank] || Quests.RANKS.B;

// ---- Ships -----------------------------------------------------------------------------------------
// Seen from above and a little from the south: the deck, a rail round it, and the side of the hull.
const HULL = 58;
function shipArt(sh) {
  return once('tau ' + sh.k, () => {
    const W = (sh.x1 - sh.x0 + 1) * T, H = (sh.y1 - sh.y0 + 1) * T, half = (sh.y1 - sh.y0) / 2, pad = 24;
    const cutAt = py => Math.max(0, Math.abs(py / T - .5 - half) - half + 3.4), left = py => cutAt(py) * .8 * T, right = py => W - cutAt(py) * 1.8 * T;
    // For a column: how far down (and up) the deck goes there.
    const reach = px => Math.max(0, Math.min(half + .5, half - 3.4 + Math.min(px / T / .8, (W - px) / T / 1.8)));
    return Object.assign(canvas(W + pad * 2, H + pad * 2 + HULL, (c, box) => {
      c.translate(pad, pad);
      const side = piece('mantau_' + sh.k), rail = piece('lancan_' + sh.k), ends = sh.k === 'khach' ? ['#2b1c18', '#f1e9dc', '#b98d5c', '#7a5334'] : ['#17100f', '#8a6242', '#5e402c', '#3a271e'];
      // Foam, then the side of the hull, taken from its picture two pixels at a time so that it follows the curve.
      for (let x = 0; x < W; x += 2) {
        const r = reach(x); if (r <= 0) continue;
        const y = Math.round((half + .5 + r) * T), f = Math.round(3 * Math.sin(x * .05) + 2 * Math.sin(x * .13));
        box('rgba(200, 232, 240, .55)', x, y + HULL - 4 + f, 2, 5); box('rgba(120, 180, 200, .4)', x, y + HULL + 3 + f, 2, 6);
        c.drawImage(side, x % 256, 0, 2, 60, x, y, 2, 60);
      }
      for (let x = 150; x < W - 260; x += 118) goods(c, 'cuatron_' + sh.k, x, Math.round((half + .5 + reach(x)) * T) + 35, 15, 14);
      // The deck: its boards repeat every 256 x 132, inside the outline of the ship.
      c.save(); c.beginPath(); for (let y = 0; y <= H; y += 2) c.lineTo(Math.round(left(y) / 2) * 2, y); for (let y = H; y >= 0; y -= 2) c.lineTo(Math.round(right(y) / 2) * 2, y); c.closePath(); c.clip();
      c.fillStyle = c.createPattern(piece('san_' + sh.k), 'repeat'); c.fillRect(0, 0, W, H);
      // Worn where people walk, damp along the rail.
      for (let k = 0; k < 9; k++) { const x = (k + .5) / 9 * W, y = (.32 + rnd(k, 3) * .36) * H, r = 120 + rnd(k, 4) * 120, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255, 226, 178, .13)'); g.addColorStop(1, 'rgba(255, 226, 178, 0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      if (sh.k === 'khach') { const X = Math.round(17.5 * T), Y = Math.round(8.4 * T); box(INK, X - 9, Y - 9, 338, 210); box('#b98d5c', X - 7, Y - 7, 334, 206); box('#e6c088', X - 7, Y - 7, 334, 2); box('#7a5334', X - 7, Y + 197, 334, 2); c.save(); c.translate(X, Y); c.fillStyle = c.createPattern(piece('sannhay'), 'repeat'); c.fillRect(0, 0, 320, 192); c.restore(); }
      else for (let k = 0; k < 5; k++) { const x = Math.round((6 + k * 5) * T), y = Math.round((2 + rnd(k, 9) * 7) * T); for (let i = 0; i < 26; i++) box(`rgba(14, 8, 12, ${.18 + rnd(i, k, 2) * .3})`, x + Math.round(rnd(i, k, 3) * 70), y + Math.round(rnd(i, k, 4) * 8), 4 + Math.round(rnd(i, k, 5) * 16), 2); }
      const dark = (x, y, w, d, gx, gy) => { const g = c.createLinearGradient(x, y, x + gx, y + gy); g.addColorStop(0, 'rgba(18, 10, 22, .42)'); g.addColorStop(1, 'rgba(18, 10, 22, 0)'); c.fillStyle = g; c.fillRect(x, y, w, d); };
      dark(0, 0, W, 34, 0, 34); c.restore();
      // The rail, cut from its picture the same way; bow and stern are too steep for it and get a plain board.
      for (let y = 0; y < H; y += 2) { const l = Math.round(left(y) / 2) * 2, r = Math.round(right(y) / 2) * 2; for (const x of [l, r]) { box(ends[0], x - 7, y, 14, 2); box(ends[2], x - 5, y, 10, 2); box(ends[1], x - 5, y, 4, 2); box(ends[3], x + 3, y, 2, 2); } }
      for (let x = 0; x < W; x += 2) { const r = reach(x); if (r <= 0) continue; for (const y of [(half + .5 - r) * T - 8, (half + .5 + r) * T - 10]) c.drawImage(rail, x % 64, 0, 2, 20, x, Math.round(y / 2) * 2, 2, 20); }
    }), {pad, W, H, reach, half});
  });
}
const shipAt = (sh, t) => { const roll = Math.sin(t * .9 + (sh.k === 'cuop' ? 2 : 0)) * 2, jolt = sh.hurt > 0 ? Math.sin(t * 70) * 5 * sh.hurt : 0; return [Math.round((sh.ox || 0) + jolt), Math.round((sh.oy || 0) + (sh.ox ? roll * 2 : 0))]; };

// ---- Buildings ------------------------------------------------------------------------------------------
// Which picture stands for a block of w x h cells, and how far its foot is below the block.
const HOUSES = {tranh: {2: 'nha_tranh2', 3: 'nha_tranh3'}, ngoi: {3: 'nha_ngoi3', 4: 'nhachung'}};
const tall = (c, name, cx, foot) => { const el = piece(name); c.drawImage(el, Math.round(cx - el.width / 2), Math.round(foot - el.height)); };

// ---- Things --------------------------------------------------------------------------------------------
const board = (c, name, x, y, w) => { const el = piece(name), a = Math.ceil(w / 2), b = w - a; c.drawImage(el, 0, 0, a, 14, Math.round(x), Math.round(y), a, 14); c.drawImage(el, 260 - b, 0, b, 14, Math.round(x) + a, Math.round(y), b, 14); };
// Sharpened stakes with boards across them; in a row, or one behind the other.
const barricade = (c, x, y, w, h, up, side) => {
  const one = up > 1 ? 'coc2' : 'coc1', top = up > 1 ? 66 : 52;
  if (!side) { let n = 0; for (let a = -w / 2 + 6; a < w / 2 - 2; a += 17) goods(c, one, x + a, y + h / 2 + (n++ % 2 ? 0 : 3), 10, top); for (const [k, d] of (up > 1 ? [-44, -26, -8] : [-30, -10]).entries()) board(c, up > 1 && k !== 1 ? 'van2' : 'van1', x - w / 2 - 4, y + h / 2 + d - 2 + (k % 2), w + 8); }
  else { let n = 0; for (let a = -h / 2 + 14; a <= h / 2; a += 17) { goods(c, one, x + (n % 2 ? 1 : -1), y + a, 10, top); if (n++ % 2) board(c, 'van1', x - 14, y + a - 24, 28); } }
};

// ---- People ---------------------------------------------------------------------------------------------
// Three sides (assets/art-src/dang): towards us, from the side, from behind. first column, how many, how many a second.
const ACTS = {dung: [0, 2, 1.4], di: [2, 6, 10], lam: [8, 4, 5], vui: [12, 2, 4], so: [14, 1, 1], ngoi: [15, 1, 1]}, SIDE = {dung: [16, 2, 1.4], di: [18, 6, 10], ngoi: [24, 1, 1]}, REAR = {dung: [25, 2, 1.4], di: [27, 6, 10]};
// Walking they show the side they walk with; standing they turn to us, unless they have been told to look away (f.look).
const sideOf = (f, act) => { const a = f.a || 0, x = Math.abs(Math.cos(a)), look = f.look || (act === 'di' ? (x > .5 ? 'ben' : Math.sin(a) < 0 ? 'sau' : '') : ''); return look === 'ben' ? SIDE : look === 'sau' ? REAR : ACTS; };
// One picture of somebody, their feet at (0, 0). Returns how tall they are.
function person(c, f, t) {
  const cast = window.SpriteSheets?.manifest.characters, act = f.act || 'dung';
  if (f.sheet === 'h') { shadowHero(c, f.kind, f.a || 0, act === 'di', t, f.scale || 1, f.shade); return 46 * (f.scale || 1); }
  let info = null, row = 0, col = 0, scale = f.scale || 1, foot = null;
  if (f.sheet === 'q' || f.sheet === 'm' || f.kind === 'noc') {
    const art = sheetOf(f.kind); if (!art) return 0;
    info = art.info; row = art.row; scale *= art.zoom * (f.kind === 'noc' ? 1.3 : 1); col = act === 'di' ? Math.floor(t * 9) % 6 : act === 'so' ? 11 : act === 'vui' ? 9 + Math.floor(t * 3) % 2 : Math.floor(t * 1.6) % 2; foot = art.top * scale;
  } else if (f.sheet === 'n') { info = cast?.quantro?.nguoi; row = info?.rowOrder.indexOf(f.kind); col = act === 'vui' ? 6 + Math.floor(t * 4) % 2 : act === 'so' ? 8 : act === 'lam' || act === 'di' ? Math.floor(t * 7) % 6 : 0; foot = 46 * scale; }   // those who live in the hall
  else if (f.sheet === 't') { info = cast?.quantro?.thu; row = info?.rowOrder.indexOf(f.kind); col = act === 'di' ? 2 + Math.floor(t * 10) % 4 : act === 'vui' ? 7 : act === 'lam' ? 6 : Math.floor(t * 1.6) % 2; foot = 30 * scale; }
  else { info = cast?.chuyen?.nguoi; row = info?.rowOrder.indexOf(f.kind); const side = sideOf(f, act), [a, n, v] = side[act] || ACTS[act] || ACTS.dung; col = a + Math.floor(t * (act === 'di' ? clamp((f.pace || f.speed || 92) / 11, 8, 15) : v)) % n; foot = 46 * scale; }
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
  giot: (c, q, t) => goods(c, 'giot', q.x, q.y - Math.round(Math.abs(Math.sin(t * 4 + q.x)) * 3), 10, 12),
  gio: (c, q) => goods(c, 'gio', q.x, q.y, 28, 44),
  // The cake on its trolley: every strawberry is a real one and goes when it is gone.
  kem: (c, q, t, quiet) => {
    goods(c, 'banhkem' + (q.s || 0), q.x, q.y, 54, 118);
    BERRY.slice(0, q.n).forEach(([x, y]) => goods(c, 'dautay', q.x + x + (q.s === 1 && y < -88 ? 5 : 0), q.y + y, 8, 12));
    if (q.lit) flame(c, q.x + (q.s === 2 ? 22 : q.s ? 12 : 0), q.y - (q.s === 2 ? 68 : 113), quiet ? 1 : t, .5);
  },
  khoa: (c, q, t) => { const y = Math.round(Math.sin(t * 3) * 3) - 16; c.fillStyle = 'rgba(8,6,16,.35)'; c.beginPath(); c.ellipse(q.x, q.y + 4, 15, 4, 0, 0, TAU); c.fill(); goods(c, 'khoa', q.x, q.y + y, 22, 12); },
  so: (c, q, t) => { goods(c, q.took ? 'so1' : 'so0', q.x, q.y, 46, 52); if (!q.took && Math.floor(t * 2) % 3 === 0) { const b = boxAt(c, q.x, q.y); b('#ffffff', 9, -40, 2, 6); b('#ffffff', 7, -38, 6, 2); } },
  vang: (c, q) => goods(c, q.took ? 'vang1' : 'vang0', q.x, q.y, 44, 46),
  giaytim: (c, q, t) => { const g = c.createRadialGradient(q.x, q.y - 26, 2, q.x, q.y - 26, 40); g.addColorStop(0, 'rgba(168, 92, 255, .4)'); g.addColorStop(1, 'rgba(168, 92, 255, 0)'); c.fillStyle = g; c.fillRect(q.x - 40, q.y - 66, 80, 80); goods(c, 'giaytim', q.x, q.y - 24 + Math.round(Math.sin(t * 2.4) * 2), 14, 17); },
  lua: (c, q, t, quiet) => { goods(c, 'lua', q.x, q.y, 10, 34); flame(c, q.x, q.y - 26, quiet ? 1 : t + q.x * .1, .95); }
};

// Where the twelve sit, the first one stays longest: the top, the middle, the foot of the cake.
const BERRY = [[-9, -94], [9, -94], [0, -90], [-19, -75], [-8, -71], [8, -71], [19, -75], [-32, -56], [2, -48], [12, -49], [23, -52], [32, -56]];

const HALL = [['bang', -30, -200], ['ban', 230, -80], ['ghe', -200, 66], ['ghe', -210, -64], ['ghe', 180, 126]];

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
      if (sh.planks > 0) for (const x of [33, 51]) { const y1 = 25.2 * T, len = 7 * T * sh.planks; const X = Math.round(x * T) - 3, el = piece('cauvan'); c.fillStyle = 'rgba(8,6,16,.4)'; c.fillRect(X + 9, Math.round(y1 - len + 8), 130, Math.round(len)); c.save(); c.beginPath(); c.rect(X, Math.round(y1 - len), 136, Math.round(len)); c.clip(); for (let y = 0; y < len; y += 128) c.drawImage(el, X, Math.round(y1 - y - 128)); c.restore(); }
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
    this.taleGround(s, t, inView);
    hunt.dungeonGround.call(this, s, t, dt, inView);
  },

  // Places where something can be done: a dashed ring on the ground each.
  taleGround(s, t, inView) {
    const c = this.ctx, v = s.tale;
    if (v) (v.spots || []).forEach((q, k) => { if (q.off || !inView(q.x, q.y, 100)) return; const near = v.near === k, r = Math.min(46, q.r * .6) + (near ? 4 : 0); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(q.x, q.y + 6, r, r * .5, 0, 0, TAU); c.stroke(); c.strokeStyle = near ? '#ffffff' : q.main ? '#ffcf40' : '#a9f0ff'; c.lineWidth = 3; c.setLineDash([12, 8]); c.lineDashOffset = -t * 26; c.beginPath(); c.ellipse(q.x, q.y + 6, r, r * .5, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      // What it is, for whoever comes near; right at it the button says it (trekOver).
      const p = s.players[this.me]; if (!near && !v.held && p && Math.hypot(p.x - q.x, p.y - q.y) < 330) this.outlined(q.act, q.x, q.y + r * .5 + 24, q.main ? '#ffe27a' : '#cfeeff', 11); });
    // Places for several people at once: a ring each, filled by whoever stands in it, and how far the work is.
    if (v?.plates) { const w = v.plates; for (const q of w.list) {
      if (!inView(q.x, q.y, 100)) continue;
      const on = !!q.on, r = 40, beat = on || this.reduced ? 0 : Math.sin(t * 4) * 2;
      if (w.look === 'da') goods(c, on ? 'dauchan1' : 'dauchan0', q.x, q.y + 6, 37, 21);
      else if (!on) { c.fillStyle = 'rgba(20, 14, 26, .42)'; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(q.x + f * 7, q.y + 1, 4, 6, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(q.x + f * 7, q.y + 11, 3, 3, 0, 0, TAU); c.fill(); } }
      const ring = (a, color, wide) => { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); c.ellipse(q.x, q.y + 6, r + beat, (r + beat) * .5, 0, -Math.PI / 2, -Math.PI / 2 + a); c.stroke(); };
      ring(TAU, INK, 7); ring(TAU, on ? '#3f7a3a' : '#ffcf40', 3); if (w.p > 0) ring(TAU * w.p, '#c8f58a', 4);
    } }
  },
  // The island of Chạy Bo, which has no trek: what the story put there, and its people.
  taleStand(s, me, t, inView, row) {
    this.taleGround(s, t, inView); const put = (x, y, pad, draw) => { if (inView(x, y, pad)) row.push([y, draw]); };
    for (const q of s.tale.things || []) this.trekThing(q, s, t, put, this.reduced);
    for (const f of s.tale.folk || []) if (!f.hide) put(f.x, f.y + 12, 90, () => this.trekFolk(f, t, s.players[me]));
  },

  // ---- What stands
  dungeonActors(s, me, t, dt, inView) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonActors.call(this, s, me, t, dt, inView); return; }
    const c = this.ctx, add = [], put = (x, y, pad, draw) => { if (inView(x, y, pad)) add.push([y, draw]); }, quiet = this.reduced, meP = s.players[me];
    for (const q of tr.things) this.trekThing(q, s, t, put, quiet);
    for (const q of tr.pads) put(q.x, q.y + 10, 90, () => { const u = q.jolt > 0 ? Math.sin(q.jolt * 26) * q.jolt * .7 : quiet ? 0 : Math.sin(t * 3 + q.x) * .02; c.save(); c.translate(q.x, q.y + 22); c.scale(1 + u, 1 - u); goods(c, q.off ? 'nam1' : 'nam0', 0, 0, 60, 70); c.restore(); if (!q.off && (!meP || Math.hypot(meP.x - q.x, meP.y - q.y) < 420)) { const k = Math.round(Math.abs(Math.sin(t * 4)) * 6), b = boxAt(c, q.x, q.y - 62 - k); for (let i = 0; i < 6; i++) { b(INK, -i * 2 - 2, i * 2 - 1, i * 4 + 4, 4); } for (let i = 0; i < 5; i++) b('#fff2c8', -i * 2, i * 2 + 1, i * 4 + 1, 2); } });
    // Things nobody can walk through, drawn here instead of by the scenery.
    for (const w of s.walls) if (w.k === 'h') this.trekBlock(w, s, t, put);
    for (const w of tr.wards) put(w.x, w.y + (w.wide ? w.tall / 2 : w.r * .7) + 1, 200, () => { const top = w.wide ? w.tall / 2 + 74 : w.id === 'dinh' ? 150 : w.id === 'kem' ? 124 : w.id === 'man' ? 62 : 108, f = clamp(w.hp / w.max, 0, 1), W = w.id === 'man' ? 52 : 96, X = Math.round(w.x - W / 2), Y = Math.round(w.y - top); c.fillStyle = INK; c.fillRect(X - 3, Y - 3, W + 6, 12); c.fillStyle = w.hurt > 0 ? '#ffffff' : '#3a3457'; c.fillRect(X - 1, Y - 1, W + 2, 8); c.fillStyle = f > .5 ? '#5fd35a' : f > .25 ? '#ffcf40' : '#ff5a4a'; c.fillRect(X, Y, Math.round(W * f), 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X, Y, Math.round(W * f), 2); this.outlined(w.name, w.x, Y - 6, '#f6eccb', 11); });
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
    if (q.k === 'hu') put(q.x, q.y + 12, 80, () => { const wob = q.full && !quiet ? Math.round(Math.sin(t * 7 + q.x) * 1.4) : 0; goods(c, 'hu' + (q.look || 0) % 4 + (q.full ? 0 : 1), q.x + wob, q.y, 28, 54); });
    else if (q.k === 'phao') put(q.x, q.y + 16, 90, () => { goods(c, 'phao', q.x, q.y + (q.jolt > 0 ? q.jolt * 40 : 0), 32, 54); if (q.jolt > 0) q.jolt = Math.max(0, q.jolt - .016); if (!q.load) this.outlined('đang nạp…', q.x, q.y - 60, '#cfe0ff', 11); });
    else if (q.k === 'go') put(q.x, q.y + 6, 70, () => { if (q.n > 0) goods(c, 'thungsung' + Math.min(3, q.n + 1), q.x, q.y, 44, 40); });
    else if (q.k === 'xe') put(q.x, q.y + 30, 190, () => this.trekCart(q, t));
    else if (q.k === 'cay') { if (!q.cut) put(q.x, q.y + 46, 160, () => this.trekTree(q, false)); else put(q.x, q.y - 60, 200, () => this.trekTree(q, true)); }
    else if (q.k === 'rao') { if (q.up > 0) { const w = q.w || {wide: q.side ? 34 : q.long, tall: q.side ? q.long : 34}; if (q.side) { for (let k = 0; k < 3; k++) { const h = w.tall / 3, y = q.y - w.tall / 2 + h * (k + .5); put(q.x, y + h / 2, 120, () => barricade(c, q.x, y, w.wide, h, q.up, true)); } } else put(q.x, q.y + w.tall / 2, 160, () => barricade(c, q.x, q.y, w.wide, w.tall, q.up, false)); } else put(q.x, q.y, 130, () => { for (const k of [-1, 0, 1]) { const x = q.side ? 0 : k * q.long / 3, y = q.side ? k * q.long / 3 : 0; goods(c, 'coc0', q.x + x, q.y + y, 10, 20); } }); }
    else if (q.k === 'toi') put(q.x, q.y + 4, 80, () => goods(c, (q.chain ? 'xich' : 'toi') + Math.floor((q.turn || 0) * 2) % 4, q.x, q.y, 34, 57));
    else if (q.k === 'keng') put(q.x, q.y + 8, 80, () => goods(c, 'keng', q.x, q.y, 35, 76));
    else if (q.k === 'lo') put(q.x, q.y + 14, 130, () => { goods(c, 'lo', q.x, q.y, 48, 32); if (q.lit) flame(c, q.x, q.y - 17, quiet ? 0 : t, q.lit > 1 ? 2.6 : 1.8); });
    else if (q.k === 'guong') put(q.x, q.y + 20, 180, () => { const g = c.createRadialGradient(q.x, q.y - 80, 20, q.x, q.y - 80, 170); g.addColorStop(0, 'rgba(176, 124, 255, .4)'); g.addColorStop(1, 'rgba(176, 124, 255, 0)'); c.fillStyle = g; c.fillRect(q.x - 170, q.y - 250, 340, 340); goods(c, q.crack ? 'guong1' : 'guong0', q.x, q.y, 75, 192); });
    else if (q.k === 'hoi') this.trekHall(q, t, put);
  },
  // The ox cart: the box in the back breathes, and something looks out of it.
  trekCart(q, t) {
    const c = this.ctx, left = Math.cos(q.a) < 0, step = q.go && !this.reduced ? Math.floor(q.dist / 14) % 4 : 0;
    c.save(); c.translate(Math.round(q.x), Math.round(q.y)); if (left) c.scale(-1, 1);
    const b = boxAt(c, 0, 0), puff = q.sound === 'ngay' ? Math.round(Math.sin(t * 2.2) * 1.5) : q.sound === 'khoc' ? Math.round(Math.sin(t * 24) * 1.5) : 0;
    b('rgba(8,6,16,.36)', -82, 30, 122, 10); b('rgba(8,6,16,.36)', -70, 40, 96, 4);
    goods(c, 'trau' + step, 34, -44);
    // The box is the upper part of the picture: it swells a little, the cart under it does not.
    const el = piece(q.open ? 'xe1' : 'xe0'); if (el.width > 1) { c.drawImage(el, 0, 0, 176, 82, -88, -92 - puff, 176, 82 + puff); c.drawImage(el, 0, 82, 176, 46, -88, -10, 176, 46); }
    if (!q.open && (q.sound === 'khoc' || Math.sin(t * .7) > -.6)) for (const x of [-54, -14]) for (const d of [-4, 2]) { b('#9ff0c8', x + d, -29 - puff, 3, 4); b('#eafff4', x + d, -29 - puff, 1, 2); }
    for (const [x, broke] of [[-56, !q.wheel], [8, false]]) { c.save(); c.translate(x, broke ? 26 : 20); c.rotate(broke ? .5 : Math.round(q.dist / 19 / (TAU / 32)) * (TAU / 32)); goods(c, broke ? 'banh1' : 'banh0', 0, 0, 24, 24); c.restore(); }
    c.restore();
    if (q.sound === 'ngay') for (let k = 0; k < 2; k++) { const u = (t * .4 + k / 2) % 1; c.globalAlpha = Math.sin(u * Math.PI); this.outlined('z', q.x + (left ? 30 : -30) + u * 16, q.y - 78 - u * 24, '#cfe6ff', 11 + Math.round(u * 6)); c.globalAlpha = 1; }
  },
  trekTree(q, cut) {
    if (cut) goods(this.ctx, 'caydo1', q.x, q.y, 210, 194); else goods(this.ctx, 'caydo0', q.x, q.y, 110, 210);
  },
  // The guild, the wrong way round: a cold fire, a table, a board with nothing on it.
  trekHall(q, t, put) {
    const c = this.ctx, X = q.x, Y = q.y, stand = (name, x, y, k = 1.33) => put(X + x, Y + y, 160, () => { const a = Arena.camp?.thing(name); if (!a) return; const el = once('nguoc ' + name, () => canvas(a.el.width, a.el.height, g => { g.drawImage(a.el, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(44, 26, 92, .66)'; g.fillRect(0, 0, a.el.width, a.el.height); })); c.save(); c.translate(Math.round(X + x), Math.round(Y + y)); c.scale(-k, k); c.drawImage(el, -a.ax, -a.ay); c.restore(); });
    for (const [name, x, y] of HALL) stand(name, x, y);
  },
  trekBlock(w, s, t, put) {
    const c = this.ctx, cw = Math.round((w.w + 8) / T) || 1, ch = Math.round((w.h + 8) / T) || 1, x0 = Math.floor(w.x / T) * T, y0 = Math.floor(w.y / T) * T, foot = w.y + w.h, theme = s.mapTheme, cx = x0 + Math.max(1, Math.round(w.w / T)) * T / 2;
    if (theme === 'bien') {
      const sh = s.plan.ships.find(q => y0 / T >= q.y0 && y0 / T <= q.y1), own = sh?.k || 'khach'; if (sh?.on === false) return;
      const [ox, oy] = sh ? shipAt(sh, t) : [0, 0];
      if (w.w < 64) { put(cx + ox, foot + oy, 340, () => { const x = Math.round(cx + ox), y = Math.round(foot + oy); c.save(); c.translate(x, y); if (sh?.broken) c.rotate(.12); goods(c, 'cot_' + own, 0, 0, 130, 318); if (own === 'cuop') { const b = boxAt(c, 0, 0); for (let k = 0; k < 66; k += 3) { const q = Math.round(Math.sin(t * 4 + k * .13) * 4 * k / 66); b(INK, 9 + k, -314 + q, 3, 44); b('#241a22', 9 + k, -312 + q, 3, 40); } const q = Math.round(Math.sin(t * 4 + 4.5) * 2.4); b('#f4f0e4', 30, -304 + q, 20, 14); b('#f4f0e4', 34, -292 + q, 12, 6); b(INK, 33, -299 + q, 5, 5); b(INK, 42, -299 + q, 5, 5); for (const [a, d] of [[24, -282], [52, -282]]) b('#f4f0e4', a, d + q, 6, 4); b('#f4f0e4', 30, -282 + q, 22, 3); } else for (let k = 0; k < 9; k++) { const b = boxAt(c, 0, 0), u = k / 8, X = -110 + 220 * u, Yy = -236 + Math.sin(u * Math.PI) * 40; b(INK, X - 4, Yy - 4, 9, 11); b(['#ffcf40', '#ff8a5a', '#8df2ff'][k % 3], X - 3, Yy - 3, 7, 9); b('#ffffff', X - 2, Yy - 2, 2, 3); } c.restore(); }); return; }
      const W = Math.round((w.w + 8) / T), H = Math.round((w.h + 8) / T); put(cx + ox, foot + oy, 260, () => goods(c, 'buong_' + own + W, x0 + ox, y0 + oy, 6, 52)); return;
    }
    const W = Math.max(1, Math.round((w.w + 10) / T)), H = Math.max(1, Math.round((w.h + 10) / T));
    if (theme === 'guong') { put(cx, foot, 110, () => { const g = c.createRadialGradient(cx, foot - 20, 6, cx, foot - 20, 120); g.addColorStop(0, 'rgba(150, 130, 255, .36)'); g.addColorStop(1, 'rgba(150, 130, 255, 0)'); c.fillStyle = g; c.fillRect(cx - 120, foot - 140, 240, 240); c.save(); c.translate(Math.round(cx), Math.round(foot - 14)); c.scale(1.7, 1.7); goods(c, 'vongda', 0, 0, 32, 22); c.restore(); flame(c, cx, foot - 12, t, 2, COLD); }); return; }
    if (theme === 'phu') {
      const X = x0 / T, Y = y0 / T, low = Y < 18, kind = W === 2 && H === 2 ? 'tuong' : low && X < 36 ? 'bep' : low && X < 58 ? 'ke' : low ? 'kho' : 'cot', seed = Math.round(X + Y * 3) % 7, art = {tuong: 'tuong', bep: 'bep' + seed % 2, ke: H > 1 ? (X > 47 ? 'ke_doc1' : 'ke_doc') : 'ke_ngang', kho: 'kho' + (seed % 2 ? 0 : 1), cot: 'cot'}[kind];
      put(cx, foot - 4, 240, () => tall(c, art, cx, y0 + H * T + 4)); return;
    }
    const kind = theme === 'dam' ? W > 3 ? 'ngoi' : 'tranh' : W > 2 ? 'ngoi' : 'tranh', art = HOUSES[kind][W] || HOUSES[kind][3];
    put(cx, foot - 4, 300, () => { tall(c, art, cx, y0 + H * T + 8); if (art === 'nhachung') this.outlined('NHÀ CHUNG', cx, y0 + H * T - 41, '#ffe27a', 9); });
  },
  trekFolk(f, t, meP) {
    const c = this.ctx, up = f.jump > 0 ? Math.sin(clamp(f.jump / (f.leap || .35), 0, 1) * Math.PI) * (f.leap ? 90 : 16) : 0;
    c.fillStyle = 'rgba(8, 6, 16, .38)'; c.beginPath(); c.ellipse(Math.round(f.x), Math.round(f.y + 12), 15 * (f.scale || 1) * (f.big ? 1.7 : 1), 6 * (f.scale || 1) * (f.big ? 1.5 : 1), 0, 0, TAU); c.fill();
    c.save(); c.translate(Math.round(f.x), Math.round(f.y + 14 - up)); if (f.fade < 1) c.globalAlpha = Math.max(0, f.fade);
    const tall = person(c, f, (f.t || 0) + t);
    if (f.tied) { const b = boxAt(c, 0, 0); for (const y of [-34, -26, -18]) { b(INK, -25, y - 1, 50, 6); b('#e4c396', -24, y, 48, 4); b('#a07048', -24, y + 3, 48, 1); } }
    c.restore();
    if (f.name && meP && Math.hypot(meP.x - f.x, meP.y - f.y) < 210) this.outlined(f.name, Math.round(f.x), Math.round(f.y + 28), f.shade ? '#d9b8ff' : '#ffe9b8', 10);
    f.tall = tall;
  },
  // Flares: a ball of fire goes up on a crooked line of smoke, bursts, and hangs there glowing.
  drawFlares(dt, t) {
    const c = this.ctx, put = (col, x, y, w, h = w) => { c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h); };
    this.flares = this.flares.filter(f => (f.t += dt) < 5.2);
    for (const f of this.flares) {
      const up = Math.min(1, f.t / .9), high = 330 * (1 - (1 - up) ** 2), sink = Math.max(0, f.t - 1) * 9, bend = h => Math.sin(h * .021 + f.x) * 7 + h * .05, fade = clamp((5.2 - f.t) / 1.4, 0, 1);
      for (let h = 20, n = 0; h < high; h += 7, n++) {   // smoke: puffs of uneven size that spread, lean with the wind and thin out
        const age = f.t - h / 330 * .9, r = Math.abs(Math.sin(n * 12.9898 + f.x) * 43758.5453) % 1, w = 3 + r * 4 + Math.min(16, age * (3 + r * 5)); if (age < 0 || r < age * .16) continue;
        const x = f.x + bend(h) + age * (5 + r * 9) + Math.sin(h * .05 + age) * age * 3, y = f.y - 20 - h - age * 3;
        c.globalAlpha = clamp(.55 - age * .12, 0, .55) * fade; put(r > .6 ? '#e4dcdc' : '#b3a8b0', x - w / 2, y, w, w * .72); if (w > 8) { put('#8d828e', x - w / 2 + 2, y + w * .5, w - 4, 2); }
      }
      const x = f.x + bend(high), y = f.y - 20 - high + sink, burst = f.t > .9, r = burst ? 7 + Math.sin(t * 23 + f.x) * 1.5 : 4;
      if (!this.reduced) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (burst ? .34 : .2) * fade; const g = c.createRadialGradient(x, y, 2, x, y, burst ? 120 : 46); g.addColorStop(0, '#ffb46a'); g.addColorStop(.35, '#c2432a'); g.addColorStop(1, 'rgba(60,10,10,0)'); c.fillStyle = g; c.fillRect(x - 120, y - 120, 240, 240); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = fade; put('#c2301c', x - r - 2, y - r - 2, r * 2 + 4); put('#ff7a3a', x - r, y - r, r * 2); put('#ffe6a8', x - r / 2, y - r / 2, r);
      if (burst) for (let k = 0; k < 9; k++) { const a = k * .7 + f.x, q = Math.min(1, (f.t - .9) * 1.6), l = (24 + k % 3 * 13) * q; if (q < 1 || Math.sin(t * 9 + k * 2.3) > .2) put(k % 2 ? '#ffcf6a' : '#ff8a4a', x + Math.cos(a) * l, y + Math.sin(a) * l * .8 + q * q * 12 + (f.t - 1) * 8, 4 - (k % 2) * 2); }
    }
    c.globalAlpha = 1;
  },
  // Words and arrows over everything that stands.
  trekOver(s, me, t, inView) {
    const c = this.ctx, v = s.tale, meP = s.players[me]; if (!v) return;
    for (const e of s.dg?.trek?.eyes || []) if (e.doubt > .04 && inView(e.x, e.y, 80)) { const y = e.y - 62; if (e.doubt < .98) { c.fillStyle = INK; c.fillRect(e.x - 17, y - 3, 34, 9); c.fillStyle = '#3a3457'; c.fillRect(e.x - 15, y - 1, 30, 5); c.fillStyle = e.doubt > .6 ? '#ff5a4a' : '#ffcf40'; c.fillRect(e.x - 15, y - 1, 30 * e.doubt, 5); } this.outlined(e.doubt > .6 ? '!' : '?', e.x, y - 8, e.doubt > .6 ? '#ff5a4a' : '#ffcf40', 18); }
    if (v.held) return;
    const bounce = Math.round(Math.abs(Math.sin(t * 4)) * -7);
    const pin = (x, y, color) => { const b = boxAt(c, x, y + bounce); for (let k = 0; k < 9; k++) b(INK, -10 + k, -20 + k * 2, 21 - k * 2, 4); b(INK, -11, -24, 23, 7); b(color, -9, -22, 19, 5); for (let k = 0; k < 7; k++) b(color, -8 + k, -17 + k * 2, 17 - k * 2, 2); b('rgba(255,255,255,.6)', -7, -21, 6, 3); };
    (v.spots || []).forEach((q, k) => { if (q.off || !inView(q.x, q.y, 80)) return; const near = v.near === k; if (!near) pin(q.x, q.y - 62, q.main ? '#ffcf40' : '#a9f0ff'); });
    if (v.plates) for (const q of v.plates.list) if (!q.on && inView(q.x, q.y, 60)) pin(q.x, q.y - 54, '#ffcf40');
    for (const m of v.plates ? [] : v.marks || []) if (m && inView(m.x, m.y, 60) && !(s.party && meP && Math.hypot(m.x - meP.x, m.y - meP.y) < 90) && !(v.spots || []).some(q => !q.off && Math.hypot(q.x - m.x, q.y - m.y) < 70)) pin(m.x, m.y - 58, '#ffcf40');
    for (const q of v.busy || []) { c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.arc(q.x, q.y - 14, 34, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffcf40'; c.beginPath(); c.arc(q.x, q.y - 14, 34, -Math.PI / 2, -Math.PI / 2 + TAU * q.p); c.stroke(); }
    if (!(v.busy || []).some(q => q.i === me)) { const n = v.spots?.[v.near]; if (n && !n.off) { const key = this.pad ? 'ĐÁNH' : 'E', y = n.y - 58; c.font = '900 13px VN, sans-serif'; const w = c.measureText(n.act).width + (this.pad ? 62 : 38), x = Math.round(n.x - w / 2); c.fillStyle = INK; c.fillRect(x - 3, y - 17, w + 6, 28); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y - 15, w + 2, 24); c.fillStyle = '#ffcf40'; c.fillRect(x + 2, y - 12, this.pad ? 46 : 20, 18); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(key, x + (this.pad ? 25 : 12), y + 2); c.textAlign = 'left'; c.fillStyle = '#fff2c8'; c.fillText(n.act, x + (this.pad ? 54 : 28), y + 2); } }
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
    if (s.mapTheme === 'phu') for (const q of s.plan.rooms) lamp((q.x + .5) * T, (q.y + .5) * T, 330 + flick, .55);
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
    const q = Quests.get(s.tale?.quest || s.dg?.hunt?.quest) || Quests.get(s.quest); if (!q || q.parts) return;   // a story in parts begins behind closed eyes
    const c = this.ctx, R = Quests.RANKS[q.rank], HW = this.hudW, X = HW / 2, low = this.hudH - 576;
    c.fillStyle = 'rgba(12, 8, 22, .78)'; c.fillRect(0, low + 366, HW, 104); c.fillStyle = R.color; c.fillRect(0, low + 366, HW, 3); c.fillRect(0, low + 467, HW, 3);
    this.outlined(R.name.toUpperCase() + ' · ' + q.type.toUpperCase(), X, low + 392, R.color, this.fit(15)); this.outlined(q.title.toUpperCase(), X, low + 428, '#fff2c8', this.fit(32)); this.outlined(q.hint || '', X, low + 454, '#cfe0ff', this.fit(13));
  },
  // What to do next, and what must not break.
  // goalEnd: where all this ends, for whoever writes something under it (areaBanner, dungeonNotes, the seconds of an alarm).
  taleHud(s, me, t, dt) {
    this.goalEnd = 0; const v = s.tale; if (!v || s.phase !== 'play' || s.dg?.intro || !s.dg && s.players[me]?.air) return;
    const c = this.ctx, {x: TX, w: TW, y: TY} = this.top, chief = s.dg && s.players.some(p => p.alive && p.tankId === 'mob' && !p.mood && MOBS[p.kind]?.big), R = rankOf(s);
    this.taleNotes(v, dt);
    // The counter behind the dot may change; a new job is one whose words are new. It is only new once somebody can see it.
    const stem = v.goal.split(' · ')[0]; if (!v.held && stem !== this.goalText) { this.goalText = stem; this.goalAt = 3.4; } if (!v.held) this.goalAt = Math.max(0, (this.goalAt || 0) - dt);
    let y = TY + (chief ? 64 : s.dg?.hunt ? 6 : 34) + (v.goal && !v.held ? this.fit(12) + 5 : 0);   // the tag of a new job sits on top of the box
    if (v.goal && !v.held && !(s.party && !s.players[me]?.alive)) {
      // What to do in large, why in small, in one box. Long words get a second line rather than being cut off.
      const size = this.fit(15), tiny = this.fit(12), wide = (l, px) => { c.font = '900 ' + px + 'px VN, sans-serif'; return Math.max(...l.map(o => c.measureText(o).width)); }, room = Math.max(180, TW - 50);
      const what = this.taleLines(v.goal, size, room), why = v.why ? this.taleLines(v.why, tiny, room + 26) : [], fresh = this.goalAt > 0 && !this.reduced, hot = fresh && Math.floor(t * 6) % 2, in_ = this.goalAt > 3.15 ? (this.goalAt - 3.15) * 90 : 0;
      const a = size + 5, b = tiny + 4, w = Math.max(wide(what, size) + 54, why.length ? wide(why, tiny) + 26 : 0), h = what.length * a + why.length * b + (why.length ? 12 : 9), top = Math.round(y - in_), left = Math.round(TX - w / 2);
      c.fillStyle = 'rgba(16, 12, 26, .9)'; c.fillRect(left, top, w, h); c.fillStyle = hot ? '#ffffff' : R.color; c.fillRect(left, top, w, 2); c.fillRect(left, top + h - 2, w, 2);
      glyph(c, ['  #  ', ' ### ', '#####', ' ### ', '  #  '], TX - wide(what, size) / 2 - 11, top + 5 + a / 2, R.color, 2);
      what.forEach((l, k) => this.outlined(l, TX + 10, top + 4 + a * k + size, '#f6eccb', size)); why.forEach((l, k) => this.outlined(l, TX, top + 7 + what.length * a + b * k + tiny - 1, '#a8e8da', tiny));
      if (this.goalAt > 0) { c.font = '900 ' + tiny + 'px VN, sans-serif'; const tag = 'VIỆC MỚI', q = c.measureText(tag).width + 14; const u = top - tiny - 6; c.fillStyle = INK; c.fillRect(left - 2, u, q + 4, tiny + 8); c.fillStyle = hot ? '#ffffff' : '#ffcf40'; c.fillRect(left, u + 2, q, tiny + 4); c.textAlign = 'center'; c.fillStyle = INK; c.fillText(tag, left + q / 2, u + tiny + 2); c.textAlign = 'left'; }
      y += h + 6;
    }
    for (const b of v.bars || []) { const z = this.fit(12), hb = z + 5; c.font = '900 ' + z + 'px VN, sans-serif'; const w = Math.max(Math.min(210, TW - 20), c.measureText(b.name).width + 26), x = TX - w / 2; c.fillStyle = INK; c.fillRect(x - 3, y, w + 6, hb + 6); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y + 2, w + 2, hb + 2); c.fillStyle = b.color; c.fillRect(x, y + 3, w * b.v, hb); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y + 3, w * b.v, 3); this.outlined(b.name, TX, y + 3 + z, '#ffffff', z); y += hb + 9; }
    if (v.note && !v.held) { const z = this.fit(12), l = this.taleLines(v.note, z, Math.max(180, TW - 20)), w = Math.max(...l.map(o => c.measureText(o).width)) + 16; c.fillStyle = 'rgba(16, 14, 32, .72)'; c.fillRect(Math.round(TX - w / 2), Math.round(y - 1), Math.round(w), l.length * (z + 4) + 3); l.forEach((o, k) => this.outlined(o, TX, y + z + 1 + k * (z + 4), '#cfe0ff', z)); y += l.length * (z + 4) + 4; }
    this.goalEnd = y;
  },
  // Words in lines no wider than there is room for, two at most, the second as long as the first if it can be.
  taleLines(text, size, room) {
    const c = this.ctx; c.font = '900 ' + size + 'px VN, sans-serif'; const long = c.measureText(text).width; if (long <= room) return [text];
    const words = text.split(' '), all = []; let line = ''; const want = long / 2 <= room * .96 ? Math.max(long / 2, room * .5) : room;
    for (const q of words) { const next = line ? line + ' ' + q : q; if (line && c.measureText(next).width > room || line && !all.length && c.measureText(line).width >= want) { all.push(line); line = q; } else line = next; }
    all.push(line); return all.slice(0, 3);
  },
  // Something new for the notebook (saga.js: find): its name and what it tells, in the corner, long enough to be read.
  taleNotes(v, dt) {
    const ids = v.known ? v.known.split(',') : [], was = this.known; this.known = ids; if (!was || was.quest !== v.quest) { this.known.quest = v.quest; this.notes = []; }
    else { this.known.quest = v.quest; for (const id of ids) if (!was.includes(id)) { const q = (Saga.CLUES[v.quest] || []).find(o => o.id === id); if (q) { (this.notes ??= []).push({q, t: 0}); const el = document.getElementById('book'); if (el) { el.classList.remove('new'); el.offsetWidth; el.classList.add('new'); } } } }
    const note = this.notes?.[0]; if (!note) return; note.t += dt; const last = this.notes.length > 1 ? 3.2 : 5.4; if (note.t > last) { this.notes.shift(); return; }
    const c = this.ctx, tall = this.hudH > this.hudW, size = this.fit(13), tiny = this.fit(11.5), room = Math.min(tall ? this.hudW - 40 : 290, this.hudW * .42), lines = this.taleLines(note.q.means, tiny, room - 20), h = size + 14 + lines.length * (tiny + 4) + 18, slide = clamp(Math.min(note.t * 4, (last - note.t) * 4), 0, 1), x = Math.round(this.pad || tall ? this.hudW - (room + 14) * slide : (room + 16) * slide - room), y = Math.round(tall ? Math.max(this.top.y + 112, (this.goalEnd || 0) + 8) : Math.max(this.top.y + (this.pad ? 100 : 74), (this.goalEnd || 0) + 6));   // a phone: under the corner map and the two buttons
    c.fillStyle = INK; c.fillRect(x - 3, y - 3, room + 6, h + 6); c.fillStyle = '#f3e6c4'; c.fillRect(x, y, room, h); c.fillStyle = '#d8c494'; for (let k = y + size + 20; k < y + h - 4; k += tiny + 4) c.fillRect(x + 8, k + 2, room - 16, 1); c.fillStyle = '#b4452f'; c.fillRect(x, y, 4, h);
    c.textAlign = 'left'; c.fillStyle = '#9a5a2a'; c.font = '900 ' + tiny + 'px VN, sans-serif'; c.fillText('Ghi vào sổ', x + 12, y + tiny + 4); c.fillStyle = '#2c1c18'; c.font = '900 ' + size + 'px VN, sans-serif'; c.fillText(this.taleLines(note.q.name, size, room - 20)[0], x + 12, y + tiny + size + 9); c.fillStyle = '#4c3a34'; c.font = '700 ' + tiny + 'px VN, sans-serif'; lines.forEach((l, k) => c.fillText(l, x + 12, y + tiny + size + 11 + (k + 1) * (tiny + 4)));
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
    const c = this.ctx, Z = this.zoom / this.ui, W = this.hudW, H = this.hudH, seen = [], far = q => Math.hypot(q[0] - meP.x, q[1] - meP.y);
    for (const [x, y, color, mark] of goals.sort((a, b) => far(a) - far(b))) {
      const px = (x - this.camX) * Z, py = (y - this.camY) * Z; if (px > 24 && px < W - 24 && py > 24 && py < H - 24) continue;
      const a = Math.atan2(py - H / 2, px - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 44) / Math.abs(Math.sin(a) || 1e-6)), ax = Math.round(W / 2 + Math.cos(a) * k), ay = Math.max(this.top.y + 92, Math.round(H / 2 + Math.sin(a) * k)), push = Math.sin(t * 6) * 3;
      if (seen.some(q => q[2] === color && q[3] === mark && Math.hypot(q[0] - ax, q[1] - ay) < 44)) continue; seen.push([ax, ay, color, mark]);   // four beds in one room: one arrow, to the nearest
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
      case 'phaohieu': {   // a flare goes up from whoever still stands
        const ours = me && this.s.players[player]?.team === me.team; if (!ours && Math.hypot(me.x - x, me.y - y) > 1500) return true;
        if (ours) shout('PHÁO HIỆU! ' + (this.s.party?.flares ? 'CÒN ' + this.s.party.flares + ' QUẢ' : 'QUẢ CUỐI CÙNG'), '#ff9a5a');
        (this.flares ??= []).push({x, y, t: 0, ours}); play('goi'); return true;
      }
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
