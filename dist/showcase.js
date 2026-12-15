// Soul Knight-inspired handcrafted pixel-art tank skin system & animated war-courtyard cover.
// Rendered on true low-res pixel grids with nearest-neighbor scaling (zero blurry vectors, zero AI slop).
(() => {
  'use strict';
  const lobby = document.getElementById('home');
  const backdrop = document.getElementById('backdrop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#14101d';

  // Modular pixel-art tank skin registry (easy to extend with new collectible shapes/skins).
  const SKINS = {
    green: {
      id: 'green', colorIndex: 0,
      p: ['#193b2d', '#24663c', '#3ea64b', '#7be053', '#d5ff80'],
      trim: ['#604a33', '#c99742', '#ffe07d'],
      visor: ['#9cffd0', '#ffffff'],
      metal: ['#252236', '#464463', '#7f83a8', '#c8d0eb'],
      shot: '#8eff70', style: 'vanguard'
    },
    red: {
      id: 'red', colorIndex: 1,
      p: ['#3d1226', '#7d1c30', '#cc2d35', '#ff5947', '#ffb570'],
      trim: ['#3a202e', '#8c3b4a', '#ff9947'],
      visor: ['#ffbe3b', '#fff5b8'],
      metal: ['#241d2e', '#473c54', '#7e718f', '#c4b8d6'],
      shot: '#ff7059', style: 'fury'
    },
    blue: {
      id: 'blue', colorIndex: 2,
      p: ['#162447', '#1f4987', '#2b82d9', '#4cc9ff', '#c2f3ff'],
      trim: ['#394666', '#8da4c9', '#edf6ff'],
      visor: ['#64f4ff', '#ffffff'],
      metal: ['#1e2438', '#404c6e', '#7c8eb8', '#d3e1fa'],
      shot: '#6be6ff', style: 'aegis'
    },
    boss: {
      id: 'boss', colorIndex: 3,
      p: ['#1b1826', '#2e2b40', '#484561', '#706c8f', '#a6a2c4'],
      trim: ['#6e3f14', '#d98f21', '#ffe15c'],
      visor: ['#ff2e4c', '#ff9ea8'],
      metal: ['#161321', '#35314a', '#635f80', '#b8b4d1'],
      shot: '#ffcf40', style: 'boss'
    },
    cosmic: {
      id: 'cosmic', colorIndex: 2,
      p: ['#150f30', '#2b1b5e', '#5630a8', '#9055ff', '#e4b8ff'],
      trim: ['#5c3b19', '#d69e36', '#fff199'],
      visor: ['#6cf5ff', '#ffffff'],
      metal: ['#1b1538', '#3c2e6e', '#7661b5', '#cfc2ff'],
      shot: '#d49eff', style: 'cosmic'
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

  // 1) HERO 3/4 CHUNKY SOUL-KNIGHT PIXEL TANK (64x52 native pixel grid)
  // Used on the animated courtyard cover, starter tank picker, Shop, and profile badge.
  function drawHeroTankPixels(c, skinKey, frame = 0, flip = false, opts = {}) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    const [p0, p1, p2, p3, p4] = skin.p;
    const [t0, t1, t2] = skin.trim;
    const [v0, v1] = skin.visor;
    const [m0, m1, m2, m3] = skin.metal;
    const { px, box, star4 } = pxHelper(c);

    c.clearRect(0, 0, 64, 52);
    c.save();
    if (flip) { c.translate(64, 0); c.scale(-1, 1); }

    const bob = frame % 8 < 4 ? 0 : 1;
    const treadStep = frame % 4;
    const moving = opts.moving !== false;
    const shieldFrac = opts.shield || 0;

    // Ground contact shadow (pixel ellipse)
    px('#0b081499', 10, 44, 42, 4);
    px('#0b081466', 14, 43, 34, 6);

    // Back track peeking behind hull
    box(m0, 14, 34, 34, 9);
    px(m1, 16, 36, 30, 5);

    // Main near armored track assembly (chunky Soul Knight armor tread)
    box(m1, 9, 36, 40, 10);
    px(m0, 11, 38, 36, 6);
    // Animated tread links
    for (let x = 11 + (moving ? treadStep : 0); x < 46; x += 4) {
      px(m2, x, 37, 2, 1);
      px(m2, x, 44, 2, 1);
    }
    // 4 chunky pixel road wheels with highlight dot
    for (const wx of [14, 23, 32, 41]) {
      box(m2, wx - 3, 38, 7, 6);
      px(m1, wx - 1, 39, 3, 4);
      px(m3, wx - 1, 39, 1, 1);
      px(t1, wx, 40, 1, 2);
    }

    // Apply chunky idle engine bounce to hull & turret
    c.translate(0, bob);

    // Rear exhaust pipe & puff
    box(m1, 5, 27, 6, 8);
    px(m2, 6, 28, 3, 2);
    px(m0, 6, 31, 4, 3);
    if (skin.style === 'fury' || skin.style === 'boss') {
      // Glowing ember exhaust
      const sp = frame % 6;
      px('#ff7a29', 3 - (sp >> 1), 26 - sp, 2, 2);
      if (sp < 3) px('#ffe46b', 4, 27 - sp, 1, 1);
    }

    // Main chunky armored hull (2-tier Soul Knight armor plating)
    box(p2, 9, 25, 42, 13);
    // Top bright sunlit bevel
    px(p3, 11, 26, 37, 4);
    px(p4, 13, 26, 28, 1);
    // Lower shadow armor band
    px(p1, 10, 33, 40, 4);
    px(p0, 10, 35, 40, 2);
    // Armored side skirt / fender trim
    box(t1, 12, 31, 34, 5);
    px(t2, 14, 32, 30, 1);
    px(t0, 13, 34, 32, 1);
    // Corner rivets
    for (const rx of [14, 24, 34, 43]) {
      px(INK, rx, 33, 1, 1);
      px(t2, rx, 32, 1, 1);
    }

    // Per-skin unique HULL silhouette & details!
    if (skin.style === 'fury') {
      // Aggressive spiked crimson prow + angled flame intake
      box(p3, 47, 27, 8, 9);
      px(p4, 49, 28, 4, 2);
      px(t2, 52, 29, 2, 4);
      px(INK, 55, 30, 2, 4);
      px(p3, 54, 31, 2, 2);
      // Glowing side exhaust vents
      px(INK, 18, 28, 9, 3);
      px('#ff8533', 19, 29, 2, 1);
      px('#ff8533', 23, 29, 2, 1);
    } else if (skin.style === 'vanguard') {
      // Reinforced tactical front bumper + waving green pennant
      box(m2, 48, 28, 5, 8);
      px(m3, 49, 29, 2, 3);
      // Flagpole + rippling banner
      px(INK, 12, 6, 3, 20);
      px(m2, 13, 7, 1, 18);
      px(t2, 12, 5, 3, 2);
      for (let fx = 0; fx < 12; fx++) {
        const fy = 7 + Math.round(Math.sin(fx * 0.55 - frame * 0.7));
        const fh = 7 - Math.floor(fx * 0.4);
        px(INK, 15 + fx, fy - 1, 1, fh + 2);
        px(fx < 6 ? p3 : p2, 15 + fx, fy, 1, fh);
        px(p4, 15 + fx, fy, 1, 1);
      }
    } else if (skin.style === 'aegis') {
      // Silver-trimmed paladin bumper + glowing cyan side shield-emitter pylon!
      box(t1, 47, 27, 6, 9);
      px(t2, 48, 28, 4, 2);
      px(v0, 49, 30, 3, 3);
      px(v1, 50, 31, 1, 1);
      // Side energy shield emitter fin
      box(t2, 24, 28, 10, 7);
      px(p1, 25, 29, 8, 5);
      px(v0, 26, 30, 6, 3);
      px(v1, 27 + (frame % 3), 31, 2, 1);
    } else if (skin.style === 'boss') {
      // Heavy spiked ram bumper + crimson glowing eye vents
      box(t1, 48, 26, 7, 11);
      px(t2, 49, 27, 4, 2);
      px(INK, 54, 27, 3, 2); px(m3, 54, 27, 2, 1);
      px(INK, 55, 31, 3, 2); px(m3, 55, 31, 2, 1);
      px(INK, 54, 34, 3, 2); px(m3, 54, 34, 2, 1);
    } else if (skin.style === 'cosmic') {
      // Galaxy nebula hull with shimmering twinkling star pixels + golden wing fin!
      const neb = [[15, 28], [21, 27], [30, 29], [39, 27], [44, 30], [26, 33]];
      for (let i = 0; i < neb.length; i++) {
        const [nx, ny] = neb[i];
        const on = (frame + i * 2) % 6 < 4;
        px(on ? (i % 2 ? '#ffffff' : '#ffe86b') : '#6cf5ff', nx, ny, 1, 1);
      }
      // Golden celestial wing on side
      px(INK, 14, 17, 10, 9);
      px(t1, 15, 18, 8, 7);
      px(t2, 16, 18, 6, 3);
      px('#ffffff', 17, 19, 3, 1);
      px(p3, 18, 22, 5, 2);
    }

    // Headlight jewel on front nose
    px(INK, 46, 27, 4, 4);
    px(v0, 47, 28, 2, 2);
    px(v1, 47, 28, 1, 1);

    // CANNON BARREL (bold, chunky Soul Knight weapon silhouette!)
    const barrelY = 17;
    if (skin.style === 'fury') {
      // Heavy twin-notched flame barrel with glowing molten muzzle
      box(m1, 39, barrelY, 18, 7);
      px(m2, 40, barrelY + 1, 15, 2);
      px(p3, 44, barrelY + 2, 7, 3);
      box(p2, 53, barrelY - 1, 7, 9);
      px(p4, 54, barrelY, 4, 2);
      px('#ff9e3b', 58, barrelY + 2, 1, 3);
    } else if (skin.style === 'aegis') {
      // Sleek silver-cyan plasma rail barrel
      box(t1, 39, barrelY, 19, 7);
      px(t2, 40, barrelY + 1, 16, 2);
      px(v0, 42, barrelY + 3, 12, 1);
      box(p3, 54, barrelY - 1, 6, 9);
      px(v1, 56, barrelY + 1, 2, 2);
    } else if (skin.style === 'boss') {
      // Massive dark-gold mortar cannon
      box(m1, 38, barrelY - 1, 19, 9);
      px(m2, 39, barrelY, 16, 2);
      px(t1, 45, barrelY, 4, 7);
      px(t2, 46, barrelY + 1, 2, 2);
      box(t1, 54, barrelY - 2, 7, 11);
      px(t2, 55, barrelY - 1, 4, 2);
      px('#ff3b52', 59, barrelY + 2, 1, 3);
    } else if (skin.style === 'cosmic') {
      // Starlight railgun with floating crystal tip
      box(p2, 39, barrelY, 17, 7);
      px(p4, 40, barrelY + 1, 14, 2);
      px('#ffe86b', 46, barrelY + 3, 6, 1);
      box(t1, 53, barrelY - 1, 6, 9);
      px('#6cf5ff', 55, barrelY + 1, 2, 5);
      px('#ffffff', 55, barrelY + 2, 1, 2);
    } else {
      // Vanguard chunky green cannon
      box(p2, 39, barrelY, 18, 7);
      px(p3, 40, barrelY + 1, 15, 2);
      px(p4, 41, barrelY + 1, 11, 1);
      box(m2, 53, barrelY - 1, 6, 9);
      px(m3, 54, barrelY, 3, 2);
    }

    // CHUNKY EXPRESSIVE TURRET (Soul Knight hero-head proportion!)
    box(p2, 17, 12, 26, 15);
    px(p3, 19, 13, 22, 6);
    px(p4, 21, 13, 16, 2);
    px(p1, 18, 22, 24, 4);
    px(p0, 18, 24, 24, 2);

    // Expressive Soul Knight glowing visor / eyes on turret front!
    box(INK, 30, 16, 11, 6);
    px(v0, 31, 17, 9, 4);
    px(v1, 32, 17, 6, 1);
    px(INK, 35, 17, 1, 4); // split visor / twin fierce eyes!

    // Signature Turret Crest (makes each tank instantly recognizable!)
    if (skin.style === 'fury') {
      // Flame crest horns on turret top
      px(INK, 20, 8, 5, 5); px(p3, 21, 9, 3, 3); px(p4, 21, 9, 2, 1);
      px(INK, 27, 7, 5, 6); px(t2, 28, 8, 3, 4); px('#ffffff', 28, 8, 1, 1);
    } else if (skin.style === 'aegis') {
      // Glowing cyan Shield Crystal mounted atop turret!
      px(INK, 25, 6, 8, 8);
      px(p3, 26, 7, 6, 6);
      px(v0, 27, 8, 4, 4);
      px(v1, 28, 8, 2, 2);
      // Floating pixel sparkle beside crystal
      if (frame % 4 < 2) px(v1, 34, 7, 1, 1);
      else px(v0, 23, 8, 1, 1);
    } else if (skin.style === 'boss') {
      // Golden Boss Crown!
      px(INK, 21, 6, 15, 7);
      px(t1, 22, 8, 13, 4);
      px(t2, 22, 7, 3, 4); px(t2, 27, 6, 3, 5); px(t2, 32, 7, 3, 4);
      px('#ff3b52', 28, 9, 2, 2);
    } else if (skin.style === 'cosmic') {
      // Floating Golden Star Halo & twinkling cosmic sparkles around the tank!
      px(INK, 23, 6, 12, 4);
      px(t2, 24, 7, 10, 2);
      px('#ffffff', 26, 7, 4, 1);
      const sp1 = (frame % 6) < 3 ? 2 : 1;
      const sp2 = ((frame + 3) % 6) < 3 ? 2 : 1;
      star4('#ffe86b', 9 + (frame % 2), 11, sp1);
      star4('#6cf5ff', 54, 10 + ((frame + 1) % 2), sp2);
      star4('#f0abfc', 12, 41, 1);
    } else {
      // Green Vanguard hatch & gold star badge
      box(p3, 22, 9, 12, 4);
      px(p4, 24, 10, 8, 1);
      px(t2, 22, 18, 3, 3);
      px('#ffffff', 23, 18, 1, 1);
    }

    // Blue Q-Shield 5s pixel-art energy barrier dome (when active!)
    if (shieldFrac > 0) {
      c.translate(0, -bob);
      const pulse = frame % 4 < 2 ? 0 : 1;
      // Pixel octagon barrier ring
      const cx = 32, cy = 28, r = 24 + pulse;
      c.fillStyle = 'rgba(76, 201, 255, 0.16)';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2 + frame * 0.12;
        const sx = Math.round(cx + Math.cos(ang) * r);
        const sy = Math.round(cy + Math.sin(ang) * r);
        px(a % 3 === 0 ? '#ffffff' : '#64f4ff', sx, sy, 2, 2);
      }
    }

    c.restore();
  }

  // 2) TOP-DOWN CHUNKY SOUL-KNIGHT PIXEL BATTLE TANK (drawn onto 48x48 pixel buffer for Arena!)
  const battleCache = new Map();
  function buildTopDownSprites(skinKey) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    const [p0, p1, p2, p3, p4] = skin.p;
    const [t0, t1, t2] = skin.trim;
    const [v0, v1] = skin.visor;
    const [m0, m1, m2, m3] = skin.metal;

    function makeBuf(w, h, fn) {
      const el = document.createElement('canvas');
      el.width = w; el.height = h;
      const c = el.getContext('2d');
      c.imageSmoothingEnabled = false;
      fn(c, pxHelper(c));
      return el;
    }

    // 4 chassis frames (animated pixel treads) on 42x38 buffer centered at (21,19)
    const chassis = Array.from({ length: 4 }, (_, step) => makeBuf(42, 38, (_c, { px, box }) => {
      // Two chunky pixel treads
      for (const ty of [1, 29]) {
        box(m1, 2, ty, 38, 8);
        px(m0, 4, ty + 2, 34, 4);
        for (let lx = 4 + step; lx < 37; lx += 4) {
          px(m2, lx, ty + 2, 2, 4);
          px(m3, lx, ty + 2, 2, 1);
        }
      }
      // Main armored hull
      box(p2, 4, 7, 34, 24);
      px(p3, 6, 8, 30, 8);
      px(p4, 8, 8, 24, 2);
      px(p1, 5, 24, 32, 5);
      px(p0, 5, 27, 32, 2);
      // Side armored trim bars
      px(INK, 8, 6, 26, 4); px(t1, 9, 7, 24, 2); px(t2, 10, 7, 20, 1);
      px(INK, 8, 28, 26, 4); px(t1, 9, 29, 24, 2); px(t0, 10, 30, 22, 1);
      // Rear engine vent grille
      px(p0, 6, 12, 6, 14);
      for (let gy = 13; gy <= 24; gy += 3) px(INK, 7, gy, 4, 1);

      // Unique hull silhouette accents
      if (skin.style === 'fury') {
        // Front spiked crimson tusks + amber vent lights
        px(INK, 36, 9, 5, 4); px(p4, 37, 10, 3, 2);
        px(INK, 36, 25, 5, 4); px(p4, 37, 26, 3, 2);
        px('#ff9e3b', 9, 13, 2, 2); px('#ff9e3b', 9, 23, 2, 2);
      } else if (skin.style === 'aegis') {
        // Side glowing cyan shield emitter pylons
        px(INK, 15, 5, 12, 4); px(v0, 16, 6, 10, 2); px(v1, 18, 6, 5, 1);
        px(INK, 15, 29, 12, 4); px(v0, 16, 30, 10, 2); px(v1, 18, 30, 5, 1);
      } else if (skin.style === 'boss') {
        // Heavy golden ram spikes
        px(INK, 36, 8, 5, 4); px(t2, 37, 9, 3, 2);
        px(INK, 37, 17, 5, 4); px(t2, 38, 18, 3, 2);
        px(INK, 36, 26, 5, 4); px(t2, 37, 27, 3, 2);
      } else if (skin.style === 'cosmic') {
        // Starlight speckles across nebula armor
        for (const [sx, sy, col] of [[12, 11, '#fff'], [26, 10, '#ffe86b'], [15, 24, '#6cf5ff'], [30, 22, '#fff'], [22, 13, '#f0abfc']]) {
          px(col, sx, sy, 2, 2);
        }
      }
      // Front headlights
      px(v0, 34, 10, 2, 3); px(v1, 35, 10, 1, 2);
      px(v0, 34, 25, 2, 3); px(v1, 35, 25, 1, 2);
    }));

    // Turret + Barrel combined sprite (60x32 centered at (24,16) so barrel extends +X)
    const turret = makeBuf(60, 32, (_c, { px, box, star4 }) => {
      // Chunky Barrel
      const bCol = skin.style === 'aegis' ? t1 : skin.style === 'boss' ? m1 : p2;
      const bHi = skin.style === 'aegis' ? t2 : skin.style === 'boss' ? m3 : p4;
      box(bCol, 28, 11, 22, 10);
      px(bHi, 30, 12, 18, 2);
      px(p0, 30, 18, 18, 2);
      if (skin.style === 'aegis') px(v0, 33, 15, 13, 2);
      if (skin.style === 'fury') px('#ff9e3b', 34, 15, 11, 2);
      // Wide chunky muzzle brake
      box(skin.style === 'boss' ? t1 : m2, 46, 9, 8, 14);
      px(skin.style === 'boss' ? t2 : m3, 47, 10, 5, 3);
      px(INK, 52, 12, 2, 8);

      // Chunky Hero Turret
      box(p2, 11, 5, 24, 22);
      px(p3, 13, 6, 20, 8);
      px(p4, 15, 6, 14, 2);
      px(p1, 12, 20, 22, 5);
      px(p0, 12, 23, 22, 2);

      // Expressive front glowing visor
      px(INK, 27, 9, 6, 14);
      px(v0, 28, 10, 4, 12);
      px(v1, 29, 11, 2, 4);
      px(INK, 28, 15, 4, 2); // split eyes

      // Signature top crest
      if (skin.style === 'aegis') {
        box(v0, 16, 11, 10, 10);
        px(v1, 18, 13, 4, 4);
      } else if (skin.style === 'fury') {
        px(INK, 14, 8, 8, 16);
        px(t2, 15, 9, 6, 14);
        px(p3, 16, 11, 4, 10);
      } else if (skin.style === 'boss') {
        box(t1, 15, 10, 10, 12);
        px(t2, 16, 11, 8, 4);
        px('#ff2e4c', 18, 14, 4, 4);
      } else if (skin.style === 'cosmic') {
        star4('#ffe86b', 20, 16, 4);
      } else {
        // Vanguard star badge
        star4(t2, 20, 16, 3);
      }
    });

    return { chassis, turret };
  }

  function getBattleSprites(skinKey) {
    const key = typeof skinKey === 'number' ? (BY_INDEX[skinKey]?.id || 'green') : (SKINS[skinKey] ? skinKey : 'green');
    if (!battleCache.has(key)) battleCache.set(key, buildTopDownSprites(key));
    return battleCache.get(key);
  }

  function drawBattleTank(c, skinKey, opts = {}) {
    const {
      bodyAngle = 0, turretAngle = 0, tread = 0,
      recoil = 0, time = 0, shield = 0
    } = opts;
    const spr = getBattleSprites(skinKey);
    const frameIdx = Math.floor(tread) & 3;
    const isCosmic = skinKey === 'cosmic';

    c.save();
    c.imageSmoothingEnabled = false;

    // Ground shadow
    c.save();
    c.translate(2, 5);
    c.rotate(bodyAngle);
    c.fillStyle = 'rgba(11, 8, 20, 0.45)';
    c.fillRect(-19, -16, 38, 32);
    c.restore();

    // Chassis
    c.save();
    c.rotate(bodyAngle);
    c.drawImage(spr.chassis[frameIdx], -21, -19);
    c.restore();

    // Turret + recoil
    c.save();
    c.rotate(turretAngle);
    const kick = Math.round(recoil * 5);
    c.drawImage(spr.turret, -24 - kick, -16);
    c.restore();

    // Cosmic orbiting pixel sparkles
    if (isCosmic) {
      for (let i = 0; i < 4; i++) {
        const ang = time * 2.1 + i * (Math.PI / 2);
        const sx = Math.round(Math.cos(ang) * 24);
        const sy = Math.round(Math.sin(ang) * 24);
        c.fillStyle = i % 2 ? '#ffe86b' : '#6cf5ff';
        c.fillRect(sx - 2, sy, 5, 1);
        c.fillRect(sx, sy - 2, 1, 5);
        c.fillStyle = '#ffffff';
        c.fillRect(sx, sy, 1, 1);
      }
    }

    // Blue Q-Shield 5s Soul Knight pixel energy barrier!
    if (shield > 0) {
      const r = 27 + Math.round(Math.sin(time * 10));
      c.fillStyle = 'rgba(76, 201, 255, 0.2)';
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();

      // Pixelated rotating cyan rune nodes on perimeter
      for (let i = 0; i < 16; i++) {
        const ang = time * 1.8 + (i / 16) * Math.PI * 2;
        const rx = Math.round(Math.cos(ang) * r);
        const ry = Math.round(Math.sin(ang) * r);
        c.fillStyle = i % 2 === 0 ? '#ffffff' : '#64f4ff';
        c.fillRect(rx - 1, ry - 1, 3, 3);
      }

      // Crisp 5s countdown arc
      const frac = Math.max(0, Math.min(1, shield));
      c.strokeStyle = '#c2f3ff';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      c.stroke();
    }

    c.restore();
  }

  window.TankArt = { SKINS, BY_INDEX, drawHeroTankPixels, drawBattleTank };
  window.Showcase = {
    skins: SKINS,
    drawTank(canvas, colorKey, frame = 0, flip = false) {
      if (!canvas) return;
      const c = canvas.getContext('2d');
      c.imageSmoothingEnabled = false;
      const buf = document.createElement('canvas');
      buf.width = 64; buf.height = 52;
      const bc = buf.getContext('2d');
      bc.imageSmoothingEnabled = false;
      const showShield = colorKey === 'blue' && (frame % 24 < 12);
      drawHeroTankPixels(bc, colorKey, frame, flip, { moving: true, shield: showShield ? 0.75 : 0 });
      c.clearRect(0, 0, canvas.width, canvas.height);
      const scale = Math.min(canvas.width / 64, canvas.height / 52);
      const dw = Math.round(64 * scale);
      const dh = Math.round(52 * scale);
      c.drawImage(buf, Math.round((canvas.width - dw) / 2), Math.round((canvas.height - dh) / 2), dw, dh);
    }
  };

  if (!backdrop) return;
  const ctx = backdrop.getContext('2d');

  // Offscreen native pixel canvas for Soul Knight war-courtyard cover!
  const sceneCanvas = document.createElement('canvas');
  const sctx = sceneCanvas.getContext('2d');
  const tankBufs = {
    green: document.createElement('canvas'),
    red: document.createElement('canvas'),
    blue: document.createElement('canvas')
  };
  for (const el of Object.values(tankBufs)) { el.width = 64; el.height = 52; }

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
    drift: (i % 3) - 1,
    phase: i * 0.9
  }));

  function drawBrazier(c, x, y, frame) {
    const { px, box } = pxHelper(c);
    // Warm flickering pixel torch glow on stone courtyard
    const flicker = frame % 4 < 2 ? 0 : 1;
    c.fillStyle = 'rgba(255, 166, 64, 0.11)';
    c.beginPath(); c.arc(x + 5, y - 2, 26 + flicker * 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255, 198, 92, 0.14)';
    c.beginPath(); c.arc(x + 5, y - 2, 14 + flicker, 0, Math.PI * 2); c.fill();

    // Stone pedestal & iron bowl
    box('#46425e', x + 1, y + 4, 8, 9);
    px('#686387', x + 2, y + 5, 6, 2);
    box('#2d293e', x, y, 10, 6);
    px('#524c6e', x + 1, y + 1, 8, 1);

    // Animated pixel flame!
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
    // Swallowtail bottom notch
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

    // 1. Rich Soul Knight twilight dungeon-sky gradient bands (warm-violet dusk)
    const skyBands = [
      [0, 0.30, '#141124'],
      [0.30, 0.58, '#1e1936'],
      [0.58, 0.82, '#2d244a'],
      [0.82, 1.0, '#443059']
    ];
    for (const [a, b, col] of skyBands) {
      px(col, 0, Math.floor(a * wallTop), vw, Math.ceil((b - a) * wallTop) + 2);
    }

    // Crisp pixel stars & warm crescent moon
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
    // Handcrafted pixel crescent moon in upper sky
    const mx = Math.round(vw * 0.80), my = Math.round(wallTop * 0.34);
    const moon = [
      '...####..',
      '.######..',
      '#####....',
      '####.....',
      '####.....',
      '#####....',
      '.######..',
      '...####..'
    ];
    for (let r = 0; r < moon.length; r++) {
      for (let col = 0; col < moon[r].length; col++) {
        if (moon[r][col] === '#') {
          px(col < 3 && r < 5 ? '#fff8db' : '#ffe28a', mx - 4 + col, my - 4 + r, 1, 1);
        }
      }
    }

    // 2. Castle battlement wall silhouette (iconic Soul Knight stronghold backdrop!)
    px('#201c33', 0, wallTop - 14, vw, 16);
    for (let bx = 0; bx < vw; bx += 16) {
      px('#201c33', bx, wallTop - 21, 10, 7);
      px('#322c4d', bx + 1, wallTop - 20, 8, 2);
    }
    // Fortress stone wall face with 3D brick courses & lit parapet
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

    // Hanging guild banners on the fortress wall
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

    // 3. Textured Soul Knight stone courtyard floor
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
        // Occasional pixel crack or stone pebble
        if (hash === 2) {
          px('#1c192c', tx + 4, ty + 6, 4, 1);
          px('#1c192c', tx + 7, ty + 7, 2, 1);
        } else if (hash === 5) {
          px('#3e395c', tx + 10, ty + 9, 2, 2);
        }
      }
    }
    // Cast shadow from wall onto courtyard floor
    px('rgba(14, 11, 24, 0.5)', 0, floorTop, vw, 7);

    // Subtle glowing magic summoning rune circle on courtyard center-bottom (Soul Knight Lobby vibe!)
    const rcx = Math.round(vw * 0.5), rcy = Math.round(vh * (portrait ? 0.87 : 0.86));
    const runePulse = 0.22 + 0.12 * Math.sin(timeSec * 3);
    c.strokeStyle = `rgba(76, 201, 255, ${runePulse.toFixed(2)})`;
    c.lineWidth = 1;
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 34 : 52, portrait ? 10 : 14, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(rcx, rcy, portrait ? 24 : 36, portrait ? 7 : 9, 0, 0, Math.PI * 2); c.stroke();

    // 4. Flickering warm stone braziers framing the courtyard!
    if (portrait) {
      drawBrazier(c, 12, floorTop + 8, frame);
      drawBrazier(c, vw - 22, floorTop + 8, frame + 2);
    } else {
      drawBrazier(c, 22, floorTop + 6, frame);
      drawBrazier(c, 122, floorTop + 6, frame + 1);
      drawBrazier(c, vw - 132, floorTop + 6, frame + 2);
      drawBrazier(c, vw - 32, floorTop + 6, frame + 3);
    }

    // 5. Three chunky Soul Knight Hero Tanks (Green, Red, Blue) parked/idling in the war-courtyard!
    const qCycle = timeSec % 8;
    const blueShield = qCycle < 4.5 ? (4.5 - qCycle) / 4.5 : 0;

    drawHeroTankPixels(tankBufs.green.getContext('2d'), 'green', frame, false, { moving: false });
    drawHeroTankPixels(tankBufs.red.getContext('2d'), 'red', frame + 3, true, { moving: false });
    drawHeroTankPixels(tankBufs.blue.getContext('2d'), 'blue', frame + 5, false, { moving: true, shield: blueShield });

    c.imageSmoothingEnabled = false;
    if (portrait) {
      const yHero = Math.round(vh * 0.78) - 24;
      c.drawImage(tankBufs.green, 6, yHero);
      c.drawImage(tankBufs.red, vw - 70, yHero);
      c.drawImage(tankBufs.blue, Math.round(vw / 2 - 32 + Math.sin(timeSec * 0.8) * 10), Math.round(vh * 0.86) - 26);
    } else {
      const yFlank = Math.round(vh * 0.67) - 24;
      c.drawImage(tankBufs.green, 22, yFlank);
      c.drawImage(tankBufs.red, vw - 86, yFlank);
      c.drawImage(tankBufs.blue, Math.round(vw * 0.5 - 32 + Math.sin(timeSec * 0.65) * 28), Math.round(vh * 0.84) - 26);
    }

    // 6. Floating warm torch embers & fireflies
    for (const em of embers) {
      const ey = (em.y - timeSec * em.speed) % vh;
      const py = ey < 0 ? ey + vh : ey;
      const pxPos = ((em.x + Math.sin(timeSec * 1.6 + em.phase) * 8) % vw + vw) % vw;
      const warm = em.phase % 2 < 1;
      px(warm ? '#ffb84d' : '#7ce8ff', pxPos, py, 1, 1);
    }

    // Blit crisp low-res pixel scene to full-screen canvas with nearest-neighbor scaling!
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
