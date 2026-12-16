// Soul Knight-inspired handcrafted pixel-art gun heroes with DISTINCT silhouettes & personalities:
// - Red (Outlaw Gunslinger: wide brimmed hat, long fluttering scarf, heavy revolver-shotgun)
// - Green (Forest Ranger: pointed ranger hood with tall gold feather, asymmetric poncho, scoped rifle)
// - Blue (Aegis Paladin: broad knight helm with tall cyan plume, floating shield drone, plasma blaster)
// - Cosmic (Galaxy Starwalker: tilted pointed wizard hat with moon crest, starry robe, halo & sparkles)
// - Boss (Dark Lord: massive horned helm + golden crown, spiked pauldrons, crimson eyes, doom cannon)
(() => {
  'use strict';
  const lobby = document.getElementById('home');
  const backdrop = document.getElementById('backdrop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#14101d';
  const STARTER_SRC = 'data:image/png;base64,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';
  const starterImg = new Image();
  let starterReady = false;
  starterImg.onload = () => { starterReady = true; };
  starterImg.src = STARTER_SRC;

  // 8-directional rotation + 4-frame walk cycle + combat aim & shoot muzzle-flash renderer
  // for the starter pixel hero sheet (264x153 = 6 poses x 3 walk rows, 44x51 per cell).
  function drawStarterSprite(c, opts = {}) {
    const {
      aimAngle = 0, walk = 0, moving = false,
      frame = 0, recoil = 0, time = 0,
      shield = 0, showShadow = true
    } = opts;
    const { px } = pxHelper(c);
    const deg = (((aimAngle * 180) / Math.PI) % 360 + 360) % 360;
    const shooting = recoil > 0.28;

    let col = 0, flip = false, drawExtraFlash = false;
    if (shooting && (deg < 55 || deg > 305)) {
      col = 5; flip = false;
    } else if (shooting && deg > 125 && deg < 235) {
      col = 5; flip = true;
    } else if (deg < 22.5 || deg >= 337.5) {
      col = 4; flip = false; // East (combat aim right)
    } else if (deg < 67.5) {
      col = 1; flip = false; // South-East (3/4 front right)
      drawExtraFlash = shooting;
    } else if (deg < 112.5) {
      col = 0; flip = false; // South (front view)
      drawExtraFlash = shooting;
    } else if (deg < 157.5) {
      col = 2; flip = false; // South-West (3/4 front left)
      drawExtraFlash = shooting;
    } else if (deg < 202.5) {
      col = 4; flip = true;  // West (combat aim left)
    } else if (deg < 247.5) {
      col = 3; flip = false; // North-West (back-left)
      drawExtraFlash = shooting;
    } else if (deg < 292.5) {
      col = 3; flip = false; // North (back view)
      drawExtraFlash = shooting;
    } else {
      col = 3; flip = true;  // North-East (back-right)
      drawExtraFlash = shooting;
    }

    const row = moving ? [0, 1, 0, 2][Math.floor(walk) & 3] : 0;
    const idleBob = !moving && (frame % 6 >= 3) ? 1 : 0;
    const kickX = shooting ? -Math.round(Math.cos(aimAngle) * recoil * 2) : 0;
    const kickY = shooting ? -Math.round(Math.sin(aimAngle) * recoil * 2) : 0;

    c.save();
    c.imageSmoothingEnabled = false;

    if (showShadow) {
      px('rgba(11, 8, 20, 0.5)', -9, 10, 18, 4);
      px('rgba(11, 8, 20, 0.28)', -11, 11, 22, 2);
    }

    c.save();
    c.translate(kickX, kickY + idleBob);
    if (flip) c.scale(-1, 1);
    c.drawImage(starterImg, col * 44, row * 51, 44, 51, -20, -33, 40, 46);
    c.restore();

    if (drawExtraFlash) {
      const fx = Math.round(Math.cos(aimAngle) * 14);
      const fy = Math.round(Math.sin(aimAngle) * 14) + 2;
      px('#ff9e3b', fx - 3, fy - 3, 6, 6);
      px('#ffe875', fx - 2, fy - 2, 4, 4);
      px('#ffffff', fx - 1, fy - 1, 2, 2);
    }

    if (shield > 0) {
      const r = 22 + Math.round(Math.sin(time * 10));
      c.fillStyle = 'rgba(76, 201, 255, 0.22)';
      c.beginPath(); c.arc(0, -4, r, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 16; i++) {
        const ang = time * 2.0 + (i / 16) * Math.PI * 2;
        px(i % 2 === 0 ? '#ffffff' : '#64f4ff', Math.round(Math.cos(ang) * r) - 1, Math.round(Math.sin(ang) * r) - 5, 2, 2);
      }
      c.strokeStyle = '#c7f4ff'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, -4, r + 2.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, shield))); c.stroke();
    }
    c.restore();
  }

  const SKINS = {
    green: {
      id: 'green', colorIndex: 0,
      armor: ['#183b2c', '#23663e', '#3da64c', '#7de053', '#d6ff85'],
      cape: ['#16422d', '#287544', '#4dbd68'],
      face: '#ffe0bd', faceShade: '#dfa97d',
      eye: '#14101d', glow: '#9cffd0',
      trim: ['#6b4c2e', '#d69e3a', '#ffe37d'],
      gun: ['#272438', '#4d4b69', '#8a8cb0', '#54e877'],
      style: 'ranger'
    },
    red: {
      id: 'red', colorIndex: 1,
      armor: ['#3d1124', '#7d1b30', '#cc2d38', '#ff5947', '#ffb573'],
      cape: ['#5e1425', '#b82332', '#ff5252'],
      face: '#2b1320', faceShade: '#1c0b14',
      eye: '#ffc83d', glow: '#fff5b3',
      trim: ['#47281e', '#a85a2b', '#ffbe55'],
      gun: ['#261e30', '#544463', '#9986ad', '#ff853b'],
      style: 'outlaw'
    },
    blue: {
      id: 'blue', colorIndex: 2,
      armor: ['#142347', '#1e488a', '#2b82d9', '#4cc9ff', '#c7f4ff'],
      cape: ['#163263', '#235da6', '#469be6'],
      face: '#182138', faceShade: '#101629',
      eye: '#64f4ff', glow: '#ffffff',
      trim: ['#3f4d6e', '#9db4db', '#f2f8ff'],
      gun: ['#1f263b', '#4d5c82', '#a8bee6', '#64f4ff'],
      style: 'paladin'
    },
    boss: {
      id: 'boss', colorIndex: 3,
      armor: ['#191526', '#2e2942', '#494466', '#726c94', '#aba5cc'],
      cape: ['#4a1122', '#8c1b30', '#d92b42'],
      face: '#120c1c', faceShade: '#09060f',
      eye: '#ff2e4c', glow: '#ff9ea8',
      trim: ['#734112', '#d99121', '#ffe35e'],
      gun: ['#181424', '#3d3754', '#7c7599', '#ffcf40'],
      style: 'boss'
    },
    cosmic: {
      id: 'cosmic', colorIndex: 2,
      armor: ['#140e30', '#2a1a5e', '#5630a8', '#9055ff', '#e8bdff'],
      cape: ['#1a1140', '#3d2280', '#7742d6'],
      face: '#0c081f', faceShade: '#070414',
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

  // Distinct signature pixel weapons for each hero!
  function drawGunPixels(c, skin, recoil = 0, muzzle = false) {
    const [g0, g1, g2, accent] = skin.gun;
    const { px, box } = pxHelper(c);
    const rx = -Math.round(recoil * 3);

    c.save();
    c.translate(rx, 0);

    if (skin.style === 'outlaw') {
      // Heavy Brass-Trimmed Sawed-Off Shotgun / Revolver Cannon
      box('#7a4526', -4, -1, 5, 5); // wooden stock
      px('#b06b3b', -3, 0, 3, 2);
      box(g1, 0, -3, 12, 6);
      px(g2, 1, -2, 10, 2);
      px('#ffbe55', 3, -3, 3, 6); // brass cylinder
      box(g0, 10, -4, 4, 8); // wide flare muzzle
      px(accent, 12, -2, 1, 4);
    } else if (skin.style === 'ranger') {
      // Sleek Long Forest Sniper Carbine with glowing emerald scope
      box('#6b4628', -4, -1, 6, 4);
      box(g1, 1, -2, 14, 4);
      px(g2, 2, -2, 12, 1);
      px(accent, 3, -1, 6, 2);
      // Tall tactical scope
      px(INK, 2, -6, 7, 4); px(g2, 3, -5, 5, 2); px(accent, 7, -5, 1, 2);
      // Long silencer barrel tip
      px(INK, 14, -2, 4, 4); px(g2, 14, -1, 3, 2);
      px(INK, 0, 2, 3, 3);
    } else if (skin.style === 'paladin') {
      // Silver-Cyan Paladin Plasma Blaster
      box(g2, -2, -3, 13, 6);
      px('#f2f8ff', -1, -2, 11, 2);
      px(accent, 2, -1, 7, 2);
      px('#ffffff', 4, -1, 3, 1);
      box('#2b82d9', 9, -3, 4, 6);
      px(accent, 11, -1, 2, 2);
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    } else if (skin.style === 'boss') {
      // Heavy Twin-Barrel Doom Gatling Cannon
      box(g1, -3, -5, 17, 10);
      px(g2, -2, -4, 14, 2);
      px(accent, 2, -4, 3, 8);
      px('#fff099', 3, -3, 1, 3);
      px(INK, 6, -1, 9, 2); // split twin barrels
      box(accent, 12, -5, 4, 10);
      px('#ff2e4c', 14, -3, 1, 6);
    } else if (skin.style === 'cosmic') {
      // Celestial Starlight Rail-Wand
      box('#493880', -3, -2, 13, 4);
      px('#c4b5fd', -2, -1, 10, 1);
      // Floating crystal ring at tip
      px(INK, 9, -4, 6, 8);
      px('#ffe86b', 10, -3, 4, 6);
      px('#6cf5ff', 11, -2, 2, 4);
      px('#ffffff', 11, -1, 2, 2);
    }

    if (muzzle) {
      px('#ff9e3b', 14, -4, 4, 8);
      px('#ffe875', 15, -3, 4, 6);
      px('#ffffff', 15, -1, 3, 2);
    }
    c.restore();
  }

  // Draw a distinct, charismatic Soul Knight chibi pixel hero centered at (0,0).
  function drawHeroSprite(c, skinKey, opts = {}) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    if (skin.style === 'outlaw' && (starterReady || (starterImg.complete && starterImg.naturalWidth > 0))) {
      drawStarterSprite(c, opts);
      return;
    }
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
    const wave = moving ? (step % 2) : (frame % 4 < 2 ? 0 : 1);

    c.save();
    c.imageSmoothingEnabled = false;

    // Ground contact shadow
    if (showShadow) {
      const sw = skin.style === 'boss' ? 20 : 16;
      px('rgba(11, 8, 20, 0.48)', -sw / 2, 10, sw, 4);
      px('rgba(11, 8, 20, 0.28)', -sw / 2 - 2, 11, sw + 4, 2);
    }

    // Body flips cleanly left/right toward aim direction
    c.save();
    if (facingLeft) c.scale(-1, 1);

    // Animated little pixel boots
    const lfY = step === 1 ? 8 : 10, rfY = step === 3 ? 8 : 10;
    const lfX = step === 1 ? -6 : -5, rfX = step === 3 ? 3 : 2;
    box(a0, lfX, lfY, 5, 4); px(a1, lfX + 1, lfY + 1, 3, 2);
    box(a0, rfX, rfY, 5, 4); px(a1, rfX + 1, rfY + 1, 3, 2);

    c.translate(0, bob);

    if (skin.style === 'outlaw') {
      // === RED OUTLAW GUNSLINGER ===
      // Long dramatic fluttering crimson scarf tails behind!
      px(INK, -16 - wave, -2, 10, 6);
      px(cp1, -15 - wave, -1, 8, 4);
      px(cp2, -14 - wave, -1, 6, 2);
      px(INK, -14, 2 + wave, 8, 5);
      px(cp0, -13, 3 + wave, 6, 3);
      px(cp1, -12, 3 + wave, 4, 2);

      // Sleek outlaw coat + diagonal gold ammo bandolier
      box(a1, -7, -1, 14, 12);
      px(a2, -6, 0, 12, 6);
      px(t1, -5, 0, 2, 2); px(t2, -3, 2, 2, 2); px(t1, -1, 4, 2, 2); px(t2, 1, 6, 2, 2);
      // Scarf collar wrapped around neck
      px(INK, -8, -3, 16, 5);
      px(cp2, -7, -2, 14, 3);
      px('#ffb573', -5, -2, 8, 1);

      // Shadowed face under brimmed cowboy/outlaw hat + glowing amber eyes!
      box(skin.face, -7, -12, 14, 10);
      px(skin.eye, -2, -9, 3, 3); px(skin.glow, -1, -9, 1, 1);
      px(skin.eye, 3, -9, 3, 3);  px(skin.glow, 4, -9, 1, 1);

      // Wide iconic pointed OUTLAW COWBOY HAT!
      px(INK, -13, -14, 26, 4);
      px(a2, -12, -13, 24, 2);
      px(a4, -10, -13, 16, 1);
      // Hat crown with gold hatband
      box(a2, -8, -21, 16, 8);
      px(a3, -7, -20, 13, 4);
      px(a4, -5, -20, 8, 1);
      px(t2, -7, -15, 14, 2); // gold hatband
      px('#ffffff', 2, -15, 2, 1);

    } else if (skin.style === 'ranger') {
      // === GREEN FOREST RANGER ===
      // Asymmetric leaf-green ranger cloak fluttering behind
      px(INK, -12 - wave, 0, 8, 11);
      px(cp1, -11 - wave, 1, 6, 9);
      px(cp2, -10 - wave, 1, 3, 7);

      // Ranger tunic + angled poncho + leather belt
      box(a2, -7, -1, 14, 12);
      px(a3, -6, 0, 12, 5);
      px(cp1, -6, 0, 12, 4);
      px(cp2, -5, 0, 10, 2);
      px(t0, -6, 6, 12, 2);
      px(t2, -1, 5, 3, 3); // golden belt buckle

      // Warm expressive face + lively Soul Knight eyes + blush!
      box(a2, -8, -14, 16, 14);
      px(a3, -7, -13, 14, 4);
      px(INK, -5, -10, 12, 8);
      px(skin.face, -4, -9, 10, 6);
      px(skin.faceShade, -4, -4, 10, 1);
      px(INK, -1, -8, 2, 4); px('#ffffff', -1, -8, 1, 1);
      px(INK, 3, -8, 2, 4);  px('#ffffff', 3, -8, 1, 1);
      px('#f79c86', -3, -5, 2, 1); px('#f79c86', 5, -5, 1, 1);

      // Pointed hood peak curving back + tall GOLDEN FEATHER sticking up!
      px(INK, -12, -14, 6, 6);
      px(a2, -11, -13, 5, 4);
      px(a3, -10, -13, 3, 2);
      // Signature tall gold-lime feather!
      px(INK, -9, -22, 6, 9);
      px(t1, -8, -21, 4, 7);
      px(t2, -7, -21, 2, 5);
      px('#ffffff', -7, -20, 1, 2);

    } else if (skin.style === 'paladin') {
      // === BLUE AEGIS PALADIN KNIGHT ===
      // Royal azure knight cape
      px(INK, -11 - wave, -1, 7, 12);
      px(cp1, -10 - wave, 0, 5, 10);
      px(cp2, -9 - wave, 0, 2, 8);

      // Broad-shouldered silver-trimmed Knight Armor!
      box(a2, -8, -1, 16, 12);
      px(a3, -7, 0, 14, 5);
      px(t2, -8, -1, 4, 5); px(t2, 4, -1, 4, 5); // silver shoulder pauldrons!
      px(t1, -7, 2, 3, 2);  px(t1, 4, 2, 3, 2);
      px(skin.eye, -2, 2, 4, 4); px('#ffffff', -1, 2, 2, 2); // chest core

      // Classic Knight Great-Helm with silver T-visor & glowing cyan eyes
      box(t1, -8, -15, 16, 14);
      px(t2, -7, -14, 14, 4);
      px(a2, -7, -12, 14, 3);
      px(INK, -5, -10, 12, 7);
      px(skin.face, -4, -9, 10, 5);
      px(skin.eye, -2, -8, 3, 3); px('#ffffff', -1, -8, 1, 1);
      px(skin.eye, 3, -8, 3, 3);  px('#ffffff', 4, -8, 1, 1);

      // Tall flowing cyan Paladin Helmet Plume!
      px(INK, -5, -22, 9, 8);
      px(a2, -4, -21, 7, 6);
      px(a3, -3, -21, 5, 4);
      px(a4, -2, -20, 3, 2);
      px(INK, -8, -19 + wave, 4, 4);
      px(a3, -7, -18 + wave, 3, 2);

      // Signature floating mini Hex-Shield Drone hovering beside shoulder!
      const drY = -8 + Math.round(Math.sin(time * 4.5) * 2);
      px(INK, -16, drY - 3, 6, 7);
      px(a3, -15, drY - 2, 4, 5);
      px(skin.eye, -14, drY - 1, 2, 3);
      px('#ffffff', -14, drY - 1, 1, 1);

    } else if (skin.style === 'boss') {
      // === DARK LORD BOSS ===
      // Tattered crimson royal boss cape
      px(INK, -14 - wave, -3, 10, 14);
      px(cp1, -13 - wave, -2, 8, 12);
      px(cp2, -12 - wave, -1, 3, 9);

      // Massive heavy obsidian-gold chest + spiked pauldrons
      box(a2, -9, -2, 18, 13);
      px(a3, -8, -1, 16, 4);
      px(t1, -9, -3, 5, 6); px(t2, -8, -2, 3, 2);
      px(t1, 4, -3, 5, 6);  px(t2, 5, -2, 3, 2);
      px('#ff2e4c', -2, 2, 4, 3); px('#ff9ea8', -1, 2, 2, 1);

      // Heavy Dark Knight Helmet + glowing crimson eyes
      box(a2, -9, -15, 18, 14);
      px(a3, -8, -14, 16, 4);
      px(INK, -6, -10, 14, 7);
      px(skin.face, -5, -9, 12, 5);
      px('#ff2e4c', -3, -8, 4, 3); px('#ffffff', -2, -8, 1, 1);
      px('#ff2e4c', 3, -8, 4, 3);  px('#ffffff', 4, -8, 1, 1);

      // Curved Ivory-Gold Demon Horns + Golden Crown!
      px(INK, -14, -21, 6, 8); px(t2, -13, -20, 4, 6); px('#ffffff', -12, -19, 2, 2);
      px(INK, 8, -21, 6, 8);   px(t2, 9, -20, 4, 6);   px('#ffffff', 10, -19, 2, 2);
      px(INK, -6, -21, 12, 6);
      px(t1, -5, -19, 10, 3);
      px(t2, -5, -20, 2, 3); px(t2, -1, -21, 2, 4); px(t2, 3, -20, 2, 3);

    } else if (skin.style === 'cosmic') {
      // === COSMIC STARWALKER WIZARD (Shop Preview!) ===
      // Billowing deep-space starry cloak
      px(INK, -12 - wave, -1, 9, 12);
      px(cp1, -11 - wave, 0, 7, 10);
      px(cp2, -10 - wave, 0, 3, 8);
      px('#ffe86b', -9 - wave, 3, 1, 1);
      px('#6cf5ff', -7 - wave, 7, 1, 1);

      // Mystic robe with golden stardust trim
      box(a2, -7, -1, 14, 12);
      px(a3, -6, 0, 12, 4);
      px(t2, -6, 8, 12, 2); // gold hem
      px('#ffffff', -3, 3, 1, 1); px('#ffe86b', 2, 2, 1, 1); px('#6cf5ff', 0, 5, 1, 1);

      // Shadowed cosmos face + glowing golden star eyes
      box(skin.face, -7, -12, 14, 11);
      px('#ffe86b', -2, -8, 3, 3); px('#ffffff', -1, -7, 1, 1);
      px('#ffe86b', 3, -8, 3, 3);  px('#ffffff', 4, -7, 1, 1);

      // Iconic TILTED POINTED WIZARD HAT with moon crest!
      px(INK, -13, -14, 26, 4);
      px(a2, -12, -13, 24, 2);
      px(t2, -10, -13, 20, 1);
      px(INK, -9, -18, 17, 5); px(a2, -8, -17, 15, 3); px(a3, -7, -17, 11, 2);
      px(INK, -11, -22, 13, 5); px(a3, -10, -21, 11, 3); px(a4, -9, -21, 6, 1);
      px(INK, -13, -24, 7, 4);  px(a4, -12, -23, 5, 2); // jaunty bent tip!
      // Glowing gold crescent on hat
      px('#ffe86b', 0, -17, 3, 3); px(a2, 1, -17, 2, 2);
      // Floating golden halo above tip
      const hy = -26 + (frame % 4 < 2 ? 0 : 1);
      px('#ffe86b', -4, hy, 8, 2); px('#ffffff', -2, hy, 4, 1);
    }

    // Back hand
    box(a1, -7, 2, 4, 4);
    c.restore();

    // WEAPON rotates smoothly 360° toward aimAngle!
    c.save();
    c.translate(0, 3 + bob);
    c.rotate(aimAngle);
    if (facingLeft) c.scale(1, -1);
    c.translate(6, 0);
    drawGunPixels(c, skin, recoil, recoil > 0.65);
    c.restore();

    // Cosmic orbiting pixel sparkles
    if (skin.style === 'cosmic') {
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.3 + i * (Math.PI * 2 / 3);
        const sx = Math.round(Math.cos(ang) * 17);
        const sy = Math.round(Math.sin(ang) * 15) - 4;
        star4(i === 0 ? '#ffe86b' : i === 1 ? '#6cf5ff' : '#f0abfc', sx, sy, i === 0 ? 2 : 1);
      }
    }

    // Blue Paladin 5s Q-Shield pixel-rune energy barrier!
    if (shield > 0) {
      const r = (skin.style === 'boss' ? 24 : 21) + Math.round(Math.sin(time * 10));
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

  // Reusable portrait buffer (64x64 to comfortably fit tall hats, feathers, crowns & halos!)
  const portraitBuf = document.createElement('canvas');
  portraitBuf.width = 64;
  portraitBuf.height = 64;
  const pctx = portraitBuf.getContext('2d');

  function drawHeroToCanvas(canvas, skinKey, frame = 0, flip = false) {
    if (!canvas) return;
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, 64, 64);
    pctx.save();
    pctx.translate(32, skinKey === 'red' ? 46 : 41);
    const t = frame * 0.14;
    const showShield = skinKey === 'blue' && (frame % 26 < 13);
    if (skinKey === 'red') {
      // Showcase full 8-direction rotation + walking steps + combat shoot flash!
      const dirs = [Math.PI / 2, Math.PI / 4, 0, 0, -Math.PI / 4, -Math.PI / 2, Math.PI, Math.PI * 3 / 4];
      const slot = Math.floor(frame / 4) % dirs.length;
      const aim = dirs[slot];
      const isShoot = slot === 3 && (frame % 4 < 2);
      drawHeroSprite(pctx, skinKey, {
        aimAngle: aim, walk: frame, moving: slot !== 3,
        frame, recoil: isShoot ? 0.85 : 0, time: t, shield: 0, showShadow: true
      });
    } else {
      const aim = flip ? Math.PI - Math.sin(t * 0.9) * 0.14 : Math.sin(t * 0.9) * 0.14;
      drawHeroSprite(pctx, skinKey, {
        aimAngle: aim, walk: frame, moving: false,
        frame, time: t, shield: showShield ? 0.8 : 0, showShadow: true
      });
    }
    pctx.restore();

    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / 64, canvas.height / 64);
    const dw = Math.round(64 * scale), dh = Math.round(64 * scale);
    c.drawImage(portraitBuf, Math.round((canvas.width - dw) / 2), Math.round((canvas.height - dh) / 2), dw, dh);
  }

  const api = { SKINS, BY_INDEX, drawHeroSprite, drawBattleHero: drawHeroSprite, drawGunPixels };
  window.HeroArt = api;
  window.TankArt = api;
  window.Showcase = { skins: SKINS, drawHero: drawHeroToCanvas, drawTank: drawHeroToCanvas };

  if (!backdrop) return;
  const ctx = backdrop.getContext('2d');
  const sceneCanvas = document.createElement('canvas');
  const sctx = sceneCanvas.getContext('2d');

  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 47 + 13) % 384, y: (i * 23 + 7) % 82, phase: i * 1.3, big: i % 7 === 0
  }));
  const embers = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 37 + 19) % 384, y: 90 + ((i * 29) % 120), speed: 6 + (i % 5) * 2.5, phase: i * 0.9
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
    if (sceneCanvas.width !== vw || sceneCanvas.height !== vh) { sceneCanvas.width = vw; sceneCanvas.height = vh; }
    if (backdrop.width !== winW || backdrop.height !== winH) { backdrop.width = winW; backdrop.height = winH; }

    const c = sctx;
    const { px } = pxHelper(c);
    const frame = Math.floor(timeSec * 6);
    const wallTop = Math.round(vh * (portrait ? 0.44 : 0.43));
    const floorTop = wallTop + 26;

    for (const [a, b, col] of [[0, 0.30, '#141124'], [0.30, 0.58, '#1e1936'], [0.58, 0.82, '#2d244a'], [0.82, 1.0, '#443059']]) {
      px(col, 0, Math.floor(a * wallTop), vw, Math.ceil((b - a) * wallTop) + 2);
    }
    for (const st of stars) {
      const sx = st.x % vw;
      if (st.y >= wallTop - 12) continue;
      const bright = Math.sin(timeSec * 2.2 + st.phase) > 0.2;
      px(bright ? '#fff2c2' : '#7c70a8', sx, st.y, 1, 1);
      if (st.big && bright) { px('#b7a8e0', sx - 1, st.y, 3, 1); px('#b7a8e0', sx, st.y - 1, 1, 3); }
    }
    const mx = Math.round(vw * 0.80), my = Math.round(wallTop * 0.34);
    const moon = ['...####..', '.######..', '#####....', '####.....', '####.....', '#####....', '.######..', '...####..'];
    for (let r = 0; r < moon.length; r++) {
      for (let col = 0; col < moon[r].length; col++) {
        if (moon[r][col] === '#') px(col < 3 && r < 5 ? '#fff8db' : '#ffe28a', mx - 4 + col, my - 4 + r, 1, 1);
      }
    }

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

    const rcx = Math.round(vw * 0.5), rcy = Math.round(vh * (portrait ? 0.87 : 0.86));
    const runePulse = 0.24 + 0.14 * Math.sin(timeSec * 3);
    c.strokeStyle = `rgba(255, 198, 92, ${runePulse.toFixed(2)})`;
    c.lineWidth = 1;
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 30 : 46, portrait ? 9 : 12, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 20 : 32, portrait ? 6 : 8, 0, 0, Math.PI * 2); c.stroke();

    if (portrait) {
      drawBrazier(c, 12, floorTop + 8, frame);
      drawBrazier(c, vw - 22, floorTop + 8, frame + 2);
    } else {
      drawBrazier(c, 22, floorTop + 6, frame);
      drawBrazier(c, 122, floorTop + 6, frame + 1);
      drawBrazier(c, vw - 132, floorTop + 6, frame + 2);
      drawBrazier(c, vw - 32, floorTop + 6, frame + 3);
    }

    const qCycle = timeSec % 8;
    const blueShield = qCycle < 4.5 ? (4.5 - qCycle) / 4.5 : 0;

    // Green Ranger (left)
    c.save();
    c.translate(portrait ? 44 : 62, Math.round(vh * (portrait ? 0.78 : 0.72)));
    c.scale(1.25, 1.25);
    drawHeroSprite(c, 'green', { aimAngle: Math.sin(timeSec * 1.1) * 0.18, frame, time: timeSec, moving: false });
    c.restore();

    // Blue Aegis Paladin (right, showcasing Q shield!)
    c.save();
    c.translate(portrait ? vw - 44 : vw - 62, Math.round(vh * (portrait ? 0.78 : 0.72)));
    c.scale(1.25, 1.25);
    drawHeroSprite(c, 'blue', { aimAngle: Math.PI + Math.cos(timeSec * 1.2) * 0.18, frame: frame + 2, time: timeSec, moving: false, shield: blueShield });
    c.restore();

    // Flagship Starter Hero (CENTER STAGE — smoothly rotates through all 8 directions + walk & combat fire!)
    const rotCycle = (timeSec * 0.75) % 8;
    const showcaseDirs = [Math.PI / 2, Math.PI / 4, 0, 0, -Math.PI / 4, -Math.PI / 2, Math.PI, Math.PI * 3 / 4];
    const dirIdx = Math.floor(rotCycle) % showcaseDirs.length;
    const starterAim = showcaseDirs[dirIdx];
    const starterShoot = dirIdx === 3 && (rotCycle - Math.floor(rotCycle)) < 0.35;
    c.save();
    c.translate(Math.round(vw * 0.5 + Math.sin(timeSec * 0.65) * (portrait ? 10 : 20)), Math.round(vh * (portrait ? 0.87 : 0.86)));
    c.scale(1.2, 1.2);
    drawHeroSprite(c, 'red', {
      aimAngle: starterAim,
      walk: timeSec * 8, moving: dirIdx !== 3,
      frame: frame + 4, recoil: starterShoot ? 0.85 : 0, time: timeSec
    });
    c.restore();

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

  starterImg.onload = () => {
    starterReady = true;
    if (!lobby.hidden) renderPixelCourtyard(performance.now() / 1000);
  };

  function tick(now) {
    if (!lobby.hidden && !document.hidden) renderPixelCourtyard(now / 1000);
    if (!reduced) requestAnimationFrame(tick);
  }
  renderPixelCourtyard(0);
  if (!reduced) requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (!lobby.hidden) renderPixelCourtyard(performance.now() / 1000); });
})();
