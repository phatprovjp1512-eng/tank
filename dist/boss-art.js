// Hầm Ngục, the deep part of the picture: a boss's stance and hints, what its weakness looks like
// on the ground, pack leaders, event rooms, and what talents do when they go off. Part of Arena;
// loaded after dungeon-art.js and blast-art.js. Rules are in bosses.js and talents.js.
//
// Colours keep their meaning: red and orange hurt you, cyan and blue-white are yours, gold pays.
(() => {
'use strict';
const {canvas, once, glyph, crown, sheetOf, BITS, OTHER, INK, T, TAU, clamp} = Arena.dungeonKit, {ACT, MOBS} = Dungeon;
const roll = (lo, hi) => lo + Math.random() * (hi - lo);
const AURA = {nhanh: '#7fd6ff', day: '#c6dae6', nobung: '#ff8a3a', bay: '#d08cff', khat: '#ff4a5a'};

// ---- Icons of the new talents (11 x 11, letters as in dungeon-art.js) ------------------------------
Object.assign(Arena.TALENT_ART, {
  hoi: ['..wwwwwww..', '.wwwwwwwww.', '.wkwkwkwkw.', '.wwkwwwkww.', '.wkwkwkwkw.', '.wwwwwwwww.', '..wwwkwww..', '...wwwww...', '...wkwkw...', '.g...g...g.', 'ggg.ggg.ggg'],
  dich: ['....n......', '...nnn.....', '...nnn...n.', '..nwnnn.nnn', '..nwnnn.nnn', '..nnnnN.nnN', '...nnN...N.', '.n.........', 'nnn....n...', 'nnN...nnn..', '.N.....N...'],
  gian: ['...rrrrr...', '..rrrrrrr..', '.rkrrrrrkr.', '.rrkrrrkrr.', '.rrwkrkwrr.', '.rrwwrwwrr.', '.rrrrrrrrR.', '.rrkkkkkrR.', '.rkwwwwwkR.', '..rkkkkkR..', '...RRRRR...'],
  dau: ['.......o...', '......oo...', '......ogo..', '......ggo..', '.....SgSS..', '....SSSSS..', '.ss.sSSSSB.', '..sssSSSSB.', '...ssSSSSB.', '....SSSSBB.', '....BBBBBB.'],
  loc: ['....hhh....', '.....r.....', '....hhH....', '...hhhhH...', '..hhgghhH..', '..hhghhhH..', '..hhgghhH..', 'gg.HHHHH...', 'GGg....ggg.', 'gggg..GGGGg', 'GGGG..ggggg'],
  say: ['.ggggggggg.', '.grrrrrrrG.', '.grwrrrrrG.', '.ggrrrrrGG.', '..gggggGG..', '...gggGG...', '.....g.....', '.....G.....', '.....G.....', '...gggGG...', '..ggggGGG..'],
  doi: ['..rr.....gg', '.rwrr...gg.', 'rwrrr..gg..', 'rrrrr.ggggg', 'rrrrR...gg.', '.rrrR..gg..', '..rR..gg...', '..R..gg....', '....gg.....', '....g......', '...........'],
  gom: ['rrr.ggg.bbb', 'rrr.ggg.bbb', 'rrR.ggG.bbB', '...........', 'nnn.ooo.sss', 'nnn.ooo.sss', 'nnN.ooG.ssS', '...........', 'ttt.www.hhh', 'ttt.www.hhh', 'ttT.wws.hhH'],
  lan: ['......o.g..', '.....h.o...', '....hh.....', '..SSSSS....', '.SsSSSSS...', '.SsSSSSB..b', '.SSSSSSB..b', '.SSSSSBB.bb', '..SSBBB.bb.', '.......bb..', 'bbbbbbbb...'],
  nay: ['SSSSSSSSSSS', 'sssssssssss', '....gg.....', '...g..g....', '...g...g...', '..g.....g..', '..g......g.', '.g......ooo', '.g......owo', 'g.......ooo', '...........'],
  vien: ['.....w.....', '....gwG....', '...ggwGG...', '...ggwGG...', '...ggwGG...', '...hhhHH...', '...ggwGG...', '...ggwGG...', '...ggwGG...', '...GGGGG...', '..RRRRRRR..'],
  chan: ['....sss....', '....shS....', '.....h.....', '.....h.....', '..b..h..b..', '...b.w.b...', '....www....', '.hhhhwhhhh.', 'hkhkhwhkhkh', 'HHkHHkHHkHH', '.H.HkHkH.H.'],
  san: ['.....r.....', '...rrrrr...', '..r..r..r..', '.r.......r.', '.r..www..r.', 'rrr.wkw.rrr', '.r..www..r.', '.r.......r.', '..r..r..r..', '...rrrrr...', '.....r.....'],
  lao: ['.h...h...h.', '.h...h...h.', '.h...h...h.', '.h...h...h.', '.h..sss..h.', 'sss.sss.sss', 'sss.sws.sss', 'sws..w..sws', '.w.......w.', '...........', '.o.o.o.o.o.'],
  che: ['sss.....sss', '.k.......k.', '.SSS...SSS.', '...SbbbS...', '..SbwbbBS..', '..SbbbbBS..', '...SBBBS...', '....rrr....', '...orrro...', '....ogo....', '.....o.....'],
  sac: ['....sss....', '.sssssssss.', '.sSSSSSSSs.', '.sSnnnnnSs.', '.sSnngnnSs.', '.sSnggnnSs.', '.sSngggnSs.', '.sSnnggnSs.', '.sSnngnnSs.', '.sSSSSSSSs.', '.sssssssss.'],
  tia: ['....bb.....', '...wb......', '..wbb......', '.wbbbbb....', '...wbb..b..', '..wbb..bb..', '..wb..wbbb.', '.wb....wb..', '.w....wb...', '......w....', '...........'],
  loc3: ['...wwwww...', '.ww.....ww.', 'w..bbbbb..w', '..b.....b..', '.b..www..b.', '.b.w...w...', '.b.w.w.....', '..b.ww...b.', '...b...bb..', '.....bb....', '...........'],
  bong: ['....PPP....', '...PPPPP...', '...PwPwP...', '...PPPPP...', '..PPPPPPP..', '.PPPPPPPPss', '.PPPPPPPhs.', '.P.PPPP.h..', '...PPPP....', '..PP..PP...', '..P....P...'],
  lanh: ['.....b.....', '....bbb....', '....bbb....', '...bbbbb...', '..bwbbbbb..', '..bwbbbbB..', '.bbwbbbbBB.', '.bbbbbbbBB.', '..bbbbbBB..', '...bbBBB...', '...........'],
  kim: ['..hhhhhhh..', '.hhhhhhhhH.', '.hwwhhwwhH.', '.hwkhhwkhH.', '.hhhhhhhhH.', '.hkkkkssssw', '.hkkkkssssw', '.hkkkkssssw', '..hhhhhhH..', '...HHHHH...', '...........'],
  dai: ['.hhhhhhhhh.', '.HHHHhHHHH.', '..w..h..w..', '..w..w..w..', '..w..w..w..', '..w.rrr.w..', '..w.rwr.w..', '..wrrrrrw..', '....rRr....', '....r.r....', '....r.r....'],
  khoan: ['...SSSSS...', '...sSSSS...', '..sssssss..', '...wsSSS...', '...SSwsS...', '....wsSS...', '....SSw....', '....wsS....', '.....S.....', '.h.h.w.h.h.', 'HHHHHkHHHHH'],
  nut: ['..........g', '.........gg', 'hhhhhh..gg.', 'hhhhk..hhhh', 'HHHkoohhhhh', 'hhkoookhhhh', 'hhhkoookHHH', 'hhhhkookhhh', 'HHHhhkokhhh', 'hhhhhhkHHHH', 'HHHHHHHHHHH'],
  gop: ['.sssssssss.', '.sSSSSSSSs.', '.sSSSgSSSs.', '.sSSSgSSSs.', '.sSgggggSs.', '.sSSSgSSSs.', '.sSSSgSSSs.', '..sSSSSSs..', '..sSSSSSs..', '...sSSSs...', '....sss....'],
  hiep: ['..ggggggg..', '.gbbbbbbbG.', '.gbbbwbbbG.', '.gbbwwwbbG.', '.gbbbwbbbG.', '..gbbbbbG..', '...ggGGG...', '..t.....t..', '.ttt...ttt.', '.rrr...nnn.', '.rRr...nNn.'],
  them: ['...ggg.....', '..g...g....', '..g...g....', '...ggg.....', '.......bbb.', '......b...b', '.nnn..b...b', 'n...n..bbb.', 'n...n......', '.nnn.......', '...........'],
  ve: ['...........', '....gg.....', '...gg......', '..ggggggg..', '.ggggggggg.', '..ggg...ggG', '...gg....gG', '....gg...gG', '........ggG', '...ggggggG.', '...GGGGGG..'],
  quay: ['...nnnnn.n.', '..nn...nnn.', '.nn....nnn.', '.n.........', 'n....g....n', 'n...ggg...n', 'n....g....n', '.........n.', '.NNN....nn.', '.NNN...nn..', '.N.NNNNN...'],
  vet: ['..hhh......', '..hhH......', '..hhH......', '..hhhhh....', '..hhhhhH...', '..HHHHHH...', '.nnnnnnnnn.', 'nnwnnnnnnnn', 'nnnnnnNnnnN', '.nN.nN..nN.', '..n..n.....'],
  bung: ['...nnnnn...', '..nwnnnnn..', '.nwnnnnnnn.', '.nnkknkknN.', 'nnnnnnnnnNN', 'nkkkkkkkkkN', 'nkrrwrrwrkN', 'nkrrrrrrrkN', '.nkrrrrrkN.', '..nkkkkkN..', '...NNNNN...'],
  bua: ['...........', '.rrrrrrrrr.', '.roooooorR.', '.roggoorrR.', '.rrrrrrrRR.', '.RRRRRRRRR.', '....hhH....', '....hhH....', '....hhH....', '....hhH....', '....HHH....'],
  than: ['...hhhh....', '...hhhH....', '...hhhH....', '...hhhhh...', '...hhhhhhh.', '...HHHHHHHH', '...kkkkkkkk', '.o.oogoogo.', 'oogoggoggoo', '.ogooogooo.', '..o..o..o..'],
  mai: ['.....b.....', '..b..bb.b..', '..bb.bB.bB.', '..bBbbBbbB.', '..ooooooo..', '.ooggooooR.', '.ogoooooRR.', 'ooooooooRRR', '.RRRRRRRRR.', '...........', '...........'],
  rinh: ['..rr...rr..', '.rr.....rr.', '.rr.....rrR', '.rrr...rrrR', '.rrrr.rrrRR', '..rrrrrrRR.', '..rwrrrrRR.', '...rrrrRR..', '....rrR....', '....rrR....', '....RRR....'],
  to: ['w....w....w', '.w...w...w.', '..wwwwwww..', '..ww.w.ww..', '..w.www.w..', 'wwwwwwwwwww', '..w.www.w..', '..ww.w.ww..', '..wwwwwww..', '.w...w...w.', 'w....w....w'],
  mat: ['...........', '.rr.....rr.', '.rw.....rw.', '...rr.rr...', '...rw.rw...', 'rr.......rr', 'rw.......rw', '..rrr.rrr..', '..rrw.rrw..', '..rrr.rrr..', '...........']
});

// ---- Things that lie on the ground ------------------------------------------------------------------
// Pixel flames for a burning patch: 6 frames, seen from above and in front.
const FLAME = {lua: ['#5e2028', '#b93a1c', '#ee6a1c', '#ffb53c', '#fff2b0'], than: ['#1b2f6b', '#2a6fd6', '#4fc4fa', '#b8f2ff', '#ffffff']};
const tongue = (look, f, h) => once('flame ' + look + f + h, () => canvas(16, h + 3, (c, box) => {
  const ramp = FLAME[look];
  for (let y = 0; y < h; y++) {
    const u = y / h, wave = Math.sin(u * 5 + f * 1.05) * (1.8 * (1 - u)), w = Math.max(1, Math.round(6.4 * Math.sin(Math.min(1, u * 1.25 + .06) * Math.PI * .62)));
    const x = Math.round(8 + wave);
    box(ramp[1], x - w - 1, y + 1, 2 * w + 2, 1); box(ramp[2], x - w, y + 1, 2 * w, 1);
    if (u > .34) box(ramp[3], x - Math.round(w * .62), y + 1, Math.max(1, Math.round(w * 1.24)), 1);
    if (u > .62) box(ramp[4], x - Math.round(w * .3), y + 1, Math.max(1, Math.round(w * .6)), 1);
  }
}));
const burnt = r => once('burnt ' + r, () => canvas(r * 2 + 4, Math.round(r * 1.6) + 4, c => {
  const cx = r + 2, cy = r * .8 + 2;
  for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) {
    const q = Math.hypot(x, y) / r + .16 * Math.sin(x * .33 + y * .21) + .1 * Math.sin(y * .5);
    if (q > 1) continue;
    c.fillStyle = q < .5 ? '#2a1a24' : q < .8 ? '#3a2430' : (x + y & 2) ? '#4b2f38' : 'rgba(0,0,0,0)';
    c.fillRect(Math.round(cx + x), Math.round(cy + y * .8), 2, 2);
  }
}));
const web = r => once('web ' + r, () => canvas(r * 2 + 8, r * 2 + 8, c => {
  const m = r + 4, dot = (x, y, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), 2, 2); };
  const line = (x0, y0, x1, y1, color) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, color); };
  const at = (a, d) => [m + Math.cos(a) * d, m + Math.sin(a) * d * .8];
  c.fillStyle = 'rgba(214, 210, 232, .16)'; c.beginPath(); c.ellipse(m, m, r, r * .8, 0, 0, TAU); c.fill();
  for (let k = 0; k < 9; k++) line(m, m, ...at(k / 9 * TAU + .2, r * (k % 2 ? .94 : 1.04)), '#d3d0de');
  for (const q of [.26, .5, .74, .94]) for (let k = 0; k < 9; k++) {
    const a = k / 9 * TAU + .2, b = a + TAU / 9, [x0, y0] = at(a, r * q), [x1, y1] = at(b, r * q), mx = (x0 + x1) / 2 + (m - (x0 + x1) / 2) * .16, my = (y0 + y1) / 2 + (m - (y0 + y1) / 2) * .16;
    line(x0, y0, mx, my, '#eeecf2'); line(mx, my, x1, y1, '#aeaac2');
  }
}));

