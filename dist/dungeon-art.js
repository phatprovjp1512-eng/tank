// Drawing for Hầm Ngục (state.plan, see dungeon.js): monsters, gates, crates, spikes, warnings on
// the ground, shots of monsters, the shop, the stairs, the light and the map of rooms. The ground
// and the walls come from scenery.js, the heroes from Arena#tank. Everything here is part of
// Arena (render.js) and only reads the state.
//
// What tells what: anything that is about to hurt is red and orange and fills up until it lands;
// shots of monsters have a dark rim and a pale heart; gold is always something to pick up.
// Bosses' stance, hints, event rooms, pack leaders and what talents look like are in boss-art.js.
(() => {
'use strict';
const T = 64, TAU = Math.PI * 2, INK = '#14101d', {ACT, MOBS} = Dungeon;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const canvas = (w, h, paint) => {
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  const c = el.getContext('2d');
  c.imageSmoothingEnabled = false;
  paint(c, (color, x, y, bw, bh) => { c.fillStyle = color; c.fillRect(x, y, bw, bh); });
  return el;
};
const made = new Map();
const once = (key, make) => { let v = made.get(key); if (!v) made.set(key, v = make()); return v; };

const WOOD = ['#b7874f', '#6b4428', '#dcb277'];
// Bits that fly off a monster when it is hit or falls.
const BITS = {
  nhot: ['#7fc75c', '#c0e97c', '#2a7658'], nhotcon: ['#7fc75c', '#c0e97c'], vua: ['#6ef264', '#d0ff8c', '#238a56'],
  cung: ['#fcf6e0', '#c2b09c', '#e4c176'], huc: ['#d46f39', '#712b24', '#f3a85c'], doi: ['#906fb1', '#483366'],
  nam: ['#ab77d8', '#eddebe', '#7f4eba'], me: ['#ab77d8', '#eddebe', '#7f4eba'], nhen: ['#947680', '#4a3949'], giap: ['#6f7fa6', '#c6dae6'],
  no: ['#f6a53c', '#ffdf80', '#ab3e17'], uop: ['#decda8', '#8c7a69'], giao: ['#d2905e', '#86452f'], truong: ['#d2905e', '#b93636', '#f7d76d'],
  hung: ['#8fca6f', '#f7d76d'], tuong: ['#a7abb2', '#575a6e'], o: ['#a7abb2', '#575a6e'], cai: ['#98a0b2', '#d39069'],
  cua: ['#a1f0f7', '#ec8d57', '#c5524a'], tuongquan: ['#e5d8bc', '#b93636', '#f7d76d'],
  lo: ['#98a0b2', '#ee6a1c', '#ffae34'], nhenchua: ['#c4566a', '#f7d76d', '#4a3949'], nghe: ['#6cbf98', '#f7d76d', '#d6d9d8'],
  moc: ['#ffffff', '#d3d0de', '#aeaac2'], ruong: ['#b7874f', '#f7d76d', '#df5e45'],
  // The people of the trips (trek.js).
  nhotto: ['#7fc75c', '#c0e97c', '#2a7658'], hucchua: ['#d46f39', '#712b24', '#f3a85c'], haitac: ['#eef0f4', '#44588e', '#d0443c'], haisung: ['#44588e', '#dda83b', '#eef0f4'], haipao: ['#d0443c', '#c98656', '#44588e'],
  cuop: ['#63985a', '#d0443c', '#e4c176'], cuopna: ['#63985a', '#7d5232', '#e4c176'], thobat: ['#f0bc40', '#8c5e49', '#9fe86a'], linh: ['#4f85c4', '#d0443c', '#e4c176'], noc: ['#b0384a', '#eef0f4', '#f7d76d'], phonhi: ['#44588e', '#d0443c', '#eef0f4'],
  bong: ['#c08bff', '#5b3a8f', '#efe0ff'], bongchu: ['#c08bff', '#5b3a8f', '#efe0ff']
};
// The other look of a boss: mouth open, red hot, shell gone, hanging, on guard, turned to stone.
const OTHER = {vua: 'vuaha', lo: 'lonong', cua: 'cuatran', nhenchua: 'nhentreo', tuongquan: 'tuongthu', nghe: 'ngheda'};

// ---- Sheets of monsters --------------------------------------------------------------------------
// Each sheet also as an all-white and an all-red copy, for the flash of a hit and of a wind-up.
// Some are another one, larger; the captain of the pirates is already as large as he should be.
const ALIKE = {nhotto: ['nhot', 1.6], hucchua: ['huc', 1.7], bong: ['haitac', 1], bongchu: ['haitac', 1], noc: ['noc', .76]};
function sheetOf(name) {
  const [kind, zoom] = ALIKE[name] || [name, 1], cast = window.SpriteSheets?.manifest.characters;
  let info = null;
  for (const [who, sizes] of [['quai', ['nho', 'lon', 'trum', 'trumhai']], ['chuyen', ['giac', 'dau']]]) for (const k of sizes) if (!info && cast?.[who]?.[k]?.rowOrder.includes(kind)) info = cast[who][k];
  if (!info || !SpriteSheets.ready(info.file)) return null;
  const size = info.file, sheet = once('sheet ' + size, () => {
    const img = SpriteSheets.images[info.file], tint = color => canvas(img.naturalWidth, img.naturalHeight, c => {
      c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, img.naturalWidth, img.naturalHeight);
    });
    return {img, white: tint('#ffffff'), red: tint('#ff4a3a'), tint: color => once('sheet ' + size + color, () => tint(color)), info};
  });
  const row = info.rowOrder.indexOf(kind);
  if (row < 0) return null;
  // The highest drawn row of the first picture: where the health bar goes.
  const top = once('top ' + kind, () => {
    const el = canvas(info.cellW, info.cellH, c => c.drawImage(sheet.img, 0, -row * info.cellH)), px = el.getContext('2d').getImageData(0, 0, info.cellW, info.cellH).data;
    for (let i = 3; i < px.length; i += 4) if (px[i]) return {y: info.anchor[1] - Math.floor(i / 4 / info.cellW)};
    return {y: 40};
  }).y;
  return {...sheet, row, top: top * zoom, zoom};
}

// ---- Small pictures drawn once --------------------------------------------------------------------
const crate = theme => once('crate ' + theme, () => canvas(56, 64, (c, box) => {
  box('rgba(8,6,16,.42)', 8, 50, 48, 10);
  if (theme === 'langmo') {
    // A big clay jar.
    const rows = [[18, 20], [16, 24], [18, 20], [12, 32], [8, 40], [6, 44], [6, 44], [6, 44], [7, 42], [9, 38], [12, 32], [15, 26]];
    rows.forEach(([x, w], k) => { box(INK, x - 1, 10 + k * 4, w + 2, 5); });
    rows.forEach(([x, w], k) => {
      const y = 11 + k * 4;
      box('#86452f', x, y, w, 4); box('#d2905e', x + 1, y, Math.round(w * .55), 4); box('#efbf8d', x + 3, y, Math.round(w * .2), 4); box('#582a2c', x + w - 4, y, 4, 4);
    });
    box('#582a2c', 19, 12, 18, 3);
    for (let x = 7; x < 49; x += 6) { box('#3a4d78', x, 32, 3, 3); box('#3a4d78', x + 3, 35, 3, 3); }
    return;
  }
  // A wooden crate: the lid seen from above, the front below it.
  box(INK, 5, 6, 46, 50);
  box('#6b4428', 6, 7, 44, 18); box('#916339', 6, 7, 44, 2);
  for (let k = 0; k < 4; k++) { box('#b7874f', 8 + k * 11, 10, 9, 13); box('#dcb277', 8 + k * 11, 10, 9, 1); box('#7a4e2c', 8 + k * 11, 21, 9, 2); }
  box('#45291b', 6, 25, 44, 2);
  box('#6b4428', 6, 27, 44, 28); box('#916339', 11, 31, 34, 19);
  for (let k = 0; k < 3; k++) box('#7a4e2c', 11, 36 + k * 6, 34, 1);
  for (let k = 0; k < 19; k++) { box('#b7874f', 11 + Math.round(k * 1.6), 31 + k, 5, 1); box('#45291b', 11 + Math.round(k * 1.6) + 5, 31 + k, 1, 1); }
  box('#b7874f', 6, 27, 44, 4); box('#dcb277', 6, 27, 44, 1); box('#916339', 6, 51, 44, 4); box('#45291b', 6, 54, 44, 1);
  box('#b7874f', 6, 27, 5, 28); box('#7a4e2c', 45, 27, 5, 28);
  for (const [x, y] of [[8, 29], [47, 29], [8, 51], [47, 51]]) { box('#e9d8b0', x, y, 1, 1); box('#45291b', x, y + 1, 1, 1); }
}));
const barrel = () => once('barrel', () => canvas(48, 60, (c, box) => {
  box('rgba(8,6,16,.42)', 8, 47, 40, 9);
  const wide = [28, 32, 34, 36, 36, 36, 36, 34, 32, 28];
  wide.forEach((w, k) => box(INK, 23 - w / 2, 10 + k * 4, w + 2, 5));
  wide.forEach((w, k) => {
    const x = 24 - w / 2, y = 11 + k * 4;
    box('#841e2d', x, y, w, 4); box('#b93636', x + 1, y, Math.round(w * .66), 4); box('#df5e45', x + 3, y, Math.round(w * .28), 4); box('#f79f70', x + 5, y, 2, 4);
  });
  box('#501325', 10, 11, 28, 6); box('#841e2d', 12, 12, 24, 4); box('#f79f70', 12, 12, 10, 1);
  for (const y of [21, 41]) { box('#253149', 7, y, 34, 4); box('#88a4bf', 7, y, 20, 1); box('#5e789a', 9, y + 1, 14, 2); }
  // A flame: this one blows up.
  box('#ffcf5a', 21, 28, 7, 9); box('#ffcf5a', 23, 25, 3, 4); box('#ffffff', 23, 32, 3, 4); box('#f6a53c', 20, 31, 2, 5); box('#f6a53c', 27, 31, 2, 5);
}));
const spikes = phase => once('spikes ' + phase, () => canvas(64, 64, (c, box) => {
  box('rgba(10,8,18,.5)', 3, 3, 58, 58); box('#2b2d3d', 5, 5, 54, 54); box('#474c5e', 5, 5, 54, 2); box('#474c5e', 5, 5, 2, 54); box('#14141f', 5, 57, 54, 2);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const x = 14 + i * 18, y = 17 + j * 17;
    box('#0b0a14', x - 5, y - 2, 10, 6); box('#14141f', x - 4, y + 3, 8, 1);
    const h = phase === 2 ? 17 : phase === 1 ? 5 : 0;
    for (let k = 0; k < h; k++) {
      const w = Math.max(1, Math.round((k + 1) / h * 7)), top = y + 2 - h + k;
      box(INK, x - w / 2 - 1, top, w + 2, 1); box('#6a7184', x - w / 2, top, w, 1); box('#d0d8e2', x - w / 2, top, Math.max(1, w * .4), 1);
    }
    if (h) box(phase === 1 ? '#ff8a5a' : '#ffffff', x - 1, y + 1 - h, 1, 2);
  }
}));
// One shot of a monster; drawn pointing right. High-contrast Soul Knight pixel readability.
const foeShot = (style, r) => once(style + r, () => {
  const s = 2 * r + 16, m = s / 2;
  return canvas(s + 26, s, (c, box) => {
    const x = m + 13, disc = (color, rad, dx = 0, dy = 0) => {
      c.fillStyle = color;
      for (let y = -Math.ceil(rad); y <= rad; y++) { const w = Math.sqrt(Math.max(0, rad * rad - y * y)); if (w > .4) c.fillRect(Math.round(x + dx - w), Math.round(m + dy + y), Math.max(1, Math.round(w * 2)), 1); }
    };
    if (style === 'ten' || style === 'giao') {
      const long = style === 'giao' ? 16 : 11;
      box(INK, x - long - 2, m - 3, long * 2 + 6, 6);
      box(style === 'giao' ? '#d98f32' : '#ffb27a', x - long, m - 1, long * 2 - 4, 2);
      if (style === 'giao') box('#ffe69a', x - long + 2, m - 1, long * 2 - 8, 1);
      box(INK, x + long - 8, m - 6, 10, 12);
      box(style === 'giao' ? '#ffcf5a' : '#ffe6d0', x + long - 7, m - 4, 6, 8);
      box('#ffffff', x + long - 6, m - 2, 8, 4);
      box('#ffffff', x + long, m - 1, 4, 2);
      box('#d6363c', x - long - 1, m - 3, 6, 6); box('#ff8a6a', x - long, m - 2, 4, 4); box('#fff0d8', x - long, m - 1, 2, 2);
      return;
    }
    if (style === 'xuong') {
      box(INK, x - 9, m - 3, 18, 6); disc(INK, 4.6, -7, -3); disc(INK, 4.6, -7, 3); disc(INK, 4.6, 7, -3); disc(INK, 4.6, 7, 3);
      box('#fff6dc', x - 7, m - 2, 14, 4); disc('#fff6dc', 3.4, -7, -3); disc('#fff6dc', 3.4, -7, 3); disc('#fff6dc', 3.4, 7, -3); disc('#fff6dc', 3.4, 7, 3);
      box('#ffcf6a', x - 5, m - 2, 10, 1); box('#d8785c', x - 5, m + 1, 10, 1);
      return;
    }
    if (style === 'manh') {
      for (let k = -r - 4; k <= r + 6; k++) { const w = k < 0 ? (k + r + 5) * .92 : (r + 7 - k) * .72; box(INK, x + k, m - w - 1, 1, 2 * w + 2); }
      for (let k = -r - 3; k <= r + 5; k++) { const w = k < 0 ? (k + r + 4) * .92 : (r + 6 - k) * .72; box('#2784b7', x + k, m - w, 1, 2 * w); box('#78e8ff', x + k, m - w, 1, Math.ceil(w * 1.15)); box('#ffffff', x + k, m - Math.ceil(w * .45), 1, Math.max(1, Math.ceil(w * .5))); }
      return;
    }
    const [rim, body, core] = {nhot: ['#1f6848', '#8af25c', '#f8ffd8'], bao: ['#573697', '#d08cff', '#fff0ff'], to: ['#483652', '#e8dff2', '#ffffff'], bong: ['#184b7d', '#6fd6ee', '#eeffff'], lua: ['#9c281c', '#ff8624', '#fff6bc']}[style] || ['#841e2d', '#ff8a5a', '#fff2d0'];
    if (style === 'lua') {
      // Crisp trailing pixel flame tongue behind fireballs
      box(INK, x - r - 10, m - 4, 12, 8);
      box('#d9461e', x - r - 9, m - 3, 10, 6);
      box('#ffb83c', x - r - 6, m - 2, 7, 4);
      box('#fff6bc', x - r - 3, m - 1, 4, 2);
    } else if (style === 'nhot') {
      box(INK, x - r - 7, m - 3, 8, 6);
      box('#2a7658', x - r - 6, m - 2, 7, 4);
      box('#8af25c', x - r - 4, m - 1, 5, 2);
    }
    disc(INK, r + 2.6); disc(rim, r + 1.3); disc(body, r);
    if (style === 'bong') {
      disc('#2784b7', r - 2.2); disc('#52c2e2', r - 3.4, -1, -1);
      disc('#ffffff', Math.max(2.4, r * .28), -r * .38, -r * .38);
      box('#d8faff', x + r * .25, m + r * .36, 3, 2);
    } else {
      disc(core, r * .58, -r * .14, -r * .16);
      box('#ffffff', x - Math.round(r * .35), m - Math.round(r * .35), 2, 2);
    }
    if (style === 'to') {
      c.fillStyle = '#786688';
      for (let k = -r + 1; k < r; k += 3) { c.fillRect(x + k, m - 1, 1, 2); c.fillRect(x - 1, m + k, 2, 1); }
      box('#ffffff', x - 1, m - 1, 2, 2);
    }
  });
});
const coin = frame => once('coin' + frame, () => canvas(14, 14, (c, box) => {
  const w = [10, 6, 2, 6][frame], x = 7 - w / 2;
  box(INK, x - 1, 1, w + 2, 12); box(INK, x - 2, 3, w + 4, 8);
  box('#dda83b', x, 2, w, 10); box('#dda83b', x - 1, 4, w + 2, 6); box('#f7d76d', x, 2, Math.max(1, w - 2), 8); box('#fff4b8', x + 1, 3, Math.max(1, w / 3), 3);
  if (w > 5) box('#af7625', x + w / 2 - 1, 4, 2, 6);
}));
// What the shop sells, 26 px.
const good = id => once('good ' + id, () => canvas(32, 32, (c, box) => {
  if (id === 'thuoc') { box(INK, 4, 12, 24, 15); box(INK, 2, 14, 28, 5); box('#474c5e', 5, 13, 22, 13); box('#98a0b2', 6, 14, 8, 9); box('#6a7184', 3, 15, 26, 3); box('#ec8d57', 7, 10, 18, 4); box('#ffcf8f', 9, 10, 6, 2); for (const [x, y] of [[11, 3], [16, 1], [21, 4]]) { box('#e8f4ff', x, y, 2, 3); box('#e8f4ff', x + 1, y + 3, 2, 3); } }
  if (id === 'ao') { box(INK, 6, 5, 20, 23); box(INK, 3, 6, 26, 9); box('#5e789a', 7, 6, 18, 21); box('#5e789a', 4, 7, 24, 7); box('#c6dae6', 8, 7, 7, 14); box('#3e5172', 19, 8, 6, 19); box(INK, 13, 4, 6, 5); box('#f7d76d', 14, 14, 4, 4); box('#253149', 7, 21, 18, 2); }
  if (id === 'com') { box(INK, 9, 5, 14, 4); box(INK, 6, 8, 20, 6); box(INK, 4, 13, 24, 14); box('#ffffff', 10, 6, 12, 4); box('#ffffff', 7, 9, 18, 6); box('#f0ead6', 5, 14, 22, 12); box('#d6cdb8', 21, 12, 5, 13); box('#1d3a2a', 11, 17, 10, 9); box('#2f5a3e', 12, 17, 4, 8); }
  if (id === 'tai') { box(INK, 5, 5, 22, 23); box('#b93636', 6, 6, 20, 20); box('#df5e45', 7, 7, 4, 18); box('#fcf6e0', 8, 25, 18, 2); box('#f7d76d', 14, 11, 8, 8); box('#b93636', 16, 13, 4, 4); box('#fff4b8', 17, 9, 2, 12); box('#fff4b8', 12, 14, 12, 2); }
  if (id === 'hop') { box(INK, 4, 11, 24, 18); box('#573697', 5, 12, 22, 16); box('#7f4eba', 5, 12, 22, 12); box('#ab77d8', 5, 12, 22, 2); box(INK, 2, 6, 28, 8); box('#7f4eba', 3, 7, 26, 6); box('#ab77d8', 3, 7, 26, 2); box('#dda83b', 14, 7, 4, 21); box('#fff4b8', 14, 7, 1, 21); box(INK, 8, 1, 7, 6); box('#dda83b', 9, 2, 5, 4); box(INK, 17, 1, 7, 6); box('#dda83b', 18, 2, 5, 4); box(INK, 14, 3, 4, 4); box('#f7d76d', 15, 4, 2, 3); box('#fff4b8', 7, 16, 4, 2); box('#fff4b8', 10, 17, 2, 3); box('#fff4b8', 8, 20, 2, 2); box('#fff4b8', 8, 24, 2, 2); }
  if (id === 'co') { box(INK, 7, 3, 5, 27); box('#b7874f', 8, 4, 3, 25); box(INK, 11, 4, 18, 15); box('#5fd35a', 12, 5, 16, 13); box('#a9f59a', 12, 5, 16, 3); box('#2f8a4a', 12, 15, 16, 3); box('#ffffff', 17, 8, 5, 5); }
}));
const skull = [' ### ', '#####', '# # #', '#####', ' # # '], crown = ['#  #  #', '## # ##', '#######', '#######'];
const glyph = (c, rows, x, y, color, k = 1) => { c.fillStyle = color; rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') c.fillRect(x + (i - row.length / 2) * k, y + (j - rows.length / 2) * k, k, k); }); };
const ICON = {
  boss: (c, x, y, k) => glyph(c, crown, x, y, '#ffcf40', k), elite: (c, x, y, k) => glyph(c, skull, x, y, '#ff8a5a', k), trial: (c, x, y, k) => glyph(c, ['##', '##', '##', '  ', '##'], x, y, '#ff6fb6', k),
  event: (c, x, y, k) => glyph(c, [' ### ', '#   #', '  ## ', '     ', '  #  '], x, y, '#8df2ff', k),
  shop: (c, x, y, k) => glyph(c, [' ### ', '## ##', '# # #', '## ##', ' ### '], x, y, '#ffe27a', k), chest: (c, x, y, k) => glyph(c, ['#####', '# # #', '#####', '#####'], x, y, '#ffcf40', k)
};
// Icons of the talents, 11 x 11 (letters: see PAINT); a dark rim is added round them.
const PAINT = {k: INK, w: '#ffffff', r: '#df5e45', R: '#93263a', g: '#f7d76d', G: '#af7625', b: '#52c2e2', B: '#2a5f9e', s: '#c6dae6', S: '#5e789a', n: '#7fc75c', N: '#2a7658', t: '#eebc90', T: '#af674b', o: '#f6a53c', h: '#b7874f', H: '#6b4428'};
const TALENT_ART = {
  manh: ['...........', '..tt.tt.tt.', '.tttttttttt', '.tTttTttTtt', '.tttttttttt', '.tttTTTTttt', '.tttttttttT', '..tttttttT.', '...ttttTT..', '...rrrrrr..', '...rRRRRr..'],
  nhanh: ['......ggg..', '.....ggg...', '....ggg....', '...ggg.....', '..gggggg...', '....ggg....', '...ggg.....', '..ggg......', '..gg.......', '.gg........', '.g.........'],
  mau: ['...........', '..rr...rr..', '.rwrr.rrrr.', '.rwrrrrrrr.', '.rrrrwrrrR.', '.rrrwwwrrR.', '..rrrwrrR..', '...rrrrR...', '....rrR....', '.....R.....', '...........'],
  giap: ['...........', '.ss.....sS.', '.sss...ssS.', '.sssssssSS.', '..ssgggSS..', '..sssgsSS..', '..ssssSSS..', '..ssssSSS..', '..SSSSSSS..', '..SkSkSkS..', '...........'],
  chay: ['...hhhh....', '...hhhH....', '...hhhH....', '...hhhH....', '...hhhH....', '.w.hhhhh...', '...hhhhhhh.', 'ww.hhhhhhhH', '...HHHHHHHH', '.w.kkkkkkkk', '...........'],
  chieu: ['...ggggg...', '..gwwgggg..', '..gwggggg..', '..ggggggG..', '..ggggggG..', '...ggggG...', '....ggG....', '....sss....', '....SSS....', '....sss....', '.....S.....'],
  hut: ['.ssssssss..', '.sssssssss.', '.sssskssss.', '.sssssssss.', '.wwwwwwwww.', '.......hh..', '.......hH..', '.......hH..', '.......hH..', '.......hH..', '...........'],
  chi: ['...........', '...wwwww...', '..wwwwwww..', '.wwwbbbwww.', '.wwbbkbbww.', '.wwbkkkbww.', '.wwbbkbbww.', '.wwwbbbwww.', '..wwwwwww..', '...wwwww...', '...........'],
  no: ['.......o.g.', '......h.o..', '.....h..g..', '....hh.....', '...SSSS....', '..SsSSSS...', '.SsSSSSSB..', '.SSSSSSSB..', '.SSSSSSBB..', '..SSSSBB...', '...BBBB....'],
  gai: ['.....n.....', '.n...n...n.', '..n.nnn.n..', '...nnnnn...', '..nnwnnnN..', 'nnnwnnnnNNN', '..nnnnnNN..', '...nnnNN...', '..n.nNN.N..', '.n...N...N.', '.....N.....'],
  doc: ['.....n.....', '.....n.....', '....nnn....', '....nnn....', '...nnnnn...', '..nwnnnnn..', '..nwnnnnN..', '..nnnnnNN..', '..nnnnnNN..', '...nnNNN...', '....NNN....'],
  nang: ['...........', '.sssssssss.', '.ssssssssS.', '.ssssssssS.', '.SSSSSSSSS.', '....hhH....', '....hhH....', '....hhH....', '....hhH....', '....hhH....', '...........'],
  xu: ['...hhhhh...', '....rrr....', '...hhhhH...', '..hhhghhH..', '.hhhgggHHH.', '.hhhghhhHH.', '.hhhgggHHH.', '.hhhhhgHHH.', '.hhhgggHHH.', '..hhhgHHH..', '...HHHHH...'],
  phi: ['.........ww', '........wws', '.......wws.', '......wws..', '.....wws...', '.g..wws....', '.gGwws.....', '..gGs......', '..hgGg.....', '.hH.gg.....', 'hH.........'],
  lai: ['.....n.....', '....nnn....', '...nnnnn...', '..nnnnnnn..', '....nnN....', '....nnN....', '....nnN....', '...........', '.tttttttTT.', '.wwwwrwwww.', '.tttttttTT.'],
  khien: ['.HHHHHHHHH.', '.HhhghhhhH.', '.HhhghhhhH.', '.HggggggGH.', '.HhhghhhhH.', '.HhhghhhhH.', '.HhhghhhhH.', '..HhghhhH..', '..HhghhH...', '...HghH....', '....HH.....'],
  bi: ['...bbbb....', '.bb....bb..', 'b........b.', 'b..SSSS..b.', '..SsSSSS...', '..SsSSSB...', '..SSSSSB...', 'b..SSBB..b.', 'b........b.', '.bb....bb..', '...bbbb....'],
  lieu: ['.....r.....', '....rr.....', '....rrr.r..', '..r.rrrr...', '..rrrorrr..', '.rrrooorrr.', '.rrooooorr.', '.rroggoorr.', '..rogggor..', '...rggor...', '....rrr....'],
  ne: ['...........', '.b...bb....', '.bb...bb...', '..bb...bb..', '...bb...bb.', '....bb...bb', '...bb...bb.', '..bb...bb..', '.bb...bb...', '.b...bb....', '...........'],
  cuu: ['...........', '..tt...tt..', '.tttt.tttt.', '.tttt.tttt.', '..tt...tt..', '.bbbb.nnnn.', 'bbbrrbrrnnn', 'bbrrrrrrrnn', 'bbbrrrrrnnn', 'bbbbrrrnnnn', '.bbb.r.nnn.']
};
Arena.TALENT_ART = TALENT_ART;
Object.assign(PAINT, {p: '#ab77d8', P: '#573697'});
const talentCanvas = id => once('talent ' + id, () => canvas(13, 13, (c, box) => {
  const rows = TALENT_ART[id] || TALENT_ART.chi, at = (x, y) => rows[y]?.[x] && rows[y][x] !== '.';
  for (let y = -1; y < 12; y++) for (let x = -1; x < 12; x++) if (at(x, y)) box(PAINT[rows[y][x]], x + 1, y + 1, 1, 1); else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) box(INK, x + 1, y + 1, 1, 1);
}));
Arena.talentIcon = id => once('talent url ' + id, () => talentCanvas(id).toDataURL());
Arena.dungeonKit = {canvas, once, sheetOf, glyph, crown, crate, talentCanvas, coin, BITS, OTHER, INK, T, TAU, clamp};
const COLD = {rim: '#7c1f2e', line: '#ff6a4a', fill: '255, 74, 58'};
const BOSS_SCALE = 1.62;

