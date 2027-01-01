// handcrafted pixel-art gun heroes with DISTINCT silhouettes & personalities:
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
  const CHAR_KEY_BY_STYLE = { outlaw: 'nam-sung-luc', ranger: 'nu-tieu-lien', hunter: 'lao-thu', engineer: 'ky-su-drone', blade: 'song-kiem', puppeteer: 'roi-su', knight: 'hiep-si', chakram: 'vong-dao' };

  function normDeg(rad) {
    return (((rad * 180) / Math.PI) % 360 + 360) % 360;
  }

  // The hero you control gets a thin light rim (opts.rim) so you can always spot yourself;
  // opponents, bots and menu art are drawn without it.
  // Rim pixels are kept inside each sprite cell, so frames never bleed into each other.
  const RIM_BY_CHAR = {
    'nu-tieu-lien': [150, 140, 208],
    'nam-sung-luc': [255, 196, 132],
    'lao-thu': [140, 226, 190],
    'ky-su-drone': [255, 170, 96],
    'song-kiem': [140, 205, 255],
    'roi-su': [255, 214, 150],
    'hiep-si': [255, 228, 150],
    'vong-dao': [150, 236, 205]
  };
  const rimCache = {}; (globalThis.Repaint ??= []).push(() => { for (const k in rimCache) delete rimCache[k]; });
  function sheetImage(ss, charKey, spec, rim = false) {
    const img = ss.images[spec.file];
    const rgb = rim && RIM_BY_CHAR[charKey];
    if (!rgb || !img?.naturalWidth) return img;
    const key = charKey + '|' + spec.file;
    if (rimCache[key]) return rimCache[key];
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const cx = cv.getContext('2d');
      cx.drawImage(img, 0, 0);
      const data = cx.getImageData(0, 0, w, h);
      const src = new Uint8ClampedArray(data.data);
      const cw = spec.cellW || w, ch = spec.cellH || h;
      const solid = (x, y) => src[(y * w + x) * 4 + 3] > 0;
      for (let y = 0; y < h; y++) {
        const cy0 = Math.floor(y / ch) * ch;
        for (let x = 0; x < w; x++) {
          if (solid(x, y)) continue;
          const cx0 = Math.floor(x / cw) * cw;
          let near = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy;
            if (nx < cx0 || ny < cy0 || nx >= cx0 + cw || ny >= cy0 + ch) continue;
            if (solid(nx, ny)) { near = true; break; }
          }
          if (!near) continue;
          const i = (y * w + x) * 4;
          data.data[i] = rgb[0]; data.data[i + 1] = rgb[1]; data.data[i + 2] = rgb[2]; data.data[i + 3] = 255;
        }
      }
      cx.putImageData(data, 0, 0);
      cv.rim = rgb;   // lamp-art.js lights the figure and leaves this line as it is
      rimCache[key] = cv;
      return cv;
    } catch {
      // Tainted canvas or missing pixel access: fall back to the raw sheet.
      return img;
    }
  }

  // Exact gun barrel tips (dx, dy) relative to foot anchor [28, 46] for rows 0..7 (N, NE, E, SE, S, SW, W, NW)
  const MUZZLE_TIPS = {
    'nam-sung-luc': [
      [10, -13], [14, -10], [16, -18], [13, -12],
      [-9,  -7], [-13, -12], [-16, -18], [-14, -10]
    ],
    'nu-tieu-lien': [
      [0, -43], [15, -18], [15, -13], [15, -13],
      [10, -11], [-15, -13], [-15, -13], [-15, -18]
    ]
  };
  const ROW_FLASH_DEG = [270, 315, 0, 45, 90, 135, 180, 225];
  // Horizontal head-center compensation so standing shoot frames never hop sideways off the foot anchor
  const NAM_POSE_DX = [0, 0, 0, 0, 3, 4];
  const NU_SHOOT_DX = [
    [0, 0, 0, 0, 0, 0],
    [2, 5, 2, 6, 2, 2],
    [-2, -4, -1, -6, -1, -1],
    [0, 0, 0, 0, 0, 0]
  ];

  function drawPixelMuzzleFlash(c, cx, cy, deg, s) {
    const rad = (deg * Math.PI) / 180;
    const ux = Math.cos(rad), uy = Math.sin(rad);
    const vx = -uy, vy = ux;
    const put = (lx, ly, col) => {
      const px = cx + Math.round(ux * lx + vx * ly) * s;
      const py = cy + Math.round(uy * lx + vy * ly) * s;
      c.fillStyle = col;
      c.fillRect(px, py, s, s);
    };
    for (const [lx, ly] of [[0, -2], [0, 2], [5, 0], [6, 0], [2, -2], [2, 2], [-1, 0]]) put(lx, ly, '#ee8848');
    for (const [lx, ly] of [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1], [3, 0], [4, 0]]) put(lx, ly, '#ffe098');
    for (const [lx, ly] of [[0, 0], [1, 0], [2, 0]]) put(lx, ly, '#fffcf2');
  }

  // Draw a 42px binary-alpha sprite-sheet character with:
  // - ctx.imageSmoothingEnabled = false
  // - exact integer scale (1x/2x/3x/4x)
  // - foot anchor pinned cleanly to (footX, footY)
  // - angle convention: 0=E, 45=SE, 90=S, 135=SW, 180=W, 225=NW, 270=N, 315=NE
  // - cohesive whole-body RUN-AND-GUN (vừa đi vừa bắn): unbroken 8-dir running body facing aim + exact barrel flash!
  // Nam and Út with empty hands come from one skeleton seen from eight sides (assets/art-src/chuyen-di/xuong.py): eight pictures to a step, every pose
  // from all eight. act: a pose by its name there (ngoi, ban, an, ngu, quy, vay, om...); reach: what the hands do with somebody or something (tale.js: grip).
  const EIGHT = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], LOOP = {an: [['an', 1.1], ['an1', 1.1], ['an', .5], ['gap', .8], ['ban', 1.6]], ngu: [['ngu', 1.5], ['ngu1', 1.5]], vay: [['vay', .16], ['vay1', .16]], yen: [['yen', 1.5], ['yen1', 1.5]]};
  const turnOf = (name, time) => { const l = LOOP[name]; if (!l) return name; let u = time % l.reduce((n, q) => n + q[1], 0); for (const [q, d] of l) { if (u < d) return q; u -= d; } return name; };
  function bonesAt(spec, o, aimRow, moveRow) {
    const R = spec.rowOrder, at = q => R.indexOf(q);
    if (o.reach === 'bung' && o.moving) return [at('bung' + EIGHT[aimRow]), o.step];                       // a bowl before the chest, walking
    if (o.act || o.reach) {
      // Somebody held, or a thing touched: seen from the side that faces it, never straight from before or behind, where the arm would be hidden.
      let side = aimRow; if (o.reach && o.reach !== 'bung') { side = Math.sign(Math.sin(aimRow * Math.PI / 4)) === (o.reachLeft ? -1 : 1) ? aimRow : o.reachLeft ? 6 : 2; if (aimRow === 0) side = o.reachLeft ? 7 : 1; if (aimRow === 4) side = o.reachLeft ? 5 : 3; }
      return [at(turnOf(o.act || (o.reach === 'bung' ? 'cam' : o.reach), o.time)), side];
    }
    if (o.moving) return [o.run ? at('chay' + EIGHT[moveRow]) : moveRow, o.step];
    return [at(o.shut || (o.time + aimRow * .7) % 4.3 > 4.17 ? 'nham' : turnOf('yen', o.time)), aimRow];      // at ease: breathing, and a blink now and then
  }
  function drawSheetHero(c, charKey, opts = {}) {
    const ss = window.SpriteSheets;
    const cfg = ss?.manifest?.characters?.[charKey];
    if (!cfg) return false;

    const {
      aimAngle = Math.PI / 2,
      moveAngle,
      walk = 0,
      moving = false,
      recoil = 0,
      shootFrame,
      time = 0,
      shield = 0,
      showShadow = true,
      scale = 1,
      footX = 0,
      footY = 16,
      rim = false,
      rolling = false,
      rollAngle,
      rollProgress = 0,
      charge = 0,          // Lao Thủ: 0 = not charging, else charge fraction (0..1]
      leaping = false,     // Lao Thủ: in the air (Thiên Thương Giáng)
      leapAngle,
      leapProgress = 0,    // 0..1 through the jump
      recover = 0,         // Lao Thủ: seconds of the landing stab left (counts down from 0.4)
      reloading = false,   // Lao Thủ / Kỹ Sư Drone: weapon reload animation
      reloadProgress = 0,  // 0..1 through the reload cycle
      piloting = false,    // Kỹ Sư Drone: standing still holding the RC drone controller
      cutHand = '',        // Song Kiếm: 'front' / 'back' cut or 'spin', while swing > 0
      swing = 0,           // Song Kiếm: 0..1 through the current cut (0 = not cutting)
      dashing = false,     // Song Kiếm / Rối Sư: dashing forward
      dashAngle,
      dashProgress = 0,    // 0..1 through the current dash (multi-frame launch -> lunge -> sweep -> brake)
      controlling = false, // Rối Sư: working the puppet's strings (Lên Dây)
      summoning = false,   // Rối Sư: Q0 raising the golden cross-bar to summon the Marionette
      guarding = false,    // Hiệp Sĩ Khiên: shield raised (Khiên Hấp Thụ); aimAngle is the shield's facing
      guardFull = false,   // Hiệp Sĩ Khiên: shield charged enough for the slam to cost a heart (gold rim)
      bashing = false,     // Hiệp Sĩ Khiên: the shield slam that ends the guard
      bashProgress = 0,    // 0..1 through the 3-frame Greatshield detonation slam
      windup = false,      // Hiệp Sĩ Khiên: sword cocked back before slash / Excalibur lands
      resting = false,     // Hiệp Sĩ Khiên: post-Excalibur sword-recovery cooldown animation
      restProgress = 0,    // 0..1 through the 4-frame sword-recovery animation
      ringsHeld = 2,       // Chiến Binh Vòng Đao: chakrams in hand (2, 1 or 0)
      ringThrow = 0,       // Chiến Binh Vòng Đao: 0..1 through a throw (0 = not throwing)
      lastRing = false,    // Chiến Binh Vòng Đao: this throw sends her last chakram (no spare in the other hand)
      casting = false,     // Chiến Binh Vòng Đao: flinging the Q fan
      castProgress = 0,    // 0..1 through the 3-frame Jade Chakram fan-release cast
      reach = '', reachLeft = false, act = '', run = false, shut = false, cycles,
      bare = false         // Nam / Nữ: nothing in the hands (the story before they find their guns; explore.js: bare)
    } = opts;

    const s = Math.max(1, Math.round(scale));
    const fx = Math.round(footX);
    const fy = Math.round(footY);
    const aimDeg = normDeg(aimAngle);
    const moveDeg = Number.isFinite(moveAngle) ? normDeg(moveAngle) : aimDeg;
    const aimOct = Math.round(aimDeg / 45) & 7;   // 0=E,1=SE,2=S,3=SW,4=W,5=NW,6=N,7=NE
    const moveOct = Math.round(moveDeg / 45) & 7;
    const aimRow = (aimOct + 2) & 7;              // N=0, NE=1, E=2, SE=3, S=4, SW=5, W=6, NW=7
    const moveRow = (moveOct + 2) & 7;
    const walkCol = ((Math.floor(walk) % 6) + 6) % 6;
    const shooting = !rolling && (recoil > 0.06 || Number.isInteger(shootFrame));
    const flashActive = Number.isInteger(shootFrame)
      ? (shootFrame === 1 || shootFrame === 3)
      : (recoil > 0.55);

    const drawShadowAndShield = (phase) => {
      if (phase === 'pre' && showShadow) {
        c.fillStyle = 'rgba(11, 8, 20, 0.5)';
        c.fillRect(fx - 10 * s, fy - 2 * s, 20 * s, 4 * s);
        c.fillStyle = 'rgba(11, 8, 20, 0.28)';
        c.fillRect(fx - 12 * s, fy - 1 * s, 24 * s, 2 * s);
      }
      if (phase === 'post' && shield > 0) {
        const cy = fy - 21 * s;
        const r = 24 * s + Math.round(Math.sin(time * 10)) * s;
        c.fillStyle = 'rgba(76, 201, 255, 0.22)';
        c.beginPath(); c.arc(fx, cy, r, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 16; i++) {
          const ang = time * 2.0 + (i / 16) * Math.PI * 2;
          c.fillStyle = i % 2 === 0 ? '#ffffff' : '#64f4ff';
          c.fillRect(fx + Math.round(Math.cos(ang) * r) - s, cy + Math.round(Math.sin(ang) * r) - s, 2 * s, 2 * s);
        }
        c.strokeStyle = '#c7f4ff'; c.lineWidth = Math.max(2, s);
        c.beginPath();
        c.arc(fx, cy, r + 2 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, shield)));
        c.stroke();
      }
    };

    // === CURLED-UP SOMERSAULT ROLL (LĂN NÉ Q) & WHOLE-BODY RUN-AND-GUN (VỪA ĐI VỪA BẮN) ===
    let spec = cfg.poses;
    let col = 0, row = 0, flipX = false;
    let centerDx = 0;
    let addOverlayFlash = false;
    let addChargeGleam = false;
    let flashRow = aimRow;

    const bones = cfg.taykhong?.cols === 8 && ss.ready(cfg.taykhong.file);   // only the two of the opening ever sit, hold on to somebody, kneel
    if (bones && !(rolling && !act) && (bare || reach || act || shut)) {
      const step = ((Math.floor((cycles ?? walk / 6) * 8) % 8) + 8) % 8;
      spec = cfg.taykhong; [row, col] = bonesAt(spec, {reach, reachLeft, act, run, shut, moving, time, step}, aimRow, moveRow); if (row < 0) row = aimRow;
    } else if (bare && cfg.taykhong && ss.ready(cfg.taykhong.file)) {
      // Empty hands: the running rows, and two rows of standing figures. Rolled up there is no gun to be seen either.
      if (rolling && cfg.roll4dir && ss.ready(cfg.roll4dir.file)) {
        spec = cfg.roll4dir; row = Math.round((Number.isFinite(rollAngle) ? normDeg(rollAngle) : moveDeg) / 90) & 3;
        col = 1 + Math.floor(Math.max(0, Math.min(0.999, rollProgress)) * 6) % 3;
      } else {
        spec = cfg.taykhong;
        if (moving) { row = moveRow; col = walkCol; } else { row = aimOct === 5 || aimOct === 7 ? 9 : 8; col = [4, 1, 0, 2, 5, 1, 3, 0][aimOct]; }
      }
    } else if (charKey === 'lao-thu' && (leaping || recover > 0) &&
        ((cfg.leap8dir && ss.ready(cfg.leap8dir.file)) || (cfg.leap4dir && ss.ready(cfg.leap4dir.file)))) {
      // Thiên Thương Giáng: crouch, jump, apex, meteor dive while in the air; stab, then stand up on landing.
      const deg = Number.isFinite(leapAngle) ? normDeg(leapAngle) : aimDeg;
      if (cfg.leap8dir && ss.ready(cfg.leap8dir.file)) {
        spec = cfg.leap8dir;
        row = (Math.round(deg / 45) + 2) & 7; // N, NE, E, SE, S, SW, W, NW
      } else {
        spec = cfg.leap4dir;
        row = Math.round(deg / 90) & 3; // 0=E, 1=S, 2=W, 3=N
      }
      col = leaping ? Math.min(3, Math.floor(Math.max(0, leapProgress) * 4)) : (recover > 0.2 ? 4 : 5);
    } else if (charKey === 'lao-thu' && charge > 0 && moving &&
        ((cfg.runCharge8dir && ss.ready(cfg.runCharge8dir.file)) || ss.ready(cfg.move8dir.file))) {
      // Moving while charging: raised-spear attack posture with animated 6-frame running legs across all 8 angles!
      spec = (cfg.runCharge8dir && ss.ready(cfg.runCharge8dir.file)) ? cfg.runCharge8dir : cfg.move8dir;
      row = aimRow;
      const backpedal = Number.isFinite(moveAngle) && Math.cos(moveAngle - aimAngle) < -0.35;
      col = backpedal ? (5 - walkCol) : walkCol;
      addChargeGleam = charge >= 1;
    } else if (charKey === 'lao-thu' && (charge > 0 || recoil > 0.06) &&
        ((cfg.throw8dir && ss.ready(cfg.throw8dir.file)) || (cfg.throw4dir && ss.ready(cfg.throw4dir.file)))) {
      // Charging pulls the javelin further back (cols 0-3); a throw or slash shows release then follow-through.
      if (cfg.throw8dir && ss.ready(cfg.throw8dir.file)) {
        spec = cfg.throw8dir; row = aimRow; // all 8 directions, rows N..NW
      } else {
        spec = cfg.throw4dir;
        const quad = Math.round(aimDeg / 90) & 3;
        row = [1, 0, 2, 3][quad]; // rows S, E, W, N
      }
      // col 0 ready, 1 first half of the charge, 2 second half, 3 full (tip flash)
      col = charge > 0 ? (charge >= 1 ? 3 : charge < 0.12 ? 0 : 1 + Math.min(1, Math.floor(charge * 2))) : (recoil > 0.5 ? 4 : 5);
    } else if (rolling && cfg.roll4dir && ss.ready(cfg.roll4dir.file)) {
      spec = cfg.roll4dir;
      const rollDeg = Number.isFinite(rollAngle) ? normDeg(rollAngle) : moveDeg;
      row = Math.round(rollDeg / 90) & 3; // 0=E, 1=S, 2=W, 3=N
      const rollSeq = [0, 1, 2, 3, 1, 2, 3, 4, 5]; // Snappy double-spin across 0.55s (~61ms/frame)
      const stepIdx = Math.max(0, Math.min(rollSeq.length - 1, Math.floor(Math.max(0, Math.min(0.999, rollProgress)) * rollSeq.length)));
      col = rollSeq[stepIdx];
    } else if (charKey === 'lao-thu') {
      if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = walkCol;
      } else if (reloading && cfg.craft && ss.ready(cfg.craft.file)) {
        // Crafting a fresh javelin step-by-step: whittle wood -> fit iron spearhead -> tie crimson ribbon -> ready!
        spec = cfg.craft;
        row = 0;
        col = Math.max(0, Math.min(3, Math.floor(Math.max(0, Math.min(0.999, reloadProgress)) * 4)));
        flipX = Math.cos(aimAngle) < -0.15;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        // Standing still: one whole-body idle pose per aim direction (cols N..NW).
        spec = cfg.idle8dir; row = 0; col = aimRow;
      } else if (aimOct === 2 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 0; row = 0;
      } else if (aimOct === 1 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 1; row = 0;
      } else if (aimOct === 3 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 2; row = 0;
      } else if (aimOct === 6 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 3; row = 0;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else if (charKey === 'song-kiem') {
      // Song Kiếm: cuts (wind, strike, follow per hand), the spin turns once round all 8 faces,
      // Ảnh Bộ plays a 4-frame shinobi blitz (launch crouch -> twin-blade streak -> cross-slash -> brake)!
      if (dashing && cfg.dash8dir && ss.ready(cfg.dash8dir.file)) {
        spec = cfg.dash8dir;
        const dRow = (Math.round(normDeg(Number.isFinite(dashAngle) ? dashAngle : aimAngle) / 45) + 2) & 7;
        if (spec.rows >= 8 && spec.cols >= 4) {
          row = dRow;
          const dp = Math.max(0, Math.min(0.999, dashProgress));
          col = dp < 0.16 ? 0 : dp < 0.50 ? 1 : dp < 0.80 ? 2 : 3;
        } else {
          row = 0; col = dRow;
        }
      } else if (swing > 0 && cutHand === 'spin' && cfg.spin8dir && ss.ready(cfg.spin8dir.file)) {
        spec = cfg.spin8dir; row = 0;
        col = (aimRow + Math.floor(Math.min(0.999, swing) * 8)) & 7;
      } else if (swing > 0 && cutHand && cfg.slash8dir && ss.ready(cfg.slash8dir.file)) {
        spec = cfg.slash8dir; row = aimRow;
        col = (cutHand === 'back' ? 3 : 0) + (swing < 0.16 ? 0 : swing < 0.66 ? 1 : 2);
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = walkCol;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        spec = cfg.idle8dir; row = 0; col = aimRow;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else if (charKey === 'hiep-si') {
      // Hiệp Sĩ Khiên: 3-frame Royal Greatshield slam (bash8dir), stationary enlarged absorb shield (aegis8dir),
      // 3-hit Sword-Wave + overhead Excalibur cleave (slash8dir: windup, strike, follow-through).
      if (bashing && cfg.bash8dir && ss.ready(cfg.bash8dir.file)) {
        spec = cfg.bash8dir; row = aimRow;
        const bp = Math.max(0, Math.min(0.999, bashProgress));
        col = spec.cols >= 3 ? (bp < 0.22 ? 0 : bp < 0.68 ? 1 : 2) : 0;
      } else if (guarding && cfg.aegis8dir && ss.ready(cfg.aegis8dir.file)) {
        spec = cfg.aegis8dir; row = aimRow;
        col = guardFull ? cfg.aegis8dir.fullCol : cfg.aegis8dir.idleCol;
      } else if (guarding && cfg.guard8dir && ss.ready(cfg.guard8dir.file)) {
        spec = cfg.guard8dir; row = aimRow;
        col = guardFull ? cfg.guard8dir.fullCol : cfg.guard8dir.idleCol;
      } else if ((windup || swing > 0) && cfg.slash8dir && ss.ready(cfg.slash8dir.file)) {
        spec = cfg.slash8dir; row = aimRow;
        const strikeCut = cutHand === 'excalibur' ? 0.68 : 0.55;
        col = windup ? cfg.slash8dir.windCol : swing < strikeCut ? cfg.slash8dir.strikeCol : cfg.slash8dir.followCol;
      } else if (resting && !moving && cfg.rest && ss.ready(cfg.rest.file)) {
        // Post-Excalibur sword-recovery cooldown: lower blade -> channel golden qi -> lift -> ready glint!
        spec = cfg.rest; row = 0;
        col = Math.max(0, Math.min(cfg.rest.cols - 1, Math.floor(Math.max(0, Math.min(0.999, restProgress)) * cfg.rest.cols)));
        flipX = Math.cos(aimAngle) < -0.15;
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = walkCol;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        spec = cfg.idle8dir; row = 0; col = aimRow;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else if (charKey === 'vong-dao') {
      // Chiến Binh Vòng Đao: 3-frame Q fan-release (cast8dir), throw (throw8dir: wind-up, release, follow-through;
      // cols 3-5 when it is her last chakram), running and standing blocks by chakrams in hand.
      const block = Math.max(0, Math.min(2, 2 - (bare ? 0 : ringsHeld | 0)));
      if (casting && cfg.cast8dir && ss.ready(cfg.cast8dir.file)) {
        spec = cfg.cast8dir; row = aimRow;
        const cp = Math.max(0, Math.min(0.999, castProgress));
        col = spec.cols >= 3 ? (cp < 0.24 ? 0 : cp < 0.68 ? 1 : 2) : 0;
      } else if (ringThrow > 0 && cfg.throw8dir && ss.ready(cfg.throw8dir.file)) {
        spec = cfg.throw8dir; row = aimRow;
        col = (lastRing ? cfg.throw8dir.lastOffset : 0) + (ringThrow < 0.22 ? 0 : ringThrow < 0.62 ? 1 : 2);
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = block * 6 + walkCol;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        spec = cfg.idle8dir; row = block; col = aimRow;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = block * 6;
      }
    } else if (charKey === 'roi-su') {
      // Rối Sư: dedicated 6-frame 8-dir Q action sheet (dash8dir: launch/lunge/sweep/brake/summon/plunge),
      // dagger slash (slash8dir), 4-frame golden-wire knife reload, 3-knife throw, and cross-bar control!
      if (dashing && cfg.dash8dir && ss.ready(cfg.dash8dir.file)) {
        spec = cfg.dash8dir;
        row = (Math.round(normDeg(Number.isFinite(dashAngle) ? dashAngle : aimAngle) / 45) + 2) & 7;
        const dp = Math.max(0, Math.min(0.999, dashProgress));
        if (cutHand === 'back') {
          col = dp < 0.14 ? 0 : dp < 0.48 ? 2 : dp < 0.78 ? 1 : 3;
        } else {
          col = dp < 0.18 ? 0 : dp < 0.52 ? 1 : dp < 0.80 ? 2 : 3;
        }
      } else if (leaping && cfg.dash8dir && ss.ready(cfg.dash8dir.file)) {
        spec = cfg.dash8dir;
        row = leapProgress >= 0.7 ? 4 : aimRow;
        col = leapProgress >= 0.7 ? 5 : leapProgress < 0.18 ? 0 : 4;
      } else if (summoning && cfg.dash8dir && ss.ready(cfg.dash8dir.file)) {
        spec = cfg.dash8dir; row = aimRow; col = 4;
      } else if (dashing && cfg.slash8dir && ss.ready(cfg.slash8dir.file)) {
        spec = cfg.slash8dir;
        row = (Math.round(normDeg(Number.isFinite(dashAngle) ? dashAngle : aimAngle) / 45) + 2) & 7;
        col = cutHand === 'back' ? 4 : 1;
      } else if (leaping && cfg.slash8dir && ss.ready(cfg.slash8dir.file)) {
        spec = cfg.slash8dir;
        row = leapProgress >= 0.7 ? 4 : aimRow;
        col = leapProgress >= 0.7 ? 1 : 0;
      } else if (swing > 0 && cfg.slash8dir && ss.ready(cfg.slash8dir.file)) {
        spec = cfg.slash8dir; row = aimRow;
        col = (cutHand === 'back' ? 3 : 0) + (swing < 0.18 ? 0 : swing < 0.68 ? 1 : 2);
      } else if (shooting && cfg.throw8dir && ss.ready(cfg.throw8dir.file)) {
        spec = cfg.throw8dir; row = aimRow;
        col = recoil > 0.72 ? cfg.throw8dir.releaseCol : cfg.throw8dir.followCol;
      } else if (controlling && cfg.control8dir && ss.ready(cfg.control8dir.file)) {
        spec = cfg.control8dir; row = aimRow;
        const backpedal = moving && Number.isFinite(moveAngle) && Math.cos(moveAngle - aimAngle) < -0.35;
        col = moving ? cfg.control8dir.runCols[backpedal ? 5 - walkCol : walkCol] : cfg.control8dir.idleCol;
      } else if (reloading && !moving && cfg.reload && ss.ready(cfg.reload.file)) {
        spec = cfg.reload; row = 0;
        col = Math.max(0, Math.min(cfg.reload.cols - 1, Math.floor(Math.max(0, Math.min(0.999, reloadProgress)) * cfg.reload.cols)));
      } else if (charge > 0.08 && !moving && cfg.throw8dir && ss.ready(cfg.throw8dir.file)) {
        spec = cfg.throw8dir; row = aimRow; col = cfg.throw8dir.windCol;
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = walkCol;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        spec = cfg.idle8dir; row = 0; col = aimRow;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else if (charKey === 'ky-su-drone') {
      // Kỹ Sư Drone: piloting RC drone -> standing with controller; throw -> cast8dir; move -> move8dir; reload -> 4-frame plasma core swap.
      if (piloting && cfg.control && ss.ready(cfg.control.file)) {
        spec = cfg.control;
        row = 0;
        col = ((Math.floor(time * 7) % cfg.control.cols) + cfg.control.cols) % cfg.control.cols;
      } else if (shooting && cfg.cast8dir && ss.ready(cfg.cast8dir.file)) {
        spec = cfg.cast8dir; row = aimRow;
        col = recoil > 0.7 ? cfg.cast8dir.releaseCol : recoil > 0.35 ? cfg.cast8dir.followCol : 5;
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = moveRow; col = walkCol;
      } else if (reloading && cfg.reload && ss.ready(cfg.reload.file)) {
        spec = cfg.reload;
        row = 0;
        col = Math.max(0, Math.min(cfg.reload.cols - 1, Math.floor(Math.max(0, Math.min(0.999, reloadProgress)) * cfg.reload.cols)));
        flipX = Math.cos(aimAngle) < -0.15;
      } else if (cfg.idle8dir && ss.ready(cfg.idle8dir.file)) {
        spec = cfg.idle8dir; row = 0; col = aimRow;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else if (moving && shooting && ss.ready(cfg.move8dir.file)) {
      spec = cfg.move8dir;
      row = aimRow;
      const backpedal = Number.isFinite(moveAngle) && Math.cos(moveAngle - aimAngle) < -0.35;
      col = backpedal ? (5 - walkCol) : walkCol;
      addOverlayFlash = flashActive;
      flashRow = aimRow;
    } else if (charKey === 'nu-tieu-lien') {
      if (shooting && ss.ready(cfg.shoot4dir.file)) {
        spec = cfg.shoot4dir;
        const quad = Math.round(aimDeg / 90) & 3;
        row = [1, 0, 2, 3][quad];
        if (Number.isInteger(shootFrame)) {
          col = ((shootFrame % 6) + 6) % 6;
        } else {
          const prog = Math.max(0, Math.min(0.999, 1 - recoil));
          col = Math.min(5, 1 + Math.floor(prog * 5));
        }
        centerDx = NU_SHOOT_DX[row]?.[col] || 0;
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir;
        row = moveRow;
        col = walkCol;
      } else if (aimOct === 2 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 0; row = 0;
      } else if (aimOct === 1 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 1; row = 0;
      } else if (aimOct === 3 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 2; row = 0;
      } else if (aimOct === 6 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 3; row = 0;
      } else if ((aimOct === 0 || aimOct === 4) && ss.ready(cfg.shoot4dir.file)) {
        spec = cfg.shoot4dir; row = aimOct === 0 ? 1 : 2; col = 0;
        centerDx = NU_SHOOT_DX[row]?.[col] || 0;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    } else {
      if (shooting && (aimDeg < 55 || aimDeg > 305) && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = recoil > 0.35 ? 5 : 4; row = 0; flipX = false;
        centerDx = NAM_POSE_DX[col] || 0;
      } else if (shooting && aimDeg > 125 && aimDeg < 235 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = recoil > 0.35 ? 5 : 4; row = 0; flipX = true;
        centerDx = NAM_POSE_DX[col] || 0;
      } else if (shooting && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
        addOverlayFlash = flashActive;
        flashRow = aimRow;
      } else if (moving && ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir;
        row = moveRow;
        col = walkCol;
      } else if (aimOct === 2 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 0; row = 0;
      } else if (aimOct === 1 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 1; row = 0;
      } else if (aimOct === 3 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 2; row = 0;
      } else if (aimOct === 6 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 3; row = 0;
      } else if (aimOct === 0 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 4; row = 0; flipX = false;
        centerDx = NAM_POSE_DX[col] || 0;
      } else if (aimOct === 4 && ss.ready(cfg.poses.file)) {
        spec = cfg.poses; col = 4; row = 0; flipX = true;
        centerDx = NAM_POSE_DX[col] || 0;
      } else if (ss.ready(cfg.move8dir.file)) {
        spec = cfg.move8dir; row = aimRow; col = 0;
      }
    }

    if (!spec || !ss.ready(spec.file)) return false;
    const img = sheetImage(ss, charKey, spec, rim);
    const [ax, ay] = spec.anchor;
    const dw = spec.cellW * s;
    const dh = spec.cellH * s;
    // Subtle whole-body recoil nudge (<= 1px at 1x) applied to the ENTIRE solid character!
    const kickX = shooting && charKey !== 'lao-thu' ? -Math.round(Math.cos(aimAngle) * Math.min(1, recoil) * 1.0) * s : 0;
    const kickY = shooting && charKey !== 'lao-thu' ? -Math.round(Math.sin(aimAngle) * Math.min(1, recoil) * 1.0) * s : 0;

    c.save();
    c.imageSmoothingEnabled = false;
    drawShadowAndShield('pre');

    c.save();
    c.translate(fx + kickX, fy + kickY);
    if (flipX) c.scale(-1, 1);
    c.drawImage(
      img,
      col * spec.cellW, row * spec.cellH, spec.cellW, spec.cellH,
      (-ax + centerDx) * s, -ay * s, dw, dh
    );
    c.restore();

    if (addOverlayFlash) {
      const tip = MUZZLE_TIPS[charKey]?.[flashRow];
      if (tip) {
        const bobY = (moving && col !== 0 && col !== 3) ? -s : 0;
        drawPixelMuzzleFlash(c, fx + kickX + tip[0] * s, fy + kickY + bobY + tip[1] * s, ROW_FLASH_DEG[flashRow], s);
      }
    }

    if (addChargeGleam) {
      const gx = fx + Math.round(Math.cos(aimAngle) * 14) * s;
      const gy = fy - 17 * s + Math.round(Math.sin(aimAngle) * 11) * s;
      c.fillStyle = '#ffffff';
      c.fillRect(gx - s, gy, 3 * s, s);
      c.fillRect(gx, gy - s, s, 3 * s);
    }

    drawShadowAndShield('post');
    c.restore();
    return true;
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
    },
    // Lao Thủ: drawn from its sprite sheets; these colors are only a fallback.
    hunter: {
      id: 'hunter', colorIndex: 3,
      armor: ['#3d2a17', '#8a6a3f', '#c9a26b', '#e6c48f', '#fff0c8'],
      cape: ['#5e1c1c', '#8e2a2a', '#d2463c'],
      face: '#f2c9a0', faceShade: '#c98f6a',
      eye: '#14101d', glow: '#8ee2be',
      trim: ['#6b4423', '#c7883a', '#f0c070'],
      gun: ['#3d2a17', '#8a5a34', '#cfd8e3', '#ffffff'],
      style: 'hunter'
    },
    // Kỹ Sư Drone: drawn from its sprite sheets; these colors are only a fallback.
    engineer: {
      id: 'engineer', colorIndex: 2,
      armor: ['#40192a', '#83301f', '#c35422', '#e97b2e', '#ffd98f'],
      cape: ['#17404a', '#1f6366', '#2f8f86'],
      face: '#fde7d2', faceShade: '#d49a8c',
      eye: '#1c1830', glow: '#5fd2ff',
      trim: ['#2d2c42', '#6d7590', '#a7b1c6'],
      gun: ['#1b1828', '#474b66', '#5fd2ff', '#ffffff'],
      style: 'engineer'
    },
    // Song Kiếm: drawn from its sprite sheets; these colors are only a fallback.
    blade: {
      id: 'blade', colorIndex: 2,
      armor: ['#0a0f22', '#142048', '#1e346e', '#2b4c9c', '#4069c6'],
      cape: ['#0b2850', '#13589c', '#2a8ae0'],
      face: '#fde7d2', faceShade: '#d49a8c',
      eye: '#141a30', glow: '#5cb6ff',
      trim: ['#13589c', '#2a8ae0', '#bfe6ff'],
      gun: ['#23253a', '#4b5170', '#cfd6e8', '#ffffff'],
      style: 'blade'
    },
    // Rối Sư: drawn from its sprite sheets; these colors are only a fallback.
    puppeteer: {
      id: 'puppeteer', colorIndex: 1,
      armor: ['#22191a', '#352722', '#4c3a2f', '#664e3d', '#866a52'],
      cape: ['#4c1b2e', '#72273e', '#9a3852'],
      face: '#fde7d2', faceShade: '#d49a8c',
      eye: '#1f1218', glow: '#e2c27a',
      trim: ['#7f5c25', '#b08638', '#dab563'],
      gun: ['#23253a', '#535a73', '#d3d9e7', '#ffffff'],
      style: 'puppeteer'
    },
    // Hiệp Sĩ Khiên: drawn from its sprite sheets; these colors are only a fallback.
    knight: {
      id: 'knight', colorIndex: 0,
      armor: ['#25283a', '#3c4259', '#5c6580', '#8590ab', '#b7c0d6'],
      cape: ['#43172a', '#62203a', '#82304d'],
      face: '#fde7d2', faceShade: '#d49a8c',
      eye: '#1c1420', glow: '#e0bb5c',
      trim: ['#85601f', '#b98d34', '#e0bb5c'],
      gun: ['#23253a', '#5c6580', '#e8edf7', '#ffffff'],
      style: 'knight'
    },
    // Chiến Binh Vòng Đao: drawn from its sprite sheets; these colors are only a fallback.
    chakram: {
      id: 'chakram', colorIndex: 2,
      armor: ['#0f3a33', '#16614f', '#21957a', '#55cfae', '#9cf0d4'],
      cape: ['#1f2638', '#353f5c', '#56617f'],
      face: '#fde9da', faceShade: '#d79a8c',
      eye: '#0f4a3c', glow: '#f0b46e',
      trim: ['#8a5124', '#c77d3a', '#f0b46e'],
      gun: ['#4a2a14', '#8a5124', '#f0b46e', '#ffe2b8'],
      style: 'chakram'
    }
  };
  const BY_INDEX = [SKINS.green, SKINS.red, SKINS.blue, SKINS.boss];

  function isSheetHero(skinKey) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    return Boolean(CHAR_KEY_BY_STYLE[skin.style]);
  }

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

  // Distinct signature pixel weapons for procedural heroes (Blue Paladin, Boss, Cosmic)
  function drawGunPixels(c, skin, recoil = 0, muzzle = false) {
    const [g0, g1, g2, accent] = skin.gun;
    const { px, box } = pxHelper(c);
    const rx = -Math.round(recoil * 3);

    c.save();
    c.translate(rx, 0);

    if (skin.style === 'outlaw') {
      box('#7a4526', -4, -1, 5, 5);
      px('#b06b3b', -3, 0, 3, 2);
      box(g1, 0, -3, 12, 6);
      px(g2, 1, -2, 10, 2);
      px('#ffbe55', 3, -3, 3, 6);
      box(g0, 10, -4, 4, 8);
      px(accent, 12, -2, 1, 4);
    } else if (skin.style === 'ranger') {
      box('#6b4628', -4, -1, 6, 4);
      box(g1, 1, -2, 14, 4);
      px(g2, 2, -2, 12, 1);
      px(accent, 3, -1, 6, 2);
      px(INK, 2, -6, 7, 4); px(g2, 3, -5, 5, 2); px(accent, 7, -5, 1, 2);
      px(INK, 14, -2, 4, 4); px(g2, 14, -1, 3, 2);
      px(INK, 0, 2, 3, 3);
    } else if (skin.style === 'paladin') {
      box(g2, -2, -3, 13, 6);
      px('#f2f8ff', -1, -2, 11, 2);
      px(accent, 2, -1, 7, 2);
      px('#ffffff', 4, -1, 3, 1);
      box('#2b82d9', 9, -3, 4, 6);
      px(accent, 11, -1, 2, 2);
      px(INK, -2, 2, 4, 4); px(g0, -1, 2, 2, 3);
    } else if (skin.style === 'boss') {
      box(g1, -3, -5, 17, 10);
      px(g2, -2, -4, 14, 2);
      px(accent, 2, -4, 3, 8);
      px('#fff099', 3, -3, 1, 3);
      px(INK, 6, -1, 9, 2);
      box(accent, 12, -5, 4, 10);
      px('#ff2e4c', 14, -3, 1, 6);
    } else if (skin.style === 'cosmic') {
      box('#493880', -3, -2, 13, 4);
      px('#c4b5fd', -2, -1, 10, 1);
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

  // Draw a hero centered at (0,0) (with foot anchor at (0, +16) for pro 42px sprite-sheet heroes).
  function drawHeroSprite(c, skinKey, opts = {}) {
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    const charKey = CHAR_KEY_BY_STYLE[skin.style];
    if (charKey && drawSheetHero(c, charKey, opts)) return;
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

      // Warm expressive face + lively eyes + blush!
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

  // Kỹ Sư Drone's little companion drone, hovering beside her shoulder on the side away from
  // her aim. (x, y) is her foot point; returns false until the sheet has loaded.
  function drawCompanion(c, x, y, opts = {}) {
    const ss = window.SpriteSheets;
    const spec = ss?.manifest?.characters?.['ky-su-drone']?.drone;
    if (!spec || !ss.ready(spec.file)) return false;
    const { aimAngle = Math.PI / 2, time = 0, scale = 1, side } = opts;
    const s = Math.max(1, Math.round(scale));
    const away = side ?? (Math.cos(aimAngle) >= 0 ? -1 : 1);
    const col = Math.floor(time * 14) & 3;
    const bob = Math.round(Math.sin(time * 4) * 2);
    const dx = Math.round(x + away * 19 * s), dy = Math.round(y - (36 + bob) * s);
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = 'rgba(11, 8, 20, 0.3)';
    c.fillRect(dx - 5 * s, Math.round(y - 1 * s), 10 * s, 2 * s);
    c.translate(dx, dy);
    if (away > 0) c.scale(-1, 1);
    c.drawImage(ss.images[spec.file], col * spec.cellW, 0, spec.cellW, spec.cellH,
      -spec.anchor[0] * s, -spec.anchor[1] * s, spec.cellW * s, spec.cellH * s);
    c.restore();
    return true;
  }

  // Reusable portrait buffer (64x64 to comfortably fit tall hats, feathers, crowns & halos!)
  const portraitBuf = document.createElement('canvas');
  portraitBuf.width = 64;
  portraitBuf.height = 64;
  const pctx = portraitBuf.getContext('2d');

  function drawHeroToCanvas(canvas, skinKey, frame = 0, flip = false) {
    if (!canvas) return;
    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);

    // Pro 42px binary-alpha sprite-sheet heroes: draw DIRECTLY at exact integer scale (2x or 1x), foot-anchored!
    const skin = typeof skinKey === 'number' ? (BY_INDEX[skinKey] || SKINS.green) : (SKINS[skinKey] || SKINS.green);
    const charKey = CHAR_KEY_BY_STYLE[skin.style];
    if (charKey) {
      const s = canvas.width >= 112 && canvas.height >= 112 ? 2 : 1;
      const footX = Math.round(canvas.width / 2);
      const footY = canvas.height - (s >= 2 ? 10 : 6);
      const t = frame * 0.14;
      // Cycle smoothly through 8-dir walk + run-and-gun (vừa đi vừa bắn)!
      const seq = [
        { deg: 90, move: true }, { deg: 45, move: true }, { deg: 0, move: true },
        { deg: 0, move: true, shoot: true },
        { deg: 315, move: true }, { deg: 270, move: true }, { deg: 225, move: true },
        { deg: 180, move: true }, { deg: 180, move: true, shoot: true }, { deg: 135, move: true }
      ];
      const slot = Math.floor(frame / 6) % seq.length;
      const sub = frame % 6;
      const step = seq[slot];
      const rad = (step.deg * Math.PI) / 180;
      // Lao Thủ previews charge up and throw where the gun heroes fire.
      const throwPreview = charKey === 'lao-thu' && step.shoot;
      const cutPreview = charKey === 'song-kiem' && step.shoot;
      // Hiệp Sĩ Khiên previews Trảm Thép facing right and the raised shield facing left.
      const knightCut = charKey === 'hiep-si' && step.shoot && step.deg === 0;
      const knightGuard = charKey === 'hiep-si' && step.shoot && step.deg === 180;
      // Chiến Binh Vòng Đao previews a throw facing right and the Q fan facing left.
      const ringPreview = charKey === 'vong-dao' && step.shoot;
      const ok = drawSheetHero(c, charKey, {
        ringThrow: ringPreview && step.deg === 0 ? (sub + 0.5) / 6 : 0,
        casting: ringPreview && step.deg === 180 && sub >= 2,
        ringsHeld: ringPreview && step.deg === 0 && sub >= 3 ? 1 : 2,
        windup: knightCut && sub < 2,
        guarding: knightGuard,
        guardFull: knightGuard && sub >= 3,
        aimAngle: rad,
        moveAngle: rad,
        walk: frame,
        moving: Boolean(step.move) && !throwPreview && !cutPreview && !knightCut && !knightGuard && !ringPreview,
        cutHand: cutPreview ? (step.deg === 0 ? 'front' : 'spin') : '',
        swing: cutPreview ? (sub + 0.5) / 6 : knightCut && sub >= 2 ? (sub - 1.5) / 4 : 0,
        charge: throwPreview && sub < 4 ? (sub + 1) / 4 : 0,
        frame,
        recoil: throwPreview ? (sub === 4 ? 0.9 : sub === 5 ? 0.45 : 0) : step.shoot && charKey !== 'hiep-si' && charKey !== 'vong-dao' ? (sub === 1 || sub === 3 ? 0.9 : 0.45) : 0,
        shootFrame: step.shoot && charKey === 'nu-tieu-lien' ? sub : undefined,
        time: t,
        shield: 0,
        showShadow: true,
        scale: s,
        footX,
        footY
      });
      if (ok && charKey === 'ky-su-drone') drawCompanion(c, footX, footY, { aimAngle: rad, time: t * 4, scale: s });
      if (ok) return;
    }

    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, 64, 64);
    pctx.save();
    pctx.translate(32, 41);
    const t = frame * 0.14;
    const aim = flip ? Math.PI - Math.sin(t * 0.9) * 0.14 : Math.sin(t * 0.9) * 0.14;
    const showShield = skinKey === 'blue' && (frame % 26 < 13);
    drawHeroSprite(pctx, skinKey, {
      aimAngle: aim, walk: frame, moving: false,
      frame, time: t, shield: showShield ? 0.8 : 0, showShadow: true
    });
    pctx.restore();

    const scale = Math.min(canvas.width / 64, canvas.height / 64);
    const dw = Math.round(64 * scale), dh = Math.round(64 * scale);
    c.drawImage(portraitBuf, Math.round((canvas.width - dw) / 2), Math.round((canvas.height - dh) / 2), dw, dh);
  }

  // Rối Sư's puppet (Lên Dây): one hovering / striking cell per aim direction, foot anchor at
  // (footX, footY) on the ground under it. Returns false when the sheet is not loaded.
  function drawPuppet(c, charKey, opts = {}) {
    const ss = window.SpriteSheets;
    const spec = ss?.manifest?.characters?.[charKey]?.puppet8dir;
    if (!spec || !ss.ready(spec.file)) return false;
    const {aimAngle = Math.PI / 2, strike = false, footX = 0, footY = 0, lift = 0} = opts;
    const row = ((Math.round(normDeg(aimAngle) / 45) & 7) + 2) & 7;
    const col = strike ? 1 : 0;
    const prev = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;
    c.drawImage(ss.images[spec.file], col * spec.cellW, row * spec.cellH, spec.cellW, spec.cellH,
      Math.round(footX) - spec.anchor[0], Math.round(footY - lift) - spec.anchor[1], spec.cellW, spec.cellH);
    c.imageSmoothingEnabled = prev;
    return true;
  }

  // Q3 Joint Sky-Dive: Gothic Marionette plunging headfirst with both arms fused into a spinning corkscrew drill!
  function drawPuppetDrill(c, charKey, opts = {}) {
    const ss = window.SpriteSheets;
    const spec = ss?.manifest?.characters?.[charKey]?.drill;
    if (!spec || !ss.ready(spec.file)) return false;
    const {time = 0, footX = 0, footY = 0, lift = 0} = opts;
    const col = ((Math.floor(time * 22) % spec.cols) + spec.cols) % spec.cols;
    const prev = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;
    c.drawImage(ss.images[spec.file], col * spec.cellW, 0, spec.cellW, spec.cellH,
      Math.round(footX) - spec.anchor[0], Math.round(footY - lift) - spec.anchor[1], spec.cellW, spec.cellH);
    c.imageSmoothingEnabled = prev;
    return true;
  }

  const api = { SKINS, BY_INDEX, isSheetHero, drawSheetHero, drawHeroSprite, drawBattleHero: drawHeroSprite, drawGunPixels, drawCompanion, drawPuppet, drawPuppetDrill };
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

  // Clean moonlit stone crystal lantern (zero orange/yellow glare behind the heroes!)
  function drawBrazier(c, x, y, frame) {
    const { px, box } = pxHelper(c);
    const pulse = frame % 4 < 2 ? 0 : 1;
    box('#46425e', x + 1, y + 4, 8, 9);
    px('#686387', x + 2, y + 5, 6, 2);
    box('#2d293e', x, y, 10, 6);
    px('#524c6e', x + 1, y + 1, 8, 1);
    px('#1e488a', x + 2, y - 5, 6, 5);
    px('#38bdf8', x + 3, y - 6 - pulse, 4, 5 + pulse);
    px('#c7f4ff', x + 4, y - 4, 2, 3);
  }

  function drawBanner(c, x, y, color, hi, frame) {
    const { px } = pxHelper(c);
    px(INK, x - 1, y, 11, 22);
    px('#4a4566', x - 2, y - 1, 13, 3);
    px('#857dad', x - 1, y, 11, 1);
    const wave = frame % 4 < 2 ? 0 : 1;
    px(color, x, y + 2, 9, 17);
    px(hi, x + 1, y + 3, 2, 14);
    px('#e0d9ff', x + 3, y + 7, 3, 4);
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
      px(bright ? '#e2e8f0' : '#7c70a8', sx, st.y, 1, 1);
      if (st.big && bright) { px('#b7a8e0', sx - 1, st.y, 3, 1); px('#b7a8e0', sx, st.y - 1, 1, 3); }
    }
    const mx = Math.round(vw * 0.80), my = Math.round(wallTop * 0.34);
    const moon = ['...####..', '.######..', '#####....', '####.....', '####.....', '#####....', '.######..', '...####..'];
    for (let r = 0; r < moon.length; r++) {
      for (let col = 0; col < moon[r].length; col++) {
        if (moon[r][col] === '#') px(col < 3 && r < 5 ? '#f8fafc' : '#cbd5e1', mx - 4 + col, my - 4 + r, 1, 1);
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
      drawBanner(c, vw - 43, bannerYs, '#6b46c1', '#a78bfa', frame + 3);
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
    c.strokeStyle = `rgba(76, 201, 255, ${runePulse.toFixed(2)})`;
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

    for (const em of embers) {
      const ey = (em.y - timeSec * em.speed) % wallTop;
      const py = ey < 0 ? ey + wallTop : ey;
      const pxPos = ((em.x + Math.sin(timeSec * 1.6 + em.phase) * 8) % vw + vw) % vw;
      px('#9ec5ff66', pxPos, py, 1, 1);
    }

    // Blit pixel courtyard to full-res backdrop
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, winW, winH);
    ctx.drawImage(sceneCanvas, 0, 0, vw, vh, 0, 0, winW, winH);

    // Draw BOTH Pro 42px Starter Heroes directly on backdrop at EXACT INTEGER SCALE (3x desktop, 2x compact)
    // showcasing smooth 8-direction walk + RUN-AND-GUN (vừa đi vừa bắn)!
    const heroScale = portrait ? 2 : (winW >= 1000 && winH >= 600 ? 3 : 2);
    const dirs8 = [0, 45, 90, 135, 180, 225, 270, 315];

    // 1) Nam Súng Lục (left-foreground): 8-dir walk + run-and-gun East fire + curled-up Lăn Né roll!
    const namStep = (timeSec * 0.7) % 11;
    const namSlot = Math.floor(namStep);
    const namRolling = namSlot === 10;
    const namRunGun = namSlot === 8 || namSlot === 9;
    const namDeg = (namRunGun || namRolling) ? 0 : dirs8[namSlot % 8];
    const namRad = (namDeg * Math.PI) / 180;
    const namFootX = Math.round(winW * (portrait ? 0.21 : 0.18) + Math.sin(timeSec * 0.8) * (portrait ? 12 : 22));
    const namFootY = Math.round(winH * (portrait ? 0.87 : 0.84));
    drawSheetHero(ctx, 'nam-sung-luc', {
      aimAngle: namRad, moveAngle: namRad,
      walk: timeSec * 9, moving: true,
      frame, recoil: namRunGun ? (Math.floor(timeSec * 8) % 2 === 0 ? 0.85 : 0.25) : 0,
      rolling: namRolling, rollAngle: 0, rollProgress: namRolling ? ((namStep - 10) * 2) % 1 : 0,
      time: timeSec, showShadow: true,
      scale: heroScale, footX: namFootX, footY: namFootY
    });

    // 2) Nữ Tiểu Liên (right-foreground): 8-dir walk + run-and-gun SMG fire + curled-up Lăn Né roll!
    const nuStep = (timeSec * 0.7 + 4.5) % 11;
    const nuSlot = Math.floor(nuStep);
    const nuRolling = nuSlot === 10;
    const nuRunGun = nuSlot === 8 || nuSlot === 9;
    const nuDeg = nuRolling ? 180 : (nuRunGun ? (nuSlot === 8 ? 180 : 90) : dirs8[nuSlot % 8]);
    const nuRad = (nuDeg * Math.PI) / 180;
    const nuFootX = Math.round(winW * (portrait ? 0.79 : 0.82) - Math.sin(timeSec * 0.8) * (portrait ? 12 : 22));
    const nuFootY = Math.round(winH * (portrait ? 0.87 : 0.84));
    drawSheetHero(ctx, 'nu-tieu-lien', {
      aimAngle: nuRad, moveAngle: nuRad,
      walk: timeSec * 10, moving: true,
      frame, recoil: nuRunGun ? 0.8 : 0,
      shootFrame: nuRunGun ? (Math.floor(timeSec * 12) % 6) : undefined,
      rolling: nuRolling, rollAngle: Math.PI, rollProgress: nuRolling ? ((nuStep - 10) * 2) % 1 : 0,
      time: timeSec, showShadow: true,
      scale: heroScale, footX: nuFootX, footY: nuFootY
    });
  }

  window.SpriteSheets?.onLoad(() => {
    if (!lobby.hidden) renderPixelCourtyard(performance.now() / 1000);
  });

  function tick(now) {
    if (!lobby.hidden && !document.hidden) renderPixelCourtyard(now / 1000);
    if (!reduced) requestAnimationFrame(tick);
  }
  renderPixelCourtyard(0);
  if (!reduced) requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (!lobby.hidden) renderPixelCourtyard(performance.now() / 1000); });
})();
