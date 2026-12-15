// Clean, modular 2D vector tank skin renderer (extensible for Cosmic/Sparkling skins)
// + minimalist animated 2D tabletop battlefield cover.
(() => {
  'use strict';
  const lobby = document.getElementById('home');
  const backdrop = document.getElementById('backdrop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Modular skin definitions: adding future themes (Cosmic, Neon, Mecha...) only needs a new entry!
  const SKINS = {
    green: {
      id: 'green', colorIndex: 0,
      hull: '#22c55e', hullDark: '#15803d', hullLight: '#86efac',
      turret: '#4ade80', turretLight: '#bbf7d0', barrel: '#16a34a',
      track: '#1e293b', trackLink: '#475569', accent: '#f8fafc',
      shot: '#86efac', style: 'tactical'
    },
    red: {
      id: 'red', colorIndex: 1,
      hull: '#ef4444', hullDark: '#b91c1c', hullLight: '#fca5a5',
      turret: '#f87171', turretLight: '#fecaca', barrel: '#dc2626',
      track: '#1e293b', trackLink: '#475569', accent: '#fef08a',
      shot: '#fca5a5', style: 'striker'
    },
    blue: {
      id: 'blue', colorIndex: 2,
      hull: '#0ea5e9', hullDark: '#0369a1', hullLight: '#7dd3fc',
      turret: '#38bdf8', turretLight: '#bae6fd', barrel: '#0284c7',
      track: '#1e293b', trackLink: '#475569', accent: '#67e8f9',
      shot: '#7dd3fc', style: 'aegis'
    },
    boss: {
      id: 'boss', colorIndex: 3,
      hull: '#f59e0b', hullDark: '#b45309', hullLight: '#fde68a',
      turret: '#fbbf24', turretLight: '#fef3c7', barrel: '#d97706',
      track: '#111827', trackLink: '#6b7280', accent: '#fef08a',
      shot: '#fde68a', style: 'heavy'
    },
    cosmic: {
      id: 'cosmic', colorIndex: 2,
      hull: '#4f46e5', hullDark: '#1e1b4b', hullLight: '#c4b5fd',
      turret: '#7c3aed', turretLight: '#e9d5ff', barrel: '#4338ca',
      track: '#0f172a', trackLink: '#6366f1', accent: '#fde047',
      shot: '#c4b5fd', style: 'cosmic'
    }
  };
  const BY_INDEX = [SKINS.green, SKINS.red, SKINS.blue, SKINS.boss];

  function drawSparkle(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
    c.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
    c.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
    c.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
    c.closePath();
    c.fill();
  }

  // Draw a sleek, simple, crisp 2D top-down tank centered at (0,0) facing angle 0 (+X).
  // Used everywhere: animated cover, starter picker, shop previews, profile badge, and live battle!
  function drawTank2D(c, skinOrIndex, opts = {}) {
    const skin = typeof skinOrIndex === 'number'
      ? (BY_INDEX[skinOrIndex] || SKINS.green)
      : (SKINS[skinOrIndex] || SKINS.green);
    const {
      scale = 1, bodyAngle = 0, turretAngle = 0,
      tread = 0, recoil = 0, time = 0,
      shield = 0, shadow = true
    } = opts;
    const ink = '#0f172a';

    c.save();
    c.scale(scale, scale);

    // Optional soft offset drop shadow
    if (shadow) {
      c.save();
      c.translate(2, 4);
      c.rotate(bodyAngle);
      c.fillStyle = 'rgba(7, 13, 26, 0.42)';
      c.beginPath();
      c.roundRect(-20, -18, 40, 36, 9);
      c.fill();
      c.restore();
    }

    // Chassis + treads
    c.save();
    c.rotate(bodyAngle);

    // Left & right sleek rounded treads
    const shift = ((tread % 8) + 8) % 8;
    for (const ty of [-18, 10]) {
      c.fillStyle = skin.track;
      c.strokeStyle = ink;
      c.lineWidth = 2.6;
      c.beginPath();
      c.roundRect(-19, ty, 38, 8, 4);
      c.fill();
      c.stroke();

      c.fillStyle = skin.trackLink;
      for (let lx = -14 + (shift % 6); lx <= 14; lx += 6) {
        c.fillRect(lx, ty + 2, 2.5, 4);
      }
    }

    // Main armored hull (simple rounded 2D shape with crisp flat shading)
    c.fillStyle = skin.hull;
    c.strokeStyle = ink;
    c.lineWidth = 2.8;
    c.beginPath();
    c.roundRect(-17, -12, 34, 24, 7);
    c.fill();

    // Bottom depth band & top clean highlight strip (flat cel-shading)
    c.save();
    c.clip();
    c.fillStyle = skin.hullDark;
    c.fillRect(-17, 5, 34, 8);
    c.fillStyle = skin.hullLight;
    c.globalAlpha = 0.55;
    c.fillRect(-14, -10.5, 28, 3.5);
    c.globalAlpha = 1;

    // Distinct minimal skin accents
    if (skin.style === 'striker') {
      // Sporty double racing stripe
      c.fillStyle = skin.accent;
      c.fillRect(-15, -3.5, 30, 2);
      c.fillRect(-15, 1.5, 30, 2);
    } else if (skin.style === 'tactical') {
      // Clean rear engine vents + front chevron
      c.fillStyle = skin.hullDark;
      c.fillRect(-13, -6, 5, 12);
      c.fillStyle = skin.accent;
      c.globalAlpha = 0.85;
      c.beginPath();
      c.moveTo(9, -5); c.lineTo(14, 0); c.lineTo(9, 5); c.lineTo(7, 5); c.lineTo(11.5, 0); c.lineTo(7, -5);
      c.closePath(); c.fill();
      c.globalAlpha = 1;
    } else if (skin.style === 'aegis') {
      // Glowing cyan energy trim on shoulders
      c.fillStyle = skin.accent;
      c.fillRect(-12, -11, 24, 2.4);
      c.fillRect(-12, 8.6, 24, 2.4);
    } else if (skin.style === 'heavy') {
      // Boss armored shoulder plates
      c.fillStyle = '#1e293b';
      c.fillRect(-14, -12, 10, 24);
      c.fillStyle = '#fef08a';
      c.fillRect(-11, -9, 3, 18);
    } else if (skin.style === 'cosmic') {
      // Twinkling nebula stars inside the hull!
      const grd = c.createLinearGradient(-17, -12, 17, 12);
      grd.addColorStop(0, '#1e1b4b');
      grd.addColorStop(0.55, '#4f46e5');
      grd.addColorStop(1, '#a855f7');
      c.fillStyle = grd;
      c.fillRect(-17, -12, 34, 24);
      const pts = [[-9, -6, 2.4], [8, -5, 2.8], [-5, 5, 2.1], [10, 4, 2.5], [1, -8, 1.8]];
      for (let i = 0; i < pts.length; i++) {
        const [sx, sy, sr] = pts[i];
        const pulse = 0.55 + 0.45 * Math.sin(time * 4.2 + i * 1.4);
        c.globalAlpha = pulse;
        drawSparkle(c, sx, sy, sr * (0.8 + 0.3 * pulse), i % 2 ? '#ffffff' : '#fde047');
      }
      c.globalAlpha = 1;
    }
    c.restore();

    // Crisp outer hull ink stroke
    c.strokeStyle = ink;
    c.lineWidth = 2.8;
    c.beginPath();
    c.roundRect(-17, -12, 34, 24, 7);
    c.stroke();

    // Clean headlights on front nose
    c.fillStyle = '#fef08a';
    c.fillRect(14, -8.5, 2.5, 3.5);
    c.fillRect(14, 5, 2.5, 3.5);
    c.restore();

    // Turret + Barrel (rotates independently)
    c.save();
    c.rotate(turretAngle);
    const kick = recoil * 5;

    // Barrel
    c.fillStyle = skin.barrel;
    c.strokeStyle = ink;
    c.lineWidth = 2.6;
    c.beginPath();
    c.roundRect(4 - kick, -4, 21, 8, 3);
    c.fill();
    c.stroke();

    // Crisp highlight on barrel & muzzle ring
    c.fillStyle = skin.turretLight;
    c.globalAlpha = 0.65;
    c.fillRect(7 - kick, -2.6, 13, 2);
    c.globalAlpha = 1;
    c.fillStyle = skin.hullDark;
    c.strokeStyle = ink;
    c.lineWidth = 2.2;
    c.beginPath();
    c.roundRect(20 - kick, -5, 6, 10, 2);
    c.fill();
    c.stroke();

    // Rounded turret dome
    c.fillStyle = skin.turret;
    c.strokeStyle = ink;
    c.lineWidth = 2.8;
    c.beginPath();
    c.arc(0, 0, 10.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Inner specular crescent / emblem
    c.fillStyle = skin.turretLight;
    c.beginPath();
    c.arc(-2.5, -2.5, 5, 0, Math.PI * 2);
    c.fill();

    if (skin.style === 'aegis') {
      // Cyan shield core emblem on Blue tank turret
      c.fillStyle = '#e0f2fe';
      c.strokeStyle = '#0369a1';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, 0, 4.2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (skin.style === 'cosmic') {
      drawSparkle(c, 0, 0, 5.5, '#fef08a');
    } else if (skin.style === 'heavy') {
      // Boss crown star
      drawSparkle(c, 0, 0, 5, '#1e293b');
    } else {
      c.fillStyle = skin.hullDark;
      c.beginPath();
      c.arc(0, 0, 3.2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Cosmic orbiting starlight ring
    if (skin.style === 'cosmic') {
      c.strokeStyle = 'rgba(196, 181, 253, 0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, 0, 24, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 3; i++) {
        const ang = time * 1.9 + i * (Math.PI * 2 / 3);
        drawSparkle(c, Math.cos(ang) * 24, Math.sin(ang) * 24, 4.2, i === 0 ? '#fde047' : '#e0e7ff');
      }
    }

    // Blue Q-Shield 5s active barrier aura (shared look for cover & arena)
    if (shield > 0) {
      const pulse = 1 + 0.04 * Math.sin(time * 9);
      const r = 27 * pulse;
      c.fillStyle = 'rgba(56, 189, 248, 0.22)';
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.stroke();

      // Remaining duration radial arc (0..1)
      const frac = Math.max(0, Math.min(1, shield));
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 0, r + 3.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      c.stroke();
    }

    c.restore();
  }

  window.TankArt = { SKINS, BY_INDEX, drawTank2D, drawSparkle };
  window.Showcase = {
    skins: SKINS,
    drawTank(canvas, colorKey, frame = 0) {
      if (!canvas) return;
      const c = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      c.clearRect(0, 0, w, h);
      c.save();
      c.translate(w / 2, h / 2);
      const t = frame * 0.14;
      const scale = Math.min(w, h) / 62;
      drawTank2D(c, colorKey, {
        scale,
        bodyAngle: -0.42,
        turretAngle: -0.42 + Math.sin(t * 0.9) * 0.22,
        tread: frame * 1.4,
        time: t,
        shield: colorKey === 'blue' ? (Math.sin(t * 0.7) > 0.25 ? 0.75 : 0) : 0
      });
      c.restore();
    }
  };

  if (!backdrop) return;
  const ctx = backdrop.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(window.innerWidth));
    const h = Math.max(240, Math.floor(window.innerHeight));
    if (backdrop.width !== Math.floor(w * dpr) || backdrop.height !== Math.floor(h * dpr)) {
      backdrop.width = Math.floor(w * dpr);
      backdrop.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  function drawWallBlock(x, y, bw, bh) {
    ctx.fillStyle = 'rgba(7, 13, 26, 0.35)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 6, bw, bh, 10);
    ctx.fill();

    ctx.fillStyle = '#25354c';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#334866';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, bw - 8, Math.max(6, bh * 0.28), 6);
    ctx.fill();
  }

  // Minimalist, crisp 2D top-down animated battlefield cover (authentic indie 2D look, zero AI slop)
  function renderScene(timeSec) {
    const { w, h } = resize();
    const portrait = h > w * 1.05;

    // 1. Calm matte slate-teal tabletop arena floor
    ctx.fillStyle = '#182436';
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric 2D tactical grid
    const tile = portrait ? 48 : 64;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = tile; x < w; x += tile) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = tile; y < h; y += tile) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    // Subtle soft tile accents (chess-like minimal variation, very calm)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
    for (let gx = 0; gx * tile < w; gx++) {
      for (let gy = 0; gy * tile < h; gy++) {
        if ((gx + gy) % 2 === 0) ctx.fillRect(gx * tile, gy * tile, tile, tile);
      }
    }

    // 2. Clean symmetrical 2D arena wall blocks framing the edges (never blocking center CTA)
    if (portrait) {
      drawWallBlock(18, h * 0.26, 22, 92);
      drawWallBlock(w - 40, h * 0.26, 22, 92);
      drawWallBlock(w * 0.14, h * 0.87, 94, 22);
      drawWallBlock(w * 0.86 - 94, h * 0.87, 94, 22);
    } else {
      drawWallBlock(w * 0.08, h * 0.23, 108, 26);
      drawWallBlock(w * 0.08, h * 0.23, 26, 98);
      drawWallBlock(w * 0.92 - 108, h * 0.23, 108, 26);
      drawWallBlock(w * 0.92 - 26, h * 0.23, 26, 98);
      drawWallBlock(w * 0.12, h * 0.80, 124, 26);
      drawWallBlock(w * 0.88 - 124, h * 0.80, 124, 26);
    }

    // 3. Subtle floating 2D shell pellet bouncing along the outer lanes
    const shotCycle = (timeSec * 0.65) % 1;
    const sx = w * (0.14 + 0.72 * Math.abs(shotCycle * 2 - 1));
    const sy = h * (portrait ? 0.80 : 0.88) + Math.sin(timeSec * 2.2) * 14;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.beginPath();
    ctx.arc(sx, sy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Live patrolling 2D tanks (Green, Red, Blue) cleanly framing the screen
    const unitScale = portrait ? 1.18 : Math.max(1.25, Math.min(1.65, w / 860));

    // Green tank patrolling left flank
    const gx = portrait ? w * 0.20 : w * 0.17 + Math.sin(timeSec * 0.55) * 28;
    const gy = portrait ? h * 0.74 + Math.cos(timeSec * 0.7) * 18 : h * 0.55 + Math.cos(timeSec * 0.55) * 48;
    const gBody = Math.atan2(
      portrait ? -Math.sin(timeSec * 0.7) * 18 : -Math.sin(timeSec * 0.55) * 48,
      portrait ? 0.01 : Math.cos(timeSec * 0.55) * 28
    );
    ctx.save();
    ctx.translate(gx, gy);
    drawTank2D(ctx, 'green', {
      scale: unitScale,
      bodyAngle: portrait ? -0.35 : gBody,
      turretAngle: Math.atan2(h * 0.5 - gy, w * 0.5 - gx) + Math.sin(timeSec * 1.1) * 0.25,
      tread: timeSec * 18,
      time: timeSec
    });
    ctx.restore();

    // Red tank patrolling right flank
    const rx = portrait ? w * 0.80 : w * 0.83 + Math.cos(timeSec * 0.6) * 28;
    const ry = portrait ? h * 0.74 + Math.sin(timeSec * 0.7) * 18 : h * 0.54 + Math.sin(timeSec * 0.6) * 48;
    const rBody = Math.atan2(
      Math.cos(timeSec * 0.6) * 48,
      -Math.sin(timeSec * 0.6) * 28
    );
    ctx.save();
    ctx.translate(rx, ry);
    drawTank2D(ctx, 'red', {
      scale: unitScale,
      bodyAngle: portrait ? Math.PI + 0.35 : rBody,
      turretAngle: Math.atan2(h * 0.5 - ry, w * 0.5 - rx) + Math.cos(timeSec * 1.2) * 0.25,
      tread: timeSec * 18,
      time: timeSec
    });
    ctx.restore();

    // Blue tank cruising calmly across bottom lane, periodically activating its 5s Q Shield!
    const bx = w * (0.5 + 0.22 * Math.sin(timeSec * 0.45));
    const by = h * (portrait ? 0.82 : 0.86);
    const bDir = Math.cos(timeSec * 0.45) >= 0 ? 0 : Math.PI;
    const qPhase = timeSec % 9;
    const qShieldFrac = qPhase < 5 ? (5 - qPhase) / 5 : 0;
    ctx.save();
    ctx.translate(bx, by);
    drawTank2D(ctx, 'blue', {
      scale: unitScale * 0.96,
      bodyAngle: bDir,
      turretAngle: bDir + Math.sin(timeSec * 1.3) * 0.35,
      tread: timeSec * 22,
      time: timeSec,
      shield: qShieldFrac
    });
    ctx.restore();

    // 5. Subtle vignette around edges to keep center title & buttons super crisp
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(15, 23, 42, 0)');
    vig.addColorStop(1, 'rgba(9, 14, 26, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  function tick(now) {
    if (!lobby.hidden && !document.hidden) renderScene(now / 1000);
    if (!reduced) requestAnimationFrame(tick);
  }
  renderScene(0);
  if (!reduced) requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (!lobby.hidden) renderScene(performance.now() / 1000); });
})();