Object.assign(Arena.prototype, {
  // A new floor: nothing lit yet, gates as they are.
  dungeonStart(s) {
    this.lit = s.plan.rooms.map((_, n) => n ? 0 : 1);
    this.gate = s.plan.doors.map((_, k) => s.dg.shut[k] === '1' ? 1 : 0);
    this.dgTime = s.time; this.clearText = 0; this.dying = null; this.bossRings = []; this._bossGamStage = 1;
  },
  spawnBossRing(x, y, maxR, col1, col2 = '#ffffff') {
    if (this.reduced) return;
    (this.bossRings ??= []).push({x, y, maxR, col1, col2, t: 0, d: .38});
  },

  // ---- The camera: further out than in the other modes, more so against a boss, and it leans toward
  // what you are fighting so the danger is in the picture. The two go together: closer without the
  // longer lean puts one warning in four outside the picture instead of one in five.
  dungeonZoom(s) {
    const boss = s.dg.boss >= 0 && s.players[s.dg.boss]?.alive;
    return (this.pad ? boss ? .98 : 1.18 : boss ? .96 : 1.22) * this.near;   // wider Soul Knight framing for towering bosses
  },
  dungeonFocus(s, target) {
    const chief = s.players.find(p => p.alive && p.tankId === 'mob' && MOBS[p.kind]?.big);
    let x = 0, y = 0, n = 0;
    if (s.dg.intro && chief) return {x: chief.x, y: chief.y + 50};
    if (chief) { x = chief.x - target.x; y = chief.y - target.y; n = 1; } else for (const p of s.players) if (p.alive && p.tankId === 'mob' && Math.hypot(p.x - target.x, p.y - target.y) < 620) { x += p.x - target.x; y += p.y - target.y; n++; }
    if (!n) return target;
    // You stay well inside the picture, clear of the thumbs and the cards.
    const Z = this.dungeonZoom(s), far = [this.W / Z * (chief ? .28 : .26), this.H / Z * (chief ? .26 : .25)];
    return {x: target.x + clamp(x / n * .62, -far[0], far[0]), y: target.y + clamp(y / n * .7, -far[1], far[1])};
  },

  // ---- Flat on the ground: spikes, stairs, puddles, warnings ---------------------------------------
  dungeonGround(s, t, dt, inView) {
    const c = this.ctx, dg = s.dg;
    this.dgTime += dt;
    if (Math.abs(this.dgTime - s.time) > .12) this.dgTime = s.time;
    const phase = Dungeon.spikePhase(this.dgTime);
    this.roomFloors(s, t, inView);
    for (const [x, y] of s.plan.spikes) if (inView(x * T + 32, y * T + 32, 40)) c.drawImage(spikes(phase), x * T, y * T);
    if (dg.stairs) this.dungeonStairs(dg.stairs, t);
    for (const m of s.marks) if (inView(m.x, m.y, 620)) this.dungeonMark(m, s, t);
    if (this.bossRings?.length) {
      for (let k = this.bossRings.length - 1; k >= 0; k--) {
        const rg = this.bossRings[k];
        rg.t += dt;
        if (rg.t >= rg.d) { this.bossRings.splice(k, 1); continue; }
        const u = rg.t / rg.d, e = 1 - (1 - u) * (1 - u), rad = rg.maxR * (.22 + .78 * e);
        const rx = Math.round(rg.x), ry = Math.round(rg.y);
        c.save(); c.globalAlpha = (1 - u) * .9;
        // Crisp dark ink shadow rim for Soul Knight pixel readability against bright/dark tiles
        c.strokeStyle = INK; c.lineWidth = Math.max(4, Math.round(10 * (1 - u)));
        c.beginPath(); c.ellipse(rx, ry, rad, rad * .44, 0, 0, TAU); c.stroke();
        c.strokeStyle = rg.col1; c.lineWidth = Math.max(2, Math.round(6 * (1 - u)));
        c.beginPath(); c.ellipse(rx, ry, rad, rad * .44, 0, 0, TAU); c.stroke();
        c.strokeStyle = rg.col2; c.lineWidth = Math.max(1, Math.round(3 * (1 - u)));
        c.beginPath(); c.ellipse(rx, ry, rad * .86, rad * .36, 0, 0, TAU); c.stroke();
        c.restore();
      }
    }
  },
  dungeonStairs(st, t) {
    const c = this.ctx, x = Math.round(st.x), y = Math.round(st.y);
    const box = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(x + a, y + b, w, h); };
    const g = c.createRadialGradient(x, y, 20, x, y, 120 + 8 * Math.sin(t * 3));
    g.addColorStop(0, 'rgba(120, 220, 255, .34)'); g.addColorStop(1, 'rgba(120, 220, 255, 0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 130, 0, TAU); c.fill();
    box(INK, -50, -40, 100, 80); box('#7d8192', -48, -38, 96, 76); box('#d6d9d8', -48, -38, 96, 2); box('#575a6e', -44, -34, 88, 68);
    for (let k = 0; k < 6; k++) { const v = 1 - k / 6; box(`rgb(${20 + 96 * v | 0}, ${24 + 104 * v | 0}, ${44 + 112 * v | 0})`, -40, 22 - k * 9, 80, 9); box(`rgba(230, 246, 255, ${.75 * v})`, -40, 22 - k * 9, 80, 1); }
    box('#0b0a14', -40, -32, 80, 6);
    if (st.p > 0) { c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 66, 0, TAU); c.stroke(); c.strokeStyle = '#8df2ff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 66, -Math.PI / 2, -Math.PI / 2 + TAU * st.p); c.stroke(); }
    this.outlined('XUỐNG TẦNG', x, y - 52 + Math.sin(t * 4) * 2, '#c9f7ff', 13);
  },
  outlined(text, x, y, color, size = 11, align = 'center') {
    const c = this.ctx;
    c.font = '900 ' + size + 'px VN, sans-serif'; c.textAlign = align; c.lineWidth = Math.max(3, size / 4); c.strokeStyle = INK; c.lineJoin = 'round';
    c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y);
  },
  // A warning fills up from its middle (or its start) and is full when the blow lands.
  dungeonMark(m, s, t) {
    const c = this.ctx, k = clamp(m.t / m.d, 0, 1), late = k > .72 && Math.floor(t * 18) % 2;
    if (this.bossMark(m, s, t, k)) return;
    c.save(); c.translate(Math.round(m.x), Math.round(m.y));
    if (m.k === 'goo') {
      const fade = Math.min(1, (m.d - m.t) * 1.5, m.t * 6);
      c.globalAlpha = .86 * fade; c.scale(1, .8);
      c.fillStyle = INK; c.beginPath(); c.arc(0, 4, m.r + 3, 0, TAU); c.fill();
      c.fillStyle = '#1a5a44'; c.beginPath(); c.arc(0, 3, m.r, 0, TAU); c.fill();
      c.fillStyle = '#47aa5c'; c.beginPath(); c.arc(0, 0, m.r - 4, 0, TAU); c.fill();
      for (let q = 0; q < 7; q++) {
        const a = q * 2.4 + m.id, d = m.r * (.22 + .1 * q), br = 5 + 3 * Math.sin(t * 3.4 + q);
        const bx = Math.round(Math.cos(a) * d), by = Math.round(Math.sin(a) * d);
        c.fillStyle = '#8ef264'; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill();
        c.fillStyle = '#f2ffd0'; c.fillRect(bx - 2, by - 2, 2, 2);
      }
      c.restore(); return;
    }
    if (m.k === 'puff') {
      c.globalAlpha = .5 * (1 - k); c.fillStyle = '#c9a4ff';
      for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + m.id, d = m.r * (.3 + .7 * k); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 9 * (1 - k * .5), 0, TAU); c.fill(); }
      c.restore(); return;
    }
    if (m.k === 'spawn') {
      // Something is coming up here: a ring closes, dust jumps.
      c.scale(1, .72);
      c.fillStyle = 'rgba(20, 12, 34, .55)'; c.beginPath(); c.arc(0, 0, m.r, 0, TAU); c.fill();
      c.strokeStyle = '#c84a6a'; c.lineWidth = 3; c.setLineDash([9, 6]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(0, 0, m.r, 0, TAU); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#ffb0a0'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, m.r * (1.7 - .9 * k), 0, TAU); c.stroke();
      c.fillStyle = '#ffd0b0'; for (let q = 0; q < 5; q++) { const a = q * 1.7 + m.id, u = (k * 2 + q * .2) % 1; c.globalAlpha = 1 - u; c.fillRect(Math.cos(a) * m.r * .6, Math.sin(a) * m.r * .6 - u * 34, 3, 4); }
      c.restore(); return;
    }
    if (m.k === 'spin') {
      const a = t * 11;
      c.strokeStyle = 'rgba(255, 106, 74, .55)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, m.r, 0, TAU); c.stroke();
      const bx = Math.cos(a) * (m.r - 12), by = Math.sin(a) * (m.r - 12);
      for (let q = 1; q < 9; q++) { c.fillStyle = q % 2 ? '#98a0b2' : '#474c5e'; c.fillRect(bx * q / 9 - 2, by * q / 9 - 2, 5, 4); }
      for (let q = 5; q > 0; q--) { c.globalAlpha = .1 * (6 - q) + .05; c.fillStyle = '#ffd9c0'; c.beginPath(); c.arc(Math.cos(a - q * .16) * (m.r - 12), Math.sin(a - q * .16) * (m.r - 12), 13 - q, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = INK; c.beginPath(); c.arc(bx, by, 14, 0, TAU); c.fill(); c.fillStyle = '#6a7184'; c.beginPath(); c.arc(bx, by, 12, 0, TAU); c.fill(); c.fillStyle = '#d0d8e2'; c.beginPath(); c.arc(bx - 4, by - 4, 4, 0, TAU); c.fill();
      c.restore(); return;
    }
    const fill = a => 'rgba(' + COLD.fill + ', ' + a + ')';
    const edge = late ? '#fff4c8' : COLD.line;
    if (m.k === 'circle') {
      // Crisp Soul Knight dark-rimmed impact zone + closing pixel lock-on brackets!
      c.fillStyle = fill(.16); c.beginPath(); c.arc(0, 0, m.r, 0, TAU); c.fill();
      c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.lineWidth = 2; c.strokeStyle = edge; c.setLineDash([10, 6]); c.lineDashOffset = -t * 36; c.stroke(); c.setLineDash([]);
      c.fillStyle = fill(late ? .46 : .30); c.beginPath(); c.arc(0, 0, m.r * k, 0, TAU); c.fill();
      if (k > .08) { c.lineWidth = 2; c.strokeStyle = late ? '#ffffff' : '#ffb880'; c.beginPath(); c.arc(0, 0, m.r * k, 0, TAU); c.stroke(); }
      // 4 pixel lock-on corner hooks converging cleanly to exact outer rim as k -> 1
      const br = Math.round(m.r * (1.16 - .16 * k)), hl = Math.min(12, Math.max(6, Math.round(m.r * .14)));
      c.fillStyle = late ? '#ffffff' : '#ffd08a';
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const px = Math.round(sx * br * .72), py = Math.round(sy * br * .72);
        c.fillRect(px - (sx > 0 ? hl : 0), py - 1, hl, 2);
        c.fillRect(px - 1, py - (sy > 0 ? hl : 0), 2, hl);
      }
      c.fillStyle = late ? '#ffffff' : '#ff9a7a'; c.fillRect(-4, -1, 8, 2); c.fillRect(-1, -4, 2, 8);
      if (m.l && k > .35) {   // what falls, its speed streaks, and its shadow
        const u = (k - .35) / .65, y = -260 * (1 - u) * (1 - u * .3);
        c.fillStyle = 'rgba(10, 8, 18, ' + (.24 + .38 * u) + ')'; c.beginPath(); c.ellipse(0, 0, 8 + 11 * u, 4 + 5 * u, 0, 0, TAU); c.fill();
        if (!this.reduced) { c.fillStyle = 'rgba(255, 240, 210, .45)'; c.fillRect(-2, y - 34, 4, 24); }
        const f = s.dg.floor;
        c.translate(0, y);
        if (f === 3) { c.rotate(t * 9); c.drawImage(crate('langmo'), -14, -16, 28, 32); }
        else if (f === 2) c.drawImage(once('icicle', () => canvas(22, 40, (g, box) => { for (let q = 0; q < 36; q++) { const w = Math.max(1, Math.round((36 - q) * .5)); box(INK, 11 - w / 2 - 1, 2 + q, w + 2, 2); } for (let q = 0; q < 34; q++) { const w = Math.max(1, Math.round((34 - q) * .48)); box('#2784b7', 11 - w / 2, 3 + q, w, 1); box('#a1f0f7', 11 - w / 2, 3 + q, Math.ceil(w * .5), 1); } })), -11, -38);
        else c.drawImage(crate('hamda'), -14, -20, 28, 32);
      }
    } else if (m.k === 'cone') {
      const sector = r => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, m.a - m.w, m.a + m.w); c.closePath(); };
      c.fillStyle = fill(.16); sector(m.r); c.fill();
      c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.lineWidth = 2; c.strokeStyle = edge; c.stroke();
      c.fillStyle = fill(late ? .46 : .30); sector(m.r * k); c.fill();
      // Crisp bright crest along expanding cone wave + radial chevrons
      c.lineWidth = 2.5; c.strokeStyle = late ? '#ffffff' : '#ffcf80';
      c.beginPath(); c.arc(0, 0, m.r * k, m.a - m.w, m.a + m.w); c.stroke();
      c.save(); c.rotate(m.a);
      c.fillStyle = late ? '#ffffff' : 'rgba(255, 206, 130, .8)';
      for (let u = (t * 110) % 52; u < m.r - 18; u += 52) for (let q = 0; q < 6; q++) { c.fillRect(Math.round(u + q), -q - 1, 2, 1); c.fillRect(Math.round(u + q), q, 2, 1); }
      c.restore();
    } else {
      c.rotate(m.a);
      c.fillStyle = fill(m.r < 8 ? .32 : .16); c.fillRect(0, -m.r, m.l, m.r * 2);
      c.fillStyle = fill(late ? .48 : .32); c.fillRect(0, -m.r, m.l * k, m.r * 2);
      // Bright leading wave edge sweeping across charge/fissure lane
      if (k > .05 && m.r > 7) { c.fillStyle = late ? '#ffffff' : '#ffcf80'; c.fillRect(Math.round(m.l * k) - 2, -m.r, 3, m.r * 2); }
      if (m.r > 7) {
        c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(0, -m.r, m.l, m.r * 2);
        c.lineWidth = 2; c.strokeStyle = edge; c.strokeRect(0, -m.r, m.l, m.r * 2);
        c.fillStyle = late ? '#ffffff' : 'rgba(255, 190, 120, .85)';   // bold Soul Knight chevrons running along lane
        for (let u = (t * 115) % 44; u < m.l - 14; u += 44) for (let q = 0; q < 7; q++) { c.fillRect(Math.round(u + q), -q - 1, 3, 2); c.fillRect(Math.round(u + q), q, 3, 2); }
      }
      if (m.k === 'spear' && k > .84) {   // gleaming gold-bronze halberd spears bursting from wall slots
        const u = m.l * Math.min(1, (k - .84) / .13);
        for (const v of [-m.r * .5, m.r * .5]) {
          c.fillStyle = INK; c.fillRect(0, v - 5, u + 4, 10);
          c.fillStyle = '#8c5a2b'; c.fillRect(0, v - 3, Math.max(0, u - 18), 6);
          c.fillStyle = '#f2c278'; c.fillRect(0, v - 2, Math.max(0, u - 18), 2);
          c.fillStyle = '#d6363c'; c.fillRect(Math.max(0, u - 26), v - 4, 7, 8);
          c.fillStyle = '#ffcf5a'; c.fillRect(Math.max(0, u - 22), v - 4, 18, 8);
          c.fillStyle = '#ffffff'; c.fillRect(Math.max(0, u - 18), v - 2, 20, 4);
        }
      }
    }
    c.restore();
  },

  // ---- Everything that stands: from the back to the front -------------------------------------------
  dungeonActors(s, me, t, dt, inView) {
    const list = [], plan = s.plan, dg = s.dg, theme = s.mapTheme;
    this.roomThings(s, t, inView, list);
    plan.props.forEach((p, k) => {
      if (dg.gone[k] === '1' || !inView(p.x + 20, p.y + 20, 60)) return;
      const art = p.k === 'barrel' ? barrel() : crate(theme), off = this.propOff?.(p, s);   // things on the deck of a ship come with it
      if (off === null) return;
      const [ox, oy] = off || [0, 0];
      list.push([p.y + p.h + oy, () => this.ctx.drawImage(art, Math.round(p.x + ox + p.w / 2 - art.width / 2), Math.round(p.y + oy + p.h - art.height + 7))]);
    });
    plan.doors.forEach((d, k) => {
      const goal = dg.shut[k] === '1' ? 1 : 0;
      this.gate[k] += clamp(goal - this.gate[k], -dt * 5, dt * 9);
      if (inView(d.x + d.w / 2, d.y + d.h / 2, 160)) this.dungeonGate(d, this.gate[k], list, dg.shut[k] === '1', t);
    });
    for (const ch of s.chests) if (inView(ch.x, ch.y, 60)) list.push([ch.y + 12, () => this.drawChest(ch, t)]);
    for (const g of s.shop) if (inView(g.x, g.y, 100)) list.push([g.y + 14, () => Dungeon.GOODS[g.id].event ? this.dungeonStand(g, dg, t) : this.dungeonGood(g, dg, t)]);
    const stalls = s.shop.filter(g => !Dungeon.GOODS[g.id].event);
    if (stalls.length > 2) { const at = {x: (stalls[1].x + stalls[2].x) / 2, y: stalls[1].y}; if (inView(at.x, at.y, 160)) list.push([at.y - 82, () => this.dungeonKeeper(at, s, t)]); }
    s.players.forEach((p, i) => {
      const isBossMob = p.tankId === 'mob' && MOBS[p.kind]?.big === 2;
      if (p.away || !inView(p.x, p.y, isBossMob ? 290 : 150)) return;
      if (p.tankId === 'mob') { if (p.alive) list.push([p.y + (isBossMob ? Math.min(44, p.r * .85) : Math.min(26, p.r * .9)), () => this.dungeonMob(p, i, t, dt)]); return; }
      if (!p.alive) { list.push([p.y + 10, () => this.dungeonFallen(p, i, me, t)]); return; }
      list.push([p.y + 17, () => {
        this.dungeonOrbs(p, s, t, false);
        this.tank(p, i, i === me, s.phase === 'countdown', t, dt);
        this.dungeonOrbs(p, s, t, true);
        if (i !== me && s.phase !== 'countdown') this.outlined(p.name, Math.round(p.x), Math.round(p.y) + 31, '#a9f0ff', 9);
        if (!p.air && this.waterCells.length && this.landAt(Math.floor(p.x / T), Math.floor(p.y / T)) === 'w') this.wade(p, t);
      }]);
    });
    // The animal you brought from the inn. It sits down next to you when you fall.
    this.pets?.forEach((id, i) => { const p = s.players[i]; if (id && p && !p.away && p.team === 'hero') this.petFollow(p, id, t, dt, list, i); });
    if (this.dying) { const q = this.dying; q.t += dt; if (q.t > .64) this.dying = null; else list.push([q.y + 42, () => this.dungeonDying(q)]); }
    list.sort((a, b) => a[0] - b[0]);
    for (const [, draw] of list) draw();
    for (const o of s.loot) if (inView(o.x, o.y, 20)) this.dungeonLoot(o, t);
  },
  dungeonGate(d, k, list, shut, t) {
    const c = this.ctx, H = 40, box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const bar = (x, y, h) => { box(INK, x - 1, y - h - 1, 8, h + 2); box('#6a7184', x, y - h, 6, h); box('#d0d8e2', x, y - h, 2, h); box('#2b2d3d', x + 4, y - h, 2, h); if (h > 12) { box(INK, x, y - h - 5, 6, 5); box('#98a0b2', x + 1, y - h - 4, 4, 4); box('#ffffff', x + 1, y - h - 4, 1, 3); } };
    if (d.w > d.h) {
      list.push([d.y + d.h, () => {
        box('#14141f', d.x - 6, d.y + 3, d.w + 12, 10); box('#2b2d3d', d.x - 6, d.y + 3, d.w + 12, 2);
        for (let x = d.x + 1; x < d.x + d.w - 6; x += 15) { box('#0b0a14', x - 1, d.y + 6, 8, 5); if (k > .04) bar(x, d.y + 11, H * k); }
        if (k > .5) for (const y of [14, 28]) { box(INK, d.x - 2, d.y + 11 - H * k + y - 1, d.w + 4, 6); box('#474c5e', d.x - 2, d.y + 11 - H * k + y, d.w + 4, 4); box('#98a0b2', d.x - 2, d.y + 11 - H * k + y, d.w + 4, 1); }
        if (shut && k > .9) { box(INK, d.x + d.w / 2 - 9, d.y - 17, 18, 18); box('#dda83b', d.x + d.w / 2 - 8, d.y - 16, 16, 16); box('#fff4b8', d.x + d.w / 2 - 8, d.y - 16, 16, 2); box(INK, d.x + d.w / 2 - 2, d.y - 11, 4, 7); }
      }]);
      return;
    }
    // In a side wall the bars stand one behind the other.
    list.push([d.y - 6, () => { box('#14141f', d.x + 3, d.y - 6, 10, d.h + 12); box('#2b2d3d', d.x + 3, d.y - 6, 2, d.h + 12); }]);
    for (let y = d.y + 6; y < d.y + d.h + 6; y += 19) list.push([y, () => {
      box('#0b0a14', d.x + 4, y - 3, 8, 5);
      if (k > .04) { bar(d.x + 5, y, H * k); if (k > .5 && y + 19 < d.y + d.h + 6) for (const q of [12, 26]) { box(INK, d.x + 6, y - H * k + q, 5, 20); box('#474c5e', d.x + 7, y - H * k + q, 3, 20); } }
    }]);
  },
  dungeonGood(g, dg, t) {
    const c = this.ctx, x = Math.round(g.x), y = Math.round(g.y), box = (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(x + a, y + b, w, h); };
    box('rgba(8,6,16,.4)', -26, 10, 56, 9);
    box(INK, -27, -9, 54, 25); box('#841e2d', -26, -8, 52, 12); box('#b93636', -26, -8, 52, 9); box('#f7d76d', -26, 0, 52, 2);
    for (let q = 0; q < 6; q++) box(q % 2 ? '#841e2d' : '#df5e45', -26 + q * 9, 2, 8, 5);
    box('#6b4428', -24, 7, 48, 8); box('#916339', -24, 7, 48, 2); box('#45291b', -24, 13, 48, 2);
    const item = Dungeon.GOODS[g.id], rich = dg.coins >= g.price;
    if (g.sold) { this.outlined('ĐÃ BÁN', x, y - 14, '#8d88a6', 10); return; }
    if (g.wait) { this.outlined('CẢM ƠN!', x, y - 14, '#a9f59a', 10); return; }
    const bob = Math.round(Math.sin(t * 3 + g.x) * 2);
    c.drawImage(good(g.id), x - 16, y - 36 + bob);
    const me = this.s.players[this.me], close = me?.alive && Math.hypot(me.x - g.x, me.y - g.y) < 86;
    if (close) this.outlined(rich ? item.text : item.text + ' · thiếu ' + (g.price - dg.coins) + ' xu', x, y - 59, rich ? '#c9f7ff' : '#ff9a8a', 11);
    this.outlined(item.name, x, y - 44, close ? '#ffe27a' : '#f6eccb', 11);
    c.drawImage(coin(0), x - 20, y + 17);
    this.outlined(String(g.price), x - 4, y + 29, rich ? '#ffe27a' : '#ff6a5a', 13, 'left');
    if (g.p > 0) { box(INK, -25, -20, 50, 7); box('#5fd35a', -24, -19, Math.round(48 * Math.min(1, g.p)), 5); }
  },
  dungeonKeeper(at, s, t) {
    const art = sheetOf('rua'), c = this.ctx, x = Math.round(at.x), y = Math.round(at.y) - 84;
    if (!art) return;
    const {cellW, cellH, anchor} = art.info, col = Math.floor(t * 2.2) % 6;
    c.fillStyle = 'rgba(8,6,16,.38)'; c.beginPath(); c.ellipse(x, y, 40, 11, 0, 0, TAU); c.fill();
    const near = s.players[this.me], left = near && near.x < x;
    c.save(); c.translate(x, y); if (left) c.scale(-1, 1);
    c.drawImage(art.img, col * cellW, art.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH);
    c.restore();
    this.outlined('CỤ RÙA', x, y - art.top - 8, '#a9f59a', 11);
  },
  dungeonLoot(o, t) {
    const c = this.ctx, x = Math.round(o.x), y = Math.round(o.y), bob = Math.round(Math.abs(Math.sin(t * 5 + o.id)) * -4);
    c.fillStyle = 'rgba(8,6,16,.4)'; c.fillRect(x - 5, y + 5, 10, 3);
    if (o.k) Arena.drawHeart(c, x, y + bob, true);
    else c.drawImage(coin(Math.floor(t * 9 + o.id) % 4), x - 7, y - 7 + bob);
  },
  // Bi Sắt: iron balls round the hero, the far half behind.
  dungeonOrbs(p, s, t, front) {
    const c = this.ctx;
    for (let k = 0; k < (p.orbs || 0); k++) {
      const q = Dungeon.orbAt(p, k, this.dgTime);
      if (q.y > p.y !== front) continue;
      const x = Math.round(q.x), y = Math.round(q.y);
      c.fillStyle = 'rgba(8,6,16,.35)'; c.fillRect(x - 6, y + 10, 12, 4);
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = '#5e789a'; c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fill(); c.fillStyle = '#c6dae6'; c.beginPath(); c.arc(x - 2, y - 2, 3, 0, TAU); c.fill();
    }
  },

  // A boss that has just lost: dramatic Soul Knight multi-beat stun shake & white-gold flash before final burst (1:1 solid scale).
  dungeonDying(q) {
    const art = sheetOf(q.kind), c = this.ctx;
    if (!art) return;
    const {cellW, cellH, anchor} = art.info, beat = Math.floor(q.t * 20), bs = (MOBS[q.kind]?.big === 2 ? BOSS_SCALE : 1) * art.zoom;
    const amp = 3 + Math.round(q.t * 7), jx = (Math.floor(q.t * 42) % 2 ? amp : -amp);
    c.save(); c.translate(Math.round(q.x) + jx, Math.round(q.y) + (bs > 1 ? 42 : 26));
    c.scale((q.left ? -1 : 1) * bs, bs);
    c.drawImage(beat % 3 ? art.img : art.white, 11 * cellW, art.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH);
    c.restore();
  },

  // ---- Monsters --------------------------------------------------------------------------------------
  dungeonMob(p, i, t, dt) {
    if (p.hero && this.shadowMob) { this.shadowMob(p, i, t, dt); return; }
    const c = this.ctx, def = MOBS[p.kind], art = def && sheetOf(p.mode && OTHER[p.kind] || p.kind);
    if (!art) return;
    // A slot is used again and again: start afresh when somebody new is in it.
    let tr = this.tracks[i];
    const speed = tr && dt > 0 ? Math.hypot(p.x - tr.x, p.y - tr.y) / dt : 0;
    const initLeft = Math.cos(p.a) < 0;
    if (!tr || tr.kind !== p.kind || p.act === ACT.rise && tr.act !== ACT.rise || Math.hypot(p.x - tr.x, p.y - tr.y) > 260 && p.act !== ACT.air) {
      tr = this.tracks[i] = {kind: p.kind, x: p.x, y: p.y, dist: 0, walk: 0, hp: p.hp, flash: 0, hitX: 0, hitT: 0, hitDir: 1, left: initLeft, flip: initLeft ? -1 : 1, flipCd: 0, landT: 0, ghosts: [], ghostCd: 0, act: p.act};
    }
    const prevAct = tr.act;
    const moved = Math.hypot(p.x - tr.x, p.y - tr.y);
    tr.dist += moved; tr.x = p.x; tr.y = p.y; tr.act = p.act;
    const lost = tr.hp - p.hp;
    tr.hp = p.hp;
    const big = def.big === 2, grown = (big ? BOSS_SCALE : p.lead ? 1.25 : 1) * art.zoom, high = grown / art.zoom;
    if (lost > .5) {
      this.dungeonNumber(tr, p, lost, art.top * high);
      if (big) {
        // Solid heavyweight horizontal micro-recoil knock (NEVER shrinks or squashes sprite size!)
        tr.hitDir = -(tr.hitDir || 1);
        tr.hitX = tr.hitDir * 3;
        tr.hitT = .085;
      }
    }
    tr.flash = Math.max(0, tr.flash - dt);
    tr.hitT = Math.max(0, (tr.hitT || 0) - dt);
    tr.flipCd = Math.max(0, (tr.flipCd || 0) - dt);
    tr.landT = Math.max(0, (tr.landT || 0) - dt);
    const cos = Math.cos(p.a);
    // Crisp ±1 facing flip with angle deadzone + short hysteresis cooldown for bosses (ZERO cardboard horizontal squash!)
    if (big) {
      const wantLeft = cos < 0, forceFace = prevAct !== ACT.wind && p.act === ACT.wind;
      if (Math.abs(cos) > (forceFace ? .18 : .28) && wantLeft !== tr.left && (forceFace || tr.flipCd <= 0)) {
        tr.left = wantLeft;
        tr.flipCd = .15;
      }
      tr.flip = tr.left ? -1 : 1;
    } else {
      if (Math.abs(cos) > .18) tr.left = cos < 0;
      tr.flip = tr.left ? -1 : 1;
    }

    const {cellW, cellH, anchor} = art.info, at = clamp(p.at || 0, 0, 1), r = p.r;
    const hop = p.kind === 'nhot' || p.kind === 'nhotcon' || p.kind === 'nhotto', foot = Math.round(p.y + (big ? Math.min(44, r * .85) : Math.min(26, r * .9)));

    // Grounded impact ring & dust burst on boss landing (ZERO rubber balloon squash!)
    if (big && prevAct === ACT.air && p.act !== ACT.air) {
      tr.landT = .14;
      const bits = BITS[p.kind] || ['#ffcf40', '#ffffff'];
      this.spawnBossRing(Math.round(p.x), foot - 2, r * 2.2, bits[0], bits[1] || '#ffffff');
      if (!this.reduced) {
        for (let q = 0; q < 10; q++) {
          const qa = q / 10 * TAU + Math.random() * .3, qv = 80 + Math.random() * 110;
          this.particles.push({x: p.x + Math.cos(qa) * r * .5, y: foot - 4, vx: Math.cos(qa) * qv, vy: Math.sin(qa) * qv * .5 - 40, ttl: .36, life: .36, color: bits[q % bits.length], size: 4});
        }
      }
    }

    let col = 0, lift = 0, sx = 1, sy = 1, sink = 0, breathY = 0;
    if (p.act === ACT.idle) {
      if (big) {
        if (tr.landT > 0) col = p.kind === 'vua' ? 5 : 1;
        else if (p.kind === 'vua') col = [0, 1, 0, 5][Math.floor(t * 3 + i) % 4];
        else if (p.kind === 'nhenchua' && p.mode) col = Math.floor(t * 4.5 + i) % 6;
        else { col = 0; breathY = Math.round(Math.sin(t * 3.4 + i) * .85); }
      } else {
        sy = 1 + .02 * Math.sin(t * 4 + i); sx = 2 - sy;
        if (hop || p.kind === 'o' || p.kind === 'doi') col = Math.floor(t * (p.kind === 'doi' ? 12 : 4) + i) % 6;
      }
    } else if (p.act === ACT.move) {
      if (big) {
        if (p.kind === 'nhenchua' && p.mode) {
          tr.walk = (tr.walk || 0) + dt * 5.2;
        } else if (moved > .04) {
          // Displacement-locked stride rate calibrated per boss speed (ZERO foot-sliding or stutter!)
          const rate = p.kind === 'vua' ? .14 : p.kind === 'cua' || p.kind === 'lo' ? .095 : .082;
          tr.walk = (tr.walk || 0) + Math.min(moved * rate, dt * 11.5);
        }
        col = tr.landT > 0 ? (p.kind === 'vua' ? 5 : 1) : Math.floor(tr.walk) % 6;
      } else col = p.kind === 'doi' ? Math.floor(t * 14 + i) % 6 : Math.floor(tr.dist * (def.big ? .085 : .12) + i) % 6;
    } else if (p.act === ACT.wind) {
      col = p.kind === 'nghe' ? (6 + Math.min(1, Math.floor(at * 2))) : (6 + Math.min(2, Math.floor(at * 3)));
    } else if (p.act === ACT.strike) {
      col = at < .5 ? 9 : 10;
    } else if (p.act === ACT.stun) {
      col = 11;
    } else if (p.act === ACT.air) {
      col = at < .5 ? 9 : 10;
      lift = Math.sin(at * Math.PI) * (p.kind === 'vua' ? 250 : big ? 130 : hop ? 26 : 84);
      if (p.kind === 'nhenchua' && p.mode) col = 9;
    } else if (p.act === ACT.rise) {
      sink = (1 - at) * art.top * high;
    }
    const bx = Math.round(p.x);
    const hitOff = big && tr.hitT > 0 && !this.reduced ? Math.round(tr.hitX * (tr.hitT / .085)) : 0;
    const windOff = p.act === ACT.wind && at > .72 && !this.reduced ? Math.round(Math.sin(t * 58)) : 0;
    const x = bx + hitOff + windOff;
    // Shadow stays cleanly anchored on floor position bx (smaller the higher it flies).
    const small = 1 - Math.min(.55, lift / 400);
    c.fillStyle = 'rgba(8, 6, 16, .42)'; c.beginPath(); c.ellipse(bx, foot - 1, r * (big ? 1.48 : 1.12) * small, r * (big ? .54 : .4) * small, 0, 0, TAU); c.fill();
    // Nghê Đá petrified granite emerald-rune seal drawn cleanly UNDER his paws!
    if (big && p.mode && p.kind === 'nghe') {
      const rad = Math.round(64 * BOSS_SCALE);
      c.save(); c.translate(bx, foot - 2);
      c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, rad, rad * .44, 0, 0, TAU); c.stroke();
      c.strokeStyle = p.at > .6 ? '#fff2b0' : '#6ce8b0'; c.lineWidth = 2.5; c.setLineDash([10, 6]); c.lineDashOffset = -t * 36;
      c.beginPath(); c.ellipse(0, 0, rad, rad * .44, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      for (let q = 0; q < 6; q++) {
        const qa = q / 6 * TAU + t * 1.8;
        c.fillStyle = q % 2 ? '#c8ffe8' : '#6ce8b0';
        c.fillRect(Math.round(Math.cos(qa) * rad) - 2, Math.round(Math.sin(qa) * rad * .44) - 2, 5, 5);
      }
      c.restore();
    }
    // Phase 3 (LIỀU MẠNG) grounded pulsing crimson-gold Soul Knight enrage rune ring!
    if (big && this.s.dg.stage === 3 && p.act !== ACT.stun && lift < 30) {
      const er = r * 1.72 + Math.sin(t * 8) * 3;
      c.save(); c.translate(bx, foot - 1);
      c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, er, er * .38, 0, 0, TAU); c.stroke();
      c.strokeStyle = Math.floor(t * 10) % 2 ? '#ff5a4a' : '#ffcf5a'; c.lineWidth = 2.5; c.setLineDash([12, 7]); c.lineDashOffset = -t * 48;
      c.beginPath(); c.ellipse(0, 0, er, er * .38, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      if (!this.reduced) for (let q = 0; q < 6; q++) {
        const qa = q / 6 * TAU + t * 2.6;
        c.fillStyle = q % 2 ? '#fff2b0' : '#ff5a4a';
        c.fillRect(Math.round(Math.cos(qa) * er) - 2, Math.round(Math.sin(qa) * er * .38) - 2, 4, 4);
      }
      c.restore();
    }
    if (p.act === ACT.stun && def.big) { c.strokeStyle = 'rgba(255, 207, 64, .85)'; c.lineWidth = big ? 3 : 2; c.setLineDash([7, 5]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(bx, foot - 1, r * (big ? 1.68 : 1.35), r * (big ? .62 : .5), 0, 0, TAU); c.stroke(); c.setLineDash([]); }

    // Crisp Soul Knight dash / charge / leap pixel-art afterimage trails (1:1 uniform scale)!
    if (big && !this.reduced) {
      tr.ghostCd = Math.max(0, (tr.ghostCd || 0) - dt);
      const fastMove = speed > 235 || (p.act === ACT.air && !(p.kind === 'nhenchua' && p.mode));
      if (fastMove && tr.ghostCd <= 0) {
        tr.ghostCd = .042;
        tr.ghosts.push({x: bx, y: foot - Math.round(lift), col: (p.kind === 'nghe' && !p.mode && p.act === ACT.strike && speed > 330) ? 8 : col, row: art.row, flip: tr.flip, t: 0, d: .22, tint: (BITS[p.kind]?.[0]) || '#ffffff'});
        if (tr.ghosts.length > 5) tr.ghosts.shift();
      }
      for (let k = tr.ghosts.length - 1; k >= 0; k--) {
        const gh = tr.ghosts[k];
        gh.t += dt;
        if (gh.t >= gh.d) { tr.ghosts.splice(k, 1); continue; }
        const img = art.tint(gh.tint);
        c.save(); c.translate(gh.x, gh.y); c.scale(gh.flip * grown, grown);
        c.globalAlpha = (1 - gh.t / gh.d) * .36;
        c.drawImage(img, gh.col * cellW, gh.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH);
        c.restore();
      }
      c.globalAlpha = 1;
    }

    const rollingBall = p.kind === 'nghe' && !p.mode && p.act === ACT.strike && speed > 330;
    c.save();
    if (sink) { c.beginPath(); c.rect(bx - cellW * grown, foot - cellH * 2 * grown, cellW * 2 * grown, cellH * 2 * grown); c.clip(); }
    c.translate(x, foot - Math.round(lift) + Math.round(sink) + breathY);
    // Nghê Đá runs people over as a spinning emerald-gold guardian ball!
    if (rollingBall) { col = 8; tr.spin = (tr.spin || 0) + dt * 16; c.translate(0, -44 * grown); c.rotate(tr.spin * (tr.left ? -1 : 1)); c.translate(0, 44 * grown); } else tr.spin = 0;
    c.scale(tr.flip * (big ? 1 : sx) * grown, (big ? 1 : sy) * grown);
    if (p.lead) this.leaderGlow(p, art, col, t);
    const blit = (img, alpha) => { c.globalAlpha = alpha; c.drawImage(img, col * cellW, art.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH); };
    blit(art.img, 1);
    // A boss is hit all the time: a crisp light flash keeps its silhouette & face completely solid and readable.
    if (tr.flash > 0) blit(art.white, big ? .34 : .82);
    else if (p.act === ACT.wind && at > .5) blit(p.kind === 'vua' ? art.tint('#fff06a') : art.red, .16 + .2 * Math.sin(t * 34) ** 2);
    else if (p.poisonTime > 0) { c.globalCompositeOperation = 'source-over'; blit(art.white, .07 + .07 * Math.sin(t * 9)); }
    c.restore();
    // Swirling emerald-jade speed-vortex trail orbiting Nghê Đá while spinning as a boulder!
    if (rollingBall && !this.reduced) {
      const cy = foot - Math.round(44 * grown), dir = tr.left ? -1 : 1;
      this.trail?.(x, cy, Math.round(48 * grown), tr.spin * dir, 2.2, 6, 'ngoc', {hand: dir});
      this.trail?.(x, cy, Math.round(48 * grown), tr.spin * dir + Math.PI, 1.8, 5, 'vang', {hand: dir});
    }
    c.globalAlpha = 1;
    this.bossExtra(p, tr, art, x, foot, lift, t, dt);
    if (!this.reduced) {
      if (sink && Math.random() < dt * 40) this.particles.push({x: bx + (Math.random() - .5) * r * 2, y: foot, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 50, ttl: .3, color: Math.random() < .5 ? '#a89a90' : '#6d5d69', size: 3});
      if (p.poisonTime > 0 && Math.random() < dt * 9) this.particles.push({x: bx + (Math.random() - .5) * r, y: foot - art.top * high * .7, vx: 0, vy: -26, ttl: .5, color: '#a9f05c', size: 3});
      if (p.slowTime > 0 && Math.random() < dt * 7) this.particles.push({x: bx + (Math.random() - .5) * r * 1.4, y: foot - 6, vx: 0, vy: 14, ttl: .35, color: '#8fd3ff', size: 2});
    }
    if (!def.big && p.hp < p.maxHp && p.act !== ACT.rise) {
      const w = Math.max(22, Math.round(r * 1.5)), y = foot - Math.round(art.top * high) - 9 - Math.round(lift);
      c.fillStyle = INK; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 5); c.fillStyle = '#3a3457'; c.fillRect(x - w / 2, y, w, 3); c.fillStyle = '#ff6a4a'; c.fillRect(x - w / 2, y, Math.max(1, Math.round(w * p.hp / p.maxHp)), 3); c.fillStyle = '#ffb27a'; c.fillRect(x - w / 2, y, Math.max(1, Math.round(w * p.hp / p.maxHp)), 1);
    }
  },
  // Hits close together add up to one number.
  dungeonNumber(tr, p, lost, top) {
    tr.flash = .09;
    const n = tr.number, y = p.y - top * .8 - 8;
    if (n && n.ttl > .3 && this.labels.includes(n)) { tr.sum += lost; n.text = String(Math.round(tr.sum)); n.ttl = .7; n.y = Math.max(n.y, y - 8); n.x = p.x + tr.off; }
    else { tr.sum = lost; tr.off = (Math.random() - .5) * p.r; this.labels.push(tr.number = {x: p.x + tr.off, y, text: String(Math.round(lost)), color: '#fff4dc', ttl: .7}); }
    if (this.reduced) return;
    const bits = BITS[p.kind];
    for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, v = 50 + Math.random() * 90; this.particles.push({x: p.x, y: p.y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, ttl: .16 + Math.random() * .16, color: bits[k % bits.length], size: 3}); }
  },
  // A hero on the ground, waiting for a friend.
  dungeonFallen(p, i, me, t) {
    const c = this.ctx, x = Math.round(p.x), y = Math.round(p.y);
    c.fillStyle = 'rgba(8, 6, 16, .4)'; c.beginPath(); c.ellipse(x, y + 10, 25, 9, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255, 106, 90, .75)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.lineDashOffset = -t * 16;
    c.beginPath(); c.ellipse(x, y + 8, 52, 24, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(x, y + 6); c.rotate(Math.PI / 2); c.globalAlpha = .9;
    window.HeroArt?.drawHeroSprite?.(c, p.tankId, {aimAngle: Math.PI / 2, moveAngle: Math.PI / 2, walk: 0, moving: false, frame: 0, recoil: 0, time: 0, shield: 0, showShadow: false, ringsHeld: 2, reloadProgress: 0, charge: 0, swing: 0, scale: 1, footX: 0, footY: 22});
    c.restore(); c.globalAlpha = 1;
    if (p.help > 0) {
      c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#5fd35a'; c.beginPath(); c.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.help)); c.stroke();
    }
    const up = Math.round(Math.sin(t * 5) * 2);
    this.outlined(i === me ? 'BẠN GỤC RỒI' : 'CỨU ' + p.name.toUpperCase() + '!', x, y - 30 + up, i === me ? '#ffb0a0' : '#8dffb0', 12);
  },

  drawFoeShot(b, t) {
    const style = Dungeon.STYLES[b.foe - 1], art = foeShot(style, Math.round(b.rad)), c = this.ctx, x = Math.round(b.x), y = Math.round(b.y);
    const a = Math.atan2(b.vy, b.vx);
    c.fillStyle = 'rgba(8, 6, 16, .3)'; c.fillRect(x - b.rad, y + 13, b.rad * 2, 4);
    if (!this.reduced && (style === 'lua' || style === 'manh' || style === 'giao' || style === 'nhot')) {
      const wx = Math.round(x - Math.cos(a) * (b.rad + 7)), wy = Math.round(y - Math.sin(a) * (b.rad + 7));
      c.fillStyle = style === 'lua' ? '#ffcf5a' : style === 'manh' ? '#9ef4ff' : style === 'giao' ? '#ffe08a' : '#c8ff8a';
      c.fillRect(wx - 1, wy - 1, 3, 3);
    }
    c.save(); c.translate(x, y);
    if (style === 'ten' || style === 'giao' || style === 'manh' || style === 'lua' || style === 'nhot') c.rotate(a); else if (style === 'xuong') c.rotate(t * 12 + b.id);
    c.drawImage(art, -art.width / 2, -art.height / 2);
    c.restore();
  },

  // ---- Light: the room you are in is bright, rooms you know are dim, the rest is dark -----------------
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    const c = this.ctx, w = Math.round(this.W / 4), h = Math.round(this.H / 4), k = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d');
    const seen = s.dg.seen, here = s.plan.rooms.findIndex(r => target && target.x > r.x0 * T - 20 && target.x < (r.x1 + 1) * T + 20 && target.y > r.y0 * T - 20 && target.y < (r.y1 + 1) * T + 20);
    d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(9, 7, 22, .95)'; d.fillRect(0, 0, w, h);
    d.globalCompositeOperation = 'destination-out';
    s.plan.rooms.forEach((r, n) => {
      const goal = n === here ? 1 : seen[n] >= '2' ? .5 : 0;
      this.lit[n] += clamp(goal - this.lit[n], -dt * 1.4, dt * 2.6);
      if (this.lit[n] < .01) return;
      for (const [pad, a] of [[52, .3], [34, .4], [16, .55], [0, .55]]) {
        const x = (r.x0 * T - pad - camX) * Z * k, y = (r.y0 * T - pad - 14 - camY) * Z * k, rw = ((r.x1 - r.x0 + 1) * T + pad * 2) * Z * k, rh = ((r.y1 - r.y0 + 1) * T + pad * 2 + 14) * Z * k;
        if (x > w || y > h || x + rw < 0 || y + rh < 0) continue;
        d.fillStyle = 'rgba(0, 0, 0, ' + a * this.lit[n] + ')'; d.fillRect(x, y, rw, rh);
      }
    });
    const lamp = (x, y, r, a) => {
      const px = (x - camX) * Z * k, py = (y - camY) * Z * k, pr = r * Z * k;
      if (px < -pr || py < -pr || px > w + pr || py > h + pr) return;
      const g = d.createRadialGradient(px, py, pr * .12, px, py, pr);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.5, 'rgba(0,0,0,' + a * .62 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    };
    if (target) lamp(target.x, target.y, 330, 1);
    this.blastLight(lamp);
    s.players.forEach(p => { if (p.alive && p.team === 'hero' && p !== target) lamp(p.x, p.y, 190, .8); });
    c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H); c.imageSmoothingEnabled = false;
  },

  // ---- On top of the picture: boss bar, titles --------------------------------------------------------
  dungeonHud(s, me, t, dt) {
    const c = this.ctx, dg = s.dg, meP = s.players[me], HW = this.hudW, X = HW / 2, low = this.hudH - 576, {x: TX, w: TW, y: TY} = this.top;
    // The talents you have, top left. A phone has your cards there: it lists them when the game is paused.
    if (meP?.perks?.length && !this.pad) {
      const count = new Map();
      for (const id of meP.perks) count.set(id, (count.get(id) || 0) + 1);
      let k = 0;
      for (const [id, n] of count) {
        const x = 14 + k % 6 * 36, y = 14 + Math.floor(k++ / 6) * 36;
        c.fillStyle = 'rgba(20, 16, 29, .72)'; c.fillRect(x - 3, y - 3, 32, 32);
        c.drawImage(talentCanvas(id), x, y, 26, 26);
        if (n > 1) this.outlined('x' + n, x + 27, y + 27, '#ffe27a', 11, 'right');
      }
    }
    if (s.phase === 'countdown') {
      const floor = Dungeon.FLOORS[dg.floor - 1];
      c.fillStyle = 'rgba(12, 8, 22, .66)'; c.fillRect(0, low + 386, HW, 78);
      this.outlined('TẦNG ' + dg.floor + ' · ' + floor.name.toUpperCase() + (dg.tier ? ' · BẬC ' + dg.tier : ''), X, low + 424, '#ffcf40', this.fit(28));
      this.outlined(dg.floor === 1 ? 'Dọn sạch từng phòng, tìm trùm, xuống tầng dưới. Vệt đỏ trên đất: tránh ra!' : 'Trùm tầng này: ' + MOBS[s.plan.boss].name, X, low + 449, '#d8d2f0', this.fit(13));
    }
    if (s.phase === 'play' && !dg.intro) this.dungeonArrows(s, me, t);
    const chief = s.players.find(p => p.alive && p.tankId === 'mob' && MOBS[p.kind]?.big);
    if (chief && s.phase !== 'end') {
      const def = MOBS[chief.kind], boss = def.big === 2, w = Math.round(Math.min(boss ? this.pad ? 340 : 420 : 280, TW - 24)), x = Math.round(TX - w / 2), y = TY + (this.pad ? 29 : 34), f = clamp(chief.hp / chief.maxHp, 0, 1);
      this.bossLag = this.bossWho === chief.kind ? Math.max(f, this.bossLag - dt * .35) : f; this.bossWho = chief.kind;
      c.fillStyle = INK; c.fillRect(x - 4, y - 4, w + 8, 20); c.fillStyle = boss ? '#d6961e' : '#8d88a6'; c.fillRect(x - 2, y - 2, w + 4, 16);
      c.fillStyle = '#2a1420'; c.fillRect(x, y, w, 12); c.fillStyle = '#ffe0b0'; c.fillRect(x, y, w * this.bossLag, 12); c.fillStyle = '#c5233a'; c.fillRect(x, y, w * f, 12); c.fillStyle = '#ff6a5a'; c.fillRect(x, y, w * f, 4);
      if (boss) this.dungeonStance(s, chief, x, y, w, t, dt); else { c.fillStyle = INK; c.fillRect(Math.round(TX) - 1, y, 2, 12); }
      this.outlined((chief.alias?.name || def.name).toUpperCase(), TX, y - 9, '#ffe6c0', 15);
    } else this.bossWho = '';
    if (dg.intro && MOBS[dg.intro.k]) {
      // The curtain: two bars and a name.
      const full = MOBS[dg.intro.k].big === 2 ? 2.8 : 1.6, age = full - dg.intro.t, a = Math.min(1, age * 5, dg.intro.t * 4), slide = (1 - Math.min(1, age * 4)) * 260;
      c.save(); c.globalAlpha = a;
      if (full > 2) { c.fillStyle = 'rgba(8, 6, 16, .92)'; const tall = this.pad ? 34 : 54; c.fillRect(0, 0, HW, tall * a); c.fillRect(0, this.hudH - tall * a, HW, tall * a); }
      c.fillStyle = 'rgba(12, 8, 22, .72)'; c.fillRect(0, low + 392, HW, 84); c.fillStyle = '#c5233a'; c.fillRect(0, low + 392, HW, 3); c.fillRect(0, low + 473, HW, 3);
      this.outlined((dg.intro.name || MOBS[dg.intro.k].name).toUpperCase(), X - slide, low + 440, '#ffe6c0', this.fit(38));
      this.outlined(dg.intro.title || MOBS[dg.intro.k].title || 'Tinh anh gác tầng này', X + slide, low + 464, '#ff9a7a', 15);
      c.restore();
    } else if (s.plan.rooms[dg.room] && dg.shut.includes('1') && dg.wave[1] > 1) {
      this.outlined('ĐỢT ' + Math.max(1, dg.wave[0]) + '/' + dg.wave[1], TX, TY + (chief ? 72 : 34), '#ffcf40', 15);
    }
    this.dungeonNotes(s, me, t, dt);
    if (this.clearText > 0) {
      this.clearText -= dt;
      c.save(); c.globalAlpha = Math.min(1, this.clearText * 3); this.outlined('PHÒNG ĐÃ SẠCH', TX, TY + 128 - Math.max(0, this.clearText - 1) * 30, '#a9f59a', 26); c.restore();
    }
    if (meP && !meP.alive && s.phase === 'play') {
      const friend = s.players.some(p => p.alive && p.team === 'hero');
      c.fillStyle = 'rgba(10, 8, 18, .6)'; c.fillRect(0, low + 392, HW, 62);
      this.outlined('BẠN GỤC RỒI', X, low + 420, '#ff9a8a', 22);
      this.outlined(friend ? 'Đồng đội đứng cạnh bạn là bạn dậy được' : dg.flags > 0 ? 'Cờ Hồi Sinh sắp dựng cả đội dậy' : 'Cả đội đã gục', X, low + 443, '#d8d2f0', 13);
    }
  },

  fit(size) { return this.pad ? Math.max(12, Math.round(size * Math.min(1, this.hudW / 900))) : size; },   // big words on a narrow picture

  // Arrows at the edge of the picture: a friend who fell, the last monsters, and when the room is
  // clean the gates that lead somewhere new or the stairs.
  dungeonArrows(s, me, t) {
    const meP = s.players[me], dg = s.dg, c = this.ctx, Z = this.zoom / this.ui, W = this.hudW, H = this.hudH, goals = [];
    if (!meP) return;
    const foes = s.players.filter(p => p.alive && p.tankId === 'mob');
    for (const p of s.players) if (p.team === 'hero' && !p.away && p !== meP && !p.alive) goals.push([p.x, p.y, '#5fd35a', '+']);
    if (foes.length) { if (foes.length <= 4 || foes.some(p => MOBS[p.kind]?.big)) for (const p of foes) if (foes.length <= 4 || MOBS[p.kind]?.big) goals.push([p.x, p.y, '#ff5a4a', '!']); }
    else if (dg.stairs) goals.push([dg.stairs.x, dg.stairs.y, '#8df2ff', '']);
    else if (meP.alive && !dg.shut.includes('1')) s.plan.rooms.forEach((r, n) => {
      // The corridor to a room nobody has been in, from the room we are in.
      if (r.from !== dg.room || dg.seen[n] !== '1') return;
      const d = s.plan.doors.filter(q => q.room === dg.room || q.room === n).sort((a, b) => Math.hypot(a.x + a.w / 2 - (r.x0 + r.x1 + 1) * 32, a.y + a.h / 2 - (r.y0 + r.y1 + 1) * 32) - Math.hypot(b.x + b.w / 2 - (r.x0 + r.x1 + 1) * 32, b.y + b.h / 2 - (r.y0 + r.y1 + 1) * 32)).at(0);
      if (d) goals.push([d.x + d.w / 2, d.y + d.h / 2, '#ffcf40', '']);
    });
    for (const [x, y, color, mark] of goals) {
      const px = (x - this.camX) * Z, py = (y - this.camY) * Z;
      if (px > 24 && px < W - 24 && py > 24 && py < H - 24) continue;
      const a = Math.atan2(py - H / 2, px - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 44) / Math.abs(Math.sin(a) || 1e-6)), ax = Math.round(W / 2 + Math.cos(a) * k), ay = Math.round(H / 2 + Math.sin(a) * k), push = Math.sin(t * 6) * 3;
      c.save(); c.translate(ax + Math.cos(a) * push, ay + Math.sin(a) * push); c.rotate(a);
      c.fillStyle = INK; c.beginPath(); c.moveTo(21, 0); c.lineTo(-10, -16); c.lineTo(-5, 0); c.lineTo(-10, 16); c.closePath(); c.fill();
      c.fillStyle = color; c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, -11); c.lineTo(-2, 0); c.lineTo(-6, 11); c.closePath(); c.fill();
      c.restore();
      if (mark) this.outlined(mark, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18 + 6, color, 16);
    }
  },

  // ---- The map: rooms as boxes, only what the party knows ----------------------------------------------
  dungeonMap(s, me, t, rx, ry, rw, rh, full) {
    const c = this.ctx, plan = s.plan, dg = s.dg, k = rw / Dungeon.COLS, X = x => rx + x * k, Y = y => ry + y * k;
    c.save();
    c.fillStyle = '#14101de6'; c.fillRect(rx - 4, ry - 4, rw + 8, rh + 8); c.strokeStyle = '#d6961e'; c.lineWidth = 2; c.strokeRect(rx - 2, ry - 2, rw + 4, rh + 4);
    c.fillStyle = '#1a1628'; c.fillRect(rx, ry, rw, rh);
    const know = n => +dg.seen[n] || 0;
    plan.rooms.forEach((r, n) => {
      if (r.from < 0 || !(know(n) >= 2 || know(r.from) >= 2)) return;
      const q = plan.rooms[r.from], ax = (r.x0 + r.x1 + 1) / 2, ay = (r.y0 + r.y1 + 1) / 2, bx = (q.x0 + q.x1 + 1) / 2, by = (q.y0 + q.y1 + 1) / 2, flat = Math.abs(ax - bx) > Math.abs(ay - by);
      const mx = (Math.floor(Math.min(r.x0, q.x0) / 24) + .5) * 24, my = (Math.floor(Math.min(r.y0, q.y0) / 16) + .5) * 16;
      c.fillStyle = know(n) >= 2 && know(r.from) >= 2 ? '#8d86b4' : '#4b4569';
      if (flat) c.fillRect(X(Math.min(ax, bx)), Y((Math.floor(r.y0 / 16) + .5) * 16) - 1.5 * k, Math.abs(ax - bx) * k, 3 * k); else c.fillRect(X((Math.floor(r.x0 / 24) + .5) * 24) - 1.5 * k, Y(Math.min(ay, by)), 3 * k, Math.abs(ay - by) * k);
    });
    plan.rooms.forEach((r, n) => {
      const v = know(n);
      if (!v) return;
      const x = Math.round(X(r.x0)), y = Math.round(Y(r.y0)), w = Math.round((r.x1 - r.x0 + 1) * k), h = Math.round((r.y1 - r.y0 + 1) * k), here = dg.room === n;
      c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, h + 2);
      c.fillStyle = here ? '#ffcf40' : v === 1 ? '#4b4569' : '#a9a2cf'; c.fillRect(x, y, w, h);
      c.fillStyle = v === 1 ? '#241f36' : v === 2 && here && dg.shut.includes('1') ? '#6a2434' : r.k === 'shop' ? '#5a3f2c' : r.k === 'chest' ? '#5c3a24' : r.k === 'event' ? '#24505a' : '#544d78';
      const b = full ? 2 : 1; c.fillRect(x + b, y + b, w - 2 * b, h - 2 * b);
      const chest = s.chests.some(q => !q.opened && q.x > r.x0 * T && q.x < (r.x1 + 1) * T && q.y > r.y0 * T && q.y < (r.y1 + 1) * T);
      const icon = ICON[r.k] && !(r.k === 'chest' && v > 1 && !chest) ? ICON[r.k] : v > 1 && chest ? ICON.chest : null, scale = full ? 4 : 2;
      if (icon) { c.globalAlpha = v === 3 && r.k !== 'shop' && !chest ? .45 : 1; icon(c, x + w / 2, y + h / 2, scale); c.globalAlpha = 1; }
      else if (v === 1) this.mapMark('?', x + w / 2, y + h / 2, full);
    });
    s.players.forEach((p, i) => {
      if (p.tankId === 'mob' || p.away) return;
      const x = X(p.x / T), y = Y(p.y / T), r = full ? 5 : i === me ? 3.2 : 2.6;
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 1.5, 0, TAU); c.fill(); c.fillStyle = !p.alive ? '#ff5a4f' : i === me ? '#ffffff' : '#64f4ff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (full) this.outlined(i === me ? 'BẠN' : p.name, x, y - 9, i === me ? '#ffe875' : '#64f4ff', 11);
    });
    if (dg.stairs) { c.fillStyle = Math.floor(t * 4) % 2 ? '#8df2ff' : '#2796b4'; c.fillRect(X(dg.stairs.x / T) - 3, Y(dg.stairs.y / T) - 3, 6, 6); }
    if (!full) {
      c.fillStyle = 'rgba(20, 16, 29, .88)'; c.fillRect(rx - 2, ry + rh + 4, rw + 4, 20); c.strokeStyle = '#d6961e'; c.lineWidth = 1.5; c.strokeRect(rx - 2, ry + rh + 4, rw + 4, 20);
      c.font = '900 11px VN, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffcf40'; c.fillText('Tầng ' + dg.floor + '/' + s.target + ' · ' + Dungeon.FLOORS[dg.floor - 1].name, rx + 5, ry + rh + 18, rw - (this.pad ? 8 : 34));
      if (!this.pad) { c.textAlign = 'right'; c.fillStyle = '#7dd3fc'; c.fillText('[M]', rx + rw - 5, ry + rh + 18); }
    }
    c.restore();
  },
  mapMark(text, x, y, full) { const c = this.ctx; c.font = '900 ' + (full ? 20 : 10) + 'px VN, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#8d86b4'; c.fillText(text, x, y + (full ? 7 : 4)); },

  // ---- Events: sounds, sparks, shakes. Returns whether this file took care of it -----------------------
  dungeonBurst({x, y, type, player, item}) {
    const p = this.s.players[player], mine = player === this.me, near = this.s.players[this.me], calm = this.reduced;
    if (this.bossBurst({x, y, type, player, item}, p, mine)) return true;
    const shake = v => { if (!calm && (!near || Math.hypot(near.x - x, near.y - y) < 620)) this.shake = Math.max(this.shake, v); };
    const spray = (n, colors, speed, size = 4, life = .4, up = 0, g = 0) => { for (let k = 0; k < (calm ? Math.ceil(n / 3) : n); k++) { const a = Math.random() * TAU, v = speed * (.35 + Math.random() * .8); this.particles.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, ttl: life * (.5 + Math.random() * .7), color: colors[k % colors.length], size, g}); } };
    // Many of the same at once (ten arrows, a pile of coins) are one sound.
    const play = name => { const now = performance.now(), last = this.played ??= {}; if (now - (last[name] || 0) > 55) { last[name] = now; this.sound(name); } };
    const say = (text, color, ttl = 1) => this.labels.push({x, y: y - 34, text, color, ttl});
    switch (type) {
      case 'quaiha': {
        const big = MOBS[p?.kind]?.big || 0;
        spray(big ? 46 : 14, BITS[p?.kind] || BITS.cung, big ? 260 : 150, big ? 6 : 4, big ? .8 : .4, 40);
        this.blast(big ? 'vo' : 'tan', x, y - 4, big ? 64 : 12 + (MOBS[p?.kind]?.r || 14), {tone: BITS[p?.kind] || BITS.cung});
        play(big ? 'quaiToHa' : 'quaiHa'); if (big) shake(.55);
        return true;
      }
      case 'guc': play('guc'); spray(16, ['#ff6a5a', '#ffb0a0', '#ffffff'], 130); if (mine) shake(.4); return true;
      case 'tai': if (mine) play('tai'); spray(18, ['#ffe27a', '#ffffff', '#ffcf40'], 120, 3, .6, 60); return true;
      case 'ne': say('NÉ!', '#8df2ff', .7); if (mine) play('ne'); return true;
      case 'giap': spray(4, ['#ffffff', '#c6dae6'], 130, 3, .16); if (!this.plateAt || performance.now() - this.plateAt > 260) { this.plateAt = performance.now(); say('GIÁP!', '#c6dae6', .5); play('giapKeng'); } return true;
      case 'gai': spray(14, ['#a9f59a', '#ffffff'], 210, 3, .2); return true;
      case 'chi': { const n = this.tracks[player]?.number; if (n) { n.color = '#ffcf40'; n.ttl = .9; } spray(6, ['#ffcf40', '#ffffff'], 170, 3, .2); return true; }
      case 'boom': this.blast('lua', x, y, item === 'thung' ? Dungeon.RULES.barrel.radius : 84); if (item === 'thung') spray(12, WOOD, 230, 5, .55, 90, 520); play('no'); shake(item === 'thung' ? .45 : .3); return true;
      case 'choang': play('choang'); if (MOBS[p?.kind]?.big) say('CHOÁNG!', '#ffcf40', 1); return true;
      case 'goi': play('goi'); return true;
      case 'phun': {
        play('phun');
        if (MOBS[p?.kind]?.big === 2 && !calm) {
          const a = p.a || 0, mx = x + Math.cos(a) * 44, my = y + Math.sin(a) * 32 - 14, cols = BITS[p.kind] || ['#fff'];
          for (let k = 0; k < 8; k++) {
            const pa = a + (Math.random() - .5) * 1.1, v = 120 + Math.random() * 140;
            this.particles.push({x: mx, y: my, vx: Math.cos(pa) * v, vy: Math.sin(pa) * v - 20, ttl: .28 + Math.random() * .16, color: cols[k % cols.length], size: 4});
          }
        }
        return true;
      }
      case 'ban': play('banTen'); return true;
      case 'huc': {
        play('huc');
        if (MOBS[p?.kind]?.big === 2) {
          const cols = BITS[p.kind] || ['#ffcf5a', '#ffffff'];
          this.flash('charge', x, y + 6, 86, {a: p.a || 0, color: cols[0]});
          this.spawnBossRing(x, y + 10, 96, cols[0], cols[1] || '#ffffff');
          spray(12, cols, 220, 4, .38, 45, 220);
        }
        return true;
      }
      case 'dap': {
        const big = MOBS[p?.kind]?.big === 2, k = p?.kind;
        play('dap'); shake(big ? .48 : .2);
        if (!big) { this.blast('bui', x, y + 6, 60, {heavy: false}); return true; }
        if (k === 'vua') {
          this.blast('bui', x, y + 6, 102, {heavy: true});
          this.blast('tan', x, y, 82, {tone: BITS.vua});
          this.spawnBossRing(x, y + 10, 146, '#8af264', '#f4ffd8');
          spray(20, ['#8af264', '#c8ff8a', '#2a7658', '#ffffff'], 270, 5, .62, 130, 460);
        } else if (k === 'lo') {
          this.blast('bui', x, y + 6, 114, {heavy: true});
          this.blast('lua', x, y, 78);
          this.spawnBossRing(x, y + 10, 152, '#ff8624', '#fff2b0');
          spray(18, ['#fff2b0', '#ffb53c', '#ee6a1c', '#98a0b2'], 280, 5, .6, 140, 440);
        } else if (k === 'cua') {
          this.blast('bui', x, y + 6, 108, {heavy: true});
          this.spawnBossRing(x, y + 10, 148, '#6ce6ff', '#ffffff');
          spray(18, ['#a1f0f7', '#52c2e2', '#ffffff', '#ec8d57'], 290, 5, .62, 140, 480);
        } else if (k === 'nhenchua') {
          this.blast('bui', x, y + 6, 104, {heavy: true});
          this.flash('to', x, y, 86);
          this.spawnBossRing(x, y + 10, 142, '#f26a9a', '#ffe0f2');
          spray(16, ['#f5c2e7', '#c4566a', '#ffffff', '#f7d76d'], 250, 4, .55, 110, 380);
        } else if (k === 'tuongquan') {
          this.blast('bui', x, y + 6, 112, {heavy: true});
          this.spawnBossRing(x, y + 10, 150, '#ffcf5a', '#ff6a4a');
          spray(18, ['#fff2b0', '#ffcf5a', '#b93636'], 270, 5, .58, 130, 420);
        } else if (k === 'nghe') {
          this.blast('bui', x, y + 6, 118, {heavy: true});
          this.spawnBossRing(x, y + 10, 158, '#6ce8b0', '#fff4b8');
          spray(20, ['#6ce8b0', '#f7d76d', '#d6d9d8', '#ffffff'], 290, 5, .65, 145, 480);
        } else {
          this.blast('bui', x, y + 6, 96, {heavy: true});
        }
        return true;
      }
      case 'dam': {
        play('dam');
        this.flash('xslash', x, y - 6, 46, {color: p?.kind === 'nhenchua' ? '#ff5e8a' : '#ffcf5a'});
        spray(10, p?.kind === 'nhenchua' ? ['#ff9ec0', '#ffffff', '#c4566a'] : ['#ffe27a', '#ffffff'], 190, 4, .36, 45, 220);
        return true;
      }
      case 'vung': {
        play('vung');
        if (MOBS[p?.kind]?.big === 2) {
          const a = p.a || 0, hand = (this._bossSwing = -(this._bossSwing || 1));
          if (p.kind === 'cua') {
            this.flash('bosscut', x, y - 10, 148, {a, half: .92, tone: 'dien', hand});
            spray(14, ['#a1f0f7', '#52c2e2', '#ffffff'], 260, 4, .42, 60, 300);
            shake(.24);
          } else if (p.kind === 'tuongquan') {
            this.flash('bosscut', x, y - 14, 138, {a, half: .82, tone: 'vang', hand});
            this.flash('lance', x, y - 14, 175, {a, tone: 'do'});
            spray(14, ['#fff2b0', '#ffcf5a', '#df483c'], 280, 4, .42, 60, 260);
            shake(.26);
          } else {
            this.flash('bosscut', x, y - 12, 128, {a, half: .9, tone: 'do', hand});
          }
        }
        return true;
      }
      case 'roi': this.blast('bui', x, y, 54); play('roi'); shake(.12); return true;
      case 'gam': {
        play('gam'); shake(.72); this.blast('gam', x, y, 174);
        const big = MOBS[p?.kind]?.big === 2, cols = BITS[p?.kind] || ['#ff8a5a', '#fff2b0'];
        const stageNow = this.s.dg.stage || 1;
        const isStageUp = big && this._bossGamStage !== stageNow && stageNow > 1;
        if (big) this._bossGamStage = stageNow;
        if (p?.kind === 'nghe' && !isStageUp) {
          // Nghê Đá's directional golden-jade sonic roar wave cone!
          this.flash('roar', x, y - 14, 270, {a: p.a || 0, w: .62});
          this.spawnBossRing(x, y + 10, 128, '#6ce8b0', '#fff4b8');
          spray(18, ['#6ce8b0', '#fff4b8', '#d6d9d8'], 320, 5, .52, 60, 240);
        } else {
          if (big) {
            this.spawnBossRing(x, y + 10, 210, cols[0], '#fff4c8');
            this.spawnBossRing(x, y + 10, 145, '#ff5a4a', '#ffffff');
          }
          say(big && stageNow === 3 ? 'LIỀU MẠNG!' : 'NỔI ĐIÊN!', '#ff8a5a', 1.2);
        }
        return true;
      }
      case 'boss': play('trumRa'); shake(.35); return true;
      case 'dot': play('dot'); return true;
      case 'cong': play('cong'); shake(.18); return true;
      case 'mocong': play('mocong'); return true;
      case 'keo': spray(14, ['#8df2ff', '#ffffff'], 110, 3, .35); return true;
      case 'sach': play('sach'); this.clearText = 1.5; return true;
      case 'haboss': play('haBoss'); shake(.95); {
        // Dramatic multi-beat Soul Knight chained explosions before final boss shatter + gold confetti!
        const tone = BITS[p?.kind] || BITS.cung;
        if (p && !calm) this.dying = {kind: p.kind, x, y, left: !!this.tracks[player]?.left, t: 0};
        const mid = y - (sheetOf(p?.kind)?.top || 60) * .55;
        if (!calm) {
          const pts = [[-44, -28], [38, 8], [-18, 32], [32, -38], [-32, 12], [10, -14]];
          for (let k = 0; k < pts.length; k++) this.blast(k % 2 ? 'lua' : 'tan', x + pts[k][0], mid + pts[k][1], 52, {tone, wait: .095 * k});
        }
        this.spawnBossRing(x, y + 12, 220, '#ffcf5a', '#ffffff');
        this.blast('bui', x, y + 18, 185, {wait: calm ? 0 : .62, heavy: true});
        this.blast('vo', x, mid, 148, {tone, wait: calm ? 0 : .60});
        spray(34, ['#ffcf40', '#ffffff', '#ffe27a', tone[0]], 310, 5, 1.0, 190, 440);
        return true;
      }
      case 'chong': play('chong'); return true;
      case 'thung': spray(14, this.s.mapTheme === 'langmo' ? ['#d2905e', '#86452f', '#efbf8d'] : WOOD, 170, 5, .5, 90, 520); this.blast('tan', x, y, 26, {tone: this.s.mapTheme === 'langmo' ? 'langmo' : 'dat'}); play('thung'); return true;
      case 'xu': play('xu'); return true;
      case 'tim': spray(8, ['#ff5d73', '#ffb8c4'], 70, 3, .5, 40); play('tim'); return true;
      case 'mua': play('mua'); spray(20, ['#ffe27a', '#ffffff'], 130, 3, .6, 50); say('Cảm ơn quý khách!', '#a9f59a', 1.5); return true;
      case 'co': play('co'); shake(.4); for (const h of this.s.players) if (h.team === 'hero') this.blast('co', h.x, h.y, 90); say('CỜ HỒI SINH!', '#a9f59a', 1.8); return true;
      case 'xuong': play('xuong'); return true;
    }
    return false;
  }
});
})();
