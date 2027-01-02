// Hội Thợ Săn: what the story trips look like. Wraps the drawing of a hunt
// (hunt-art.js) for state.dg.hunt.trek: two ships, an ox cart, jars, cannons, barricades, the people
// of the story, lights that look for you, and the line that says what to do next.
(() => {
'use strict';
const {canvas, once, glyph, sheetOf, INK, T, TAU, clamp, BITS} = Arena.dungeonKit, {base, goods, piece, flame, COLD, awake, night, boxAt} = HuntArt, {ACT, MOBS} = Dungeon, P = Arena.prototype, hunt = {};
for (const k of ['dungeonStart', 'dungeonZoom', 'dungeonFocus', 'dungeonGround', 'dungeonActors', 'dungeonLight', 'dungeonHud', 'dungeonArrows', 'dungeonBurst', 'dungeonMob', 'tank']) hunt[k] = P[k];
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
const ACTS = {dung: [0, 2, 1.4], di: [2, 8, 15], lam: [10, 4, 5], vui: [14, 2, 4], so: [16, 1, 1], ngoi: [17, 1, 1]}, SIDE = {dung: [18, 2, 1.4], di: [20, 8, 15], ngoi: [28, 1, 1], cui: [40, 1, 1]}, REAR = {dung: [29, 2, 1.4], di: [31, 8, 15], ngoi: [39, 1, 1]};
// Walking or sitting they show the side they are turned to; standing they turn to us, unless they have been told to look away (f.look).
const sideOf = (f, act) => { const a = f.a || 0, x = Math.abs(Math.cos(a)), look = f.look || (f.giu === 'datxe' ? 'ben' : act === 'di' || act === 'ngoi' ? (x > .5 ? 'ben' : Math.sin(a) < 0 ? 'sau' : '') : ''); return look === 'ben' ? SIDE : look === 'sau' ? REAR : ACTS; };
// The arm of somebody who carries something, points at something or takes hold of it: from the shoulder over an elbow to the hand, in the
// colours and with the rim of the rest of them. They are then drawn from a second sheet, where that arm is missing (assets/art-src/dang).
const handsOf = f => { const info = SpriteSheets.manifest?.characters?.chuyen?.nguoitay; return (f.sheet || 'f') === 'f' && info?.tay[f.kind] && SpriteSheets.ready(info.file) ? info : null; };
// Where a hand that wants to be at (X, Y) really gets to: nobody's arm grows. Feet at (0, 0), x to the side they look to.
function handAt(f, X, Y) {
  const d = handsOf(f)?.tay[f.kind]; if (!d) return {x: Math.round(X), y: Math.round(Y)};
  const [sx, sy] = d[f.view || 'ben'] || d.ben, far = Math.hypot(X - sx, Y - sy), most = d.dai * 1.12, k = far > most ? most / far : 1; return {x: Math.round(sx + (X - sx) * k), y: Math.round(sy + (Y - sy) * k)};
}
// The joint between shoulder and hand, by the same rule as in assets/art-src/dang/nguoi.py (elbow): an arm that reaches down hangs from the shoulder and only the
// forearm comes forward; a hand held up close to them folds the arm, elbow down; anything further bends outwards and down. Never in towards the chest.
function elbowOf(sx, sy, hx, hy, half, ben) {
  if (Math.abs(hx - sx) < .3 && hy > sy + 1.5) return [sx, (sy + hy) / 2];
  const out = ben ? -1 : 1, ax = sx + out * (ben ? .3 : .8), ay = sy + half, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  if (hy > sy + 1.5 && Math.hypot(hx - ax, hy - ay) <= half * 1.2) return [ax, ay];
  if (hy <= sy + 1.5 && Math.abs(dx) < 4.5) return [sx + (ben ? 1.6 : -.4), sy + 3.4];
  const give = Math.min(2.2, Math.sqrt(Math.max(0, half * half - L * L / 4))); let nx = -dy / L, ny = dx / L; if (nx * out + ny * .9 < 0) { nx = -nx; ny = -ny; }
  return [sx + dx / 2 + nx * give, sy + dy / 2 + ny * give];
}
const PALM = [[-1, -1, 3], [0, -1, 3], [1, -1, 2], [-1, 0, 3], [0, 0, 2], [1, 0, 2], [-1, 1, 2], [0, 1, 2]];
// A hand by itself, where the arm is behind something or is not to be seen: round what it holds (tones: rim, dark, middle, light; w: -1 the other hand).
const palmAt = (b, x, y, tones, w = 1) => { for (const [i, j] of PALM) { b(tones[0], x + i * w - 1, y + j, 3, 1); b(tones[0], x + i * w, y + j - 1, 1, 3); } for (const [i, j, k] of PALM) b(tones[k], x + i * w, y + j, 1, 1); };
function armOf(c, f, h) {
  const d = handsOf(f)?.tay[f.kind]; if (!d) return; const view = f.view || 'ben';
  const el = once(`tay ${f.kind} ${view} ${h.x} ${h.y}`, () => canvas(48, 60, q => {
    const cells = new Map(), [sx, sy] = d[view] || d.ben, ben = view === 'ben', [ex, ey] = elbowOf(sx, sy, h.x, h.y, d.dai / 2, ben), L = Math.hypot(h.x - ex, h.y - ey) || 1;
    // Everything nearer than half its width to the line through the joints: one width all the way, round at the joints, lit from the upper left.
    const sleeve = (pts, wide, tone) => {
      const r = wide / 2 - .2, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mine = [];
      for (let y = Math.floor(Math.min(...ys) - r); y <= Math.ceil(Math.max(...ys) + r); y++) for (let x = Math.floor(Math.min(...xs) - r); x <= Math.ceil(Math.max(...xs) + r); x++) {
        let best = null; for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], dx = pts[k][0] - x0, dy = pts[k][1] - y0, u = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1), nx = x - x0 - dx * u, ny = y - y0 - dy * u, far = Math.hypot(nx, ny); if (!best || far < best[0]) best = [far, nx, ny]; }
        if (best[0] > r + 1e-6) continue; const v = -(.75 * best[1] + .66 * best[2]) / r; mine.push([x + ',' + y, tone[v > .5 ? 3 : v < -.5 ? 1 : 2]]);
      }
      for (const [key, v] of mine) cells.set(key, v);
    };
    if (d.ngan) { sleeve([[ex, ey], [h.x, h.y]], 3, d.da); sleeve([[sx, sy], [sx + (ex - sx) * .92, sy + (ey - sy) * .92 - .6]], d.w, d.ao); }
    else sleeve([[sx, sy], [ex, ey], [h.x - (h.x - ex) / L * 2.4, h.y - (h.y - ey) / L * 2.4]], d.w, d.ao);
    // The hand, three by three with one corner gone; where it comes out of a cuff there is a dark line.
    const palm = PALM.map(([i, j, k]) => [h.x + i, h.y + j, d.da[k]]), held = new Set(palm.map(([x, y]) => x + ',' + y));
    if (!d.ngan) for (const [x, y] of palm) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = (x + i) + ',' + (y + j); if (cells.has(key) && !held.has(key)) cells.set(key, d.ao[0]); }
    for (const [x, y, v] of palm) cells.set(x + ',' + y, v);
    const at = key => key.split(',').map(Number), dot = (x, y, tone) => { q.fillStyle = tone; q.fillRect(x + 20, y + 52, 1, 1); };
    // The rim; none where the shoulder grows out of the chest.
    for (const key of cells.keys()) { const [x, y] = at(key); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j; if (!cells.has(X + ',' + Y) && !(Y > sy - 2.4 && Y < sy - .1 && X < sx + (ben ? 3 : 0))) dot(X, Y, d.ao[0]); } }
    for (const [key, tone] of cells) dot(...at(key), tone);
  }));
  c.drawImage(el, -20, -52);
}
// Something held in that hand: the hand wants to be at (X, Y), and the thing is drawn as if it were there; what is out of reach comes nearer, hand and all.
// at: a number pair, or a function of (t, f) that gives one. Two things at once (giu: 'a b') share the arm of the first.
const grip = (at, item) => { const fn = (b, t, f, act, c) => { const [X, Y] = typeof at === 'function' ? at(t, f) : at, h = handAt(f, X, Y); c.save(); c.translate(h.x - Math.round(X), h.y - Math.round(Y)); item?.(boxAt(c, 0, 0), t, f, act, c); c.restore(); if (!f.armed) armOf(c, f, h); f.armed = true; }; fn.tay = true; return fn; };
const carried = (c, f, act, t) => { f.armed = false; for (const k of f.giu.split(' ')) TrekArt.HELD[k]?.(boxAt(c, 0, 0), t, f, act, c); };
const busy = f => f.giu && f.giu.split(' ').some(k => TrekArt.HELD[k]?.tay);
// One picture of somebody, their feet at (0, 0). Returns how tall they are.
function person(c, f, t) {
  const cast = window.SpriteSheets?.manifest.characters, act = f.act === 'giang' ? 'di' : f.act || 'dung';
  if (TrekArt.WHOLE[f.giu]) return TrekArt.WHOLE[f.giu](c, f, t);   // they and what they are on are one picture (childhood-art.js)
  if (f.sheet === 'h' && (act === 'ngoi' || act === 'ngu')) return seatedHero(c, f, t);
  if (f.sheet === 'h' && act === 'guc') return fallenHero(c, f, t);
  if (f.sheet === 'h' && act === 'nam') return lyingHero(c, f, t);
  if (f.sheet === 'h' && act === 'quy') return kneelingHero(c, f, t);
  if (f.sheet === 'h' && (act === 'roi' || act === 'roinam')) return droppingHero(c, f, t);
  if (act === 'nam' && (f.sheet || 'f') === 'f') { const w = Math.cos(f.a || 0) < 0 ? -1 : 1; c.save(); c.translate(-w * 22, -3); c.rotate(w * Math.PI / 2); person(c, {...f, act: 'ngu', a: Math.PI / 2, look: ''}, 0); c.restore(); return 24; }   // flat on their back
  if (f.sheet === 'h') {
    { const go = f.pace || f.speed || 92; shadowHero(c, f.kind, f.a || 0, act === 'di', t, f.scale || 1, f.shade, {cycles: t * go / (go > 150 ? 54 : 44), run: go > 150, act: POSED[act] || (busy(f) && act !== 'di' ? 'cam' : ''), ...(f.khong ? {bare: true} : {})}); }   // khong: what they carry is somewhere else just now
    if (f.giu) { c.save(); if (Math.cos(f.a || 0) < -.05) c.scale(-1, 1); c.scale(f.scale || 1, f.scale || 1); carried(c, f, act, t); c.restore(); }
    return 46 * (f.scale || 1);
  }
  let info = null, row = 0, col = 0, dip = 0, scale = f.scale || 1, foot = null;
  if (f.sheet === 'q' || f.sheet === 'm' || f.kind === 'noc') {
    const art = sheetOf(f.kind); if (!art) return 0;
    info = art.info; row = art.row; scale *= art.zoom * (f.kind === 'noc' ? 1.3 : 1); col = act === 'di' ? Math.floor(t * (f.kind === 'nhai' ? 6 : 9)) % 6 : act === 'nghe' ? 6 + Math.floor(t * 2) % 3 : act === 'so' ? 11 : act === 'vui' ? 9 + Math.floor(t * 3) % 2 : Math.floor(t * 1.6) % 2; foot = art.top * scale;
  } else if (f.sheet === 'n') { info = cast?.quantro?.nguoi; row = info?.rowOrder.indexOf(f.kind); col = act === 'vui' ? 6 + Math.floor(t * 4) % 2 : act === 'so' ? 8 : act === 'lam' || act === 'di' ? Math.floor(t * 7) % 6 : 0; foot = 46 * scale; }   // those who live in the hall
  else if (f.sheet === 't') { info = cast?.quantro?.thu; row = info?.rowOrder.indexOf(f.kind); col = act === 'di' ? 2 + Math.floor(t * 10) % 4 : act === 'vui' ? 7 : act === 'lam' ? 6 : Math.floor(t * 1.6) % 2; foot = 30 * scale; }
  else {
    // Eight steps are 46 pixels of ground, so the foot that stands stays where it is.
    const pose = act === 'vay' || act === 'moi' ? 'dung' : act, side = act === 'cui' ? SIDE : sideOf(f, pose), [a, n, v] = side[pose] || ACTS[pose] || ACTS.dung, k = Math.floor(t * (act === 'di' ? clamp((f.pace || f.speed || 92) / 46 * 8, 9, 24) : v)) % n;
    f.view = side === SIDE ? 'ben' : side === REAR ? 'sau' : 'truoc'; dip = act === 'di' ? +(k % 4 < 2) : pose === 'dung' || pose === 'lam' ? k % 2 : 0; info = (busy(f) || gesture(f, act)) && handsOf(f) || cast?.chuyen?.nguoi; row = info?.rowOrder.indexOf(f.kind); col = a + k; foot = 46 * scale;
  }
  if (!info || row < 0 || !SpriteSheets.ready(info.file)) return 0;
  const img = f.shade ? shadeOf(info.file) : SpriteSheets.images[info.file], [ax, ay] = info.anchor;
  c.save(); if (Math.cos(f.a || 0) < -.05) c.scale(-1, 1); c.scale(scale, scale);
  if (f.giu) for (const k of f.giu.split(' ')) TrekArt.HELD[k]?.sau?.(c, f, t);                                   // what stands on the far side of them
  if (f.don && act === 'ngoi') globalThis.ExploreArt?.kit.stool(boxAt(c, 0, 0), f.don);                                            // on a stool, this high
  // She leans on him: head two points over, chest one. Slices, not a turned picture: turned pixels make a crooked figure.
  const X = col * info.cellW, Y = row * info.cellH, W = info.cellW, lean = f.diu && f.kind === 'hien' ? (Math.cos(f.a || 0) < -.05 ? 1 : -1) : 0;
  for (const [from, to, dx] of lean ? [[0, ay - 23, 2], [ay - 23, ay - 14, 1], [ay - 14, info.cellH, 0]] : [[0, info.cellH, 0]]) c.drawImage(img, X, Y + from, W, to - from, -ax + dx * lean, from - ay, W, to - from);
   if (act === 'cui') c.translate(1, 6);   // down on one knee, and what they hold with them
  c.translate(0, dip); if (f.kind === 'vinh' || f.kind === 'hien' || f.kind === 'chutu') withHands(c, f, act, t);
  if (f.giu) carried(c, f, act, t);   // what they carry, wear or push (childhood-art.js)
  c.restore(); return foot;
}
// What these three of the opening do with one hand while the rest of them sits or stands.
const gesture = (f, act) => /^(vinh|hien|chutu)$/.test(f.kind) && (f.da || act === 'vay' || act === 'moi');
function withHands(c, f, act, t) {
  const b = boxAt(c, 0, 0), d = handsOf(f)?.tay[f.kind], front = f.view === 'truoc';
  if (f.da) { const up = f.da === 1, h = handAt(f, up ? 3 : 9, up ? -30 : -14), x = h.x - +!up, y = h.y - (up ? 5 : 4); b(INK, x - 5, y - 4, 12, 10); b('#8c97aa', x - 4, y - 3, 10, 7); b('#c4ccd8', x - 3, y - 3, 6, 2); b('#5c667b', x - 4, y + 2, 10, 2); b('#8c97aa', x - 1, y - 5, 5, 2); armOf(c, f, h); }   // a stone, raised; then let down
  if (f.banh) { const y = -19, k = Math.round(Math.sin(t * 4) * 2); b(INK, -10, y - 2, 21, 10); b('#e8d8b0', -9, y - 1, 15, 8); b('#fff4d4', -9, y - 1, 15, 2); b('#c0a878', -9, y + 5, 15, 2); b('#c0a878', -3, y, 1, 7); b('#c0a878', 2, y + 1, 1, 6); b('#d8893c', 6, y, 4, 6); b('#f4b868', 6, y, 4, 2); if (d) { palmAt(b, -8, y + 7, d.da, -1); palmAt(b, 5 + k, y + 6, d.da); } }   // bread in its paper, squeezed flat on one side; he smooths the paper
  if (f.diu && f.kind === 'hien' && act !== 'nam') { const his = handsOf({kind: 'vinh'})?.tay.vinh; if (his && d) { const [x, y] = d[f.view] || d.ben, el = once('tay diu', () => canvas(5, 5, q => palmAt(boxAt(q, 2, 2), 0, 0, his.da))); c.drawImage(el, Math.round(x) - 3, Math.round(y) - 2); } }   // his hand, on the shoulder that is away from him
  if (act === 'vay') armOf(c, f, handAt(f, (front ? 9 : 4) + Math.round(Math.sin(t * 9) * 2), -30));
  if (act === 'moi') armOf(c, f, handAt(f, front ? 14 : 9, -18));
}
// What somebody with a hero's face does, as the skeleton calls it (showcase.js: bonesAt).
const POSED = {vay: 'vay', om: 'om', so: 'so', moi: 'dua', cam: 'cam'}, boned = id => SpriteSheets.manifest?.characters?.[id === 'green' ? 'nu-tieu-lien' : id === 'red' ? 'nam-sung-luc' : '']?.taykhong;
// On both knees, one palm on the floor and the face close to it (lua: a lighter held out instead).
function kneelingHero(c, f, t) {
  const s = f.scale || 1, l = Math.cos(f.a || 0) < -.05, w = l ? -1 : 1; shadowHero(c, f.kind, l ? Math.PI : 0, false, t, s, f.shade, {bare: true, act: f.lua ? 'quytay' : 'quy'});
  if (f.lua) lighter(c, w * 12 * s, -17 * s, t); return 34 * s;
}
function lighter(c, x, y, t) { const b = boxAt(c, Math.round(x), Math.round(y)), k = Math.floor(t * 11) % 3; b(INK, -2, -2, 5, 8); b('#d8463e', -1, -1, 3, 6); b('#ff9a88', -1, -1, 1, 5); b('#dfe6ee', -1, -2, 3, 1); b('#ff9a2e', -2 + (k === 1 ? 1 : 0), -7, 4, 5); b('#ffd84a', -1, -8 - k % 2, 2, 6); b('#fff8d8', -1, -5, 2, 3); }
// Somebody of the story who has a hero's face carries nothing while the heroes themselves go with empty hands (explore.js: bare).
let empty = false;
// A hero in a seat, from the side: the upper half as it always is, the legs over the edge of the seat.
const LEGS = {red: ['#2e2228', '#1c1418', '#e8b48a'], green: ['#23263e', '#141629', '#f0d2bc']};
function seatedHero(c, f, t) {
  // The two of the opening have bones: seen from the side they look to, on a seat (ngoi), with their arms on a table (ban), eating at it (an), asleep.
  // tay: 'dua' chopsticks, 'dua1' a hand on the table. Feet at (0, 0), the seat 7 above them.
  if (boned(f.kind)) { shadowHero(c, f.kind, f.a || 0, false, t + (f.kind === 'green' ? 1.7 : 0), f.scale || 1, f.shade, {act: f.act === 'ngu' ? 'ngu' : f.tay === 'dua' ? 'an' : f.tay === 'dua1' || f.ban ? 'ban' : 'ngoi'}); return 46 * (f.scale || 1); }
  const [leg, boot, skin] = LEGS[f.kind] || LEGS.red, back = Math.cos(f.a || 0) < -.05; c.save(); if (back) c.scale(-1, 1);
  const b = boxAt(c, 0, 0); if (!f.ban) { b(INK, -7, -19, 22, 11); b(leg, -5, -17, 18, 7); b(shadeTone(leg), -5, -17, 18, 2); b(INK, 7, -14, 9, 13); b(f.kind === 'green' ? skin : leg, 9, -12, 5, 7); b(INK, 7, -6, 13, 8); b(boot, 9, -4, 9, 4); b(shadeTone(boot), 9, -4, 9, 1); }   // ban: behind a table, which hides all below the hips
  const nap = f.act === 'ngu'; c.beginPath(); c.rect(-40, -90, 80, f.ban ? 96 : 75); c.clip(); c.translate(-1, 0); if (nap) { c.translate(0, -15); c.rotate(.13 + Math.sin(t * 1.1) * .035); c.translate(1, 16); }   // nodding: from the hips up, forward and back
  shadowHero(c, f.kind, 0, false, nap ? 0 : t, f.scale || 1, f.shade, nap ? {shut: true} : f.ban ? {bare: true} : undefined); c.restore();
  // At a table: the near arm out over it ('dua1'), or up before the chest with chopsticks in it ('dua'). The sleeve starts at the shoulder.
  if (f.tay) {
    const S = f.scale || 1, [cloth, dark, hi, low] = f.kind === 'green' ? ['#3f7a4a', '#2a5636', '#fdf0de', '#dcb4a8'] : ['#4a3034', '#2c1c22', '#ffd9a4', '#cf9a7c']; c.save(); if (back) c.scale(-1, 1); c.scale(S, S); const q = boxAt(c, 0, 0);
    if (f.tay === 'dua1') { q(INK, -3, -22, 19, 6); q(cloth, -2, -21, 13, 3); q(dark, -2, -18, 13, 1); q(hi, 11, -21, 4, 3); q(low, 11, -18, 4, 1); }
    else { const bob = Math.round(Math.max(0, Math.sin(t * 1.7)) * 2); q(INK, -3, -20, 12, 6); q(cloth, -2, -19, 9, 3); q(dark, -2, -16, 9, 1); q('#5a3422', 9, -25 - bob, 13, 1); q('#c88a52', 9, -26 - bob, 13, 1); q('#5a3422', 9, -22 - bob, 12, 1); q('#c88a52', 9, -23 - bob, 12, 1); q(INK, 6, -26 - bob, 6, 7); q(hi, 7, -25 - bob, 4, 3); q(low, 7, -22 - bob, 4, 2); }
    c.restore();
  }
  return 48;
}
// Flat on the ground, eyes shut, head to the side they are turned to (a).
function fallenHero(c, f, t) { const w = Math.cos(f.a || 0) < 0 ? -1 : 1; c.save(); c.translate(-w * 20, -4 - Math.round(Math.sin(t * 1.6) * .6)); c.rotate(w * Math.PI / 2); shadowHero(c, f.kind, Math.PI / 2, false, 0, f.scale || 1, f.shade, {shut: true}); c.restore(); return 24; }
// Falling (assets/art-src/chuyen-di/roi.py): one arm flung back, the other out to whoever is on the side they look to (a); once that hand is held (roinam) it stays where it is, 18 to the side, and the rest swings (school.js puts them 34 apart).
function droppingHero(c, f, t) {
  const info = window.SpriteSheets?.manifest.characters[f.kind === 'green' ? 'nu-tieu-lien' : 'nam-sung-luc']?.roi, s = f.scale || 1, held = f.act === 'roinam', still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; if (!info || !SpriteSheets.ready(info.file)) return 0;
  const k = still ? 0 : Math.floor(t * (held ? 6 : 8) + (f.kind === 'green' ? 3 : 0)) % (held ? 6 : 8);
  c.save(); c.translate(0, -24 * s); c.scale(Math.cos(f.a || 0) < 0 ? -s : s, s); c.drawImage(SpriteSheets.images[info.file], k * info.cellW, held ? info.cellH : 0, info.cellW, info.cellH, -info.anchor[0], -info.anchor[1], info.cellW, info.cellH); if (f.lua) lighter(c, -21, -13 + Math.round(Math.sin(t * 9)), t); c.restore(); return 52 * s;
}
// A hero in a berth, head up on the pillow, the blanket to the chin. It rises and sinks slowly.
const WRAP = {red: ['#4c6a8c', '#6d8db0', '#33496a'], green: ['#4c6a8c', '#6d8db0', '#33496a']};
function lyingHero(c, f, t) {
  const [flat, hi, low] = WRAP[f.kind] || WRAP.red, up = Math.round(Math.sin(t * 1.3 + (f.kind === 'red' ? 1 : 0)) * .8), b = boxAt(c, 0, 0);
  c.save(); c.beginPath(); c.rect(-40, -120, 80, 44); c.clip(); c.translate(0, -58); shadowHero(c, f.kind, Math.PI / 2, false, 0, f.scale || 1, f.shade, {shut: true}); c.restore();
  b(INK, -24, -82 - up, 48, 78 + up); b(flat, -22, -80 - up, 44, 74 + up); b('#e8ecf0', -22, -80 - up, 44, 8); b('#b9c4d0', -22, -73 - up, 44, 2); b(hi, -22, -71 - up, 44, 3); b(low, -22, -10, 44, 4);
  b(hi, -12, -60 - up, 4, 40); b(low, -8, -60 - up, 2, 42); b(hi, 6, -56 - up, 4, 34); b(low, 10, -56 - up, 2, 36); b(hi, -16, -22, 14, 6); b(hi, 3, -22, 14, 6); b(low, -16, -16, 14, 2); b(low, 3, -16, 14, 2); return 90;
}
// How a hand is held (tale.js: grip) by those who have the rows for it (showcase.js: HOLD): up against something, a finger along a line, paint touched, pointing, a hand on a shoulder or round a wrist, a finger on the lips, looking at one's own hand.
const HANDS = {cao: 'len', lan: 'len', son: 'len', chi: 'dua', vai: 'dua', nam: 'dua', suyt: 'suyt', ngam: 'ngam', ngo: 'ngam'};
const shadeTone = hex => { const n = parseInt(hex.slice(1), 16), up = v => Math.min(255, Math.round(v * 1.45 + 14)); return 'rgb(' + up(n >> 16) + ',' + up(n >> 8 & 255) + ',' + up(n & 255) + ')'; };
const shadeOf = file => once('toi ' + file, () => { const img = SpriteSheets.images[file]; return canvas(img.naturalWidth, img.naturalHeight, c => { c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(34, 14, 74, .62)'; c.fillRect(0, 0, img.naturalWidth, img.naturalHeight); }); });
// Somebody's shadow: the hero, dark, with a violet edge.
function shadowHero(c, id, a, moving, t, scale = 1, shade = true, o = {}) {
  const el = once('bong', () => canvas(96, 96, () => {})), g = el.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 96, 96);
  window.HeroArt?.drawHeroSprite(g, id || 'green', {aimAngle: a, moveAngle: a, walk: t * 9, moving, frame: Math.floor(t * 7), recoil: o.recoil || 0, time: t, shield: 0, showShadow: false, ringsHeld: 2, footX: 48, footY: 72, scale: 1, bare: empty, ...o});
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (shade) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.white ? '#ffffff' : o.red ? 'rgba(200, 40, 90, .7)' : 'rgba(30, 12, 66, .74)'; g.fillRect(0, 0, 96, 96); g.globalCompositeOperation = 'source-over'; }
  if (shade) { const rim = once('bong vien', () => canvas(96, 96, () => {})), r = rim.getContext('2d'); r.globalCompositeOperation = 'copy'; r.drawImage(el, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#b07cff'; r.fillRect(0, 0, 96, 96); for (const [x, y] of [[-1, 0], [1, 0], [0, -1]]) c.drawImage(rim, -48 * scale + x, -72 * scale + y, 96 * scale, 96 * scale); }
  c.drawImage(el, -48 * scale, -72 * scale, 96 * scale, 96 * scale);
}
globalThis.TrekArt = {person, shadeOf, shadowHero, grip, handAt, HELD: {}, WHOLE: {}};

// Something small lying about.
const small = {
  bay: (c, q) => goods(c, 'bay1', q.x, q.y, 38, 27),   // a trap that lies ready, not set yet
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

// Scenery that a story keeps among its things: never what somebody reaches for.
// Two small places: one looks for oneself, and the map says nothing.
const INDOORS = new Set(['nhakhach', 'maybay', 'khachsan', 'dao6', 'xesuong', 'yvien', 'bensuong', 'nhatro', 'nhapmon']);
const SCENE = new Set(['phong', 'than', 'caubien', 'buonglai', 'lua', 'hoi', 'giot']);
const HALL = [['bang', -30, -200], ['ban', 230, -80], ['ghe', -200, 66], ['ghe', -210, -64], ['ghe', 180, 126]];

Object.assign(P, {
  dungeonStart(s) { hunt.dungeonStart.call(this, s); if (s.dg.hunt?.trek) { this.goalAt = 0; this.goalText = ''; this.noteAt = 0; } this.headAt = null; if (this.rim) this.rim.key = ''; },
  propOff(p, s) { const sh = s.dg.trek?.ships.length ? s.dg.trek.ships.find(q => p.y / T < q.y1 + 1 && p.y / T >= q.y0) : null, sp = sh || s.plan.ships?.find(q => p.y / T < q.y1 + 1 && p.y / T >= q.y0); return !sp || sp.k === 'khach' ? [0, 0] : sp.on === false ? null : shipAt(sp, this.artTime || 0); },
  dungeonZoom(s) { return hunt.dungeonZoom.call(this, s) * (this.reduced ? 1 : s.tale?.look?.z || 1); },   // closer while somebody does something with their hands (tale.js: closeUp)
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

  // Nothing on the ground says where to go: whoever comes near a thing sees it light up (touched). Only places for
  // several people at once are marked, by the footprints on them.
  taleGround(s, t, inView) {
    const c = this.ctx, v = s.tale, eye = s.players[this.me];
    // Places for several people at once: the marks of two feet, which light up for whoever is near, and how far the work is.
    if (v?.plates) { const w = v.plates; for (const q of w.list) {
      if (!inView(q.x, q.y, 100)) continue;
      const on = !!q.on, r = 34;
      if (w.look === 'da') goods(c, on ? 'dauchan1' : 'dauchan0', q.x, q.y + 6, 37, 21);
      else if (!on) { const near = eye && Math.hypot(eye.x - q.x, eye.y - q.y) < 150; for (const [dy, tone] of near ? [[2, INK], [0, '#ffd640']] : [[0, 'rgba(20, 14, 26, .42)']]) for (const f of [-1, 1]) { c.fillStyle = tone; c.beginPath(); c.ellipse(q.x + f * 7, q.y + 1 + dy, 4, 6, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(q.x + f * 7, q.y + 11 + dy, 3, 3, 0, 0, TAU); c.fill(); } }
      const ring = (a, color, wide) => { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); c.ellipse(q.x, q.y + 6, r, r * .5, 0, -Math.PI / 2, -Math.PI / 2 + a); c.stroke(); };
      if (on && w.p > 0) { ring(TAU, INK, 7); ring(TAU * w.p, '#c8f58a', 4); }
    } }
  },
  // The island of Chạy Bo, which has no trek: what the story put there, and its people.
  taleStand(s, me, t, inView, row) {
    this.taleGround(s, t, inView); const put = (x, y, pad, draw) => { if (inView(x, y, pad)) row.push([y, draw]); };
    for (const q of s.tale.things || []) this.trekThing(q, s, t, put, this.reduced);
    for (const f of s.tale.folk || []) if (!f.hide) put(f.x, f.y + 12, 90, () => this.trekFolk(f, t, s.players[me]));
    this.taleGrips(s, t, put);
    this.touched(s, me, t, row);
  },
  // ---- What is in reach lights up: a yellow line round the thing itself, the way small adventure games do it, and
  // the button over it (trekOver). Which thing: the kind `lit` names, a painted one of that name (this.litPaint, flight-art.js),
  // or simply the nearest. list: rows of [y, draw], sorted later: the line goes right over its own thing, under whoever stands before it.
  touched(s, me, t, list) {
    this.rimTop = null; const v = s.tale, p = s.players[me]; if (!v || v.held || !p?.alive) return;
    let n = v.spots?.[v.near], far = 130; if (n?.off) n = null;
    if (!n && v.plates && !v.plates.list.some(q => q.on && Math.hypot(q.x - p.x, q.y - p.y) < 34)) { far = 90; const at = v.plates.list.filter(q => !q.on && Math.hypot(q.x - p.x, q.y - p.y) < 130).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (at) n = {x: at.x, y: at.y, act: '', lit: {giuong: 'giuong', ghengoi: 'ghe', can: 'can', nap: 'napsan', thung: 'thungno', cho: 'cho'}[v.plates.look] || ''}; }
    if (!n) return;
    const paint = n.lit && this.litPaint?.[n.lit], tr = s.dg?.hunt?.trek && s.dg.trek, off = g => Math.hypot(g.x - n.x, g.y - 20 - n.y), order = (a, b) => off(a) - off(b);
    let g = null, folk = false; if (!paint) {
      const things = [...(tr?.things || []), ...(v.things || [])].filter(q => n.lit ? q.k === n.lit : !SCENE.has(q.k)).sort(order), who = v.folk.filter(f => !f.hide && (!n.lit || f.kind === n.lit)).sort(order);
      g = things[0]; if (who[0] && (!g || off(who[0]) < off(g))) { g = who[0]; folk = true; } if (g && off(g) > (n.lit ? 420 : far)) g = null;
    }
    const at = paint ? paint(null, s, t, n) : g || n, key = n.lit + n.act + Math.round(at.x) + ':' + Math.round(at.y), R = 512, rim = this.rim ??= {src: Object.assign(document.createElement('canvas'), {width: R, height: R}), mask: canvas(R, R, () => {}), out: canvas(R, R, () => {}), key: '', at: 0};
    if (rim.key !== key || t - rim.at > .12 || t < rim.at) {
      const c = rim.src.getContext('2d', {willReadFrequently: true}), keep = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, R, R); c.imageSmoothingEnabled = false; rim.key = key; rim.at = t; rim.x = Math.round(at.x) - R / 2; rim.y = Math.round(at.y) - 390; c.translate(-rim.x, -rim.y); rim.foot = -1e9;
      if (paint) paint(c, s, t, n);
      else if (g) { this.ctx = c; try { if (folk) { const {tall} = g; this.trekFolk(g, t, null); g.tall = tall; rim.foot = g.y + 12; } else { const parts = []; this.trekThing(g, s, t, (x, y, pad, draw) => parts.push([y, draw]), this.reduced); parts.sort((a, b) => a[0] - b[0]); for (const [y, draw] of parts) { draw(); rim.foot = Math.max(rim.foot, y); } } } finally { this.ctx = keep; } }
      else { const b = boxAt(c, at.x, at.y + 6); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b('#fff', i * 34 - (i > 0 ? 14 : 0), j * 15 - 2, 14, 4); b('#fff', i * 34 - (i > 0 ? 4 : 0), j * 15 - (j > 0 ? 10 : 2), 4, 12); } }
      const img = c.getImageData(0, 0, R, R), d = img.data; let top = R; for (let k = 3; k < d.length; k += 4) if (d[k] > 150) { d[k] = 255; d[k - 3] = 255; d[k - 2] = 214; d[k - 1] = 64; if (top === R) top = (k >> 2) / R | 0; } else d[k] = 0; rim.top = top;
      rim.mask.getContext('2d').putImageData(img, 0, 0); const o = rim.out.getContext('2d'), ringed = r => { for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) o.drawImage(rim.mask, Math.round(i * r), Math.round(j * r)); };
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, R, R); ringed(5); o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(22, 16, 29, .85)'; o.fillRect(0, 0, R, R); o.globalCompositeOperation = 'source-over'; ringed(3); if (g || paint) { o.globalCompositeOperation = 'destination-out'; o.drawImage(rim.mask, 0, 0); }
    }
    this.rimTop = {x: at.x, y: rim.top < R ? rim.y + rim.top : n.y - 40, n};
    list.push([rim.foot + .5, () => { const c = this.ctx, beat = this.reduced ? .5 : .5 + .5 * Math.sin(t * 5); c.save(); c.globalAlpha = .82 + .18 * beat; c.drawImage(rim.out, rim.x, rim.y); if (g || paint) { c.globalAlpha = .07 + .11 * beat; c.drawImage(rim.mask, rim.x, rim.y); } c.restore(); }]);
  },

  // ---- What stands
  dungeonActors(s, me, t, dt, inView) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonActors.call(this, s, me, t, dt, inView); if (s.tale) this.talePages(s, me, t, inView); return; }
    const c = this.ctx, add = [], put = (x, y, pad, draw) => { if (inView(x, y, pad)) add.push([y, draw]); }, quiet = this.reduced, meP = s.players[me];
    for (const q of tr.things) this.trekThing(q, s, t, put, quiet);
    for (const q of tr.pads) put(q.x, q.y + 10, 90, () => { const u = q.jolt > 0 ? Math.sin(q.jolt * 26) * q.jolt * .7 : quiet ? 0 : Math.sin(t * 3 + q.x) * .02; c.save(); c.translate(q.x, q.y + 22); c.scale(1 + u, 1 - u); goods(c, q.off ? 'nam1' : 'nam0', 0, 0, 60, 70); c.restore(); if (!q.off && (!meP || Math.hypot(meP.x - q.x, meP.y - q.y) < 420)) { const k = Math.round(Math.abs(Math.sin(t * 4)) * 6), b = boxAt(c, q.x, q.y - 62 - k); for (let i = 0; i < 6; i++) { b(INK, -i * 2 - 2, i * 2 - 1, i * 4 + 4, 4); } for (let i = 0; i < 5; i++) b('#fff2c8', -i * 2, i * 2 + 1, i * 4 + 1, 2); } });
    // Things nobody can walk through, drawn here instead of by the scenery.
    for (const w of s.walls) if (w.k === 'h') this.trekBlock(w, s, t, put);
    for (const w of tr.wards) put(w.x, w.y + (w.wide ? w.tall / 2 : w.r * .7) + 1, 200, () => { const top = w.wide ? w.tall / 2 + 74 : w.id === 'dinh' ? 150 : w.id === 'kem' ? 124 : w.id === 'man' ? 62 : 108, f = clamp(w.hp / w.max, 0, 1), W = w.id === 'man' ? 52 : 96, X = Math.round(w.x - W / 2), Y = Math.round(w.y - top); c.fillStyle = INK; c.fillRect(X - 3, Y - 3, W + 6, 12); c.fillStyle = w.hurt > 0 ? '#ffffff' : '#3a3457'; c.fillRect(X - 1, Y - 1, W + 2, 8); c.fillStyle = f > .5 ? '#5fd35a' : f > .25 ? '#ffcf40' : '#ff5a4a'; c.fillRect(X, Y, Math.round(W * f), 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X, Y, Math.round(W * f), 2); this.outlined(w.name, w.x, Y - 6, '#f6eccb', 11); });
    for (const f of s.tale?.folk || []) if (!f.hide) put(f.x, f.y + 12, 90, () => this.trekFolk(f, t, meP));
    this.taleGrips(s, t, put);
    this.touched(s, me, t, add);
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
  // The old dungeon has no things of a story, only pages somebody left on its floor.
  talePages(s, me, t, inView) {
    const c = this.ctx, v = s.tale, page = (g, q) => { const b = boxAt(g, q.x, q.y); b('rgba(8, 6, 16, .35)', -13, 3, 28, 7); b(INK, -14, -12, 28, 20); b('#f3e6c4', -12, -10, 24, 16); b('#d9c594', -12, 4, 24, 2); b('#ffffff', -12, -10, 24, 2); for (const [d, w] of [[-6, 18], [-2, 14], [2, 17]]) b('#8a6a48', -9, d, w, 1); };
    for (const q of v.spots || []) if (!q.off && q.lit === 'trang' && inView(q.x, q.y, 60)) page(c, q);
    const row = []; this.litPaint = {...this.litPaint, trang(g, s) { const q = s.tale.spots[s.tale.near]; if (g) page(g, q); return q; }}; this.touched(s, me, t, row); for (const [, draw] of row) draw(); this.trekOver(s, me, t, inView);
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
  // The ox cart: the box in the back breathes, and something looks out of it. plain: no box, only the bed with straw and sacks on it, and a lantern (school.js).
  trekCart(q, t) {
    const c = this.ctx, left = Math.cos(q.a) < 0, step = q.go && !this.reduced ? Math.floor(q.dist / 14) % 4 : 0;
    c.save(); c.translate(Math.round(q.x), Math.round(q.y)); if (left) c.scale(-1, 1);
    const b = boxAt(c, 0, 0), puff = q.sound === 'ngay' ? Math.round(Math.sin(t * 2.2) * 1.5) : q.sound === 'khoc' ? Math.round(Math.sin(t * 24) * 1.5) : 0;
    b('rgba(8,6,16,.36)', -82, 30, 122, 10); b('rgba(8,6,16,.36)', -70, 40, 96, 4);
    goods(c, 'trau' + step, 34, -44);
    // The box is the upper part of the picture: it swells a little, the cart under it does not.
    if (q.plain) {
      const el = piece('xe0'), sack = (x, y, w, h, tone, hi, low) => { b(INK, x - 2, y - 2, w + 4, h + 4); b(tone, x, y, w, h); b(hi, x, y, w, 3); b(low, x + w - 5, y + 3, 5, h - 3); b(INK, x + w / 2 - 3, y - 6, 6, 5); };
      for (let k = 0; k < 26; k++) { const u = (k * 37 % 26) / 26, X = -76 + k * 3.7; b('#a8792c', X, -20 - u * 9, 3, 16); b(k % 2 ? '#f4d06c' : '#d9a840', X + 1, -22 - u * 10, 2, 15); }
      sack(-84, -26, 18, 20, '#b89a74', '#dcc49c', '#8a6e50');
      if (el.width > 1) c.drawImage(el, 0, 74, 176, 54, -88, -18, 176, 54); const sw = this.reduced ? 0 : Math.round(Math.sin(t * 3 + q.dist * .05) * 2); b(INK, 16, -58, 4, 50); b('#8a5c36', 17, -58, 2, 50); b(INK, 18, -58, 14, 4); b('#8a5c36', 18, -57, 12, 2); b(INK, 24 + sw, -53, 11, 15); b('#f0a040', 26 + sw, -51, 7, 11); b('#ffd27a', 27 + sw, -49, 5, 7); b('#fff0c0', 28 + sw, -47, 2, 4);
      if (q.den) { b(INK, 66, -38, 4, 16); b(INK, 63 + sw, -26, 11, 14); b('#f0a040', 65 + sw, -24, 7, 10); b('#ffd27a', 66 + sw, -22, 5, 6); b('#fff0c0', 67 + sw, -20, 2, 3); }   // the second light, on the yoke
    }
    const el = piece(q.open ? 'xe1' : 'xe0'); if (!q.plain && el.width > 1) { c.drawImage(el, 0, 0, 176, 82, -88, -92 - puff, 176, 82 + puff); c.drawImage(el, 0, 82, 176, 46, -88, -10, 176, 46); }
    if (!q.plain && !q.open && (q.sound === 'khoc' || Math.sin(t * .7) > -.6)) for (const x of [-54, -14]) for (const d of [-4, 2]) { b('#9ff0c8', x + d, -29 - puff, 3, 4); b('#eafff4', x + d, -29 - puff, 1, 2); }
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
    if (!f.ride && !['nam', 'roi', 'roinam'].includes(f.act)) { c.fillStyle = 'rgba(8, 6, 16, .38)'; c.beginPath(); c.ellipse(Math.round(f.x), Math.round(f.y + 12), 15 * (f.scale || 1) * (f.big ? 1.7 : 1), 6 * (f.scale || 1) * (f.big ? 1.5 : 1), 0, 0, TAU); c.fill(); }
    // Held by the coat, and straining to get away (act 'giang'): which way he is dragged is told by where the one who holds him stands (acts: niu), on every screen alike.
    const d = f.act === 'giang' ? this.tug(t) : 0, side = d && this.s?.tale?.acts?.find(q => q.k === 'niu' && q.to === f.kind)?.l ? -1 : 1;
    c.save(); c.translate(this.px(f.x + d * 3 * side), this.px(f.y + 14 - up - d * 4)); if (f.fade < 1) c.globalAlpha = Math.max(0, f.fade);
    empty = !!globalThis.Explore?.bare(this.s?.tale); const tall = person(c, f, (f.t || 0) + t); empty = false;
    if (f.canh) { const b = boxAt(c, Math.round(Math.cos(f.a || 0) * 4), -26); for (const q of [-11, 11]) { b(INK, q - 9, -5, 18, 5); b(INK, q - 7, 0, 14, 4); b('#f0c878', q - 7, -4, 14, 2); b('#fffaf0', q - 8, -2, 16, 1); b('#dfe6f6', q - 7, -1, 14, 2); b('#4a7ab8', q - 6, 1, 12, 1); b('#b9c6e0', q - 5, 2, 10, 1); } }   // two bowls of soup, on the way to a table
    if (f.tied) { const b = boxAt(c, 0, 0); for (const y of [-34, -26, -18]) { b(INK, -25, y - 1, 50, 6); b('#e4c396', -24, y, 48, 4); b('#a07048', -24, y + 3, 48, 1); } }
    c.restore();
    if (f.name && meP && Math.hypot(meP.x - f.x, meP.y - f.y) < 210) {
      // Two who stand close together have one line between them, in the order they stand.
      const F = this.s?.tale?.folk || [], by = w => F.filter(o => o !== w && o.name && !o.hide && !o.shade === !w.shade && Math.abs(o.x - w.x) < 58 && Math.abs(o.y - w.y) < 15), near = by(f), g = near.length === 1 && by(near[0]).length === 1 ? near[0] : null, first = !g || f.x < g.x || f.x === g.x && F.indexOf(f) < F.indexOf(g);
      if (first) this.outlined(g ? f.name + ' · ' + g.name : f.name, Math.round(g ? (f.x + g.x) / 2 : f.x), Math.round((g ? Math.max(f.y, g.y) : f.y) + 28), f.shade ? '#d9b8ff' : '#ffe9b8', 10);
    }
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
  // How far a guard has noticed somebody.
  trekOver(s, me, t, inView) {
    const c = this.ctx, v = s.tale, meP = s.players[me]; if (!v) return;
    for (const e of s.dg?.trek?.eyes || []) if (e.doubt > .04 && inView(e.x, e.y, 80)) { const y = e.y - 62; if (e.doubt < .98) { c.fillStyle = INK; c.fillRect(e.x - 17, y - 3, 34, 9); c.fillStyle = '#3a3457'; c.fillRect(e.x - 15, y - 1, 30, 5); c.fillStyle = e.doubt > .6 ? '#ff5a4a' : '#ffcf40'; c.fillRect(e.x - 15, y - 1, 30 * e.doubt, 5); } this.outlined(e.doubt > .6 ? '!' : '?', e.x, y - 8, e.doubt > .6 ? '#ff5a4a' : '#ffcf40', 18); }
  },
  // What must be readable however dark it is: drawn after the light (render.js), still in the size of the world.
  taleTop(s, me, t, inView) {
    const c = this.ctx, v = s.tale; if (!v || s.phase !== 'play' || v.scare) return;
    this.taleHeads(s, me, t, inView);
    if (v.held) return;
    const own = (v.busy || []).find(q => q.i === me), bar = q => { const x = Math.round(q.x - 24), y = Math.round(q.y - 74); c.fillStyle = INK; c.fillRect(x - 3, y - 3, 54, 13); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y - 1, 50, 9); c.fillStyle = '#ffcf40'; c.fillRect(x, y, Math.round(48 * clamp(q.p, 0, 1)), 7); c.fillStyle = '#fff0b0'; c.fillRect(x, y, Math.round(48 * clamp(q.p, 0, 1)), 2); };
    for (const q of v.busy || []) if (q !== own && inView(q.x, q.y, 90)) bar(q);
    // The button: over the thing that is lit. While one is at it, it fills up.
    const n = this.rimTop?.n; if (!n?.act) { if (own) bar(own); return; }
    // A keyboard is told which key. On a phone the big button already shows a hand, so only what one would do is written.
    const kw = this.pad ? 0 : 20; c.font = '900 13px VN, sans-serif'; const w = Math.ceil(c.measureText(n.act).width) + (kw ? kw + 18 : 20), x = Math.round(clamp(this.rimTop.x - w / 2, this.camX + 8, this.camX + this.W / this.zoom - w - 8));
    let y = Math.round(Math.max(Math.min(this.rimTop.y - 20, n.y - 50), n.y - 176, this.camY + 40, this.lidAt() + 18)); for (const o of this.popRects || []) if (x < o.x + o.w + 4 && x + w > o.x - 4 && y - 20 < o.y + o.h && y + 18 > o.y) { y = o.y - 22; if (y - 18 < this.lidAt()) return; } if (s.tale.tranh) y = Math.round(this.camY + this.H / this.zoom * .8);   // under a picture that is held up   // no room for both: first what is said
    c.fillStyle = INK; c.fillRect(x - 3, y - 17, w + 6, 28); c.fillRect(x + w / 2 - 5, y + 11, 10, 5); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y - 15, w + 2, 24); if (own) { c.fillStyle = '#a8741c'; c.fillRect(x - 1, y - 15, Math.round((w + 2) * clamp(own.p, 0, 1)), 24); }
    if (kw) { c.fillStyle = '#ffcf40'; c.fillRect(x + 2, y - 12, kw, 18); c.fillStyle = '#fff0b0'; c.fillRect(x + 2, y - 12, kw, 2); c.fillStyle = INK; c.textAlign = 'center'; c.fillText('E', x + 2 + kw / 2, y + 2); }
    c.textAlign = 'left'; c.fillStyle = '#fff2c8'; c.fillText(n.act, x + (kw ? kw + 8 : 10), y + 2);
  },
  // Where the picture is free, in the world: under the box that says what to do (taleHud, the frame before).
  lidAt() { return Math.round(this.camY + (this.goalEnd ? this.goalEnd * this.ui / this.zoom + 6 : 8)); },
  // Does this box of the screen lie on something somebody says? The name of a place waits then.
  onWords(x, y, w, h) { const z = this.zoom / this.ui; return (this.popRects || []).some(o => { const u = (o.x - this.camX) * z, v = (o.y - this.camY) * z; return x < u + o.w * z && x + w > u && y < v + o.h * z && y + h > v; }); },
  // Over the heads of people: what they feel (tale.js: emote) and what they say while the world goes on (pop).
  // Both also show while a conversation goes on: somebody who cries does not stop because somebody else talks.
  taleHeads(s, me, t, inView) {
    const c = this.ctx, v = s.tale, from = this.headAt ??= new Map(), live = new Set(), age = n => { live.add(n); if (!from.has(n)) from.set(n, t); return Math.max(0, t - from.get(n)); }, pop = u => this.reduced ? 1 : u < .1 ? .4 + u * 8.4 : u < .2 ? 1.24 - (u - .1) * 2.4 : 1;
    const all = (v.emos || []).map(q => ({q, p: s.players[q.i], top: 60})).concat((v.folk || []).filter(f => f.emo && !f.hide).map(f => ({q: {k: f.emo, n: f.kind + f.name + f.emo}, p: f, top: (f.tall || 54) + 2}))).filter(o => o.p && (o.p.alive ?? true) && inView(o.p.x, o.p.y, 80)), talks = (v.pops || []).filter(q => s.players[q.i]);
    for (const {q, p, top} of all) {
      const u = age(q.n), x = Math.round(p.x), y = Math.round(p.y - (p.hop?.lift || 0)), again = u % 4.4;
      if (q.k === 'khoc' && !this.reduced) for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { const w = (t * 1.5 + k / 3 + (d > 0 ? .16 : 0)) % 1, a = Math.round(x + d * (9 + w * 15)), b = Math.round(y - 26 - Math.sin(w * Math.PI) * 9 + w * 30); c.globalAlpha = 1 - w * w * .7; c.fillStyle = INK; c.fillRect(a - 3, b - 4, 6, 8); c.fillStyle = '#7ccbff'; c.fillRect(a - 2, b - 3, 4, 6); c.fillStyle = '#ffffff'; c.fillRect(a - 2, b - 3, 2, 2); c.globalAlpha = 1; }
      if (q.k === 'run' || q.k === 'khoc') for (const d of [-1, 1]) { const w = this.reduced ? 0 : Math.floor(t * 9) % 2 * 3; c.fillStyle = INK; for (let k = 0; k < 3; k++) c.fillRect(x + d * (25 + (k % 2) * 4) - 3, y - 34 + k * 8 + w, 6, 9); c.fillStyle = '#dcd2ff'; for (let k = 0; k < 3; k++) c.fillRect(x + d * (25 + (k % 2) * 4) - 1, y - 32 + k * 8 + w, 3, 6); }
      if (talks.some(o => s.players[o.i] === p) || (q.k === 'run' || q.k === 'khoc') && again > 2.2) continue;
      const k = pop(q.k === 'run' || q.k === 'khoc' ? again : u), lift = q.k === 'giat' && !this.reduced && u < .3 ? Math.sin(u / .3 * Math.PI) * 10 : 0; c.save(); c.translate(x, Math.round(y - top - lift)); c.scale(k, k); const b = boxAt(c, 0, 0);
      b(INK, -17, -34, 34, 30); b(INK, -19, -31, 38, 24); b(INK, -6, -5, 12, 5); b(INK, -3, -1, 6, 4); b('#fff8e4', -14, -31, 28, 24); b('#fff8e4', -16, -28, 32, 18); b('#fff8e4', -3, -8, 6, 6); b('#e3d3b0', -14, -9, 11, 2); b('#e3d3b0', 3, -9, 11, 2);
      if (q.k === 'giat') { b('#a3161f', -4, -29, 9, 14); b('#f0343c', -4, -29, 7, 13); b('#a3161f', -4, -13, 9, 6); b('#f0343c', -4, -13, 7, 5); }
      else if (q.k === 'hoi') glyph(c, [' ### ', '##  #', '   ##', '  ## ', '     ', '  ## '], 0, -19, '#2f6fd0', 3.4);
      else if (q.k === 'im') { for (let i = 0; i < 3; i++) if (u * 2.2 > i) b('#4a4166', -11 + i * 8, -21, 5, 5); }
      else if (q.k === 'khoc') { glyph(c, ['  #  ', '  #  ', ' ### ', '#####', '#####', ' ### '], 0, -19, '#1c5fa8', 3.6); glyph(c, ['     ', '  #  ', ' ### ', ' ### ', ' ### ', '     '], 0, -19, '#63b8ff', 3.4); b('#ffffff', -4, -18, 3, 5); }
      else { for (let i = -1; i < 2; i++) { b('#6a48b8', i * 8 - 3, -28, 4, 6); b('#6a48b8', i * 8 - 0, -23, 4, 6); b('#6a48b8', i * 8 - 3, -18, 4, 6); } }
      c.restore();
    }
    const put = this.popRects = []; for (const q of talks) {
      const p = s.players[q.i]; if (!p.alive || !inView(p.x, p.y, 140)) continue; const size = 13, lines = this.taleLines(q.text, size, q.text.length > 90 ? 232 : 196, 9);   // whatever is said is shown to its last word
      c.font = '900 ' + size + 'px VN, sans-serif';
      const w = Math.ceil(Math.max(...lines.map(l => c.measureText(l).width))) + 20, h = lines.length * 17 + 11, W = this.W / this.zoom; let x = Math.round(clamp(p.x - w / 2, this.camX + 8, this.camX + W - w - 8)), y = Math.round(p.y - 72 - h - (p.hop?.lift || 0)); for (const o of put) if (x < o.x + o.w && x + w > o.x && y < o.y + o.h + 6 && y + h > o.y) y = o.y - h - 8; const lid = this.lidAt(); let below = false;
      // No room between the head and the box with the job: the words go under the feet instead.
      if (y < lid) { y = lid; if (y + h > p.y - 50 && p.y + 34 + h < this.camY + this.H / this.zoom - 12) { y = Math.round(p.y + 36); below = true; } } const S = this.side, u = this.ui / this.zoom; if (S && y < this.camY + S.b * u) x = Math.max(x, Math.min(Math.round(this.camX + S.r * u), Math.round(p.x - 16))); put.push({x, y, w, h});
      const k = pop(age(q.n)), px = Math.round(clamp(p.x, x + 14, x + w - 14)); const at = below ? y : y + h; c.save(); c.translate(px, at); c.scale(k, k); c.translate(-px, -at);
      c.fillStyle = INK; c.fillRect(x - 3, y, w + 6, h); c.fillRect(x, y - 3, w, h + 6); if (below) { c.fillRect(px - 7, y - 8, 14, 8); c.fillRect(px - 4, y - 11, 8, 4); } else { c.fillRect(px - 7, y + h, 14, 8); c.fillRect(px - 4, y + h + 7, 8, 4); }
      c.fillStyle = '#fff8e4'; c.fillRect(x, y, w, h); if (below) { c.fillRect(px - 4, y - 5, 8, 5); c.fillRect(px - 2, y - 7, 4, 3); } else { c.fillRect(px - 4, y + h, 8, 5); c.fillRect(px - 2, y + h + 4, 4, 3); } c.fillStyle = '#e3d3b0'; if (below) c.fillRect(x, y + h - 2, w, 2); else { c.fillRect(x, y + h - 2, px - x - 4, 2); c.fillRect(px + 4, y + h - 2, x + w - px - 4, 2); }
      c.textAlign = 'center'; c.fillStyle = '#2a2033'; lines.forEach((l, i) => c.fillText(l, x + w / 2, y + 18 + i * 17)); c.textAlign = 'left'; c.restore();
    }
    for (const n of from.keys()) if (!live.has(n)) from.delete(n);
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
  // ---- One holds on to another (tale.js: grip)
  // The tug between them, -1…1: the other strains away, is let have a step, and is pulled back hard. It goes on while a line is read.
  tug(t) { if (this.reduced) return 0; const u = t % 1.15 / 1.15; return u < .6 ? -1 + 2 * Math.sin(u / .6 * Math.PI / 2) : 1 - 2 * Math.min(1, (u - .6) / .16) + Math.sin(Math.max(0, u - .76) * 40) * .16; },
  gripOf(i, t) {
    const q = this.s?.tale?.acts?.find(o => o.i === i); if (!q || q.k === 'cam') return null; const w = q.l ? -1 : 1;
    if (q.k === 'bung') { const p = this.s.players[i], a = p.body ?? p.a, l = Math.cos(a) < -.01, up = Math.sin(a) < -.4, flat = Math.abs(Math.sin(a)) < .39; return {l, pose: 'bung', x: 0, y: 0, face: flat ? l ? Math.PI : 0 : (up ? -1 : 1) * Math.PI * (l ? .75 : .25)}; }   // both arms are busy: never seen straight from the front, where they would hang down
    const face = q.l ? Math.PI : 0; if (q.k === 'keo') return {face, l: q.l, pose: 'keo', x: this.reduced ? 0 : Math.round(Math.sin(t * 26) * 1.2), y: this.reduced ? 0 : Math.round(Math.sin(t * 9) * 1.5)};   // both hands on something that is stuck
    if (q.k.startsWith('vk_')) return {l: q.l, pose: q.k === 'vk_khien' ? 'bung' : 'cao', face: q.k === 'vk_khien' ? q.l ? Math.PI : 0 : undefined, x: 0, y: 0};
    if (q.k === 'om') return {face, l: q.l, pose: 'om', x: (this.s.players[+q.to]?.tankId === 'red' ? 6 : 2) * w + (this.reduced ? 0 : Math.round(Math.sin(t * 5) * .8)), y: 0};   // both arms round somebody, sobbing a little
    if (HANDS[q.k]) return {l: q.l, pose: HANDS[q.k], x: 0, y: 0};
    if (q.k !== 'niu') return {face, l: q.l, pose: q.k === 'nga' ? 'keo' : 'thang', x: 0, y: 0};
    const d = this.tug(t); return {face, l: q.l, pose: t % 1.15 / 1.15 < .6 ? 'thang' : 'keo', x: Math.round(d * 3 * w), y: Math.round(-d * 2)};
  },
  // What is stretched between the two, the dust under the feet that slide, and what somebody looks at in their hand.
  taleGrips(s, t, put) {
    for (const q of s.tale?.acts || []) {
      const p = s.players[q.i]; if (!p) continue; const c = this.ctx, w = q.l ? -1 : 1;
      if (q.k === 'niu') { const f = s.tale.folk.find(o => o.kind === q.to), g = this.gripOf(q.i, t); if (!f) continue; put(p.x, Math.max(p.y, f.y) + 30, 90, () => {
        const d = this.tug(t), x = Math.round(p.x + w * (g.pose === 'keo' ? 7 : 11) + g.x), y = Math.round(p.y - 1 + g.y), X = Math.round(f.x - w * 7 + d * 3 * w), Y = Math.round(f.y - 6 - d * 4), n = Math.max(3, Math.ceil(Math.abs(X - x) / 2));
        for (const [grow, tone] of [[2, INK], [0, '#2b3a78']]) { c.fillStyle = tone; for (let k = 0; k <= n; k++) { const u = k / n, h = 4 + u * 9 + grow * 2; c.fillRect(Math.round(x + (X - x) * u) - 1 - grow / 2, Math.round(y + (Y - y) * u - h / 2 + u * 3), 3 + grow, Math.round(h)); } }
        c.fillStyle = '#5570bd'; for (let k = 1; k < n; k++) c.fillRect(Math.round(x + (X - x) * k / n) - 1, Math.round(y + (Y - y) * k / n - 1 - k / n * 2), 3, 1);   // a fold drawn tight
        const b = boxAt(c, x, y); const [hi, low] = p.tankId === 'green' ? ['#fdf0de', '#e9c8bc'] : ['#ffd9a4', '#cf9a7c']; b(INK, -3, -2, 7, 5); b(INK, -2, -3, 5, 7); b(hi, -2, -2, 5, 3); b(low, -2, 1, 4, 1); b(low, 1, -1, 1, 1); b(low, 1, 1, 2, 1);   // a fist, round at the corners
        if (!this.reduced) for (const [ox, oy, back] of [[p.x, p.y + 15, w], [f.x, f.y + 14, w]]) for (let k = 0; k < 3; k++) { const u = (t * 2.2 + k / 3) % 1; c.globalAlpha = (1 - u) * .7; c.fillStyle = k % 2 ? '#cfc4b4' : '#9c9088'; const r = 2 + u * 4; c.fillRect(Math.round(ox - back * (4 + u * 14) + (k - 1) * 3), Math.round(oy - u * 5), r, r); c.globalAlpha = 1; }
      }); }
      if (q.k === 'ngam') put(p.x, p.y + 17, 90, () => {      // what he looks at: the paint on his fingers, or the gun turned over to see the carving
        const b = boxAt(c, Math.round(p.x + 7 * w), Math.round(p.y - 2)); if (q.to === 'son') { b('#d8302a', -1, 0, 4, 2); b('#ff6a58', w > 0 ? 1 : -1, 0, 2, 1); return; }
        const turn = this.reduced ? 1 : Math.min(1, Math.abs(Math.sin(t * 1.6)) * 1.6), n = Math.max(2, Math.round(9 * turn)), X = w > 0 ? 0 : -n; b(INK, X - 1, -9, n + 2, 7); b('#c8403c', X, -8, n, 5); b('#ff8a78', X, -8, n, 1); b(INK, w > 0 ? n - 1 : -n - 4, -7, 6, 4); b('#8c97aa', w > 0 ? n : -n - 3, -6, 4, 2); b(INK, -2, -4, 5, 6); b('#a86c46', -1, -3, 3, 4); if (turn > .7) { b('#ffd84a', X + 3, -7, 3, 3); b('#fff6c0', X + 3, -7, 1, 1); }
      });
      if (q.k === 'bung') this.handBowl?.(p, t, put); else if (q.k.startsWith('vk_')) this.handTool?.(p, q.k.slice(3), w, t, put);   // school-art.js: supper, and the old weapons
      if (q.k === 'cam') put(p.x, p.y + 40, 90, () => { const y = Math.round(p.y - 47 + (this.reduced ? 0 : Math.sin(t * 3) * 1.5)), b = boxAt(c, Math.round(p.x), y), g = t * .8 % 1; b(INK, -13, -4, 26, 9); b('#c98a1e', -11, -2, 22, 5); b('#ffcf40', -11, -2, 22, 3); b('#fff3b8', -11, -2, 22, 1); b(INK, 6, 3, 7, 5); b('#c98a1e', 7, 2, 5, 4); if (g < .4) { b('#ffffff', -10 + g * 46, -3, 3, 7); } });
    }
  },
  // A hero in the air after a bounce.
  tank(p, i, ...a) {
    // Trembling, or shaking with sobs: from the feet up, never the feet themselves.
    const fear = this.s?.tale?.emos?.find(q => q.i === i && (q.k === 'run' || q.k === 'khoc'))?.k; if (fear && !this.shiver && p.alive) {
      const c = this.ctx, now = (this.artTime || performance.now() / 1000) + i * .37, x = Math.round(p.x), y = Math.round(p.y + 15), sob = this.reduced ? .5 : Math.max(0, Math.sin(now * 5.2)), low = fear === 'khoc' ? .9 - sob * .05 : .95, j = this.reduced ? 0 : fear === 'run' ? Math.sin(now * 58) * 1.5 : Math.sin(now * 46) * .7;
      c.save(); c.transform(1.03, 0, 0, low, x - x * 1.03 + j, y - y * low); this.shiver = true; try { this.tank(p, i, ...a); } finally { this.shiver = false; c.restore(); } return;
    }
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
    const n = s.tale?.held ? null : s.tale?.spots?.[s.tale.near]; if (n && !n.off) lamp(n.x, n.y - 40, 130, .8);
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
    const c = this.ctx, {x: TX, w: TW, y: TY} = this.top, chief = s.dg && s.players.some(p => p.alive && p.tankId === 'mob' && !p.mood && MOBS[p.kind]?.big && !(p.kind === 'thachmon' && p.guise > 5)), R = rankOf(s);
    this.taleNotes(v);
    // The counter behind the dot may change; a new job is one whose words are new. It is only new once somebody can see it.
    const stem = v.goal.split(' · ')[0]; if (!v.held && stem && stem !== this.goalText) { this.goalText = stem; this.goalAt = 3.4; } if (!v.held) this.goalAt = Math.max(0, (this.goalAt || 0) - dt);
    let y = TY + (chief ? 64 : s.dg?.hunt ? 6 : 34) + (v.goal && !v.held ? this.fit(12) + 5 : 0);   // the tag of a new job sits on top of the box
    if (v.learn && this.lessonCard) y = this.lessonCard(s, v.learn, t, dt, y);   // the card of a lesson stands where the goal stands
    else if (v.goal && !v.held && !(s.party && !s.players[me]?.alive)) {
      // What to do in large, why in small, in one box. Long words get a second line rather than being cut off.
      const size = this.fit(15), tiny = this.fit(12), wide = (l, px) => { c.font = '900 ' + px + 'px VN, sans-serif'; return Math.max(...l.map(o => c.measureText(o).width)); }, room = Math.max(180, TW - 50);
      const what = this.taleLines(v.goal, size, room), why = v.why ? this.taleLines(v.why, tiny, room + 26) : [], fresh = this.goalAt > 0 && !this.reduced, hot = fresh && Math.floor(t * 6) % 2, in_ = this.goalAt > 3.15 ? (this.goalAt - 3.15) * 90 : 0;
      const a = size + 5, b = tiny + 4, w = Math.max(wide(what, size) + 54, why.length ? wide(why, tiny) + 26 : 0), h = what.length * a + why.length * b + (why.length ? 12 : 9), top = Math.round(y - in_), left = Math.round(TX - w / 2);
      c.fillStyle = 'rgba(16, 12, 26, .9)'; c.fillRect(left, top, w, h); c.fillStyle = hot ? '#ffffff' : R.color; c.fillRect(left, top, w, 2); c.fillRect(left, top + h - 2, w, 2);
      glyph(c, ['  #  ', ' ### ', '#####', ' ### ', '  #  '], TX - wide(what, size) / 2 - 11, top + 5 + a / 2, R.color, 2);
      what.forEach((l, k) => this.outlined(l, TX + 10, top + 4 + a * k + size, '#f6eccb', size)); why.forEach((l, k) => this.outlined(l, TX, top + 7 + what.length * a + b * k + tiny - 1, '#a8e8da', tiny));
      if (this.goalAt > 0 && !(chief && s.dg.poise <= 0)) { c.font = '900 ' + tiny + 'px VN, sans-serif'; const tag = 'VIỆC MỚI', q = c.measureText(tag).width + 14; const u = top - tiny - 6; c.fillStyle = INK; c.fillRect(left - 2, u, q + 4, tiny + 8); c.fillStyle = hot ? '#ffffff' : '#ffcf40'; c.fillRect(left, u + 2, q, tiny + 4); c.textAlign = 'center'; c.fillStyle = INK; c.fillText(tag, left + q / 2, u + tiny + 2); c.textAlign = 'left'; }
      y += h + 6;
    }
    for (const b of v.bars || []) { const z = this.fit(12), hb = z + 5; c.font = '900 ' + z + 'px VN, sans-serif'; const w = Math.max(Math.min(210, TW - 20), c.measureText(b.name).width + 26), x = TX - w / 2; c.fillStyle = INK; c.fillRect(x - 3, y, w + 6, hb + 6); c.fillStyle = '#2a2140'; c.fillRect(x - 1, y + 2, w + 2, hb + 2); c.fillStyle = b.color; c.fillRect(x, y + 3, w * b.v, hb); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y + 3, w * b.v, 3); this.outlined(b.name, TX, y + 3 + z, '#ffffff', z); y += hb + 9; }
    if (v.note && !v.held) { const z = this.fit(12), l = this.taleLines(v.note, z, Math.max(180, TW - 20)), w = Math.max(...l.map(o => c.measureText(o).width)) + 16; c.fillStyle = 'rgba(16, 14, 32, .72)'; c.fillRect(Math.round(TX - w / 2), Math.round(y - 1), Math.round(w), l.length * (z + 4) + 3); l.forEach((o, k) => this.outlined(o, TX, y + z + 1 + k * (z + 4), '#cfe0ff', z)); y += l.length * (z + 4) + 4; }
    this.goalEnd = y;
  },
  // Words in lines no wider than there is room for, two at most, the second as long as the first if it can be.
  taleLines(text, size, room, most = 3) {
    const c = this.ctx; c.font = '900 ' + size + 'px VN, sans-serif'; const long = c.measureText(text).width; if (long <= room) return [text];
    const words = text.split(' '), all = []; let line = ''; const want = long / 2 <= room * .96 ? Math.max(long / 2, room * .5) : room;
    for (const q of words) { const next = line ? line + ' ' + q : q; if (line && c.measureText(next).width > room || line && !all.length && c.measureText(line).width >= want) { all.push(line); line = q; } else line = next; }
    all.push(line); return all.slice(0, most);
  },
  // Something new for the notebook (saga.js: find): the button of the book lights up, and nothing covers the picture.
  taleNotes(v) {
    const ids = v.known ? v.known.split(',') : [], was = this.known; this.known = ids; ids.quest = v.quest;
    if (was?.quest === v.quest && ids.some(id => !was.includes(id))) { const el = document.getElementById('book'); if (el) { el.classList.remove('new'); el.offsetWidth; el.classList.add('new'); } }
  },
  dungeonArrows(s, me, t) {
    const tr = s.dg.hunt?.trek && s.dg.trek;
    if (!tr) { hunt.dungeonArrows.call(this, s, me, t); return; }
    const meP = s.players[me], v = s.tale; if (!meP || v?.held) return;
    // At the edge of the picture: a friend who is down, the last few that still fight, something of ours that is being broken.
    // Not where to go: that is what the job, the map and one's own eyes are for.
    const goals = [];
    for (const p of s.players) if (p.team === 'hero' && !p.away && p !== meP && !p.alive) goals.push([p.x, p.y, '#5fd35a', '+']);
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
      if (mark) this.outlined(mark, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18 + 6, color, 16);
    }
  },
  trekMap(s, X, Y, dot, t, u, full) {
    const v = s.tale; if (!v) return;
    for (const w of s.dg.trek?.wards || []) dot(X(w.x), Y(w.y), w.hurt > 0 ? '#ffffff' : '#5fd35a', u * 1.8);
    for (const f of v.folk) if (!f.hide && f.name) dot(X(f.x), Y(f.y), '#ffd9a0', u * 1.3);
    if (!INDOORS.has(s.mapTheme)) for (const m of v.marks || []) if (m) dot(X(m.x), Y(m.y), Math.floor(t * 4) % 2 ? '#ffcf40' : '#ffffff', u * 2.4);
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
      case 'camxuc': { const n = {giat: 'hithot', khoc: 'nac', run: 'run'}[item]; if (n && close) play(n); return true; }   // tale.js: emote
      case 'viecmoi': if (item) shout(item, '#ffcf40'); play('qday'); return true;
      case 'manhthu': shout('ĐƯỢC MỘT MẢNH THƯ TÍM', '#d9b8ff'); play('tai'); spray(30, ['#b07cff', '#ead6ff', '#ffffff'], 150, 4, .9, 90); return true;
      case 'timra': if (this.s.dg?.hunt?.trek) { shout(item, '#ffe9b8'); return true; } break;
    }
    return this.s.dg ? hunt.dungeonBurst.call(this, ev) : false;
  }
});
})();
