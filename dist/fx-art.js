// Six effects that are played from pictures drawn beforehand (part of Arena, render.js): the fire of
// torches and fire pits, the flash at a gun's muzzle, a bullet on a wall, a chest that opens, a coin that
// turns, a monster that goes up in smoke. The pictures come from pixelfx (MIT, © 2026 Patch, parts © 2026
// Hugo Duprez) and are made by assets/art-src/hieu-ung/build.mjs; the sheets are in SpriteSheets under
// `hieuung`. Pictures only: no rule of the match is here, and each one falls back to the older drawing
// while its sheet is not there yet.
//
//   arena.film('khoi', x, y, {row: 1, sink: .4})     plays one sheet once, as one more burst of blast-art.js
//   FxArt.flame(c, x, y, t, big)                     a fire standing on (x, y); big 1 is about 28 px high
(() => {
'use strict';
const TAU = Math.PI * 2, P = Arena.prototype;
const book = key => { const s = globalThis.SpriteSheets, i = s?.manifest.characters.hieuung?.[key]; return i && s.ready(i.file) ? i : null; };
const turn = (i, t) => { const k = Math.floor(t * i.fps) % i.cols; return k < 0 ? k + i.cols : k; };
const put = (c, i, col, row, x, y) => c.drawImage(SpriteSheets.images[i.file], col * i.cellW, row * i.cellH, i.cellW, i.cellH, Math.round(x) - i.anchor[0], Math.round(y) - i.anchor[1], i.cellW, i.cellH);

const FxArt = {
  // The fire nearest in height to the one that is asked for. Returns whether it was drawn.
  flame(c, x, y, t, big = 1) {
    const i = book('lua');
    if (!i) return false;
    const want = 28 * big; let row = 0;
    i.tall.forEach((h, k) => { if (Math.abs(Math.log(h / want)) < Math.abs(Math.log(i.tall[row] / want))) row = k; });
    put(c, i, turn(i, t), row, x, y);
    return true;
  },
  // A row of fires over a bed w px wide and h px high: a hearth, a forge, a stove.
  bed(c, x, y, w, h, t, seed = 0) {
    const i = book('lua');
    if (!i) return false;
    const wide = Math.max(6, h * .8), n = Math.max(1, Math.round(w / wide));
    for (let k = 0; k < n; k++) FxArt.flame(c, x + (k - (n - 1) / 2) * wide, y, t + seed * .17 + k * .43, h / 28);
    return true;
  },
  coin(c, x, y, t) { const i = book('xu'); if (i) put(c, i, turn(i, t), 0, x, y); return !!i; }
};
globalThis.FxArt = FxArt;

// How each of the short ones is played. sink: from that part of its life on it lies under everybody's feet,
// so that it hides nobody; glow and light as in blast-art.js.
const FILMS = {
  nong: {glow: {color: '255, 170, 80', r: 34, life: .07}, light: {r: 150, life: .09}},
  tuong: {glow: {color: '255, 180, 90', r: 26, life: .08}, light: {r: 90, life: .1}, tail: .16},
  khoi: {sink: .42, speed: 1.5}
};
// Which side of a wall the point lies on: 0 E, 1 S, 2 W, 3 N (the way that wall looks), -1 for none near.
const face = (walls, x, y) => {
  let best = 10, side = -1;
  for (const w of walls || []) {
    const dx = Math.max(w.x - x, x - w.x - w.w), dy = Math.max(w.y - y, y - w.y - w.h), d = Math.max(dx, dy);
    if (d < best && d > -6) { best = d; side = dx > dy ? x < w.x + w.w / 2 ? 2 : 0 : y < w.y + w.h / 2 ? 3 : 1; }
  }
  return side;
};
const RAYS = Array.from({length: 9}, (_, k) => { const u = k / 4 - 1; return {a: u * 1.05 + Math.sin(k * 7.3) * .05, long: (46 + (k * 37 % 19)) * (1.2 - .4 * Math.abs(u)), wide: .04 + (k * 13 % 5) * .009, beat: 5 + k * 5 % 6, ph: k * 2.4}; });

Object.assign(P, {
  film(key, x, y, {row = 0, sink = FILMS[key].sink} = {}) {
    const i = book(key), how = FILMS[key];
    if (!i || this.blasts.length > 48) return false;
    const last = i.at[i.at.length - 1], life = (last + (how.tail || .04)) / (how.speed || 1);
    this.blasts.push({kind: 'film', film: {key, row, sink: sink ?? 2, speed: how.speed || 1}, x, y, r: Math.max(i.cellW, i.cellH) / 2, t: 0, life, seed: 0, tones: [], puffs: [], chips: [],
      glow: this.reduced ? null : how.glow, light: this.reduced ? null : how.light});
    return true;
  },
  // under: the call for what lies on the floor.
  filmDraw(b, under) {
    const {key, row, sink, speed} = b.film, i = book(key);
    if (!i || under !== b.t / b.life > sink) return;
    const at = b.t * speed; let k = 0;
    while (k < i.at.length - 1 && at >= (i.at[k] + i.at[k + 1]) / 2) k++;
    put(this.ctx, i, k, row, b.x, b.y);
  },
  // A shot leaves the gun of player n at (x, y). Aiming sideways the hand is held a little higher than that.
  muzzleFlash(x, y, n) { const p = this.s?.players?.[n], i = book('nong'); return !!(p && i) && this.film('nong', x, y - Math.round(5 * Math.abs(Math.cos(p.a || 0))), {row: ((Math.round((p.a || 0) / TAU * i.rows) % i.rows) + i.rows) % i.rows}); },
  // A bullet strikes a wall: which wall is found from where it happened.
  wallHit(x, y) { const side = face(this.s?.walls, x, y); return side >= 0 && this.film('tuong', x, y, {row: side}); },

  // A chest standing at its foot (x, y). It stirs when a hero comes near, flies open once, and is empty after.
  fxChest(ch, t) {
    const i = book('ruong');
    if (!i) return false;
    const c = this.ctx, x = Math.round(ch.x), y = Math.round(ch.y) + 12, seen = this.chestSeen ??= new Map(), was = seen.get(ch.id);
    if (!ch.opened) seen.set(ch.id, {shut: true});
    if (ch.opened && was?.shut) seen.set(ch.id, {at: t});
    if (seen.size > 200) seen.delete(seen.keys().next().value);
    const SHUT = 0, STIR = 1, OPEN = 6, EMPTY = i.cols - 1, start = i.at[OPEN];
    c.fillStyle = 'rgba(8,6,16,.42)'; c.fillRect(x - 14, y - 3, 30, 6);
    if (!ch.opened) {
      const near = !this.reduced && this.s.players.some(p => p.alive && p.team !== 'mob' && Math.hypot(p.x - ch.x, p.y - ch.y) < 110), beat = (t + ch.id * .37) % 1.3;
      const col = near && beat < .5 ? STIR + Math.floor(beat * 10) : SHUT;
      const pulse = .16 + .08 * Math.sin(t * 5 + ch.id), g = c.createRadialGradient(x, y - 9, 3, x, y - 9, 30);
      g.addColorStop(0, 'rgba(255,207,64,' + (pulse + (col ? .2 : 0)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,207,64,0)'); c.fillStyle = g; c.fillRect(x - 30, y - 39, 60, 60);
      put(c, i, col, 0, x, y);
      return true;
    }
    const age = seen.get(ch.id)?.at === undefined ? 9 : t - seen.get(ch.id).at, end = i.at[i.at.length - 1] - start;
    if (age > end + .1 || age < 0) { put(c, i, EMPTY, 0, x, y); return true; }
    let k = OPEN; while (k < i.at.length - 1 && start + age >= (i.at[k] + i.at[k + 1]) / 2) k++;
    // Light fans out of the open lid and dies away.
    if (!this.reduced) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const r of RAYS) {
        const on = Math.min(1, age / .1) * (1 - Math.min(1, Math.max(0, age - .55) / .8)) * (.72 + .28 * Math.sin(t * r.beat + r.ph));
        if (on <= .02) continue;
        const ax = x + Math.sin(r.a) * 7, ay = y - 13, bx = ax + Math.sin(r.a) * r.long, by = ay - Math.cos(r.a) * r.long, wx = Math.cos(r.a) * r.long * r.wide, wy = Math.sin(r.a) * r.long * r.wide, g = c.createLinearGradient(ax, ay, bx, by);
        g.addColorStop(0, 'rgba(255,200,64,' + (.6 * on).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,30,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(ax - Math.cos(r.a), ay - Math.sin(r.a)); c.lineTo(ax + Math.cos(r.a), ay + Math.sin(r.a)); c.lineTo(bx + wx, by + wy); c.lineTo(bx - wx, by - wy); c.fill();
      }
      c.restore();
    }
    put(c, i, k, 0, x, y);
    return true;
  }
});
})();
