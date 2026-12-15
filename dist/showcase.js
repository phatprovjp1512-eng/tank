// Soul Knight-inspired handcrafted pixel-art gun-wielding heroes, weapons, cosmic skin,
// and animated torchlit war-courtyard cover on a true low-res pixel grid.
(() => {
  'use strict';
  const lobby = document.getElementById('home');
  const backdrop = document.getElementById('backdrop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#14101d';

  // Modular hero skin registry — easy to add new outfits/themes (Cosmic, Samurai, Mecha, etc.)!
  const SKINS = {
    green: {
      id: 'green', colorIndex: 0,
      armor: ['#183b2c', '#23663e', '#3da64c', '#7de053', '#d6ff85'],
      cape: ['#1a4a34', '#2e7d4a', '#52bd69'],
      face: '#ffe0bd', faceShade: '#e3b388',
      eye: '#14101d', glow: '#9cffd0',
      trim: ['#6b4c2e', '#d69e3a', '#ffe37d'],
      gun: ['#272438', '#4d4b69', '#8a8cb0', '#48c964'],
      style: 'ranger'
    },
    red: {
      id: 'red', colorIndex: 1,
      armor: ['#3d1124', '#7d1b30', '#cc2d38', '#ff5947', '#ffb573'],
      cape: ['#5e1425', '#a82231', '#eb4747'],
      face: '#ffe0bd', faceShade: '#e3b388',
      eye: '#ffbe3b', glow: '#fff2a6',
      trim: ['#422230', '#9c4349', '#ffa047'],
      gun: ['#261e30', '#4f405c', '#8f7ea3', '#ff7b3b'],
      style: 'pyro'
    },
    blue: {
      id: 'blue', colorIndex: 2,
      armor: ['#142347', '#1e488a', '#2b82d9', '#4cc9ff', '#c7f4ff'],
      cape: ['#163263', '#235da6', '#469be6'],
      face: '#1b2238', faceShade: '#14182b',
      eye: '#64f4ff', glow: '#ffffff',
      trim: ['#3f4d6e', '#99b0d6', '#f0f7ff'],
      gun: ['#1f263b', '#4d5c82', '#9db3db', '#64f4ff'],
      style: 'paladin'
    },
    boss: {
      id: 'boss', colorIndex: 3,
      armor: ['#191526', '#2e2942', '#494466', '#726c94', '#aba5cc'],
      cape: ['#4a1122', '#8c1b30', '#cc293e'],
      face: '#14101d', faceShade: '#0c0914',
      eye: '#ff2e4c', glow: '#ff9ea8',
      trim: ['#734112', '#d99121', '#ffe35e'],
      gun: ['#181424', '#3d3754', '#7c7599', '#ffcf40'],
      style: 'boss'
    },
    cosmic: {
      id: 'cosmic', colorIndex: 2,
      armor: ['#140e30', '#2a1a5e', '#5630a8', '#9055ff', '#e8bdff'],
      cape: ['#1a1140', '#3d2280', '#7742d6'],
      face: '#120d26', faceShade: '#0b081a',
      eye: '#ffe86b', glow: '#ffffff',
      trim: ['#633f18', '#dba135', '#fff29e'],
      gun: ['#1d163b', '#493880', '#9680db', '#6cf5ff'],
      style: 'cosmic'
    }
  };
  const BY_INDEX = [SKINS.green, SKINS.red, SKINS.blue, SKINS.boss];

  function pxHelper(c) {
    const px = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };
    const box = (fill, x, y, w, h, outline = INK) => {
      px(outline, x, y + 1, w, h - 2);
      px(outline, x + 1, y, w - 2, h);
      px(fill, x + 1, y + 1, w - 2, h - 2);
    };
    const star4 = (col, x, y, r = 2) => {
      px(col, x, y - r, 1, r * 2 + 1);
      px(col, x - r, y, r * 2 + 1, 1);
      px('#ffffff', x, y, 1, 1);
    };
    return { px, box, star4 };
  }

  // Draw a crisp Soul Knight-style pixel gun centered around grip (0,0) pointing +X.
  function drawGunPixels(c, skin, recoil = 0, muzzle = false) {
    const [g0, g1, g2, accent] = skin.gun;
    const { px, box } = pxHelper(c);
    const rx = -Math.round(recoil * 3);

    c.save();
    c.translate(rx, 0);

    if (skin.style === 'paladin') {
      // Sleek Blue Plasma Blaster with glowing cyan energy cell
      box(g1, -2, -3, 13, 6);
      px(g2, -1, -2, 11, 2);
      px(accent, 2, -1, 6, 2);
      px('#ffffff', 3, -1, 3, 1);
      // Barrel tip
      box(g2, 9, -2, 4, 4);
      px(accent, 11, -1, 1, 2);
      // Grip & hand
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    } else if (skin.style === 'pyro') {
      // Chunky Red Flame Rifle with heated barrel shroud
      box(g1, -3, -3, 15, 6);
      px(g2, -2, -2, 12, 2);
      px(accent, 5, -2, 6, 4);
      px('#ffe875', 6, -1, 4, 2);
      box(g0, 10, -3, 4, 6);
      px('#ff5947', 12, -1, 1, 2);
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    } else if (skin.style === 'boss') {
      // Massive Boss Dark Cannon
      box(g1, -3, -4, 16, 8);
      px(g2, -2, -3, 13, 2);
      px(accent, 3, -3, 3, 6);
      px('#fff099', 4, -2, 1, 2);
      box(accent, 11, -4, 4, 8);
      px('#ff2e4c', 13, -2, 1, 4);
      px(INK, -2, 3, 4, 4); px(g0, -1, 3, 2, 3);
    } else if (skin.style === 'cosmic') {
      // Starlight Galaxy Blaster with floating crystal core
      box(g1, -2, -3, 13, 6);
      px(g2, -1, -2, 10, 2);
      px('#ffe86b', 3, -2, 3, 4);
      px('#ffffff', 4, -1, 1, 2);
      box('#7742d6', 9, -3, 4, 6);
      px(accent, 11, -1, 2, 2);
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    } else {
      // Green Tactical Ranger Carbine
      box(g1, -3, -3, 15, 6);
      px(g2, -2, -2, 13, 2);
      px(accent, 1, -1, 5, 2);
      // Scope on top
      px(INK, 1, -5, 6, 3); px(g2, 2, -4, 4, 1); px(accent, 5, -4, 1, 1);
      // Barrel extension
      px(INK, 11, -2, 4, 4); px(g2, 11, -1, 3, 2);
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    }

    // Muzzle flash on shot
    if (muzzle) {
      px('#ff9e3b', 13, -4, 4, 8);
      px('#ffe875', 14, -3, 4, 6);
      px('#ffffff', 14, -1, 3, 2);
    }
    c.restore();
  }

  // Draw a chunky, expressive Soul Knight chibi pixel hero on a 36x36 native grid (origin at (18, 20)).
  // Supports idle breathing, 4-frame running feet, left/right flip, independent 360° gun aiming,
  // Boss scale, Cosmic twinkling cloak, and Blue's 5s Q pixel-rune energy shield!
  function drawHeroSprite(c, skinKey, opts = {}) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    const [a0, a1, a2, a3, a4] = skin.armor;
    const [cp0, cp1, cp2] = skin.cape;
    const [t0, t1, t2] = skin.trim;
    const {
      aimAngle = 0, walk = 0, moving = false,
      frame = 0, recoil = 0, time = 0,
      shield = 0, showShadow = true
    } = opts;
    const { px, box, star4 } = pxHelper(c);

    const facingLeft = Math.cos(aimAngle) < 0;
    const step = moving ? (Math.floor(walk) & 3) : 0;
    const bob = moving ? (step % 2 === 1 ? -1 : 0) : (frame % 6 < 3 ? 0 : 1);
    const isBoss = skin.style === 'boss';

    c.save();
    c.imageSmoothingEnabled = false;

    // Ground contact shadow
    if (showShadow) {
      px('rgba(11, 8, 20, 0.48)', -8, 10, 16, 4);
      px('rgba(11, 8, 20, 0.30)', -10, 11, 20, 2);
    }

    // Hero body (flips left/right based on aim angle, just like Soul Knight!)
    c.save();
    if (facingLeft) c.scale(-1, 1);

    // Little animated pixel feet (patter when running)
    const leftFootY = step === 1 ? 8 : 10;
    const rightFootY = step === 3 ? 8 : 10;
    const leftFootX = step === 1 ? -6 : -5;
    const rightFootX = step === 3 ? 3 : 2;
    box(a0, leftFootX, leftFootY, 5, 4);
    px(a1, leftFootX + 1, leftFootY + 1, 3, 2);
    box(a0, rightFootX, rightFootY, 5, 4);
    px(a1, rightFootX + 1, rightFootY + 1, 3, 2);

    // Apply breathing / walking bounce to cape, torso & head
    c.translate(0, bob);

    // Fluttering pixel cape / scarf behind back!
    const capeWave = moving ? (step % 2) : (frame % 4 < 2 ? 0 : 1);
    px(INK, -11 - capeWave, -1, 7, 11);
    px(cp1, -10 - capeWave, 0, 5, 9);
    px(cp2, -9 - capeWave, 0, 2, 7);
    px(cp0, -10 - capeWave, 7, 5, 2);
    if (skin.style === 'cosmic') {
      // Twinkling stars inside cosmic cape
      px((frame % 4) < 2 ? '#ffe86b' : '#ffffff', -9 - capeWave, 2, 1, 1);
      px((frame % 4) >= 2 ? '#6cf5ff' : '#ffffff', -7 - capeWave, 5, 1, 1);
    }

    // Chubby Soul Knight armored torso
    box(a2, -7, -1, 14, 12);
    px(a3, -6, 0, 12, 4);
    px(a1, -6, 7, 12, 3);
    // Belt & shiny buckle
    px(INK, -6, 6, 12, 2);
    px(t1, -5, 6, 10, 1);
    px(t2, -1, 5, 3, 3);
    // Chest emblem / trim
    if (skin.style === 'paladin') {
      px(t2, -4, 0, 8, 2);
      px(skin.eye, -2, 2, 4, 3);
      px('#ffffff', -1, 2, 2, 1);
    } else if (skin.style === 'cosmic') {
      // Sparkling nebula chest
      px('#ffffff', -3, 2, 1, 1);
      px('#ffe86b', 2, 1, 1, 1);
      px('#6cf5ff', 0, 4, 1, 1);
    } else if (skin.style === 'boss') {
      px(t1, -5, 1, 10, 2);
      px('#ff2e4c', -1, 1, 3, 2);
    } else if (skin.style === 'pyro') {
      // Red fluttering neck scarf collar
      px(cp2, -6, -1, 12, 3);
      px('#ffb573', -4, -1, 6, 1);
    }

    // ICONIC BIG CHIBI SOUL KNIGHT HEAD / HELMET!
    box(a2, -9, -15, 18, 15);
    px(a3, -8, -14, 16, 5);
    px(a4, -6, -14, 11, 2);
    px(a1, -8, -3, 16, 2);

    // Face / Visor Opening + Expressive Soul Knight Eyes!
    if (skin.style === 'ranger') {
      // Warm skin face under green ranger hood + sharp eyes + headband
      px(INK, -5, -10, 13, 8);
      px(skin.face, -4, -9, 11, 6);
      px(skin.faceShade, -4, -4, 11, 1);
      // Expressive pixel eyes
      px(INK, -1, -8, 2, 4); px('#ffffff', -1, -8, 1, 1);
      px(INK, 4, -8, 2, 4);  px('#ffffff', 4, -8, 1, 1);
      // Green hood rim & tactical goggle on forehead
      px(t1, -7, -13, 14, 3);
      px(skin.glow, -4, -12, 3, 2); px(skin.glow, 2, -12, 3, 2);
      px('#ffffff', -4, -12, 1, 1); px('#ffffff', 2, -12, 1, 1);
    } else if (skin.style === 'pyro') {
      // Fierce crimson helmet with dark visor slit & glowing amber eyes + red horn crest!
      px(INK, -5, -10, 13, 7);
      px('#2b1320', -4, -9, 11, 5);
      // Glowing fiery eyes
      px(skin.eye, -2, -8, 3, 3); px(skin.glow, -1, -8, 1, 1);
      px(skin.eye, 3, -8, 3, 3);  px(skin.glow, 4, -8, 1, 1);
      // Aggressive twin flame horns / plume on top
      px(INK, -7, -19, 4, 5); px(a3, -6, -18, 2, 4); px(a4, -6, -18, 1, 2);
      px(INK, 2, -19, 4, 5);  px(a3, 3, -18, 2, 4);  px(a4, 3, -18, 1, 2);
      // Rear bandana tails
      px(INK, -13, -11 + capeWave, 5, 4);
      px(cp2, -12, -10 + capeWave, 4, 2);
    } else if (skin.style === 'paladin') {
      // Soul Knight Paladin Helmet: silver-white faceplate trim, glowing cyan eyes, blue crest plume!
      px(t2, -8, -14, 16, 3);
      px(t1, -8, -11, 16, 2);
      px(INK, -5, -10, 13, 7);
      px(skin.face, -4, -9, 11, 5);
      // Glowing cyan paladin visor eyes
      px(skin.eye, -2, -8, 3, 3); px('#ffffff', -1, -8, 1, 1);
      px(skin.eye, 3, -8, 3, 3);  px('#ffffff', 4, -8, 1, 1);
      // Glowing cyan crystal crest atop helmet
      px(INK, -3, -20, 6, 6);
      px(a3, -2, -19, 4, 4);
      px(skin.eye, -1, -18, 2, 2);
      px('#ffffff', -1, -18, 1, 1);
    } else if (skin.style === 'boss') {
      // Dark Lord Boss: dark horned helm, golden crown, fierce crimson eyes!
      px(INK, -5, -10, 13, 7);
      px('#120c1c', -4, -9, 11, 5);
      px('#ff2e4c', -2, -8, 3, 3); px('#ffffff', -1, -8, 1, 1);
      px('#ff2e4c', 3, -8, 3, 3);  px('#ffffff', 4, -8, 1, 1);
      // Golden spiked Boss Crown!
      px(INK, -8, -20, 16, 6);
      px(t1, -7, -18, 14, 3);
      px(t2, -7, -19, 3, 4); px(t2, -1, -20, 3, 5); px(t2, 4, -19, 3, 4);
      px('#ff2e4c', 0, -17, 1, 2);
    } else if (skin.style === 'cosmic') {
      // Galaxy Starwalker Hood: pitch-cosmos shadow face + glowing golden star-eyes + floating golden halo!
      px(INK, -6, -11, 14, 8);
      px('#0b071c', -5, -10, 12, 6);
      // Bright twinkling golden star eyes!
      px('#ffe86b', -2, -8, 3, 3); px('#ffffff', -1, -7, 1, 1);
      px('#ffe86b', 3, -8, 3, 3);  px('#ffffff', 4, -7, 1, 1);
      // Floating golden celestial halo above hood
      const haloY = -19 + (frame % 4 < 2 ? 0 : 1);
      px(INK, -6, haloY - 1, 12, 4);
      px('#ffe86b', -5, haloY, 10, 2);
      px('#ffffff', -3, haloY, 4, 1);
      // Starlight flecks on hood
      px('#6cf5ff', -6, -13, 1, 1);
      px('#ffffff', 4, -13, 1, 1);
      px('#f0abfc', 0, -12, 1, 1);
    }

    // Little pixel back-hand holding front of body
    box(a1, -7, 2, 4, 4);
    c.restore(); // end body flip

    // WEAPON HELD IN HANDS — rotates smoothly 360° toward aimAngle!
    c.save();
    c.translate(0, 3 + bob);
    c.rotate(aimAngle);
    if (facingLeft) c.scale(1, -1); // never hold gun upside-down when aiming left!
    c.translate(6, 0);
    drawGunPixels(c, skin, recoil, recoil > 0.65);
    c.restore();

    // Cosmic skin orbiting 4-point pixel sparkles!
    if (skin.style === 'cosmic') {
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.3 + i * (Math.PI * 2 / 3);
        const sx = Math.round(Math.cos(ang) * 16);
        const sy = Math.round(Math.sin(ang) * 14) - 2;
        star4(i === 0 ? '#ffe86b' : i === 1 ? '#6cf5ff' : '#f0abfc', sx, sy, i === 0 ? 2 : 1);
      }
    }

    // Blue Q-Shield 5s Soul Knight pixel-rune energy barrier!
    if (shield > 0) {
      const r = (isBoss ? 24 : 21) + Math.round(Math.sin(time * 10));
      c.fillStyle = 'rgba(76, 201, 255, 0.22)';
      c.beginPath();
      c.arc(0, -1, r, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 16; i++) {
        const ang = time * 2.0 + (i / 16) * Math.PI * 2;
        const rx = Math.round(Math.cos(ang) * r);
        const ry = Math.round(Math.sin(ang) * r) - 1;
        px(i % 2 === 0 ? '#ffffff' : '#64f4ff', rx - 1, ry - 1, 2, 2);
      }
      const frac = Math.max(0, Math.min(1, shield));
      c.strokeStyle = '#c7f4ff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -1, r + 2.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      c.stroke();
    }

    c.restore();
  }

  // Reusable offscreen buffer for crisp integer-scaled hero portraits & battle rendering
  const portraitBuf = document.createElement('canvas');
  portraitBuf.width = 56;
  portraitBuf.height = 56;
  const pctx = portraitBuf.getContext('2d');

  function drawHeroToCanvas(canvas, skinKey, frame = 0, flip = false) {
    if (!canvas) return;
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, 56, 56);
    pctx.save();
    pctx.translate(28, 33);
    const t = frame * 0.14;
    const aim = flip ? Math.PI - Math.sin(t * 0.9) * 0.14 : Math.sin(t * 0.9) * 0.14;
    const showShield = skinKey === 'blue' && (frame % 26 < 13);
    drawHeroSprite(pctx, skinKey, {
      aimAngle: aim,
      walk: frame,
      moving: false,
      frame,
      time: t,
      shield: showShield ? 0.8 : 0,
      showShadow: true
    });
    pctx.restore();

    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / 56, canvas.height / 56);
    const dw = Math.round(56 * scale);
    const dh = Math.round(56 * scale);
    c.drawImage(portraitBuf, Math.round((canvas.width - dw) / 2), Math.round((canvas.height - dh) / 2), dw, dh);
  }

  // Export clean API (keep TankArt/Showcase aliases for zero regressions)
  const api = { SKINS, BY_INDEX, drawHeroSprite, drawBattleHero: drawHeroSprite, drawGunPixels };
  window.HeroArt = api;
  window.TankArt = api;
  window.Showcase = {
    skins: SKINS,
    drawHero: drawHeroToCanvas,
    drawTank: drawHeroToCanvas
  };

  if (!backdrop) return;
  const ctx = backdrop.getContext('2d');
  const sceneCanvas = document.createElement('canvas');
  const sctx = sceneCanvas.getContext('2d');

  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 47 + 13) % 384,
    y: (i * 23 + 7) % 82,
    phase: i * 1.3,
    big: i % 7 === 0
  }));
  const embers = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 37 + 19) % 384,
    y: 90 + ((i * 29) % 120),
    speed: 6 + (i % 5) * 2.5,
    phase: i * 0.9
  }));

  function drawBrazier(c, x, y, frame) {
    const { px, box } = pxHelper(c);
    const flicker = frame % 4 < 2 ? 0 : 1;
    c.fillStyle = 'rgba(255, 166, 64, 0.12)';
    c.beginPath(); c.arc(x + 5, y - 2, 26 + flicker * 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255, 198, 92, 0.15)';
    c.beginPath(); c.arc(x + 5, y - 2, 14 + flicker, 0, Math.PI * 2); c.fill();

    box('#46425e', x + 1, y + 4, 8, 9);
    px('#686387', x + 2, y + 5, 6, 2);
    box('#2d293e', x, y, 10, 6);
    px('#524c6e', x + 1, y + 1, 8, 1);

    const sway = (frame % 4) - 1;
    px('#d94126', x + 2, y - 5, 6, 5);
    px('#ff852b', x + 3, y - 7 - flicker, 4, 6 + flicker);
    px('#ffe159', x + 4, y - 5, 2, 4);
    px('#ffffff', x + 4, y - 3, 2, 2);
    px('#ff9e3b', x + 4 + (sway > 0 ? 1 : -1), y - 9 - flicker, 1, 2);
  }

  function drawBanner(c, x, y, color, hi, frame) {
    const { px } = pxHelper(c);
    px(INK, x - 1, y, 11, 22);
    px('#6b5239', x - 2, y - 1, 13, 3);
    px('#c99742', x - 1, y, 11, 1);
    const wave = frame % 4 < 2 ? 0 : 1;
    px(color, x, y + 2, 9, 17);
    px(hi, x + 1, y + 3, 2, 14);
    px('#ffe07d', x + 3, y + 7, 3, 4);
    px(INK, x + 3, y + 19 + wave, 3, 3);
    px(color, x, y + 19, 3, 2 + wave);
    px(color, x + 6, y + 19, 3, 2 + (1 - wave));
  }

  function renderPixelCourtyard(timeSec) {
    const winW = Math.max(320, Math.floor(window.innerWidth));
    const winH = Math.max(240, Math.floor(window.innerHeight));
    const portrait = winH > winW * 1.05;
    const vw = portrait ? 216 : 384;
    const vh = Math.max(196, Math.round(vw * winH / winW));

    if (sceneCanvas.width !== vw || sceneCanvas.height !== vh) {
      sceneCanvas.width = vw;
      sceneCanvas.height = vh;
    }
    if (backdrop.width !== winW || backdrop.height !== winH) {
      backdrop.width = winW;
      backdrop.height = winH;
    }

    const c = sctx;
    const { px } = pxHelper(c);
    const frame = Math.floor(timeSec * 6);
    const wallTop = Math.round(vh * (portrait ? 0.44 : 0.43));
    const floorTop = wallTop + 26;

    // 1. Twilight dungeon-sky bands
    for (const [a, b, col] of [[0, 0.30, '#141124'], [0.30, 0.58, '#1e1936'], [0.58, 0.82, '#2d244a'], [0.82, 1.0, '#443059']]) {
      px(col, 0, Math.floor(a * wallTop), vw, Math.ceil((b - a) * wallTop) + 2);
    }

    // Crisp pixel stars & handcrafted crescent moon
    for (const st of stars) {
      const sx = st.x % vw;
      if (st.y >= wallTop - 12) continue;
      const bright = Math.sin(timeSec * 2.2 + st.phase) > 0.2;
      px(bright ? '#fff2c2' : '#7c70a8', sx, st.y, 1, 1);
      if (st.big && bright) {
        px('#b7a8e0', sx - 1, st.y, 3, 1);
        px('#b7a8e0', sx, st.y - 1, 1, 3);
      }
    }
    const mx = Math.round(vw * 0.80), my = Math.round(wallTop * 0.34);
    const moon = ['...####..', '.######..', '#####....', '####.....', '####.....', '#####....', '.######..', '...####..'];
    for (let r = 0; r < moon.length; r++) {
      for (let col = 0; col < moon[r].length; col++) {
        if (moon[r][col] === '#') px(col < 3 && r < 5 ? '#fff8db' : '#ffe28a', mx - 4 + col, my - 4 + r, 1, 1);
      }
    }

    // 2. Fortress battlement & brick courtyard wall
    px('#201c33', 0, wallTop - 14, vw, 16);
    for (let bx = 0; bx < vw; bx += 16) {
      px('#201c33', bx, wallTop - 21, 10, 7);
      px('#322c4d', bx + 1, wallTop - 20, 8, 2);
    }
    px(INK, 0, wallTop - 1, vw, 28);
    px('#3c3757', 0, wallTop, vw, 5);
    px('#57517a', 0, wallTop, vw, 2);
    px('#2c2842', 0, wallTop + 5, vw, 21);
    for (let row = 0; row < 3; row++) {
      const ry = wallTop + 6 + row * 7;
      px('#1f1b30', 0, ry + 5, vw, 1);
      for (let bx = (row % 2) * 10; bx < vw; bx += 20) {
        px('#3a3554', bx + 1, ry, 18, 4);
        px('#474266', bx + 2, ry, 14, 1);
        px('#1f1b30', bx, ry, 1, 6);
      }
    }

    const bannerYs = wallTop + 3;
    if (portrait) {
      drawBanner(c, 22, bannerYs, '#cc2d35', '#ff5947', frame);
      drawBanner(c, vw - 31, bannerYs, '#2b82d9', '#4cc9ff', frame + 2);
    } else {
      drawBanner(c, 34, bannerYs, '#3ea64b', '#7be053', frame);
      drawBanner(c, 106, bannerYs, '#cc2d35', '#ff5947', frame + 1);
      drawBanner(c, vw - 115, bannerYs, '#2b82d9', '#4cc9ff', frame + 2);
      drawBanner(c, vw - 43, bannerYs, '#d98f21', '#ffe15c', frame + 3);
    }

    // 3. Textured Soul Knight flagstone courtyard floor
    px('#232036', 0, floorTop, vw, vh - floorTop);
    const ts = 16;
    for (let gy = 0; floorTop + gy * ts < vh; gy++) {
      for (let gx = 0; gx * ts < vw; gx++) {
        const tx = gx * ts, ty = floorTop + gy * ts;
        const hash = (gx * 31 + gy * 17) % 7;
        const base = hash === 0 ? '#2b2842' : hash === 3 ? '#26233b' : '#29253f';
        px(base, tx + 1, ty + 1, ts - 2, ts - 2);
        px('#343050', tx + 1, ty + 1, ts - 2, 1);
        px('#1c192c', tx, ty + ts - 1, ts, 1);
        px('#1c192c', tx + ts - 1, ty, 1, ts);
        if (hash === 2) { px('#1c192c', tx + 4, ty + 6, 4, 1); px('#1c192c', tx + 7, ty + 7, 2, 1); }
        else if (hash === 5) px('#3e395c', tx + 10, ty + 9, 2, 2);
      }
    }
    px('rgba(14, 11, 24, 0.5)', 0, floorTop, vw, 7);

    // Magic summoning portal rune on courtyard floor
    const rcx = Math.round(vw * 0.5), rcy = Math.round(vh * (portrait ? 0.87 : 0.86));
    const runePulse = 0.24 + 0.14 * Math.sin(timeSec * 3);
    c.strokeStyle = `rgba(76, 201, 255, ${runePulse.toFixed(2)})`;
    c.lineWidth = 1;
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 30 : 46, portrait ? 9 : 12, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 20 : 32, portrait ? 6 : 8, 0, 0, Math.PI * 2); c.stroke();

    // 4. Flickering stone braziers
    if (portrait) {
      drawBrazier(c, 12, floorTop + 8, frame);
      drawBrazier(c, vw - 22, floorTop + 8, frame + 2);
    } else {
      drawBrazier(c, 22, floorTop + 6, frame);
      drawBrazier(c, 122, floorTop + 6, frame + 1);
      drawBrazier(c, vw - 132, floorTop + 6, frame + 2);
      drawBrazier(c, vw - 32, floorTop + 6, frame + 3);
    }

    // 5. Three chunky Soul Knight Gun Heroes idling/patrolling in the courtyard!
    const qCycle = timeSec % 8;
    const blueShield = qCycle < 4.5 ? (4.5 - qCycle) / 4.5 : 0;

    // Green Ranger (left flank, aiming right)
    c.save();
    c.translate(portrait ? 44 : 62, Math.round(vh * (portrait ? 0.78 : 0.71)));
    c.scale(1.25, 1.25);
    drawHeroSprite(c, 'green', {
      aimAngle: Math.sin(timeSec * 1.1) * 0.18,
      frame, time: timeSec, moving: false
    });
    c.restore();

    // Red Gunner (right flank, aiming left)
    c.save();
    c.translate(portrait ? vw - 44 : vw - 62, Math.round(vh * (portrait ? 0.78 : 0.71)));
    c.scale(1.25, 1.25);
    drawHeroSprite(c, 'red', {
      aimAngle: Math.PI + Math.cos(timeSec * 1.2) * 0.18,
      frame: frame + 2, time: timeSec, moving: false
    });
    c.restore();

    // Blue Aegis Paladin (center-bottom on the magic rune, pacing gently + activating Q shield!)
    const blueDx = Math.cos(timeSec * 0.75);
    c.save();
    c.translate(Math.round(vw * 0.5 + Math.sin(timeSec * 0.75) * (portrait ? 12 : 24)), Math.round(vh * (portrait ? 0.85 : 0.84)));
    c.scale(1.25, 1.25);
    drawHeroSprite(c, 'blue', {
      aimAngle: blueDx >= 0 ? 0.08 : Math.PI - 0.08,
      walk: timeSec * 8, moving: true, frame: frame + 4,
      time: timeSec, shield: blueShield
    });
    c.restore();

    // 6. Floating embers & fireflies
    for (const em of embers) {
      const ey = (em.y - timeSec * em.speed) % vh;
      const py = ey < 0 ? ey + vh : ey;
      const pxPos = ((em.x + Math.sin(timeSec * 1.6 + em.phase) * 8) % vw + vw) % vw;
      px(em.phase % 2 < 1 ? '#ffb84d' : '#7ce8ff', pxPos, py, 1, 1);
    }

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, winW, winH);
    ctx.drawImage(sceneCanvas, 0, 0, vw, vh, 0, 0, winW, winH);
  }

  function tick(now) {
    if (!lobby.hidden && !document.hidden) renderPixelCourtyard(now / 1000);
    if (!reduced) requestAnimationFrame(tick);
  }
  renderPixelCourtyard(0);
  if (!reduced) requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (!lobby.hidden) renderPixelCourtyard(performance.now() / 1000); });
})();
