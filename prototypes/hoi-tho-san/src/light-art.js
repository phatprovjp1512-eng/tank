// Hội Thợ Săn (bản chơi thử): what the lands of the light work look like: the lake of Cụ Rùa, the
// windy cape with its light, the rice fields. Adds things to trek-art.js; changes no rule.
(() => {
'use strict';
const {INK, T, TAU, clamp} = Arena.dungeonKit, {boxAt, goods, flame} = HuntArt, P = Arena.prototype, old = {};
for (const k of ['trekThing', 'trekBlock', 'trekLamps', 'trekOver', 'dungeonLight', 'dungeonBurst', 'dungeonGround']) old[k] = P[k];
const rnd = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const LIGHT = {ho: 1, mui: 1, dong: 1}, two = v => Math.round(v / 2) * 2;
// [thing]: how far its foot is from the point beside it, and where the foot is on the picture.
const STAND = {cayda: [-32, -26, 150, 278], mieu: [-32, -28, 75, 142], gieng: [-32, -26, 70, 142], thuyenup: [0, -26, 112, 96], banda: [0, 26, 45, 74], luoi: [0, -26, 115, 128], den: [0, -28, 120, 360], bepthan: [0, -22, 40, 78], chuong: [-32, -28, 146, 176], dongrom: [-32, -26, 85, 162], traunam: [-32, -20, 95, 118]};

const steam = (c, x, y, t, heat, n = 3) => { for (let k = 0; k < n; k++) { const u = (t * .7 + k / n) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .6 * heat; c.fillStyle = '#ffffff'; c.fillRect(two(x + Math.sin(u * 7 + k * 2) * 5), two(y - u * 26), 4, 4); } c.globalAlpha = 1; };
// Three stalks of maize; they lean when somebody walks past (the picture is pushed over, row by row).
const maize = (c, q, t, push) => {
  boxAt(c, q.x, q.y)('rgba(8,6,16,.3)', -26, -2, 54, 6);
  for (let k = 0; k < 3; k++) { const x = -18 + k * 18 + Math.round((rnd(q.x, k, 1) - .5) * 8), lean = push + Math.sin(t * 1.6 + q.x * .02 + k) * 2, flip = rnd(q.x, q.y, k) > .5 ? -1 : 1; c.save(); c.translate(Math.round(q.x + x), Math.round(q.y + (k === 1 ? 3 : 0))); c.transform(flip, 0, -lean / 70, 1, 0, 0); goods(c, 'bap' + Math.floor(rnd(q.x, k, 6) * 3), 0, 0, 28, 88); c.restore(); }
};

Object.assign(P, {
  trekThing(q, s, t, put, quiet) {
    const c = this.ctx, at = STAND[q.k];
    if (at) {
      const [dx, dy, ax, ay] = at, name = q.k + (q.k === 'den' ? (q.lit ? 1 : 0) : q.k === 'dongrom' ? (q.look || 0) % 2 : ''), x = Math.round(q.x + dx), y = Math.round(q.y + dy);
      put(x, y, 360, () => {
        if (q.k === 'traunam') { const wag = q.moo > 0 ? Math.round(Math.sin(q.moo * 26) * 2) : 0; q.moo = Math.max(0, (q.moo || 0) - .016); c.save(); c.translate(x, y - wag); if (q.left) c.scale(-1, 1); goods(c, name, 0, 0, ax, ay); c.restore(); return; }
        goods(c, name, x, y, ax, ay);
        if (q.k === 'bepthan') { flame(c, x, y - 13, quiet ? 0 : t, .4); steam(c, x - 2, y - 66, t, 1); }
        if (q.k === 'mieu') steam(c, x + 28, y - 48, t * .6, .8, 2);
      }); return;
    }
    if (q.k === 'lancan') for (const d of [-1.4, 1.5]) put(q.x, q.y + d * T, 260, () => goods(c, 'lancan', q.x - 3.5 * T, q.y + d * T, 12, 58));
    else if (q.k === 'bunhin') put(q.x, q.y - 24, 130, () => { c.save(); c.translate(Math.round(q.x), Math.round(q.y - 24)); c.rotate(quiet ? 0 : Math.round(Math.sin(t * 1.3) * 2) * .012); goods(c, 'bunhin', 0, 0, 50, 116); c.restore(); });
    else if (q.k === 'bap') put(q.x, q.y + 20, 80, () => { let push = 0; for (const p of s.players) if (p.alive && Math.abs(p.y - q.y) < 46 && Math.abs(p.x - q.x) < 46) push = p.x < q.x ? 12 : -12; q.push = (q.push || 0) + (push - (q.push || 0)) * .15; maize(c, {x: q.x, y: q.y + 20}, quiet ? 0 : t, q.push); });
    else if (q.k === 'sen') put(q.x, q.y - 60, 60, () => goods(c, 'sen' + (q.look || 0) % 3, q.x, q.y + Math.round(quiet ? 0 : Math.sin(t * 1.2 + q.x)), 40, 30));
    else if (q.k === 'nha') { if (!quiet) put(q.x, q.y + 80, 220, () => { for (let k = 0; k < 4; k++) { const u = (t * .22 + k / 4) % 1, r = 4 + u * 9; c.globalAlpha = Math.sin(u * Math.PI) * .4; c.fillStyle = '#dfe4ee'; c.fillRect(two(q.x + 40 + u * 26 + Math.sin(u * 6 + k) * 4), two(q.y - 116 - u * 50), two(r), two(r)); } c.globalAlpha = 1; }); }
    else if (q.k === 'to') put(q.x, q.y + 14, 90, () => {
      const y = q.y + 14 - (q.table ? 20 : q.up), sway = q.table || quiet ? 0 : Math.round(Math.sin(t * 7) * 1);
      if (q.table) goods(c, 'to1', q.x, y, 26, 44); else goods(c, 'to0', q.x + sway, y, 26, 40);
      if (q.heat > .08) steam(c, q.x - 2, y - 16, t, clamp(q.heat * 1.3, .2, 1), q.heat > .5 ? 4 : 2);
    });
    else old.trekThing.call(this, q, s, t, put, quiet);
  },
  // Blocks of these lands are things (above), except houses.
  trekBlock(w, s, t, put) {
    if (!LIGHT[s.mapTheme]) { old.trekBlock.call(this, w, s, t, put); return; }
    const W = Math.round((w.w + 14) / T), H = Math.round((w.h + 14) / T); if (W !== 3 || H !== 2 || s.dg.trek.things.some(q => q.k === 'den' && Math.abs(q.x - w.x - w.w / 2) < 60)) return;
    old.trekBlock.call(this, w, {...s, mapTheme: s.mapTheme === 'ho' ? 'dam' : 'duong'}, t, put);
  },
  dungeonGround(s, t, dt, inView) {
    old.dungeonGround.call(this, s, t, dt, inView);
    const g = s.dg.trek?.gust, c = this.ctx; if (!g || this.reduced) return;
    // The wind: thin at first, then whole streaks of it with leaves.
    const hard = g.on ? 1 : g.warn ? .35 : .06; if (Math.random() < hard * dt * 60) for (let k = 0; k < (g.on ? 3 : 1); k++) { const x = this.camX + Math.random() * this.W / this.zoom, y = this.camY + Math.random() * this.H / this.zoom; this.particles.push({x: x - 160, y, vx: 620 + Math.random() * 260, vy: 40 + Math.random() * 60, ttl: .45, color: Math.random() < .75 ? '#e6f2f6' : '#c4d2a8', size: Math.random() < .8 ? 3 : 5}); }
  },
  trekOver(s, me, t, inView) {
    const c = this.ctx, theme = s.mapTheme;
    if (LIGHT[theme] && !this.reduced) {
      if (theme === 'dong' && s.dg.hunt.dark > .58) for (let k = 0; k < 46; k++) { const x = (rnd(k, 1) * 88 + 4) * T + Math.sin(t * .7 + k) * 40, y = (rnd(k, 2) * 38 + 5) * T + Math.cos(t * .9 + k * 2) * 26, a = Math.sin(t * 2.2 + k * 1.7); if (a > 0 && inView(x, y, 20)) { c.globalAlpha = a; c.fillStyle = '#e8ff8a'; c.fillRect(two(x), two(y), 4, 4); c.globalAlpha = a * .25; c.fillRect(two(x) - 4, two(y) - 4, 12, 12); c.globalAlpha = 1; } }
      if (theme === 'ho') for (let k = 0; k < 12; k++) { const a = t * (.5 + rnd(k, 3) * .4) + k * 2, x = (30 + rnd(k, 1) * 36) * T + Math.sin(a) * 120 + Math.sin(t * 5 + k) * 6, y = (13 + rnd(k, 2) * 20) * T + Math.cos(a * 1.3) * 70; if (!inView(x, y, 20)) continue; const b = boxAt(c, x, y), f = Math.floor(t * 20 + k) % 2; b(['#e0483a', '#3aa0d0', '#e0a83a'][k % 3], -7, 0, 14, 3); b('rgba(230,246,255,.8)', -2, f ? -6 : -3, 4, f ? 6 : 3); b('rgba(230,246,255,.8)', 2, f ? 3 : 2, 4, f ? 6 : 3); }
      if (theme === 'mui') for (let k = 0; k < 7; k++) { const a = t * (.16 + k * .02) + k * 1.4, x = (18 + k * 12) * T + Math.cos(a) * 330, y = (16 + rnd(k, 4) * 18) * T + Math.sin(a) * 190 - 80; if (!inView(x, y, 40)) continue; const b = boxAt(c, x, y), f = Math.round(Math.sin(t * 5 + k) * 5); b(INK, -13, -2 + f, 9, 5); b(INK, 5, -2 + f, 9, 5); b(INK, -5, -2, 11, 7); b('#ffffff', -12, -1 + f, 8, 3); b('#ffffff', 5, -1 + f, 8, 3); b('#ffffff', -4, -1, 9, 5); b('#ffb84a', Math.sin(a) > 0 ? -8 : 6, 1, 4, 2); }
    }
    old.trekOver.call(this, s, me, t, inView);
    if (theme === 'dong') for (const f of s.tale?.folk || []) if (f.state === 'so') this.outlined('!', f.x, f.y - 24 - Math.abs(Math.sin(t * 6)) * 5, '#ff9a5a', 15);
  },
  trekLamps(s, lamp, t) {
    old.trekLamps.call(this, s, lamp, t);
    for (const q of s.dg.trek?.things || []) { if (q.k === 'bepthan') lamp(q.x, q.y - 40, 210, .9); else if (q.k === 'den') lamp(q.x, q.y - 330, q.lit ? 620 : 90, q.lit ? 1 : .4); else if (q.k === 'chuong') lamp(q.x, q.y - 60, 260, .8); else if (q.k === 'nha') lamp(q.x, q.y + 20, 220, .8); }
    if (s.mapTheme === 'mui' && s.dg.trek?.things.some(q => q.k === 'den' && q.lit)) for (let k = 0; k < 9; k++) { const q = s.dg.trek.things.find(o => o.k === 'den'), a = t * .8; lamp(q.x + Math.cos(a) * k * 110, q.y - 330 + Math.sin(a) * k * 110, 90 + k * 22, .75); }
  },
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    old.dungeonLight.call(this, s, target, Z, camX, camY, t, dt);
    const q = s.mapTheme === 'mui' && s.dg.trek?.things.find(o => o.k === 'den' && o.lit); if (!q) return;
    const c = this.ctx, x = (q.x - camX) * Z, y = (q.y - 330 - camY) * Z, a = t * .8, R = 1100 * Z; c.save(); c.globalCompositeOperation = 'lighter';
    for (const d of [0, Math.PI]) { const g = c.createRadialGradient(x, y, 10, x, y, R); g.addColorStop(0, 'rgba(255, 236, 170, .42)'); g.addColorStop(1, 'rgba(255, 236, 170, 0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a + d - .15, a + d + .15); c.closePath(); c.fill(); } c.restore();
  },
  dungeonBurst(ev) {
    if (!this.s?.tale) return old.dungeonBurst.call(this, ev);
    const {x, y, type, item} = ev, say = (text, color, ttl = 1.1) => this.labels.push({x, y: y - 26, text, color, ttl}), bits = (n, tones, v, up) => { if (!this.reduced) for (let k = 0; k < n; k++) { const a = Math.random() * TAU, w = v * (.4 + Math.random() * .6); this.particles.push({x, y: y - 6, vx: Math.cos(a) * w, vy: Math.sin(a) * w - up, ttl: .5, color: tones[k % tones.length], size: 4}); } };
    switch (type) {
      case 'capcap': if (item) { say(item, '#ffe27a', 1.2); this.sound('quac'); } bits(5, ['#ecc24c', '#fce68c', '#a47422'], 60, 50); return true;
      case 'gio': if (item === 1) { this.banner = {text: 'GIÓ!', ttl: 1.4}; this.bannerColor = '#cfe6f0'; } this.sound('gio'); return true;
      case 'sanh': say('SÁNH!', '#ffb27a', 1); this.sound('sup'); bits(9, ['#b8783a', '#f6eccb', '#5fbf5a'], 120, 80); return true;
      case 'sotnong': say('NÓNG LẠI!', '#ffb45a', 1.3); this.sound('sup'); bits(10, ['#ffffff', '#ffe9b8', '#ff8a3a'], 70, 90); return true;
      case 'sup': say('TÕM!', '#9fe0ec', 1.2); this.sound('sup'); bits(14, ['#ffffff', '#86bea6', '#5ea092'], 130, 120); return true;
      case 'trau': say('Ò…', '#e8dcc0', 1.4); this.sound('trau'); return true;
    }
    return old.dungeonBurst.call(this, ev);
  }
});
})();