Object.assign(Arena.prototype, {
  // Marks of the bosses and of talents. True when this one was drawn here.
  bossMark(m, s, t, k) {
    const c = this.ctx, x = Math.round(m.x), y = Math.round(m.y);
    if (m.k === 'lua' || m.k === 'than') {
      const r = Math.round(m.r), fade = Math.min(1, m.t * 7), left = m.d - m.t, el = burnt(r);
      c.globalAlpha = .8 * Math.min(1, left * 2); c.drawImage(el, x - (el.width >> 1), y - (el.height >> 1)); c.globalAlpha = 1;
      if (m.k === 'lua' && left > .3) {   // yours is safe to walk through, this one is not
        c.save(); c.strokeStyle = 'rgba(255, 106, 74, .85)'; c.lineWidth = 2; c.setLineDash([8, 5]); c.lineDashOffset = -t * 22; c.beginPath(); c.ellipse(x, y, r + 2, (r + 2) * .82, 0, 0, TAU); c.stroke(); c.restore();
      }
      const n = Math.max(5, Math.round(r / 7));
      for (let q = 0; q < n; q++) {
        const a = q * 2.399 + m.id, d = r * .82 * Math.sqrt((q + .5) / n), h = Math.round((14 + 11 * ((q * 7 + m.id) % 5) / 4) * fade * Math.min(1, left * 2.4 + .15));
        if (h < 5) continue;
        const f = Math.floor(t * 11 + q * 1.7) % 6, art = tongue(m.k, f, h);
        c.drawImage(art, Math.round(x + Math.cos(a) * d) - 8, Math.round(y + Math.sin(a) * d * .8) - h + 2);
      }
      if (!this.reduced && Math.random() < .16) this.particles.push({x: x + roll(-r, r) * .7, y: y + roll(-r, r) * .5, vx: roll(-14, 14), vy: -46, ttl: .5, life: .5, ramp: FLAME[m.k].slice().reverse(), color: '#fff', size: 3});
      return true;
    }
    if (m.k === 'vet') {
      const fade = Math.min(1, (m.d - m.t) * 1.6, m.t * 8), r = m.r;
      c.save(); c.translate(x, y); c.globalAlpha = .8 * fade;
      c.fillStyle = '#2a7658'; c.fillRect(-r, -6, r * 2, 14); c.fillRect(-r + 6, -11, r * 2 - 12, 23);
      c.fillStyle = '#7fc75c'; c.fillRect(-r + 3, -5, r * 2 - 6, 10); c.fillRect(-r + 9, -9, r * 2 - 18, 18);
      c.fillStyle = '#c0e97c'; for (let q = 0; q < 4; q++) { const u = Math.sin(m.id + q * 2.1); c.fillRect(Math.round(u * r * .6), -6 + q * 4, 6, 2); }
      c.fillStyle = '#f2ffc8'; c.fillRect(-r + 10, -7, 6, 2);
      c.restore(); return true;
    }
    if (m.k === 'luoi') {
      const el = web(Math.round(m.r)), grow = Math.min(1, m.t * 5);
      c.save(); c.globalAlpha = Math.min(1, (m.d - m.t) * 1.5); c.translate(x, y); c.scale(grow, grow); c.drawImage(el, -el.width / 2, -el.height / 2);
      // Sparkling pixel dewdrops twinkling along cobweb intersections
      if (!this.reduced) for (let q = 0; q < 5; q++) {
        const qa = q * 1.25 + m.id, qd = m.r * (.35 + (q % 3) * .22), pulse = Math.sin(t * 6 + q * 2) > .4;
        if (pulse) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(Math.cos(qa) * qd) - 1, Math.round(Math.sin(qa) * qd * .8) - 1, 3, 3); }
      }
      c.restore();
      return true;
    }
    if (m.k === 'hut') {
      // Dramatic Soul Knight emerald-white vacuum funnel rushing straight into Vua Nhớt's open mouth!
      const open = m.t > .85, pull = open ? 1 : m.t / .85 * .45;
      c.save(); c.translate(x, y - 8); c.rotate(m.a);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, m.r, -m.w, m.w); c.closePath();
      c.fillStyle = 'rgba(116, 246, 134, ' + (.08 + .1 * pull) + ')'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      c.strokeStyle = open ? 'rgba(228, 255, 198, .94)' : 'rgba(180, 245, 160, .58)'; c.lineWidth = 2; c.setLineDash([12, 8]); c.lineDashOffset = t * 75; c.stroke(); c.setLineDash([]);
      // Animated inward-pulling suction arc waves collapsing into his mouth
      for (let w = 0; w < 3; w++) {
        const wu = 1 - (t * (open ? 1.85 : .8) + w / 3) % 1, wr = 42 + (m.r - 48) * wu;
        c.strokeStyle = wu < .4 ? 'rgba(246, 255, 224, .82)' : 'rgba(128, 246, 148, .5)';
        c.lineWidth = wu < .4 ? 3 : 2;
        c.beginPath(); c.arc(0, 0, wr, -m.w * .86, m.w * .86); c.stroke();
      }
      // Crisp pixel wind streaks & swallowed sparkles rushing inward
      for (let q = 0; q < (this.reduced ? 12 : 30); q++) {
        const a = ((q * .618) % 1 * 2 - 1) * m.w * .94, u = 1 - (t * (open ? 1.85 : .65) + q * .37) % 1, d = 30 + (m.r - 32) * u, len = 10 + 30 * (1 - u) * pull;
        c.save(); c.rotate(a);
        c.fillStyle = q % 4 === 0 ? '#ffffff' : q % 2 ? '#dcffc8' : '#74f484';
        c.fillRect(Math.round(d), -1, Math.round(len), q % 5 ? 2 : 3);
        if (q % 5 === 0) { c.fillStyle = '#fff8c8'; c.fillRect(Math.round(d) - 2, -2, 4, 4); }
        c.restore();
      }
      if (open) {
        const rIn = 20 + Math.round(Math.sin(t * 24) * 4);
        c.strokeStyle = '#f6ffd8'; c.lineWidth = 2.5; c.beginPath(); c.arc(32, 0, rIn, -1.1, 1.1); c.stroke();
      }
      c.restore(); return true;
    }
    return false;
  },

  // ---- Monsters: what is added to their picture ------------------------------------------------------
  leaderGlow(p, art, col, t) {
    const c = this.ctx, {cellW, cellH, anchor} = art.info, color = AURA[Dungeon.LEADERS[p.lead]], img = art.tint(color), w = 2 + (Math.sin(t * 6) > 0 ? 1 : 0);
    c.globalAlpha = .9;
    for (const [dx, dy] of [[w, 0], [-w, 0], [0, w], [0, -w]]) c.drawImage(img, col * cellW, art.row * cellH, cellW, cellH, -anchor[0] + dx, -anchor[1] + dy, cellW, cellH);
    c.globalAlpha = 1;
  },
  bossExtra(p, tr, art, x, foot, lift, t, dt) {
    const c = this.ctx, quiet = this.reduced;
    if (p.lead && p.act !== ACT.rise) {
      const id = Dungeon.LEADERS[p.lead], y = foot - Math.round(art.top * 1.25) - 20 - Math.round(lift);
      glyph(c, crown, x + 1, y - 9, INK, 2); glyph(c, crown, x, y - 10, AURA[id], 2);
      this.outlined(Dungeon.LEADER_NAMES[id].toUpperCase(), x, y + 5, AURA[id], 9);
    }
    if (p.kind === 'moc') {
      // Glowing Soul Knight taut silk thread with traveling tension energy pulses running up to Bà Chúa Tơ!
      const she = this.s.players.find(q => q.alive && q.kind === 'nhenchua' && q.mode);
      if (she) {
        const x0 = x + 1, y0 = foot - 48, x1 = Math.round(she.x), y1 = Math.round(she.y) - 230, n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4), shake = tr.flash > 0 ? 5 : 1.2;
        for (let k = 0; k <= n; k++) {
          const u = k / n, sag = Math.sin(u * Math.PI) * 26 + Math.sin(u * 9 + t * 8) * shake;
          const px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u + sag);
          const pulse = ((u - t * 1.4) % .34 + .34) % .34 < .06;
          c.fillStyle = pulse ? '#ffffff' : k % 4 ? '#f5d0f2' : '#aeaac2';
          c.fillRect(px, py, pulse ? 4 : 3, pulse ? 3 : 2);
        }
        // Subtle pulsing target ring around destructible anchor so players spot the weak point immediately
        const ar = 22 + Math.round(Math.sin(t * 7) * 2);
        c.strokeStyle = 'rgba(255, 224, 140, .82)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.lineDashOffset = -t * 24;
        c.beginPath(); c.ellipse(x, foot - 4, ar, ar * .44, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      }
      return;
    }
    if (MOBS[p.kind]?.big !== 2) return;
    const bs = 1.62;
    if (p.mode && p.kind === 'nhenchua') {
      c.fillStyle = '#b4b8da'; c.fillRect(x - 2, foot - Math.round(lift) - 860, 5, 650);
      c.fillStyle = '#ffffff'; c.fillRect(x - 1, foot - Math.round(lift) - 860, 2, 650);
    }
    if (p.mode && p.kind === 'nghe') {
      const left = clamp(1 - p.at, 0, 1), w = 104, y = foot - Math.round(art.top * bs) - 24;
      c.fillStyle = INK; c.fillRect(x - w / 2 - 3, y - 3, w + 6, 14); c.fillStyle = '#d6d9d8'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 10); c.fillStyle = '#36374b'; c.fillRect(x - w / 2, y, w, 8);
      c.fillStyle = '#6ce8b0'; c.fillRect(x - w / 2, y, Math.round(w * left), 8); c.fillStyle = '#e8fff4'; c.fillRect(x - w / 2, y, Math.round(w * left), 2);
      this.outlined('ĐẬP VỠ ĐÁ!', x, y - 9 - (Math.sin(t * 9) > 0 ? 1 : 0), '#fff2c8', 12);
    }
    if (p.mode && p.kind === 'tuongquan') {
      const a = .72 + .24 * Math.sin(t * 9), rad = Math.round(58 * bs);
      c.save(); c.translate(x, foot - Math.round(46 * bs)); c.rotate(p.a); c.globalAlpha = a;
      c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, rad, -.88, .88); c.stroke();
      c.strokeStyle = '#ff5a3c'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, rad, -.85, .85); c.stroke();
      c.strokeStyle = '#fff2b0'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, rad + 6, -.72, .72); c.stroke();
      // Orbiting pixel ward diamonds along guard arc
      for (let q = -2; q <= 2; q++) {
        const qa = q * .30 + Math.sin(t * 5) * .08;
        const gx = Math.round(Math.cos(qa) * (rad + 2)), gy = Math.round(Math.sin(qa) * (rad + 2));
        this.glint?.(gx, gy, q === 0 ? 5 : 3, q % 2 ? '#ffcf5a' : '#8df2ff');
      }
      c.restore();
    }
    if (!quiet) {
      // Signature per-boss ambient & skill particles for smooth Soul Knight visual feedback
      if (p.kind === 'vua' && (p.act === ACT.move || p.act === ACT.air || p.mode) && Math.random() < dt * (p.mode ? 24 : 11)) {
        this.particles.push({x: x + roll(-48, 48), y: foot - Math.round(lift) - roll(8, 86), vx: roll(-22, 22), vy: -roll(24, 65), ttl: .42, life: .42, ramp: ['#f2ffc8', '#98ee6c', '#2a7658'], color: '#98ee6c', size: 4});
      }
      if (p.kind === 'cua' && !p.mode && Math.random() < dt * (p.act === ACT.strike ? 28 : 10)) {
        this.particles.push({x: x + roll(-52, 52), y: foot - roll(56, 134), vx: roll(-18, 18), vy: -roll(22, 56), ttl: .45, life: .45, ramp: ['#ffffff', '#9ef4ff', '#38a6e2'], color: '#9ef4ff', size: 3});
      }
      if (p.kind === 'lo' && (p.mode || p.act === ACT.wind || p.act === ACT.strike) && Math.random() < dt * (p.mode ? 38 : 16)) {
        this.particles.push({x: x + roll(-54, 54), y: foot - roll(18, 136), vx: roll(-24, 24), vy: -roll(60, 128), ttl: .58, life: .58, ramp: ['#fff4b8', '#ffb53c', '#ee6a1c', '#7a1717'], color: '#ffb53c', size: 4});
      }
      if (p.kind === 'nhenchua' && (p.mode || p.act === ACT.air || p.act === ACT.strike) && Math.random() < dt * 16) {
        this.particles.push({x: x + roll(-48, 48), y: foot - Math.round(lift) - roll(16, 110), vx: roll(-18, 18), vy: -roll(18, 48), ttl: .48, life: .48, ramp: ['#ffffff', '#f5c2e7', '#c4566a'], color: '#f5c2e7', size: 3});
      }
      if (p.kind === 'tuongquan' && (p.act === ACT.strike || p.act === ACT.wind) && Math.random() < dt * 24) {
        this.particles.push({x: x + roll(-46, 46), y: foot - roll(20, 120), vx: roll(-36, 36), vy: -roll(26, 70), ttl: .42, life: .42, ramp: ['#fff2b0', '#ffaa3c', '#b93636'], color: '#ffaa3c', size: 4});
      }
      if (p.kind === 'nghe' && !p.mode && (p.act === ACT.strike || p.act === ACT.wind) && Math.random() < dt * 24) {
        this.particles.push({x: x + roll(-54, 54), y: foot - roll(10, 90), vx: roll(-34, 34), vy: -roll(28, 72), ttl: .46, life: .46, ramp: ['#fff4b8', '#7feec0', '#3d8f72'], color: '#7feec0', size: 4});
      }
      if (this.s.dg.stage === 3 && p.act !== ACT.stun && Math.random() < dt * 20) {
        this.particles.push({x: x + roll(-p.r * 1.2, p.r * 1.2), y: foot - roll(0, 48), vx: 0, vy: -roll(65, 115), ttl: .5, life: .5, ramp: ['#ffb0a0', '#ff5a4a', '#93263a'], color: '#ff5a4a', size: 4});
      }
    }
  },

  // ---- Boss bar: three thirds, and the stance under it -------------------------------------------------
  dungeonStance(s, chief, x, y, w, t, dt) {
    const c = this.ctx, dg = s.dg, X = x + w / 2, v = clamp(dg.poise / 100, 0, 1), down = dg.poise <= 0;
    for (const q of [1 / 3, 2 / 3]) { const px = Math.round(x + w * q); c.fillStyle = INK; c.fillRect(px - 2, y - 3, 4, 18); c.fillStyle = chief.hp / chief.maxHp > q ? '#ffcf40' : '#6d6480'; c.fillRect(px - 1, y - 2, 2, 16); }
    const y2 = y + 19, w2 = w - 76, x2 = x + 38;
    this.stanceLag = this.stanceWho === chief.kind ? this.stanceLag + clamp(v - this.stanceLag, -dt * .9, dt * 3) : v; this.stanceWho = chief.kind;
    c.fillStyle = INK; c.fillRect(x2 - 3, y2 - 3, w2 + 6, 13); c.fillStyle = down ? '#fff2c8' : '#5e789a'; c.fillRect(x2 - 2, y2 - 2, w2 + 4, 11); c.fillStyle = '#1b2036'; c.fillRect(x2, y2, w2, 7);
    if (down) { const u = Math.floor(t * 10) % 2; c.fillStyle = u ? '#ffcf40' : '#fff2c8'; c.fillRect(x2, y2, w2, 7); this.outlined('VỠ THẾ · ĐÁNH MẠNH TAY!', X, y2 + 25, u ? '#ffcf40' : '#fff2c8', 15); }
    else {
      c.fillStyle = '#e8f6ff'; c.fillRect(X - w2 / 2 * this.stanceLag, y2, w2 * this.stanceLag, 7);
      const low = v < .3; c.fillStyle = low && Math.floor(t * 8) % 2 ? '#fff2c8' : low ? '#ffae34' : '#6fb7e8'; c.fillRect(X - w2 / 2 * v, y2, w2 * v, 7); c.fillStyle = low ? '#ffe0a0' : '#c6eaff'; c.fillRect(X - w2 / 2 * v, y2, w2 * v, 2);
    }
    this.outlined('THẾ', x2 - 8, y2 + 8, '#c6eaff', 10, 'right');
  },
  // Hints, the chain of kills, the pact of this floor.
  dungeonNotes(s, me, t, dt) {
    const c = this.ctx, dg = s.dg, {x: X, w: TW, y: TY} = this.top, R = this.hudW - (this.pad ? this.corner.r : 32), low = this.pad ? this.corner.t - 166 : 0;   // a phone: under the corner map, above the buttons
    if (dg.hint && !dg.intro) {
      const text = Dungeon.HINTS[dg.hint.k], a = Math.min(1, dg.hint.t * 3, (3.4 - dg.hint.t) * 6);
      c.save(); c.globalAlpha = Math.max(0, a); const size = this.fit(16); c.font = '900 ' + size + 'px VN, sans-serif'; const w = c.measureText(text).width + 58;
      c.fillStyle = 'rgba(12, 10, 26, .86)'; c.fillRect(X - w / 2, TY + 108, w, 32); c.fillStyle = '#8df2ff'; c.fillRect(X - w / 2, TY + 108, 4, 32); c.fillRect(X + w / 2 - 4, TY + 108, 4, 32);
      this.outlined(text, X + 10, TY + 130, '#eafcff', size); this.outlined('!', X - w / 2 + 20, TY + 131, '#8df2ff', 20); c.restore();
    }
    if (dg.chain >= 5) {
      if (this.chainSeen !== dg.chain) { this.chainSeen = dg.chain; this.chainPop = .18; }
      this.chainPop = Math.max(0, (this.chainPop || 0) - dt);
      const hot = dg.chain >= 20 ? '#ff6fb6' : dg.chain >= 12 ? '#ffcf40' : '#a9f0ff';
      this.outlined('×' + dg.chain, R, low + 330, hot, Math.round(26 + this.chainPop * 60), 'right'); this.outlined('CHUỖI HẠ', R, low + 346, '#d8d2f0', 10, 'right');
      const u = dg.chain % 8 / 8; c.fillStyle = INK; c.fillRect(R - 70, low + 352, 72, 7); c.fillStyle = hot; c.fillRect(R - 68, low + 354, Math.round(68 * u), 3);
    } else this.chainSeen = 0;
    if (dg.pact) { this.outlined(dg.pact === 'cuong' ? 'ĐÁ CUỒNG' : 'ĐÁ BẦY', this.pad ? R : 946, low + 304 + (this.pad ? 0 : 8), dg.pact === 'cuong' ? '#ff8a7a' : '#d9a8ff', 11, 'right'); }
  },

  // ---- Event rooms: the thing you touch, not a stall --------------------------------------------------
  dungeonStand(g, dg, t) {
    const c = this.ctx, x = Math.round(g.x), y = Math.round(g.y), item = Dungeon.GOODS[g.id], box = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(x + a, y + b, w, h); };
    const stone = (a, b, w, h) => { box(INK, a - 1, b - 1, w + 2, h + 2); box('#575a6e', a, b, w, h); box('#7d8192', a, b, w - 3, h - 4); box('#a7abb2', a, b, w - 4, 2); };
    const bob = Math.round(Math.sin(t * 2.4 + g.x) * 2);
    let top = -64;
    box('rgba(8,6,16,.4)', -36, 8, 76, 11);
    if (item.event === 'suoi') {
      if (g.id === 'uong') {   // a basin in the rock, water running in
        stone(-36, -12, 72, 26); box('#184b7d', -30, -14, 60, 13); box('#2784b7', -28, -13, 56, 9); box('#a1f0f7', -20 + bob * 3, -11, 18, 2); box('#eeffff', 6 - bob * 2, -8, 10, 2);
        stone(-9, -48, 18, 24); box('#0b0a14', -4, -36, 8, 6);
        if (!g.sold) for (let k = 0; k < 6; k++) box(k % 2 ? '#a1f0f7' : '#52c2e2', -2 + (k + Math.floor(t * 12)) % 2, -30 + k * 3, 4, 3);
      } else {   // gourds hung on a pole
        box(INK, -31, -40, 62, 7); box('#916339', -30, -39, 60, 5); box('#dcb277', -30, -39, 60, 1); for (const a of [-27, 23]) { box(INK, a - 1, -34, 7, 46); box('#6b4428', a, -34, 5, 45); }
        for (const a of [-14, 2, 16]) if (!g.sold) { box('#ab7a4a', a - 1, -34, 2, 6 + bob); box(INK, a - 7, -26 + bob, 14, 22); box('#d6882f', a - 6, -25 + bob, 12, 20); box('#f6b85c', a - 5, -23 + bob, 4, 14); box(INK, a - 4, -30 + bob, 8, 7); box('#d6882f', a - 3, -29 + bob, 6, 6); }
      }
      top = -58;
    } else if (item.event === 'mau') {
      const open = g.sold ? 8 : 0;   // a great stone hand, palm up
      stone(-20, -4, 40, 18); box(INK, -25, -31, 50, 30); box('#7d8192', -24, -30, 48, 28); box('#a7abb2', -24, -30, 44, 4); box('#575a6e', 10, -26, 14, 24);
      for (let k = 0; k < 4; k++) { const h = [22, 28, 27, 20][k] - open, a = -24 + k * 12; box(INK, a - 1, -31 - h, 12, h + 2); box('#7d8192', a, -30 - h, 10, h); box('#a7abb2', a, -30 - h, 4, h); box('#575a6e', a + 2, -30 - h * .5, 7, 1); }
      box(INK, 23, -26, 15, 12); box('#7d8192', 24, -25, 13, 10);
      if (!g.sold) { box('#93263a', -9, -20 + bob, 18, 14); box('#df5e45', -7, -18 + bob, 14, 9); box('#ffb0a0', -5, -17 + bob, 4, 3); const u = t * 1.4 % 1; box('#df5e45', -4 + (g.x % 7), -8 + u * 18, 3, 5); }
      top = -76;
    } else if (item.event === 'the') {
      const [glow, dark, rune] = {cuong: ['#ff6a4a', '#5a1c22', ['#   #', ' # # ', '  #  ', ' # # ', '#   #']], dong: ['#d08cff', '#3a1f55', ['# # #', '# # #', '     ', '# # #', '# # #']], yen: ['#8dffb0', '#1c4a38', ['  #  ', ' ### ', '#####', ' ### ', '  #  ']]}[g.id];
      stone(-26, 0, 52, 14); box(INK, -19, -56, 38, 58); box('#36374b', -18, -55, 36, 56); box('#575a6e', -18, -55, 30, 54); box('#7d8192', -16, -57, 28, 3);
      box(dark, -13, -46, 26, 34); c.globalAlpha = g.sold ? .3 : .7 + .3 * Math.sin(t * 4 + g.x); glyph(c, rune, x, y - 29, glow, 4); c.globalAlpha = 1;
      for (const [a, b] of [[-17, -8], [8, -12], [-10, -3]]) box('#6c9c55', a, b, 7, 3);
      top = -70;
    } else if (item.event === 'tu') {
      // The cage, with whoever is in it.
      box(INK, -44, -4, 88, 22); box('#474c5e', -43, -3, 86, 20); box('#6a7184', -43, -3, 86, 3);
      const free = dg.saved && g.sold;
      if (dg.folk) this.drawFolk(dg.folk, x, y + (free ? 34 : 4), t, free ? 'vui' : 'so');
      if (!free) {
        for (let k = 0; k < 7; k++) { const a = -40 + k * 12; box(INK, a - 1, -70, 7, 80); box('#6a7184', a, -70, 5, 80); box('#d0d8e2', a, -70, 2, 80); }
        box(INK, -45, -76, 90, 10); box('#474c5e', -44, -75, 88, 8); box('#98a0b2', -44, -75, 88, 2);
        box(INK, -10, -34, 20, 20); box('#dda83b', -9, -33, 18, 18); box('#fff4b8', -9, -33, 18, 2); box(INK, -2, -27, 4, 8);
        if (!g.sold) this.outlined(['CỨU TÔI VỚI!', 'CÓ AI KHÔNG?', 'NGOÀI NÀY!'][Math.floor(t / 2.2) % 3], x, y - 96 + bob, '#ffe0a0', 11);
      }
      top = -84;
    }
    if (g.sold) return;
    const me = this.s.players[this.me], close = me?.alive && Math.hypot(me.x - g.x, me.y - g.y) < 92, used = g.id === 'tay' && this.traded === dg.run * 10 + dg.floor;
    if (used) { this.outlined('XONG VỚI BẠN RỒI', x, y + top, '#8d88a6', 11); return; }
    this.outlined(item.name, x, y + top, close ? '#ffe27a' : '#f6eccb', 12);
    if (close) this.outlined(item.text, x, y + top - 16, '#c9f7ff', 11);
    if (close && g.p <= 0) this.outlined('Đứng yên để ' + (g.id === 'cui' ? 'phá khoá' : 'chọn'), x, y + 34, '#a9f59a', 10);
    if (g.p > 0) { box(INK, -29, 22, 58, 9); box('#5fd35a', -27, 24, Math.round(54 * Math.min(1, g.p)), 5); box('#c9ffbe', -27, 24, Math.round(54 * Math.min(1, g.p)), 1); }
  },
  // Somebody of the inn (sheet `nguoi`, assets/art-src/quan-tro/build.py). mood: '' at work, 'so' scared, 'vui' glad.
  drawFolk(id, x, y, t, mood = '', left = false) {
    const art = sheetFolk(id), c = this.ctx;
    if (!art) return 44;
    const {cellW, cellH, anchor} = art.info, col = mood === 'vui' ? 6 + Math.floor(t * 6) % 2 : mood === 'so' ? 8 : Math.floor(t * 4) % 6, hop = mood === 'vui' ? Math.round(Math.abs(Math.sin(t * 7)) * 6) : 0;
    c.fillStyle = 'rgba(8,6,16,.36)'; c.beginPath(); c.ellipse(x, y, 17, 6, 0, 0, TAU); c.fill();
    c.save(); c.translate(Math.round(x + (mood === 'so' ? Math.sin(t * 34) : 0)), Math.round(y - hop)); if (left) c.scale(-1, 1);
    c.drawImage(art.img, col * cellW, art.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH);
    c.restore();
    return art.top;
  },

  // ---- Events ---------------------------------------------------------------------------------------
  // Slashes, webs, boss skill choreography and falling spears: crisp pixel art drawn over ground.
  flash(look, x, y, r, extra = {}) { (this.flashes ??= []).push({look, x, y, r, t: 0, d: {chem: .34, to: .5, lao: .2, tia: .28, vong: .34, bosscut: .32, lance: .34, roar: .48, fissure: .65, xslash: .28, charge: .3}[look] || .3, seed: Math.random() * 9, ...extra}); if (this.flashes.length > 48) this.flashes.shift(); },
  drawFlashes(dt, inView) {
    const c = this.ctx;
    if (!this.flashes?.length) return;
    this.flashes = this.flashes.filter(f => (f.t += dt) < f.d);
    for (const f of this.flashes) {
      if (!inView(f.x, f.y, f.r + 220)) continue;
      const k = f.t / f.d, x = Math.round(f.x), y = Math.round(f.y);
      if (f.look === 'chem') {   // a full turn of the blade: two crescents that chase each other
        const turn = f.seed + k * 7.4;
        for (const off of [0, Math.PI]) { this.cut(x, y, turn + off, 1 - k, {r: f.r, thick: Math.max(12, f.r * .24), half: 1.3, squash: .86, turn: 1, tone: 'lam'}); this.trail(x, y, f.r * .68, turn + off + .5, 1.2, 4, 'thep', {squash: .86}); }
      } else if (f.look === 'bosscut') {
        // Colossal Soul Knight pixel crescent cleave (Cua Pha Lê claw cleave / Tướng Quân halberd sweep)
        const hand = f.hand || 1;
        this.cut(x, y, f.a || 0, 1 - k, {r: f.r, thick: Math.max(18, f.r * .24), half: f.half || 1.05, squash: .84, tone: f.tone || 'dien', hand});
        if (k < .65 && !this.reduced) this.trail(x, y, f.r * .78, (f.a || 0) + hand * (-.8 + k * 2.2), .9, 5, f.tone || 'dien', {hand, squash: .84});
      } else if (f.look === 'lance') {
        // Piercing crimson-gold spear-lance thrust beam + shock cones for Tướng Quân Mộ!
        const a = f.a || 0, ca = Math.cos(a), sa = Math.sin(a), len = f.r * Math.min(1, .28 + k * 2.6);
        const x1 = x + ca * len, y1 = y + sa * len;
        if (k < .75) this.streak(x + ca * 24, y + sa * 24, x1, y1, Math.max(3, Math.round(14 * (1 - k))), f.tone || 'vang', k);
        if (k < .55) this.glint(x1, y1, Math.round(10 * (1 - k * 1.4)), '#ffcf5a');
        c.save(); c.translate(x, y); c.rotate(a);
        for (let q = 0; q < 2; q++) {
          const d = 44 + q * 54 + k * 34, w = Math.max(2, Math.round((22 - q * 5) * (1 - k)));
          c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(d, 0, w, 2.2, 4.08); c.stroke();
          c.strokeStyle = q ? '#ff7a5a' : '#fff4b8'; c.lineWidth = 2; c.beginPath(); c.arc(d, 0, w, 2.2, 4.08); c.stroke();
        }
        c.restore();
      } else if (f.look === 'roar') {
        // Nghê Đá 3 staggered golden-jade sonic pressure shockwave arcs racing through the roar cone!
        const a = f.a || 0, hw = f.w || .6;
        c.save(); c.translate(x, y);
        for (let q = 0; q < 3; q++) {
          const u = clamp((k * 1.45) - q * .22, 0, 1);
          if (u <= 0 || u >= 1) continue;
          const rad = 36 + (f.r - 36) * (1 - (1 - u) * (1 - u)), fade = 1 - u;
          c.globalAlpha = fade * .95;
          c.strokeStyle = INK; c.lineWidth = Math.max(4, Math.round(11 * fade));
          c.beginPath(); c.arc(0, 0, rad, a - hw, a + hw); c.stroke();
          c.strokeStyle = q === 0 ? '#6ce8b0' : q === 1 ? '#ffcf5a' : '#9ef6d2'; c.lineWidth = Math.max(2, Math.round(6 * fade));
          c.beginPath(); c.arc(0, 0, rad, a - hw, a + hw); c.stroke();
          c.strokeStyle = '#fff8d4'; c.lineWidth = Math.max(1, Math.round(2.5 * fade));
          c.beginPath(); c.arc(0, 0, rad - 3, a - hw * .88, a + hw * .88); c.stroke();
        }
        c.restore();
      } else if (f.look === 'fissure') {
        // Lão Thợ Rèn blazing molten pixel lava ground fissure cracks (breakup dissipation!)
        const cool = clamp(k, 0, 1), rays = 5;
        c.save(); c.translate(x, y);
        for (let q = 0; q < rays; q++) {
          const ang = f.seed + q / rays * TAU + Math.sin(q * 3.1) * .25;
          const len = f.r * (.6 + .4 * ((q * 7 + Math.floor(f.seed)) % 3) / 2) * Math.min(1, k * 6);
          const steps = Math.max(3, Math.round(len / 5));
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            if (cool > .45 && ((s * 7 + q * 3) % 5) / 5 < (cool - .45) * 1.8) continue;
            const jx = Math.cos(ang) * len * u + Math.sin(s * 2.3 + q) * 3;
            const jy = (Math.sin(ang) * len * u + Math.cos(s * 2.1 + q) * 2) * .72;
            const w = Math.max(2, Math.round((6 - u * 3.5) * (1 - cool * .45)));
            c.fillStyle = INK; c.fillRect(Math.round(jx) - 1, Math.round(jy) - 1, w + 2, w + 2);
            c.fillStyle = cool > .6 ? '#a8341f' : u < .45 ? '#fff2b0' : '#ff8624';
            c.fillRect(Math.round(jx), Math.round(jy), w, w);
          }
        }
        if (k < .25) this.glint(0, 0, Math.round(12 * (1 - k * 3)), '#ffcf5a');
        c.restore();
      } else if (f.look === 'xslash') {
        // Bà Chúa Tơ crisp crimson-pink double diagonal spider-fang X-slash!
        const R = f.r * Math.min(1, .35 + k * 2.4), fade = 1 - k;
        c.save(); c.translate(x, y); c.globalAlpha = fade;
        for (const sgn of [-1, 1]) {
          const x0 = -R * .75, y0 = -R * .65 * sgn, x1 = R * .75, y1 = R * .65 * sgn;
          c.strokeStyle = INK; c.lineWidth = Math.max(4, Math.round(9 * fade)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          c.strokeStyle = f.color || '#ff5e8a'; c.lineWidth = Math.max(2, Math.round(5 * fade)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          c.strokeStyle = '#fff0f6'; c.lineWidth = Math.max(1, Math.round(2 * fade)); c.beginPath(); c.moveTo(x0 * .8, y0 * .8); c.lineTo(x1 * .8, y1 * .8); c.stroke();
        }
        if (k < .45) this.glint(0, 0, Math.round(9 * (1 - k * 2)), '#ff9ec0');
        c.restore();
      } else if (f.look === 'charge') {
        // Directional launch burst behind charging boss
        const a = (f.a || 0) + Math.PI;
        c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 1 - k;
        for (let q = 0; q < 2; q++) {
          const d = 14 + q * 24 + k * 42, hw = (30 - q * 8) * (1 - k * .35);
          c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(d, -hw); c.lineTo(d + 16, 0); c.lineTo(d, hw); c.stroke();
          c.strokeStyle = q ? '#ffffff' : (f.color || '#ffcf5a'); c.lineWidth = 2; c.beginPath(); c.moveTo(d, -hw); c.lineTo(d + 16, 0); c.lineTo(d, hw); c.stroke();
        }
        c.restore();
      } else if (f.look === 'to') { const el = web(Math.max(18, Math.round(f.r))); c.save(); c.globalAlpha = 1 - k; c.translate(x, y); c.scale(.6 + .5 * Math.min(1, k * 4), .6 + .5 * Math.min(1, k * 4)); c.drawImage(el, -el.width / 2, -el.height / 2); c.restore(); }
      else if (f.look === 'lao') {   // a spear out of the sky
        const y1 = y - 260 * (1 - Math.min(1, k * 1.3));
        c.fillStyle = INK; c.fillRect(x - 3, y1 - 62, 6, 50); c.fillStyle = '#b7874f'; c.fillRect(x - 2, y1 - 62, 4, 50); c.fillStyle = INK; c.fillRect(x - 6, y1 - 16, 12, 12); c.fillStyle = '#c6dae6'; c.fillRect(x - 5, y1 - 15, 10, 8); c.fillRect(x - 3, y1 - 8, 6, 5); c.fillRect(x - 1, y1 - 4, 2, 5); c.fillStyle = '#ffffff'; c.fillRect(x - 5, y1 - 15, 3, 7);
      } else if (f.look === 'tia') {   // lightning from one body to the next
        this.bolt(f.x, f.y - 12, f.x1, f.y1 - 12, 'dien', f.seed + Math.floor(f.t * 26), k < .5 ? 3 : 1);
      } else if (f.look === 'vong') { const R = f.r * (.4 + .6 * (1 - (1 - k) ** 3)), n = Math.ceil(TAU * R / 5); c.fillStyle = f.color || '#8df2ff'; for (let q = 0; q < n; q++) { const a = q / n * TAU, w = Math.max(1, Math.round(4 * (1 - k))); c.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * .86), w, w); } }
    }
  },
  bossBurst({x, y, type, player, item}, p, mine) {
    const calm = this.reduced, me = this.s.players[this.me], close = me && Math.hypot(me.x - x, me.y - y) < 760;
    const shake = v => { if (!calm && close) this.shake = Math.max(this.shake, v); };
    const play = name => { const now = performance.now(), last = this.played ??= {}; if (now - (last[name] || 0) > 55) { last[name] = now; this.sound(name); } };
    const say = (text, color, ttl = 1, up = 34) => this.labels.push({x, y: y - up, text, color, ttl});
    const spray = (n, colors, speed, size = 4, life = .4, up = 0, g = 0) => { for (let k = 0; k < (calm ? Math.ceil(n / 3) : n); k++) { const a = Math.random() * TAU, v = speed * roll(.35, 1.15); this.particles.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, ttl: life * roll(.5, 1.2), color: colors[k % colors.length], size, g}); } };
    switch (type) {
      case 'vothe':   // the big moment: everything stops, white, then it lies there
        play('vothe'); shake(1); this.halt = calm ? 0 : .12; this.white = calm ? 0 : .16;
        this.blast('vo', x, y - 30, 120, {tone: ['#c6eaff', '#ffcf40']}); this.flash('vong', x, y, 210, {color: '#fff2c8'}); this.spawnBossRing(x, y + 8, 190, '#ffcf40', '#ffffff'); spray(26, ['#ffffff', '#c6eaff', '#ffcf40'], 330, 5, .8, 120, 480);
        say('VỠ THẾ!', '#fff2c8', 1.5, 120); return true;
      case 'nutthe': play('nutthe'); shake(.45); this.flash('vong', x, y, 130, {color: '#c6eaff'}); spray(14, ['#ffffff', '#c6eaff', '#6fb7e8'], 260, 4, .5, 60, 380); say('ĐÚNG BÀI!', '#c6eaff', 1, 104); return true;
      case 'nesat': if (mine) { play('nesat'); this.ghost = {x, y, t: .3}; } this.flash('vong', x, y, 46, {color: '#8df2ff'}); say('NÉ SÁT!', '#8df2ff', .8); return true;
      case 'qday': if (mine) { play('qday'); say('Q SẴN SÀNG', '#ffe27a', .8, 48); } this.flash('vong', x, y, 34, {color: '#ffe27a'}); return true;
      case 'vomai':
        play('voda'); shake(.8); this.halt = calm ? 0 : .08;
        this.blast('dien', x, y - 24, 118); this.spawnBossRing(x, y + 12, 165, '#7fe8ff', '#ffffff');
        spray(40, ['#a1f0f7', '#52c2e2', '#ffffff', '#2784b7'], 360, 6, .95, 190, 560);
        say('VỠ MAI!', '#a1f0f7', 1.4, 150); return true;
      case 'hut': play('hut'); this.spawnBossRing(x, y + 10, 120, '#8af264', '#f4ffd8'); return true;
      case 'nuot': play('nuot'); spray(14, ['#c8f686', '#7fc75c', '#ffffff'], 220, 4, .45, 70, 320); return true;
      case 'xiu': play('xiu'); shake(.5); this.blast('gam', x, y, 130, {tone: ['#d6d9d8', '#a1f0f7']}); this.spawnBossRing(x, y + 10, 150, '#a1f0f7', '#ffffff'); for (let k = 0; k < (calm ? 6 : 26); k++) this.particles.push({x: x + roll(-46, 46), y: y - roll(0, 64), vx: roll(-34, 34), vy: -roll(65, 185), ttl: roll(.65, 1.15), life: 1, ramp: ['#ffffff', '#e8f4ff', '#b8c6da', '#8792ac'], color: '#fff', size: 7, drag: 1.4}); return true;
      case 'thu': play('thu'); this.flash('vong', x, y, 88, {color: '#ffcf5a'}); this.spawnBossRing(x, y + 10, 96, '#ff5a3c', '#ffe8a8'); spray(12, ['#ffcf5a', '#ff6a4a', '#ffffff'], 190, 4, .4, 50, 260); return true;
      case 'cheo': play('cheo'); this.flash('to', x, y, 118); this.spawnBossRing(x, y + 12, 118, '#f5c2e7', '#ffffff'); return true;
      case 'dut': play('dut'); shake(.75); this.spawnBossRing(x, y + 10, 145, '#f5c2e7', '#ffffff'); spray(24, ['#ffffff', '#f5c2e7', '#d3d0de'], 270, 4, .75, 70, 280); return true;
      case 'hoada': play('hoada'); shake(.38); this.blast('bui', x, y + 10, 96, {tone: 'hamda'}); this.spawnBossRing(x, y + 12, 128, '#6ce8b0', '#d6d9d8'); spray(14, ['#6ce8b0', '#c8ffe8', '#a7abb2'], 180, 4, .55, 80, 220); return true;
      case 'da': play('da'); spray(8, ['#c8ffe8', '#6ce8b0', '#d6d9d8', '#575a6e'], 230, 4, .42, 90, 520); return true;
      case 'voda': play('voda'); shake(.8); this.blast('vo', x, y - 20, 116, {tone: ['#a7abb2', '#6ce8b0']}); this.spawnBossRing(x, y + 12, 168, '#6ce8b0', '#fff4b8'); spray(30, ['#d6d9d8', '#6ce8b0', '#a7abb2', '#fff4b8'], 350, 6, .85, 180, 560); return true;
      case 'nutdat': this.blast('bui', x, y, 44, {heavy: true}); this.flash('fissure', x, y, 54); spray(10, ['#fff2b0', '#ffb53c', '#ee6a1c', '#575a6e'], 210, 4, .48, 95, 420); return true;
      case 'doithe': if (mine) play('doithe'); return true;
      case 'datbom': (this.bombs ??= []).push({x, y, t: .55}); if (mine) play('dot'); return true;
      case 'haulanh': say('HẠ ĐẦU ĐÀN!', '#ffcf40', 1.1, 52); play('haulanh'); this.blast('vo', x, y - 6, 46, {tone: BITS[p?.kind] || BITS.cung}); return true;
      case 'chuoi': say('CHUỖI ×' + (+item || 8) + ' · thêm xu', '#ffcf40', 1.1, 52); play('chuoi'); return true;
      case 'cuunguoi': { const who = Dungeon.FOLK[item]; play('cuunguoi'); say((who?.name || 'Người lạ') + ': cảm ơn!', '#a9f59a', 3, 110); this.news = {t: 5, text: (who?.name || '') + ' ' + (who?.gift || '')}; this.blast('co', x, y, 90); return true; }
      case 'ruongdoi': play('ruongdoi'); shake(.4); say('RƯƠNG CÓ RĂNG!', '#ff9a7a', 1.4, 60); this.blast('bui', x, y, 60); return true;
      case 'tia': { const [x1, y1] = String(item).split(':').map(Number); if (Number.isFinite(x1) && Number.isFinite(y1)) this.flash('tia', x, y, 60, {x1, y1}); play('tia'); return true; }
      case 'tl': {
        const [look, size] = String(item).split(':'), r = clamp(+size || 40, 10, 240);
        if (look === 'lua' || look === 'no') { this.blast('lua', x, y, r); play('no'); shake(.16); }
        else if (look === 'dien') { this.blast('dien', x, y, r); }
        else if (look === 'chem') { this.flash('chem', x, y, r); play('spin'); }
        else if (look === 'dat') { this.blast('bui', x, y, r, {heavy: true}); play('dap'); shake(.2); }
        else if (look === 'lao') { this.flash('lao', x, y, r); this.blast('bui', x, y, r, {wait: .13, heavy: true}); play('roi'); }
        else if (look === 'to') { this.flash('to', x, y, r); play('to'); }
        else if (look === 'doc') { this.blast('tan', x, y, r, {tone: ['#7fc75c']}); }
        else if (look === 'bui') { this.blast('bui', x, y, r, {heavy: true}); play('dap'); }
        else if (look === 'co') { this.blast('trung', x, y - 6, 34, {color: '#ffcf40'}); this.flash('vong', x, y, 40, {color: '#ffcf40'}); shake(.2); }
        return true;
      }
      case 'mua': if (Dungeon.GOODS[item]?.event || this.s.shop.some(g => Dungeon.GOODS[g.id].event && Math.hypot(g.x - x, g.y - y) < 2)) {
        const g = this.s.shop.find(q => Math.hypot(q.x - x, q.y - y) < 2);
        if (g?.id === 'tay' && mine) this.traded = this.s.dg.run * 10 + this.s.dg.floor;
        play(g?.id === 'uong' || g?.id === 'mang' ? 'tim' : g?.id === 'cui' ? 'thung' : 'thedat'); this.blast('co', x, y, 70); shake(.2);
        return true;
      } return false;
    }
    return false;
  },
  // Bombs of Lăn Để Bom, ticking where the hero rolled from.
  drawBombs(dt, t) {
    if (!this.bombs?.length) return;
    const c = this.ctx;
    this.bombs = this.bombs.filter(b => (b.t -= dt) > 0);
    for (const b of this.bombs) {
      const x = Math.round(b.x), y = Math.round(b.y), on = Math.floor(b.t * 16) % 2;
      c.fillStyle = 'rgba(8,6,16,.4)'; c.fillRect(x - 8, y + 6, 18, 5); c.fillStyle = INK; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); c.fillStyle = on ? '#ff6a4a' : '#474c5e'; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); c.fillStyle = on ? '#ffe0a0' : '#98a0b2'; c.fillRect(x - 5, y - 5, 4, 3);
      c.fillStyle = '#b7874f'; c.fillRect(x + 4, y - 13, 3, 6); c.fillStyle = on ? '#ffffff' : '#ffcf40'; c.fillRect(x + 5, y - 17, 4, 4);
    }
  }
});

// The sheet of the people of the inn.
function sheetFolk(id) {
  const info = window.SpriteSheets?.manifest.characters.quantro?.nguoi;
  if (!info || !SpriteSheets.ready(info.file)) return null;
  const row = info.rowOrder.indexOf(id);
  if (row < 0) return null;
  const img = SpriteSheets.images[info.file];
  const top = once('folk top ' + id, () => {
    const el = canvas(info.cellW, info.cellH, c => c.drawImage(img, 0, -row * info.cellH)), px = el.getContext('2d').getImageData(0, 0, info.cellW, info.cellH).data;
    for (let i = 3; i < px.length; i += 4) if (px[i]) return {y: info.anchor[1] - Math.floor(i / 4 / info.cellW)};
    return {y: 40};
  }).y;
  return {img, info, row, top};
}
Arena.folkArt = sheetFolk;
})();
