// The jump from the plane, seen: how high a jumper is, how height looks from above, and the heroes'
// poses in the air. The rules (how long, how fast, where) are in Engine.glide; the parachute's cloth
// and the clouds are in scenery.js; render.js#drawSky puts it all together.
(() => {
  'use strict';
  const DEPTH = 0.765;   // the camera's distance grows by this much from the ground to the plane
  const LIFT = 150;      // px a thing at the plane's height is drawn above its spot on the ground
  const FALLBACK = {time: 6.5, fall: 2.2};
  const chute = () => window.Engine?.CHUTE || FALLBACK;

  // ---- Height ------------------------------------------------------------------------------------
  // p.alt runs evenly from 1 to 0, a real fall does not: it gathers speed, the canopy brakes it
  // hard, then it sinks slowly and flares over the ground. 1 = the plane, 0 = the ground.
  let table = null;
  function height(alt) {
    if (!table) {
      const {time, fall} = chute(), n = 260, speed = t =>
        t < 0.8 ? 0.12 + 0.88 * (t / 0.8) ** 1.2 : t < fall ? 1 :
          t < fall + 0.4 ? 1 - 0.93 * Math.sin((t - fall) / 0.4 * Math.PI / 2) :
            t < fall + 0.9 ? 0.07 + 0.13 * (t - fall - 0.4) / 0.5 : t > time - 0.6 ? 0.1 : 0.2;
      table = new Float32Array(n + 1);
      for (let k = n - 1; k >= 0; k--) table[k] = table[k + 1] + speed((k + 0.5) / n * time);
      for (let k = n; k >= 0; k--) table[k] /= table[0];
    }
    const x = (1 - Math.max(0, Math.min(1, alt))) * 260, k = Math.min(259, Math.floor(x));
    return table[k] + (table[k + 1] - table[k]) * (x - k);
  }
  // Seconds since the jump, and since the canopy left its bag (negative in free fall).
  const elapsed = alt => (1 - alt) * chute().time;
  const opening = alt => elapsed(alt) - chute().fall;
  // Canopy stage for Scenery.canopy: streams out, fills, overshoots, settles. -1: still packed.
  const stage = since => since < 0 ? -1 : since < 0.16 ? 0 : since < 0.28 ? 1 : since < 0.38 ? 2 : since < 0.58 ? 3 : 4;
  // The zoom that keeps someone at this height the same size on the screen, given the zoom on the ground.
  const zoom = (ground, h) => ground / (1 + DEPTH * h);
  // How much larger a thing at height h looks than it would on the ground, seen by a camera that
  // follows someone at height mine; it also moves that much faster across the screen. Things above
  // your hero stop growing at a fifth over its own size, so a plane or a jumper up there stays whole.
  const near = (mine, h) => Math.min((1 + DEPTH * mine) * 1.2, (1 + DEPTH * mine) / Math.max(0.2, 1 + DEPTH * (mine - h)));
  // Close to the top of the map things are drawn less high, so they stay on the screen.
  const lift = (h, y) => LIFT * h * Math.max(0.25, Math.min(1, (y - 20) / 230));

  // ---- Poses -------------------------------------------------------------------------------------
  // Made from each hero's own standing frames (front, both three-quarter views, back): the arms and
  // whatever they hold are taken off, new arms reach out or up, the legs spread or swing.
  // Rows and columns are in the 56 x 48 cell, columns counted from the feet's anchor.
  //   neck, hip: the first row of the body and of the legs; body, legs: [left, right] columns kept,
  //   per view [front, right, left, back]; hair: the same for the rows above the neck.
  //   sleeve: dark, middle, light; hand: middle, light; wrap: cloth over a bare arm that was in front;
  //   tail: a scarf or ribbon that streams from the neck.
  const all = (l, r) => [[l, r], [l, r], [l, r], [l, r]];
  const SPEC = {
    'nam-sung-luc': {neck: 22, hip: 35, hair: all(-12, 12), body: all(-6, 6), legs: all(-6, 7),
      sleeve: ['#3a1a1c', '#6b3528', '#8a4c30'], hand: ['#e8b98a', '#ffdba4'], tail: ['#691928', '#a83234']},
    'nu-tieu-lien': {neck: 23, hip: 35, hair: all(-16, 16), body: all(-4, 5), legs: all(-7, 7), low: 27,
      sleeve: ['#8a7480', '#d8c0b8', '#f6e6d6'], hand: ['#ebd7ca', '#fdeccf'], wrap: ['#271f39', '#35314e']},
    'lao-thu': {neck: 23, hip: 36, hair: all(-9, 10), body: all(-5, 6), legs: all(-6, 7),
      sleeve: ['#4f262d', '#895d45', '#b67d54'], hand: ['#e0a878', '#fbce9e'], tail: ['#702933', '#c43c3c']},
    'ky-su-drone': {neck: 22, hip: 34, hair: all(-13, 13), body: all(-4, 5), legs: all(-6, 7),
      sleeve: ['#712732', '#db723a', '#f08a4c'], hand: ['#401f30', '#603231']},
    'song-kiem': {neck: 20, hip: 37, hair: all(-13, 12), body: all(-3, 4), legs: all(-5, 7),
      sleeve: ['#8a5f60', '#dcb09c', '#f3d1b6'], hand: ['#514f6c', '#a0afc3'], tail: ['#31467a', '#4c6893']},
    'roi-su': {neck: 23, hip: 38, hair: all(-13, 13), body: all(-6, 6), legs: all(-7, 8),
      sleeve: ['#2d2332', '#4d3744', '#6b5058'], hand: ['#bd8a79', '#e8c6a2']},
    'hiep-si': {neck: 22, hip: 36, hair: all(-9, 13), body: all(-6, 7), legs: [[-9, 13], [-10, 12], [-12, 10], [-11, 11]],
      sleeve: ['#3a3548', '#7b8293', '#c2c7cd'], hand: ['#5b5f73', '#c2c7cd']},
    'vong-dao': {neck: 24, hip: 38, hair: all(-14, 15), body: all(-5, 6), legs: all(-6, 7),
      sleeve: ['#17453e', '#21957a', '#46c49c'], hand: ['#d99e6e', '#ffe2b8']}
  };
  const STYLE = {red: 'nam-sung-luc', green: 'nu-tieu-lien', hunter: 'lao-thu', engineer: 'ky-su-drone',
    blade: 'song-kiem', puppeteer: 'roi-su', knight: 'hiep-si', chakram: 'vong-dao'};
  const INK = 0xff1d1014;  // #14101d, as ABGR
  const abgr = hex => (0xff000000 | parseInt(hex.slice(5, 7), 16) << 16 | parseInt(hex.slice(3, 5), 16) << 8 | parseInt(hex.slice(1, 3), 16)) >>> 0;

  const S = 72, CX = 36, FOOT = 58;  // the pose canvas; the feet's anchor in it
  function frame(key, view) {
    const ss = window.SpriteSheets, spec = ss?.manifest?.characters?.[key]?.poses;
    if (!spec || !ss.ready(spec.file)) return null;
    const cv = document.createElement('canvas');
    cv.width = spec.cellW; cv.height = spec.cellH;
    const c = cv.getContext('2d', {willReadFrequently: true});
    c.drawImage(ss.images[spec.file], view * spec.cellW, 0, spec.cellW, spec.cellH, 0, 0, spec.cellW, spec.cellH);
    return {px: new Uint32Array(c.getImageData(0, 0, spec.cellW, spec.cellH).data.buffer), w: spec.cellW, h: spec.cellH, ax: spec.anchor[0], ay: spec.anchor[1]};
  }
  // A limb: 3 px thick along the points, outlined, light on its upper left.
  function limb(out, points, [dark, mid, light], thick = 3) {
    const D = abgr(dark), M = abgr(mid), L = abgr(light), spots = [];
    for (let k = 1; k < points.length; k++) {
      const [x0, y0] = points[k - 1], [x1, y1] = points[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let j = 0; j <= n; j++) spots.push([Math.round(x0 + (x1 - x0) * j / n), Math.round(y0 + (y1 - y0) * j / n)]);
    }
    const put = (x, y, v) => { x += CX; y += FOOT; if (x >= 0 && y >= 0 && x < S && y < S) out[x + y * S] = v; };
    for (const [x, y] of spots) for (let v = -1; v <= thick; v++) for (let u = -1; u <= thick; u++) {
      if ((u === -1 || u === thick) && (v === -1 || v === thick)) continue;
      put(x + u - 1, y + v - 1, INK);
    }
    for (const [x, y] of spots) for (let v = 0; v < thick; v++) for (let u = 0; u < thick; u++) put(x + u - 1, y + v - 1, D);
    for (const [x, y] of spots) for (let v = 0; v < thick - 1; v++) for (let u = 0; u < thick - 1; u++) put(x + u - 1, y + v - 1, M);
    for (const [x, y] of spots) put(x - 1, y - 1, L);
  }
  function ribbon(out, tail, points) {
    const D = abgr(tail[0]), M = abgr(tail[1]);
    points.forEach(([x, y], k) => {
      for (let v = -1; v < 3; v++) for (let u = 0; u < 2; u++) {
        const i = x + u + CX + (y + v + FOOT) * S;
        if (i < 0 || i >= S * S) continue;
        if (v === -1 || v === 2) { if (!out[i]) out[i] = INK; } else out[i] = k % 5 === 4 || v === 1 ? D : M;
      }
    });
  }
  // The standing frame without arms, its legs moved per row by legShift(side, depth 0..1). The
  // three-quarter frames stand mid-stride: their legs are taken from the front one, hanging straight.
  function trunk(out, key, view, legShift) {
    const body = frame(key, view), s = SPEC[key], legView = view === 3 ? 3 : 0, below = legView === view ? body : frame(key, legView);
    if (!body || !below) return false;
    let f = below;
    const wrap = s.wrap?.map(abgr), low = s.low || s.neck;
    const [hl, hr] = s.hair[view], [bl, br] = s.body[view], [ll, lr] = s.legs[legView], deep = f.ay - s.hip;
    const paint = (rows, keep, shift) => {
      for (let y = rows[0]; y < rows[1]; y++) for (let x = 0; x < f.w; x++) {
        let v = f.px[x + y * f.w];
        const u = x - f.ax;
        if (!(v >>> 24) || !keep(u, y)) continue;
        if (wrap && y >= s.neck + 2 && y < s.hip && view !== 3 && (v & 255) > 170) v = wrap[(u + y) % 3 ? 1 : 0];
        const [dx, dy] = shift(u, y), i = u + dx + CX + (y - f.ay + dy + FOOT) * S;
        if (i >= 0 && i < S * S) out[i] = v;
      }
    };
    paint([s.hip, f.h], (u, y) => u >= ll && u <= lr && (y > s.hip + 2 || (u >= bl && u <= br)), (u, y) => legShift(u <= 0 ? -1 : 1, (y - s.hip) / deep));
    f = body;
    paint([s.neck, s.hip], u => u >= bl && u <= br, () => [0, 0]);
    return (over) => { over(); paint([0, low], (u, y) => u >= hl && u <= hr && (y < s.neck || Math.abs(u) > 8), () => [0, 0]); };
  }

  // Doubled in size with its edges kept smooth (scale2x), so a turned sprite stays clean.
  function twice(px, n) {
    const out = new Uint32Array(n * n * 4), at = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : px[x + y * n];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), h = at(x, y + 1), i = (x + y * 2 * n) * 2;
      const split = b !== h && d !== f;
      out[i] = split && d === b ? d : e; out[i + 1] = split && b === f ? f : e;
      out[i + 2 * n] = split && d === h ? d : e; out[i + 2 * n + 1] = split && h === f ? f : e;
    }
    return out;
  }
  // Your own hero wears its light rim in the air as on the ground.
  const RIM = {'nam-sung-luc': '#ffc484', 'nu-tieu-lien': '#968cd0', 'lao-thu': '#8ce2be', 'ky-su-drone': '#ffaa60',
    'song-kiem': '#8ccdff', 'roi-su': '#ffd696', 'hiep-si': '#ffe496', 'vong-dao': '#96eccd'};
  function rimmed(px, n, key) {
    const out = px.slice(), v = abgr(RIM[key]);
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      const i = x + y * n;
      if (!px[i] && (px[i - 1] || px[i + 1] || px[i - n] || px[i + n])) out[i] = v;
    }
    return out;
  }
  function canvasOf(px, n) {
    const cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), img = c.createImageData(n, n);
    new Uint32Array(img.data.buffer).set(px); c.putImageData(img, 0, 0);
    return cv;
  }

  const cache = {}, flat = {}; (globalThis.Repaint ??= []).push(() => { for (const k in cache) delete cache[k]; });
  const TURNS = 24;
  // Free fall, seen from above: face down, arms and legs spread. Drawn centred on the body.
  // angle: where the head points (radians); beat 0 or 1: the wind shakes arms and legs.
  function fall(hero, angle, beat = 0, own = false) {
    const key = STYLE[hero];
    if (!key) return null;
    const turn = ((Math.round((angle + Math.PI / 2) / (2 * Math.PI) * TURNS) % TURNS) + TURNS) % TURNS;
    const id = key + turn + '|' + beat + own;
    if (cache[id]) return cache[id];
    const s = SPEC[key];
    let big = flat[key + beat];
    if (!big) {
      const px = new Uint32Array(S * S), top = s.neck - 46, b = beat ? 1 : 0;
      const head = trunk(px, key, 3, (side, k) => [Math.round(side * (1 + k * (5 + b))), -Math.round(k * 3)]);
      if (!head) return null;
      if (s.tail) ribbon(px, s.tail, Array.from({length: 13}, (_, k) => [-4 - k, top + 3 + Math.round(k * 0.5 + Math.sin(k * 0.8 + beat * 2.4) * 2)]));
      head(() => {
        for (const side of [-1, 1]) {
          const x = v => side < 0 ? -v : v;
          limb(px, [[x(6), top + 5], [x(12), top + 5 - b], [x(15), top - 2 + b]], s.sleeve);
          limb(px, [[x(15), top - 4 + b], [x(15), top - 6 + b]], [s.sleeve[0], ...s.hand]);
        }
      });
      big = flat[key + beat] = twice(twice(px, S), S * 2);
    }
    const out = new Uint32Array(S * S), a = turn / TURNS * 2 * Math.PI, cs = Math.cos(a), sn = Math.sin(a), mid = FOOT - 21;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2;
      const u = Math.floor((dx * cs + dy * sn + CX) * 4), v = Math.floor((-dx * sn + dy * cs + mid) * 4);
      if (u >= 0 && v >= 0 && u < S * 4 && v < S * 4) out[x + y * S] = big[u + v * S * 4];
    }
    return (cache[id] = {img: canvasOf(own ? rimmed(out, S, key) : out, S), x: S / 2, y: S / 2});
  }

  // Under the canopy: hands up on the risers, legs hanging. Drawn from the feet's anchor.
  // view 0 front, 1 right, 2 left, 3 back; swing -3..3: the feet trail to that side;
  // brace: knees up and feet forward, just before touching down.
  function hang(hero, view = 0, swing = 0, brace = false, own = false) {
    const key = STYLE[hero];
    if (!key) return null;
    const id = key + 'h' + view + '|' + swing + '|' + brace + own;
    if (cache[id]) return cache[id];
    const s = SPEC[key], px = new Uint32Array(S * S), top = s.neck - 46;
    const head = trunk(px, key, view, (side, k) => [Math.round(swing * k * k), brace ? -Math.round(k * 3) : 0]);
    if (!head) return null;
    if (s.tail) {
      const to = swing > 0 ? 1 : -1;
      ribbon(px, s.tail, Array.from({length: 11}, (_, k) => [to * (4 + k), top + 3 + Math.round(-k * 0.3 + Math.sin(k * 0.9) * 1.5)]));
    }
    head(() => {});
    for (const side of [-1, 1]) {
      const x = v => side < 0 ? -v : v;
      limb(px, [[x(6), top + 4], [x(10), top - 1], [x(11), -31]], s.sleeve);
      limb(px, [[x(11), -33], [x(11), -35]], [s.sleeve[0], ...s.hand]);
    }
    return (cache[id] = {img: canvasOf(own ? rimmed(px, S, key) : px, S), x: CX, y: FOOT});
  }

  window.Skydive = {height, elapsed, opening, stage, zoom, near, lift, fall, hang, LIFT, DEPTH};
})();
