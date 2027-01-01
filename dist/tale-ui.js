// Hội Thợ Săn: the story on the screen (tale.js runs it, this shows it): who speaks,
// typed out, answers to pick, something called out in the middle of a fight, and the light of a gate
// that closes over the picture when you step through.
(() => {
'use strict';
const $ = id => document.getElementById(id), {WHO} = Tale, faces = {}, SPEED = 52;
const HOW = {f: ['chuyen', ['nguoi', 'giac', 'dau', 'quy']], n: ['quantro', ['nguoi']], t: ['quantro', ['thu']], q: ['quai', ['nho', 'lon', 'trum', 'trumhai']], m: ['chuyen', ['giac', 'dau', 'quy']]};
(globalThis.Repaint ??= []).push(() => { for (const k in faces) delete faces[k]; });
const make = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
const ICONS = {
  // The opening (school.js): a voice under a floor, a door that opens in the mist, a slab with the law on it, two hands on a wall.
  cuasang(b) { b('#141a32', 0, 0, 34, 34); for (const [x, y, w] of [[0, 24, 13], [22, 26, 12], [2, 29, 30]]) b('#4a5a82', x, y, w, 3); b('#7a5a3a', 8, 3, 18, 29); b('#f0b45c', 10, 5, 14, 27); b('#ffd88a', 12, 8, 10, 24); b('#fff0c0', 14, 12, 6, 20); const I = '#2a1c24'; b(I, 14, 15, 7, 7); b(I, 13, 21, 9, 9); b('#f4c8a0', 15, 17, 5, 4); b('#f0d060', 14, 22, 7, 7); b(I, 16, 18, 1, 2); b(I, 18, 18, 1, 2); },
  thehoi(b) { b('#16161f', 4, 2, 26, 31); b('#a8703c', 5, 3, 24, 29); b('#c88e52', 6, 4, 22, 27); b('#e8bc80', 6, 4, 22, 2); b('#8a5a2c', 27, 6, 1, 25); b('#16161f', 15, 5, 4, 4); for (const [y, w] of [[12, 14], [16, 10]]) b('#4a2414', 17 - w / 2, y, w, 2); b('#b03038', 11, 21, 12, 9); b('#c88e52', 13, 23, 8, 5); b('#b03038', 16, 22, 2, 7); },
  sochuyen(b) { b('#16161f', 3, 5, 29, 25); b('#3a5a78', 4, 6, 27, 23); b('#f4ecd4', 6, 7, 11, 20); b('#fffaf0', 18, 7, 11, 20); b('#c8b894', 17, 7, 1, 20); for (let k = 0; k < 5; k++) { b('#6a6a90', 8, 10 + k * 3, 8 - k % 2 * 3, 1); b('#6a6a90', 20, 10 + k * 3, 8 - (k + 1) % 2 * 3, 1); } b('#b03038', 24, 22, 4, 4); },
  giuden(b) { b('#16161f', 15, 1, 5, 4); b('#16161f', 9, 5, 17, 4); b('#8a5c34', 10, 6, 15, 2); b('#16161f', 8, 9, 19, 19); b('#7a4a1c', 9, 10, 17, 17); b('#ffcf70', 11, 11, 13, 15); b('#ffe9a8', 14, 14, 7, 10); b('#ffffff', 16, 17, 3, 6); b('#7a4a1c', 17, 10, 1, 17); b('#16161f', 7, 28, 21, 4); b('#8a5c34', 8, 29, 19, 2); },
  bangcua(b) { b('#16161f', 2, 4, 30, 26); b('#3c4a44', 3, 5, 28, 24); b('#56685e', 3, 5, 28, 2); b('#ffe9b0', 8, 9, 18, 2); b('#9fe6b4', 11, 13, 12, 1); for (const x of [6, 19]) { b('#28342e', x, 16, 10, 6); b('#ffd878', x + 1, 18, 8, 2); } b('#ffb84a', 6, 25, 2, 2); for (let k = 1; k < 9; k++) b('#7a8c80', 6 + k * 2.6, 25, 1, 2); },
  biada(b) { const I = '#16161f'; b(I, 5, 4, 24, 29); b(I, 8, 1, 18, 4); b('#6b7589', 7, 5, 20, 27); b('#6b7589', 9, 3, 16, 3); b('#b4bfcd', 9, 3, 16, 1); b('#b4bfcd', 7, 5, 2, 25); b('#4b5468', 24, 6, 3, 26); for (let k = 0; k < 6; k++) b('#2a3044', 11, 9 + k * 3, 11 - (k * 5 % 4), 1); b('#4e7c50', 6, 28, 7, 4); b('#7faa66', 6, 28, 5, 1); },
  chuvach(b) { b('#4b5468', 1, 1, 32, 32); b('#8c97aa', 2, 2, 30, 30); for (const [x, y] of [[2, 2], [18, 2], [2, 23], [14, 23]]) b('#a2adbe', x, y, 13, 2); b('#6b7589', 2, 22, 30, 1); b('#6b7589', 16, 2, 1, 20); for (let r = 0; r < 4; r++) { let x = 5; for (let n = 0; x < 27 - r % 2 * 5; n++) { const u = (n * 7 + r * 11 + (n * r) % 5) % 9, y = 7 + r * 5, w = 2 + u % 2, up = u % 3 === 0 ? 2 : 0; for (let j = -up; j < 3; j++) b('#1c1a26', x, y + j, 1, 1); if (u % 4 !== 1) b('#1c1a26', x + 1, y + (u % 2 ? 0 : 2), w - 1, 1); if (u % 4 > 1) b('#1c1a26', x + w - 1, y + 1, 1, 2); if (u > 6) b('#1c1a26', x + 1, y - 2, 1, 1); x += w + (n % 4 === 3 ? 3 : 1); } } },
  chunghieng(b) { b('#4b5468', 1, 1, 32, 32); b('#8c97aa', 2, 2, 30, 30); for (const [x, y] of [[2, 2], [18, 2], [2, 23], [14, 23]]) b('#a2adbe', x, y, 13, 2); b('#6b7589', 2, 22, 30, 1); b('#6b7589', 16, 2, 1, 20); for (let r = 0; r < 4; r++) { let x = 5; for (let n = 0; x < 27 - r % 2 * 5; n++) { const u = (n * 7 + r * 11 + (n * r) % 5) % 9, y = 7 + r * 5, w = 2 + u % 2, up = u % 3 === 0 ? 2 : 0; for (let j = -up; j < 3; j++) b('#5a2f2a', x + (j < 1 ? 1 : 0), y + j, 1, 1); if (u % 4 !== 1) b('#5a2f2a', x + 1, y + (u % 2 ? 0 : 2), w - 1, 1); if (u % 4 > 1) b('#5a2f2a', x + w - 1, y + 1, 1, 2); if (u > 6) b('#5a2f2a', x + 1, y - 2, 1, 1); x += w + (n % 4 === 3 ? 3 : 1); } } },
  tiengdat(b) { b('#4a3a44', 2, 14, 30, 18); b('#e9dcc0', 3, 15, 28, 5); b('#c9b896', 3, 19, 28, 1); for (const x of [10, 17, 24]) b('#a08a68', x, 15, 1, 5); b('#6b4a34', 3, 20, 28, 11); for (let k = 0; k < 4; k++) b('#ffd27a', 16 - k, 20 + k * 3, 3 + k * 2, 3); b('#fff6d8', 16, 16, 2, 8); for (const [x, y] of [[8, 9], [16, 5], [25, 9]]) { b('#ffcf5a', x, y, 2, 4); } b('#ffcf5a', 5, 12, 3, 1); b('#ffcf5a', 27, 12, 3, 1); },
  giay(b) { b('#8a6a48', 8, 4, 18, 26); b('#f6eccb', 9, 5, 16, 24); b('#d9c594', 9, 26, 16, 3); for (let k = 0; k < 5; k++) b('#7d5232', 12, 9 + k * 3, 10 - k % 2 * 3, 1); b('#c5233a', 19, 23, 4, 4); },
  thu(b) { b('#4a2a78', 6, 8, 22, 18); b('#b07cff', 7, 9, 20, 16); b('#ead6ff', 7, 9, 20, 2); for (let k = 0; k < 9; k++) { b('#7a4cb0', 7 + k, 10 + k, 2, 1); b('#7a4cb0', 25 - k, 10 + k, 2, 1); } b('#ffd84a', 15, 18, 4, 4); },
  loa(b) { b('#474c5e', 6, 12, 8, 10); b('#98a0b2', 7, 13, 4, 8); for (let k = 0; k < 8; k++) b(k > 5 ? '#c5233a' : '#d6d9d8', 14 + k, 12 - k * .8, 1, 10 + k * 1.6); b('#6b4428', 9, 22, 4, 8); b('#ffd84a', 25, 16, 4, 1); b('#ffd84a', 24, 11, 4, 1); b('#ffd84a', 24, 21, 4, 1); },
  rem(b) { b('#2a2430', 3, 4, 28, 3); b('#c4d0d4', 4, 5, 26, 1); b('#2a2430', 5, 7, 24, 23); for (let k = 0; k < 11; k++) b(['#c89c5c', '#e4bf7c', '#fff0c4', '#f4d89c'][k % 4], 6 + k * 2, 8, 2, 21); b('#2a2430', 14, 29, 6, 1); },
  den(b) { b('#2a2430', 15, 2, 4, 5); b('#2a2430', 9, 6, 16, 3); b('#8a5c40', 10, 7, 14, 1); b('#2a2430', 7, 9, 20, 18); b('#ffb45a', 9, 10, 16, 16); b('#ffd27a', 11, 12, 12, 12); b('#fff6d8', 14, 14, 6, 8); b('#2a2430', 16, 10, 1, 16); b('#2a2430', 9, 27, 16, 3); b('#8a5c40', 10, 28, 14, 1); },
  thung(b) { b('#45291b', 5, 8, 24, 20); b('#8a5c35', 6, 9, 22, 18); for (let k = 0; k < 4; k++) b('#b7874f', 7 + k * 5.4, 10, 4, 16); b('#5a3823', 6, 16, 22, 2); b('#98a0b2', 15, 14, 5, 6); b('#ffffff', 10, 21, 2, 2); b('#ffffff', 22, 21, 2, 2); }
};
// The head and shoulders of whoever speaks, 64 x 64. A shadow of somebody is that somebody, dark.
let empty = false;   // the heroes have nothing in their hands just now (explore.js: bare)
const face = (id, hero = 'green') => { const w = WHO[id] || WHO.nhatky; return portrait(w.pic, w.shade, hero); };
function portrait([sheet, kind], shade = false, hero = 'green') {
  if (sheet === 'h' && kind) hero = kind;   // somebody of the story who has a hero's face (the brother and the sister of the opening)
  const key = sheet + kind + (shade ? '*' : '') + (sheet === 'h' ? hero + (empty ? '-' : '') : '');
  if (faces[key]) return faces[key];
  const el = make(64, 64), c = el.getContext('2d'); c.imageSmoothingEnabled = false;
  if (sheet === 'x') { c.save(); c.translate(-2, -2); c.scale(2, 2); (ICONS[kind] || ICONS.giay)((color, x, y, a, b) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); }); c.restore(); return faces[key] = el; }
  let one = null;
  if (sheet === 'h') { one = make(96, 96); window.HeroArt?.drawHeroSprite(one.getContext('2d'), hero, {aimAngle: .9, walk: 0, moving: false, frame: 0, recoil: 0, time: 0, shield: 0, showShadow: false, ringsHeld: 2, footX: 48, footY: 72, scale: 1, bare: empty}); }
  else {
    const [who, sizes] = HOW[sheet] || HOW.f, all = SpriteSheets.manifest.characters[who], info = sizes.map(k => all?.[k]).find(q => q?.rowOrder.includes(kind));
    if (!info || !SpriteSheets.ready(info.file)) return el;
    one = make(info.cellW, info.cellH); one.getContext('2d').drawImage(SpriteSheets.images[info.file], 0, -info.rowOrder.indexOf(kind) * info.cellH);
  }
  const {width: W, height: H} = one, g = one.getContext('2d'), px = g.getImageData(0, 0, W, H).data;
  if (shade) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38, 16, 82, .66)'; g.fillRect(0, 0, W, H); }
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let k = 3; k < px.length; k += 4) if (px[k]) { const x = (k >> 2) % W, y = (k >> 2) / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) return el;
  const people = sheet === 'h' || sheet === 'n' || sheet === 'f' && H < 80, side = people ? 32 : Math.max(x1 - x0, y1 - y0) + 3, mid = (x0 + x1) / 2, k = people ? 2 : Math.min(2, 62 / side), n = Math.ceil(side * k);
  c.drawImage(one, Math.round(mid - side / 2), people ? y0 - 1 : y0 - 1, side, side, Math.round(32 - n / 2), people ? 64 - n : Math.round(62 - n), n, n);
  return faces[key] = el;
}
// The pictures of things held up to the light (saga.js: look), by name: one sheet, one below the other.
const exhibit = name => { if (name.startsWith('doc_')) return paper(name.slice(4)); const drawn = globalThis.Pictures?.[name]; if (drawn) return !SpriteSheets.ready('truyen-tay.png') ? null : faces['vat ' + name] ??= (() => { const el = make(792, 504); drawn(el.getContext('2d')); return el; })(); const all = SpriteSheets.manifest.characters.truyen, q = [all?.anh, all?.giat].find(q => q?.rowOrder.includes(name)), words = all?.chu?.items[name]; if (!q || !SpriteSheets.ready(q.file) || words && !SpriteSheets.ready(all.chu.file)) return null; return faces['vat ' + name] ??= (() => { const z = words ? all.chu.times : 1, el = make(q.cellW * z, q.cellH * z), g = el.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(SpriteSheets.images[q.file], 0, q.rowOrder.indexOf(name) * q.cellH, q.cellW, q.cellH, 0, 0, el.width, el.height); for (const [x, y, w, h, X, Y] of words || []) g.drawImage(SpriteSheets.images[all.chu.file], x, y, w, h, X, Y, w, h); return el; })(); };
// A picture that is not the same when one looks at it a little longer. Nobody says so and there is no sound: one is left to wonder.
const TURNS = {matkinh: 'matkinh2', cotdien: 'cotdien2', duoiban: 'duoiban2'};
// Where nothing may leap at one (prefers-reduced-motion): the last picture that stood still goes on standing there.
const STRIKE = ['lao', 'rung', 'vao', 'lac'], AFTER = {lomat: 'matno', nhai: 'nhai5', nhaigan: 'nhai5'};      // AFTER: what one still sees with one's eyes shut
const STILL = {nhai: 'nhai3', nhaigan: 'nhai2', kinh: 'matkinh'};
// The row of a frame that has to stay in the picture on a low, wide screen (out of 168), and its column (out of 264) where one goes into it.
const EYE = {nhai0: 70, nhai1: 70, nhai2: 74, nhai3: 76, nhai4: 66, nhai5: 74, nhai6: [101, 62], nhai7: [114, 76], kinhxa: [130, 62], kinhxa2: [130, 62], kinh2: 66, kinh3: 60, matkinh: 60, namim3: 82};
// A paper out of a drawer (explore.js: DOCS): written by hand, typed, a page of a ledger, a cutting from a newspaper. What a child
// drew and what somebody photographed are painted pictures like the others.
const NIGHT = '#241d38', LOOKS = {tay: ['#f3e6c6', '#2a3f7a', '#d9c69a'], may: ['#eee8d8', '#2b2530', '#cfc6ae'], so: ['#efe2bc', '#33405c', '#d3bf8c'], bao: ['#e3dcc8', '#1f1a22', '#c2b99e'], be: ['#fdf6e4', '#7a3aa8', '#e0d2ac']};
function paper(id) {
  const D = globalThis.Explore?.DOCS[id]; if (!D) return null; if (D.pic) return exhibit(D.pic); if (faces['giay ' + id]) return faces['giay ' + id];
  const W = 792, H = 504, el = make(W, H), c = el.getContext('2d'), [flat, ink, dark] = LOOKS[D.k] || LOOKS.tay, b = (t, x, y, w, h) => { c.fillStyle = t; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, rnd = k => { const v = Math.sin(k * 91.7 + id.length * 13.1) * 43758.5; return v - Math.floor(v); };
  b(NIGHT, 0, 0, W, H); for (let x = 0; x < W; x += 66) b('#2a2242', x, 0, 33, H);
  const wide = D.k === 'bao' ? 700 : D.k === 'so' ? 680 : 600, x0 = (W - wide) / 2, y0 = 15, high = H - 33;
  c.save(); c.translate(W / 2, H / 2); c.rotate((rnd(3) - .5) * .024); c.translate(-W / 2, -H / 2);
  b('rgba(8, 5, 18, .5)', x0 + 9, y0 + 12, wide, high); b('#14101d', x0 - 6, y0 - 6, wide + 12, high + 12); b(flat, x0, y0, wide, high); b(dark, x0, y0 + high - 9, wide, 9); b('#fffaf0', x0, y0, wide, 3);
  for (let k = 0; k < 46; k++) b(k % 2 ? 'rgba(120, 90, 50, .1)' : 'rgba(255, 255, 255, .3)', x0 + rnd(k) * (wide - 30), y0 + rnd(k + 60) * (high - 9), 9 + rnd(k + 90) * 36, 3);
  for (let k = 0; k < 14; k++) b(NIGHT, x0 + (k % 2 ? wide - 3 : 0), y0 + rnd(k + 7) * high, 3, 6 + rnd(k) * 12);   // its edge is not whole any more
  const fit = (text, size, room, weight = 700, slant = '') => { do c.font = slant + weight + ' ' + size + 'px VN, sans-serif'; while (c.measureText(text).width > room && size-- > 14); return size; };
  const l = D.l || [], top = y0 + (D.k === 'bao' ? 176 : D.k === 'may' ? 148 : 128), step = Math.min(D.k === 'bao' ? 44 : 50, (high - (top - y0) - 30) / Math.max(1, l.length)); c.textBaseline = 'alphabetic';
  if (D.k === 'tay') { for (let y = top + 9; y < y0 + high - 24; y += step) b('#cdd6e0', x0 + 30, y, wide - 60, 2); b('#e59a90', x0 + 66, y0, 3, high - 9); }
  if (D.k === 'so') { for (let y = top + 9; y < y0 + high - 24; y += step) b('#c9b684', x0 + 24, y, wide - 48, 2); for (const x of [96, wide - 126]) { b('#c86a5a', x0 + x, y0 + 84, 3, high - 100); } b('#8a6a48', x0 - 6, y0 - 6, 21, high + 12); for (let k = 0; k < 9; k++) b('#e8d8ac', x0 + 3, y0 + 20 + k * 52, 6, 15); }
  if (D.k === 'may') { b(ink, x0 + 36, y0 + 96, wide - 72, 3); b(ink, x0 + 36, y0 + 102, wide - 72, 1.5); for (const x of [24, wide - 36]) { b('#8d99ae', x0 + x, y0 + 15, 12, 12); b('#f2f6fa', x0 + x, y0 + 15, 6, 6); } }
  if (D.k === 'bao') { b(ink, x0 + 24, y0 + 60, wide - 48, 3); b(ink, x0 + 24, y0 + 66, wide - 48, 1.5); c.fillStyle = ink; c.textAlign = 'center'; fit('TIN TỨC BUỔI SÁNG', 30, wide - 60, 900); c.fillText('TIN TỨC BUỔI SÁNG', W / 2, y0 + 48); b('#8f8874', x0 + wide - 222, top - 24, 192, 150); b('#6a6456', x0 + wide - 222, top + 66, 192, 60); b('#c9c1aa', x0 + wide - 198, top - 6, 48, 9); b('#4a4640', x0 + wide - 180, top + 42, 105, 15); b('#4a4640', x0 + wide - 93, top + 12, 18, 33); for (let k = 0; k < 6; k++) b('#a89f88', x0 + wide - 222, top + 141 + k * 15, 150 + rnd(k) * 42, 5); }
  c.textAlign = D.k === 'may' || D.k === 'bao' ? 'center' : 'left'; c.fillStyle = D.k === 'tay' ? '#8a2f3a' : ink; const left = x0 + (D.k === 'tay' ? 87 : D.k === 'so' ? 114 : D.k === 'bao' ? 30 : 54), room = wide - (left - x0) - (D.k === 'bao' ? 246 : D.k === 'so' ? 140 : 36), T = D.t || '';
  fit(T, D.k === 'bao' ? 50 : 42, D.k === 'so' ? wide - 150 : wide - (D.k === 'tay' ? 123 : 84), 900); c.fillText(T, c.textAlign === 'center' ? W / 2 : left, y0 + (D.k === 'bao' ? 126 : 78));
  c.textAlign = 'left'; c.fillStyle = ink; const tall = Math.min(32, Math.floor(step * .76)); let size = tall; for (const t of l) size = Math.min(size, fit(t, tall, room, 700, D.k === 'tay' ? 'italic ' : '')); c.font = (D.k === 'tay' ? 'italic ' : '') + '700 ' + size + 'px VN, sans-serif';
  l.forEach((t, k) => { const dent = /^ */.exec(t)[0].length * 7, y = top + k * step; c.save(); if (D.k === 'tay') { c.translate(left, y); c.rotate((rnd(k + 20) - .5) * .012); c.translate(-left, -y); } c.fillText(t.trim(), left + dent, y); c.restore(); });
  c.restore(); return faces['giay ' + id] = el;
}
const UI = {
  log: [],   // the last things said, for the notebook (app.js: openBook)
  keep(w, text) { this.log.push({name: w.name, color: w.color, text}); if (this.log.length > 24) this.log.shift(); },
  popped: 0, peeps: '', peepT: 0,
  shown: 0, id: 0, barkId: 0, at: 0, ask: 0, mine: 0,
  // Every frame. sound: to tick while the words come; hero: whose face "Bạn" has.
  // me: which player looks at this screen: what a friend says has the friend's name and face on it.
  sync(s, {dt = 1 / 60, sound = () => {}, hero = 'green', me = 0, pad = false, off = false, press = null, pick = null} = {}) {
    empty = !!globalThis.Explore?.bare(s?.tale); this.teach(off ? '' : Tale.CARDS[s?.tale?.learn?.id]?.btn || '');
    const by = q => { const w = WHO[q.who] || WHO.nhatky, p = w.pic[0] === 'h' && !w.pic[1] && q.i !== undefined && q.i !== me ? s.players[q.i] : null, own = q.who === 'anh' || q.who === 'ut' ? s.players.find(o => !o.bot && o.team === 'hero' && o.tankId === w.pic[1]) : null;   /* brother and sister: whoever is played by a person goes by the name they gave */ return own ? {name: Tale.called(own), color: w.color, face: face(q.who, hero)} : p ? {name: w.shade ? 'Bóng của ' + p.name : p.name, color: w.shade ? w.color : '#9fdcff', face: face(q.who, p.tankId)} : {name: q.who === 'anh' && (s?.tale?.quest === 'nhapmon' || s?.mode === 'camp') ? 'Nam' : w.name, color: w.color, face: w.tells ? null : face(q.who, hero)}; };   /* in the opening he goes by his name */
    this.eyes(s?.tale, dt, me); this.hold(off ? null : s?.tale); this.peep(off ? null : s?.tale, dt, sound); this.heads(off ? null : s, me, sound);
    const v = off || s?.phase === 'end' ? null : s?.tale, box = $('tale'), bark = $('bark'), now = v?.ask || v?.line;
    if (!now) { if (!box.hidden) { box.hidden = true; this.id = 0; } }
    else {
      if (this.id !== now.n) this.open(now, by(now), press, pick);
      const all = now.text.length; if (this.shown < all) { const was = this.shown | 0; this.shown = Math.min(all, this.shown + dt * SPEED * (/[.,!?…:]/.test(now.text[was - 1] || '') ? .22 : 1)); if ((this.shown | 0) !== was) { this.type(now.text); if ((this.shown | 0) % 3 === 0 && now.text[this.shown | 0] !== ' ') sound('noi'); } }
      box.classList.toggle('typed', this.shown >= all);
      // Several people play: how many have read it, who wants what (tale.js counts).
      const heads = box.querySelector('.heard'), of = now.of || 1, got = now.got || 0, mine = this.mine === now.n, say = of < 2 || !mine && !got ? '' : (mine ? 'Chờ mọi người ' : now.options ? 'Đã chọn ' : 'Đã đọc ') + Math.max(got, mine ? 1 : 0) + '/' + of;
      heads.hidden = !say; if (heads.textContent !== say) heads.textContent = say;
      if (now.options && of > 1) box.querySelectorAll('.picks button').forEach((b, k) => { const n = String(now.votes?.[k] || ''); if ((b.dataset.votes || '') !== n) b.dataset.votes = n; });
      const left = box.querySelector('.left'); left.hidden = !now.all; if (now.all) left.style.width = now.left / now.all * 100 + '%';
    }
    const b = v && !v.held ? v.bark : null;
    if (!b) { if (!bark.hidden) { bark.hidden = true; this.barkId = 0; } }
    else if (this.barkId !== b.n) { this.barkId = b.n; const w = by(b); this.keep(w, b.text); bark.querySelector('canvas').hidden = !w.face; if (w.face) show(bark.querySelector('canvas'), w.face); const n = bark.querySelector('b'); bark.classList.toggle('ke', !w.face); n.hidden = !w.name; n.textContent = w.name; n.style.color = w.color; bark.querySelector('span').textContent = b.text; bark.hidden = false; bark.style.animation = 'none'; bark.offsetWidth; bark.style.animation = ''; sound('noi'); }
    bark.classList.toggle('up', !box.hidden);
  },
  // A lesson is on (tale.js: lesson): the button it is about lights up.
  teach(id) { if (this.taught === id) return; if (this.taught) $(this.taught)?.classList.remove('teach'); this.taught = id; if (id) $(id)?.classList.add('teach'); },
  // Eyelids over the picture: everybody's (tale.v.lids), or only those of who has been put to sleep (tale.v.naps).
  eyes(v, dt = 0, me = 0) {
    $('battle').classList.toggle('yen', !!v?.yen);                                                       // no lives, no coins: nobody here fights
    const S = $('skip'); if (S.hidden === !!v?.skip) S.hidden = !v?.skip; if (v?.skip) S.style.setProperty('--p', Math.min(1, v.boqua || 0));   // seen before: held down, the story goes past it (childhood.js)
    const nod = v?.naps?.includes(me); this.nod = Math.max(0, Math.min(1, (this.nod || 0) + (nod ? dt / 0.35 : -dt / 0.9)));
    const box = $('lids'), k = Math.max(v?.lids || 0, v ? this.nod * this.nod * (3 - 2 * this.nod) : 0), on = k > .005; if (box.hidden === on) box.hidden = !on;
    $('battle').classList.toggle('blind', k > .55 || !!v?.scare); if (!on) { this.lid = -1; return; }
    // On the dark: when and where it is now (tale.v.moc), as long as the eyes are shut.
    const moc = $('lids').querySelector('p'), at = k > .8 && v?.moc || null; if (moc.hidden === !!at) moc.hidden = !at; if (at && moc.firstChild.textContent !== at[0]) { moc.firstChild.textContent = at[0]; moc.lastChild.textContent = at[1] || ''; }
    const q = Math.round(k * 90); if (q === this.lid) return; this.lid = q;
    const el = box.querySelector('canvas'), c = el.getContext('2d'), W = el.width, H = el.height, open = 1 - q / 90; c.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x += 2) {
      const u = (x + 1) / W * 2 - 1, g = open * H * .98 * (1 - u * u * .5) - 1; if (g > H / 2 + 6) continue;
      const a = Math.round((H / 2 - g) / 2) * 2, b = Math.round((H / 2 + g * .86) / 2) * 2;
      c.fillStyle = '#07040c'; c.fillRect(x, 0, 2, Math.max(0, a)); c.fillRect(x, b, 2, H - b); if (g <= 0) c.fillRect(x, 0, 2, H);
      else { c.fillStyle = 'rgba(7, 4, 12, .5)'; c.fillRect(x, a, 2, 4); c.fillRect(x, b - 3, 2, 3); c.fillStyle = 'rgba(7, 4, 12, .22)'; c.fillRect(x, a + 4, 2, 5); }
    }
  },
  // What is said over people's heads (tale.js: pop): the notebook keeps it too.
  heads(s, me, sound) {
    for (const q of s?.tale?.pops || []) if (q.n > this.popped) { this.popped = q.n; const p = s.players[q.i]; if (p) this.keep({name: q.i === me ? 'Bạn' : p.name, color: '#9fdcff'}, q.text); sound('noi'); }
  },
  // Something fills the screen. Held as long as the story says: 'lo', the corridor through the hole in the door, and 'namim', what one
  // sees lying on one's back. Everything else is a row of frames (saga.js: SCARES) that every machine plays by itself, with the
  // sounds on the frames they belong to. Who asked for less movement gets the pictures that stay, without the lunge and the shaking.
  peep(v, dt, sound) {
    const el = $('scare'), what = v?.scare || '', rows = Saga.SCARES[what], lying = what.startsWith('namim');
    if (!what || !rows && !exhibit(what === 'lo' ? 'hanhlang' : what)) { if (!el.hidden) el.hidden = true; this.peeps = ''; return; }
    if (this.peeps !== what) { this.peeps = what; this.peepT = 0; this.peepK = -1; this.peepS = ''; this.peepB = 0; }
    this.peepT += dt; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let t = this.peepT, all = t, name = what === 'lo' ? 'hanhlang' : what, how = what === 'lo' ? 'lo' : '', from = 0, to = 0, u = 0;
    if (rows) {
      let k = 0; while (k < rows.length - 1 && t >= rows[k][1]) t -= rows[k++][1];
      while (this.peepK < k) { const q = rows[++this.peepK]; if (q[2]) sound(q[2]); if (q[3] === 'lao') this.peepB = 0; }
      [name, , , how = '', [from, to] = [0, 0]] = rows[k]; u = Math.min(1, t / rows[k][1]); if (calm && name) name = STRIKE.includes(how) && STILL[what] || (rows[k][1] < .3 ? this.peepS : name); if (name) this.peepS = name;
      if (!name && !calm && this.peepB > 0 && t < .6) { name = AFTER[what] || ''; how = 'du'; }
    }
    const W = 264, box = el.parentElement, H = Math.max(110, Math.min(560, Math.round(W * box.clientHeight / Math.max(1, box.clientWidth))));
    if (el.height !== H) el.height = H; el.hidden = false; el.className = $('lids').className = lying ? 'duoi' : '';   // lying down, the eyelids are over it
    const c = el.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#030207'; c.fillRect(0, 0, W, H); const art = name && exhibit(name); if (!art) return;
    // Large enough to fill the screen; what must be seen stays in it, whatever is cut off.
    const cover = Math.max(W / art.width, H / art.height), at = (k, dx = 0, dy = 0) => { const w = Math.round(art.width * cover * k), h = Math.round(art.height * cover * k), [ex, ey] = [EYE[name]].flat().length > 1 ? EYE[name] : [0, EYE[name]], x = ex ? Math.max(W - w, Math.min(0, W / 2 - ex * cover * k)) : (W - w) / 2, y = ey ? Math.max(H - h, Math.min(0, H * .48 - ey * cover * k)) : (H - h) / 2; c.drawImage(art, Math.round(x + dx), Math.round(y + dy), w, h); };
    const edge = (from, tone) => { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * from, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, 'rgba(' + tone + ', 0)'); g.addColorStop(.7, 'rgba(' + tone + ', .45)'); g.addColorStop(1, 'rgba(3, 2, 7, .96)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (how === 'lo') {
      const r = Math.min(W, H) * .43 * (rows ? 1 : Math.min(1, .72 + t * .5)), s = rows ? all + 3 : t, sx = calm ? 0 : Math.sin(s * 1.1) * 3, sy = calm ? 0 : Math.sin(s * 1.7) * 2; c.save(); c.beginPath(); c.arc(W / 2, H / 2, r, 0, Math.PI * 2); c.clip(); at(from && !calm ? from + (to - from) * u * u : 1.06, sx, sy - Math.max(0, 66 - r) * .8); c.restore();   // a low screen: what is at the lower rim is worth more than the ceiling
      for (const [k, a] of [[0, .85], [3, .5], [7, .28], [12, .14]]) { c.strokeStyle = 'rgba(5, 3, 10, ' + a + ')'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H / 2, Math.max(1, r - k), 0, Math.PI * 2); c.stroke(); }
    } else if (lying) {   // on one's back: the room swims slowly, comes apart into two, and gets darker with every heartbeat
      const near = what === 'namim3', go = Math.min(1, near ? .2 : t / 9), sx = calm ? 0 : Math.sin(t * .8) * 5, sy = calm ? 0 : Math.sin(t * .55 + 1) * 3, k = 1.1 + (calm ? 0 : near ? Math.min(.16, t * .022) : Math.sin(t * .4) * .02); at(k, sx, sy);
      if (!calm) { c.globalAlpha = near ? .12 : .18 + .3 * go; at(k + .02 * go, sx + (4 + 9 * go) * Math.sin(t * .9 + .6), sy - 2 * go); c.globalAlpha = 1; }
      const beat = calm ? .5 : Math.pow(Math.max(0, Math.sin(t * 2.99)), 6), g = c.createRadialGradient(W / 2, H * .52, Math.min(W, H) * (.32 - .12 * go), W / 2, H * .52, Math.hypot(W, H) * .56); g.addColorStop(0, 'rgba(10, 6, 24, ' + (.05 + .2 * go) + ')'); g.addColorStop(.6, 'rgba(10, 6, 24, ' + ((near ? .12 : .4) + .25 * go + .12 * beat) + ')'); g.addColorStop(1, 'rgba(5, 3, 14, .96)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (how === 'du') { c.globalAlpha = .2 * (1 - t / .6) ** 2; at(1.14 - t * .05); c.globalAlpha = 1; edge(.3, '3, 2, 7');      // in the dark, for as long as one's eyes keep it
    } else if (how === 'gan') { at(calm ? 1.04 : from + (to - from) * u * u, calm ? 0 : Math.sin(all * 1.3) * 1.2, 0); edge(.46 - (calm ? 0 : .2 * u * (to > 1.12 ? 1 : .5)), '4, 3, 10');      // one's own head goes forward, and there is nothing else in the world
    } else if (how) {     // it comes: large within a tenth of a second, and it does not stand still again
      this.peepB += dt; const b = this.peepB, fall = how === 'vao', hang = how === 'lac', k = calm ? 1.04 : fall ? from + (to - from) * u * u : hang ? 1.1 : how === 'lao' && b < .1 ? .62 + b * 6 : 1.22 - Math.min(.1, Math.max(0, b - .1) * .16), q = calm || hang ? 0 : fall ? 3 : 7 + 9 * Math.max(0, 1 - b * 2.2);
      const sx = hang && !calm ? Math.sin((b - .5) * 4.2) * 8 * Math.max(.3, 1.3 - b) : Math.sin(all * 91) * q, sy = hang && !calm ? Math.min(5, (b - .5) * 7) : Math.sin(all * 73 + 1) * q * .8;
      c.globalAlpha = calm ? Math.min(1, b * 2.5) : 1; at(k, sx, sy); c.globalAlpha = 1;
      // what moves this fast leaves itself behind: towards us, never sideways
      if (!calm && (fall || !hang && b < .5)) for (const [g, a] of fall ? [[1.1, .4], [1.22, .25]] : [[1.07, .3 * (1 - b * 2)], [1.15, .18 * (1 - b * 2)]]) { c.globalAlpha = a; at(k * g, sx, sy); } c.globalAlpha = 1; edge(fall ? .5 : .4, hang ? '4, 3, 10' : '34, 2, 12');
    } else { const s = calm ? 0 : Math.min(.05, t * .05); at(1.02 + s, calm ? 0 : Math.sin(all * 1.3) * 1.6, 0); edge(.46, '4, 3, 10'); }
  },
  // Something held up to the light while one reads what there is to see on it.
  hold(v) {
    const box = $('exhibit'), pic = (v?.ask || v?.line)?.pic || '', art = pic ? exhibit(pic) : null; if (!art) { if (!box.hidden) { box.hidden = true; this.pic = ''; } return; }
    if (this.pic === pic) { if (this.rise) this.rise(); return; }
    // The words that come up from behind: the slip stays where it is, and they grow out of the paper for two seconds.
    this.rise = null; if (pic === 'phieumo' && this.pic === 'phieu') {
      const el = box.querySelector('canvas'), was = exhibit('phieu'); el.width = art.width; el.height = art.height; const t0 = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.pic = pic; box.className = 'hien'; box.hidden = false;
      this.rise = () => { const t = (performance.now() - t0) / 1000, k = Math.max(0, Math.min(1, (t - .35) / 1.9)); show(el, was); const c = el.getContext('2d'); c.globalAlpha = calm ? 1 : k * k * (3 - 2 * k); c.drawImage(art, 0, 0, el.width, el.height); c.globalAlpha = 1; if (k >= 1) this.rise = null; }; this.rise(); return;
    }
    const burns = /^viec[1-3]$/.test(pic) && /^viec/.test(this.pic || ''); this.pic = pic; box.className = /^viec/.test(pic) ? pic + (burns ? ' chay' : '') : '';   // the slip that changes in the hand: it does not come up again, it shakes
    const el = box.querySelector('canvas'); el.width = art.width; el.height = art.height; box.classList.toggle('chu', pic.startsWith('doc_') || !!globalThis.Pictures?.[pic]); show(el, art); box.hidden = false; box.style.animation = 'none'; box.offsetWidth; box.style.animation = '';
    // The lamp fails for a moment, and in the picture somebody has moved.
    const next = TURNS[pic] && exhibit(TURNS[pic]); if (next) { const t0 = performance.now(); this.rise = () => { const t = performance.now() - t0; if (t < 2400) return; const c = el.getContext('2d'); if (t < 2500) { c.fillStyle = 'rgba(3, 2, 7, .8)'; c.fillRect(0, 0, el.width, el.height); } else { show(el, next); this.rise = null; } }; }
  },
  open(q, w, press, pick) {
    const box = $('tale'), key = q.who + w.name, same = !box.hidden && this.who === key;
    this.id = q.n; this.shown = 0; this.who = key; this.keep(w, q.text); this.at = performance.now() + (box.hidden ? 200 : 0);
    const tells = !w.face, pic = box.querySelector('canvas'); box.classList.toggle('ke', tells); pic.hidden = tells; if (!tells) show(pic, w.face); const n = box.querySelector('.name'); n.hidden = tells;   // what is told runs over the picture, without a face, a name or a box
    n.textContent = w.name; n.style.color = w.color;
    box.classList.toggle('live', !!q.all); box.classList.toggle('asking', !!q.options);
    const picks = box.querySelector('.picks'); picks.innerHTML = ''; picks.classList.toggle('dial', !!q.dial); this.wheels = null; if (q.dial) this.lock(picks, q.dial, press, pick);
    else (q.options || []).forEach((o, k) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<kbd>' + (k + 1) + '</kbd><strong></strong><small></small>'; b.querySelector('strong').textContent = o.t; b.querySelector('small').textContent = o.s || ''; press?.(b, () => pick(k)); picks.append(b); });
    box.hidden = false; if (!same) { box.style.animation = 'none'; box.offsetWidth; box.style.animation = ''; }
    this.type(q.text);
  },
  // A lock with number wheels: tap the arrows, or type the number.
  lock(picks, n, press, pick) {
    const W = this.wheels = {at: 0, d: Array(n).fill(0), draw: () => row.querySelectorAll('.wheel').forEach((el, k) => { el.querySelector('output').textContent = W.d[k]; el.classList.toggle('on', k === W.at); }), turn: (k, by) => { W.at = k; W.d[k] = (W.d[k] + by + 10) % 10; W.draw(); }, value: () => +W.d.join('')};
    const row = document.createElement('div'); row.className = 'wheels';
    for (let k = 0; k < n; k++) { const el = document.createElement('div'); el.className = 'wheel'; el.innerHTML = '<button type="button" aria-label="Lên">▲</button><output>0</output><button type="button" aria-label="Xuống">▼</button>'; const [up, down] = el.querySelectorAll('button'); press?.(up, () => W.turn(k, 1)); press?.(down, () => W.turn(k, -1)); row.append(el); }
    const ops = document.createElement('div'); ops.className = 'ops'; for (const [t, go] of [['Thử số này', () => pick(1 + W.value())], ['Thôi', () => pick(0)]]) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<strong></strong>'; b.firstChild.textContent = t; press?.(b, go); ops.append(b); }
    picks.append(row, ops); W.draw();
  },
  // Keys at such a lock. True: it was one of them.
  dialKey(e, pick) {
    const W = this.wheels, d = /^(?:Digit|Numpad)(\d)$/.exec(e.code); if (!W) return false;
    if (d) { W.d[W.at] = +d[1]; W.at = Math.min(W.d.length - 1, W.at + 1); W.draw(); }
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'Backspace') { W.at = Math.max(0, W.at - 1); W.draw(); } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { W.at = Math.min(W.d.length - 1, W.at + 1); W.draw(); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') W.turn(W.at, 1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') W.turn(W.at, -1);
    else if (['Enter', 'NumpadEnter', 'KeyE'].includes(e.code)) { if (!e.repeat) pick(1 + W.value()); } else if (e.code === 'KeyQ') { if (!e.repeat) pick(0); } else return false;
    return true;
  },
  type(text) { const p = $('tale').querySelector('p'), k = this.shown | 0; p.children[0].textContent = text.slice(0, k); p.children[1].textContent = text.slice(k); },
  // E, Space, a tap: the first finishes the sentence, the next goes on. k: which answer.
  go(tale, k = -1) {
    const v = tale?.v, now = v?.ask || v?.line; if (!now) return false;
    if (performance.now() - this.at < 160) return true;   // the press that ended the fight is not an answer
    if (this.id === now.n && this.shown < now.text.length && (k < 0 || !v.ask)) { this.at = performance.now(); this.shown = now.text.length; this.type(now.text); return true; }
    if (v.ask) { if (k < 0 && (v.ask.dial || v.ask.options.length > 1)) return true; k = Math.max(0, k); }
    this.mine = now.n; tale.next(k); return true;
  },
  clear() { $('tale').hidden = $('bark').hidden = $('lids').hidden = $('exhibit').hidden = $('scare').hidden = true; this.pic = this.peeps = ''; this.rise = null; this.popped = 0; this.lid = -1; $('battle').classList.remove('blind'); this.id = this.barkId = this.mine = 0; },

  // The light of the gate: rings of its colour grow over the picture, then `then` runs, then they open again.
  warp(hues, then, calm = matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const el = $('warp'), c = el.getContext('2d'), W = el.width, H = el.height, far = Math.hypot(W, H) / 2 + 6, t0 = performance.now(); let done = false;
    el.hidden = false;
    const draw = now => {
      const t = (now - t0) / 1000, k = Math.min(1, t / .55), out = Math.max(0, (t - .72) / .5);
      c.clearRect(0, 0, W, H);
      if (calm) { c.globalAlpha = Math.max(0, out ? 1 - out : k); c.fillStyle = hues[0]; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      else for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
        const dx = x - W / 2, dy = (y - H / 2) * 1.2, d = Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 5 + t * 9) * 4;
        if (d > far * k * k * 1.12 || d < far * out * out * 1.12) continue;
        c.fillStyle = hues[((d / 9 - t * 9) % 4 + 4) % 4 | 0]; c.fillRect(x, y, 2, 2);
      }
      if (!done && t > .6) { done = true; then(); }
      if (out < 1) requestAnimationFrame(draw); else el.hidden = true;
    };
    requestAnimationFrame(draw);
  }
};
const show = (el, art) => { const c = el.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, el.width, el.height); c.drawImage(art, 0, 0, el.width, el.height); };
globalThis.TaleUI = Object.assign(UI, {face, portrait, show, exhibit, paper});
})();
