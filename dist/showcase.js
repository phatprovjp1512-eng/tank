// Handcrafted 2D animated battlefield cover and reusable 3-color starter tank renderer.
(() => {
  'use strict';
  const lobby = document.getElementById('home');
  const backdrop = document.getElementById('backdrop');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ink = '#090e26', coal = '#1a203b', steel = '#3a4668';
  const rim = '#687699', chrome = '#a7b6d9', white = '#fff9de';
  const palettes = {
    green: ['#14302a', '#245829', '#4c8620', '#79b81e', '#9cde26', '#cff84c', '#f5ff96'],
    red:   ['#42162e', '#782034', '#ad2031', '#e03531', '#f75236', '#ff8754', '#ffd77a'],
    blue:  ['#112445', '#1b417a', '#2265b8', '#298be3', '#38b6ff', '#7ce0ff', '#d4f8ff']
  };

  function drawTankToContext(c, colorKey, frame, flip = false) {
    const [deep, shade, low, mid, paint, sun, edge] = palettes[colorKey] || palettes.green;
    const box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const poly = (color, ...p) => {
      const cross = [];
      let first = 80, last = 0;
      for (let i = 1; i < p.length; i += 2) {
        first = Math.min(first, p[i]);
        last = Math.max(last, p[i]);
      }
      for (let y = first; y < last; ++y) {
        cross.length = 0;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          const a = p[i + 1], b = p[j + 1];
          if ((a > y) !== (b > y)) cross.push(Math.round(p[i] + (p[j] - p[i]) * (y + 0.5 - a) / (b - a)));
        }
        if (!cross.length) continue;
        cross.sort((a, b) => a - b);
        for (let x = 0; x < cross.length; x += 2) box(color, cross[x], y, cross[x + 1] - cross[x], 1);
      }
    };
    const plate = (color, x, y, w, h, r = 1) =>
      poly(color, x + r, y, x + w - r, y, x + w, y + r, x + w, y + h - r, x + w - r, y + h, x + r, y + h, x, y + h - r, x, y + r);
    const bolt = (x, y) => { box(deep, x, y, 2, 2); box(edge, x, y, 1, 1); };

    c.clearRect(0, 0, 104, 80);
    c.save();
    if (flip) { c.translate(104, 0); c.scale(-1, 1); }
    const bob = frame % 12 < 6 ? 0 : 1;

    // Ground shadow
    plate('#0710228a', 2, 75, 93, 5, 2);

    // Far tread & underbody
    plate(ink, 43, 54, 49, 23, 6);
    box(coal, 62, 61, 27, 11);
    for (let i = 0; i < 4; i++) box(steel, 73, 60 + i * 4, 16 - i, 2);
    poly(ink, 6, 51, 93, 48, 98, 59, 95, 67, 81, 75, 28, 76);
    poly(deep, 34, 54, 93, 54, 93, 65, 81, 72, 34, 72);
    poly(shade, 67, 61, 94, 61, 91, 66, 68, 67);
    box(ink, 72, 66, 16, 2);

    // Near tread & road wheels
    poly(ink, 3, 55, 71, 55, 74, 61, 74, 68, 63, 78, 13, 78, 2, 67, 2, 60);
    poly(steel, 5, 57, 70, 57, 72, 61, 72, 67, 62, 76, 14, 76, 4, 66, 4, 60);
    poly(coal, 14, 58, 46, 58, 49, 74, 14, 74, 6, 66, 6, 61);
    const treadShift = frame % 3;
    for (let i = 0; i < 8; i++) {
      box(coal, 15 + 6 * i - treadShift, 73, 2, 3);
      box(rim, 17 + 6 * i - treadShift, 74, 3, 1);
    }
    for (let i = 0; i < 3; i++) {
      box(rim, 4 + 3 * i, 66 + 3 * i, 3, 2);
      box(rim, 69 - 3 * i, 66 + 3 * i, 3, 2);
      box(chrome, 69 - 3 * i, 66 + 3 * i, 2, 1);
    }
    for (const x of [14, 30, 46, 62]) {
      plate(ink, x - 8, 58, 16, 16, 4);
      plate(rim, x - 6, 60, 12, 12, 3);
      box(chrome, x - 3, 60, 6, 1); box(chrome, x + 4, 62, 1, 3);
      box(steel, x - 3, 71, 6, 1);
      plate(steel, x - 4, 62, 8, 8, 2);
      plate(ink, x - 3, 63, 6, 6, 1);
      box(rim, x - 1, 65, 2, 2); box(chrome, x, 65, 1, 1);
    }

    // Hull & turret bob slightly with engine idle
    c.translate(0, bob);

    // Armored hull
    poly(ink, 2, 48, 9, 42, 78, 42, 87, 45, 99, 57, 99, 64, 70, 64, 65, 59, 6, 59, 4, 62, 0, 62, 0, 54);
    poly(mid, 3, 51, 10, 44, 78, 44, 86, 47, 97, 58, 97, 62, 72, 62, 67, 56, 4, 56);
    poly(sun, 10, 44, 78, 44, 86, 47, 14, 47, 5, 52, 4, 50);
    poly(shade, 10, 47, 65, 47, 73, 56, 9, 56);
    poly(mid, 11, 47, 62, 47, 65, 52, 8, 52);
    poly(paint, 10, 47, 31, 47, 27, 50, 6, 50);
    poly(paint, 45, 47, 61, 47, 63, 50, 45, 50);
    poly(sun, 65, 47, 86, 47, 96, 57, 76, 57);
    poly(low, 69, 48, 85, 48, 94, 57, 78, 57);
    poly(paint, 69, 48, 85, 48, 91, 54, 75, 54);
    poly(deep, 71, 48, 82, 48, 87, 54, 77, 54);
    for (let i = 0; i < 3; i++) box(ink, 73 + 2 * i, 49 + i * 2, 8, 1);
    poly(shade, 72, 57, 97, 57, 97, 62, 75, 62);
    box(deep, 76, 59, 19, 2); box(low, 81, 59, 12, 1);
    poly(deep, 22, 47, 39, 47, 35, 54, 18, 54);
    for (let i = 0; i < 3; i++) {
      box(ink, 23 - i, 48 + i * 2, 13, 1);
      box(low, 23 - i, 49 + i * 2, 12, 1);
    }
    plate(ink, 4, 46, 12, 11, 3); plate(low, 6, 47, 8, 8, 2);
    box(mid, 7, 47, 6, 3); box(edge, 8, 47, 5, 1);
    box('#fd5444', 5, 50, 3, 4); box('#ffca53', 5, 50, 3, 1);
    box(ink, 14, 55, 50, 2);
    box(sun, 17, 54, 29, 1); box(paint, 47, 54, 15, 1);
    bolt(16, 49); bolt(42, 49); bolt(56, 49);

    for (const [x, y] of [[66, 50], [89, 50]]) {
      plate(ink, x - 1, y - 1, 9, 9, 2);
      plate('#d37c2d', x, y, 7, 7, 2); plate('#ffe24c', x + 1, y + 1, 5, 5, 1);
      box(white, x + 2, y + 1, 3, 3);
      if ((frame + (x === 66 ? 0 : 1)) % 26 === 7) {
        box(white, x - 1, y + 2, 9, 1); box(white, x + 3, y - 2, 1, 9);
      }
    }

    // Antenna & rippling pennant
    poly(ink, 17, 4, 20, 4, 24, 34, 21, 34);
    poly(rim, 18, 4, 19, 4, 23, 32, 22, 32);
    for (let x = 0; x < 24; x++) {
      const y = 6 + Math.round(1.4 * Math.sin(x * 0.32 - frame * 0.45) + x * 0.08);
      const h = 11 - Math.floor(x * 0.42);
      box(ink, 20 + x, y - 1, 2, h + 3);
      box(x > 8 && x < 15 ? mid : paint, 20 + x, y, 1, h);
      box(sun, 20 + x, y, 1, 1);
      if (h > 5) box(low, 20 + x, y + h - 2, 1, 2);
    }
    plate(ink, 16, 1, 5, 6, 1); box('#ffdb3c', 17, 2, 3, 3); box(white, 18, 2, 2, 1);

    // Barrel & muzzle brake
    poly(ink, 55, 33, 91, 20, 91, 18, 99, 15, 102, 18, 104, 26, 101, 31, 95, 33, 93, 32, 62, 44);
    poly(low, 64, 32, 92, 22, 95, 30, 65, 40);
    poly(paint, 64, 32, 92, 22, 94, 27, 65, 37);
    poly(edge, 64, 32, 92, 22, 92, 24, 65, 34);
    poly(shade, 65, 39, 94, 28, 95, 30, 65, 41);
    poly(deep, 78, 27, 81, 26, 84, 34, 81, 35);
    poly(sun, 78, 27, 80, 26, 81, 29, 79, 30);
    poly(mid, 92, 20, 98, 17, 101, 28, 96, 31);
    poly(sun, 92, 20, 98, 17, 99, 20, 93, 23);
    poly(edge, 92, 20, 98, 17, 99, 18, 93, 21);
    poly(ink, 96, 20, 99, 18, 102, 26, 100, 29, 98, 27);

    // Turret & white star
    plate(ink, 26, 39, 40, 7, 2); box(deep, 29, 42, 31, 2);
    plate(ink, 26, 18, 23, 9, 3); box(low, 28, 21, 18, 4);
    box(sun, 29, 20, 16, 2); box(edge, 34, 20, 10, 1); box(ink, 39, 22, 6, 2);
    poly(ink, 16, 43, 17, 31, 22, 25, 29, 23, 56, 23, 66, 26, 73, 39, 70, 43);
    poly(mid, 18, 41, 19, 32, 24, 27, 30, 25, 54, 25, 62, 27, 69, 41);
    poly(paint, 22, 32, 26, 27, 54, 26, 60, 37, 22, 37);
    poly(low, 18, 41, 19, 32, 25, 27, 22, 35, 22, 39, 59, 39, 60, 41);
    poly(sun, 23, 28, 29, 25, 55, 25, 60, 28);
    poly(edge, 29, 25, 54, 25, 57, 26, 28, 26);
    poly(shade, 57, 27, 64, 28, 70, 40, 63, 41);
    poly(low, 57, 27, 64, 28, 67, 34, 61, 35);
    poly(edge, 57, 27, 60, 28, 65, 40, 63, 40);
    poly(ink, 63, 30, 67, 29, 72, 38, 70, 41, 67, 40);
    poly(mid, 65, 31, 67, 31, 70, 38, 68, 38);
    plate(ink, 12, 31, 11, 12, 2);
    box(low, 14, 33, 7, 8); box(mid, 15, 33, 5, 6); box(sun, 15, 33, 5, 1); box(ink, 17, 33, 1, 8);
    bolt(26, 37); bolt(54, 37);
    poly(white, 40, 27, 42, 31, 48, 31, 44, 34, 45, 39, 40, 36, 35, 39, 36, 34, 32, 31, 38, 31);
    c.restore();
  }

  function makeTankBuffer(colorKey, flip) {
    const el = document.createElement('canvas');
    el.width = 104;
    el.height = 80;
    return { el, ctx: el.getContext('2d'), colorKey, flip };
  }

  window.Showcase = {
    palettes,
    drawTank(canvas, colorKey, frame = 0, flip = false) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      drawTankToContext(ctx, colorKey, frame, flip);
    }
  };

  if (!backdrop) return;
  const ctx = backdrop.getContext('2d');
  const heroGreen = makeTankBuffer('green', false);
  const heroRed = makeTankBuffer('red', true);
  const heroBlue = makeTankBuffer('blue', false);

  const clouds = [
    { x: 0.08, y: 0.14, w: 120, h: 24, speed: 0.008, layer: 0 },
    { x: 0.34, y: 0.21, w: 94,  h: 20, speed: 0.006, layer: 0 },
    { x: 0.67, y: 0.12, w: 138, h: 26, speed: 0.009, layer: 0 },
    { x: 0.88, y: 0.23, w: 86,  h: 18, speed: 0.007, layer: 0 },
    { x: 0.18, y: 0.30, w: 152, h: 28, speed: 0.013, layer: 1 },
    { x: 0.74, y: 0.29, w: 144, h: 26, speed: 0.012, layer: 1 }
  ];
  const stars = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 73 + 19) % 100) / 100,
    y: ((i * 41 + 7) % 34) / 100,
    size: i % 5 === 0 ? 3 : 2,
    phase: i * 1.1
  }));
  const embers = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 59 + 13) % 100) / 100,
    y: 0.56 + ((i * 37) % 40) / 100,
    vx: 0.006 + (i % 4) * 0.003,
    vy: -0.014 - (i % 3) * 0.006,
    size: i % 3 === 0 ? 3 : 2,
    phase: i * 0.8
  }));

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

  function drawCloud(x, y, w, h, topColor, baseColor) {
    const r = h * 0.5;
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, [r, r, 4, 4]);
    ctx.fill();
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.arc(x + w * 0.28, y + h * 0.15, h * 0.62, Math.PI, 0);
    ctx.arc(x + w * 0.56, y - h * 0.04, h * 0.78, Math.PI, 0);
    ctx.arc(x + w * 0.78, y + h * 0.24, h * 0.48, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + 4, y, w - 8, h * 0.55);
  }

  function drawMountainRidge(w, h, yBase, points, fill, highlight) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (const [px, py] of points) ctx.lineTo(px * w, yBase - py * h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    if (highlight) {
      ctx.fillStyle = highlight;
      for (let i = 1; i < points.length - 1; i++) {
        const [px, py] = points[i];
        const [nx, ny] = points[i + 1];
        if (py > points[i - 1][1] && py > ny) {
          ctx.beginPath();
          ctx.moveTo(px * w, yBase - py * h);
          ctx.lineTo((px + (nx - px) * 0.34) * w, yBase - (py - (py - ny) * 0.34) * h);
          ctx.lineTo((px + (nx - px) * 0.14) * w, yBase - (py - (py - ny) * 0.42) * h);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  function drawPine(x, y, scale, color) {
    ctx.fillStyle = color;
    for (let tier = 0; tier < 3; tier++) {
      const ty = y - tier * 10 * scale;
      const tw = (18 - tier * 4) * scale;
      const th = 16 * scale;
      ctx.beginPath();
      ctx.moveTo(x, ty - th);
      ctx.lineTo(x + tw, ty);
      ctx.lineTo(x - tw, ty);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 2 * scale, y, 4 * scale, 7 * scale);
  }

  function drawBunkerPlatform(x, y, w, h, flip) {
    ctx.save();
    // Main cliff / armored deck block
    ctx.fillStyle = '#0c1524';
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 4, w + 8, h + 14, 8);
    ctx.fill();

    // Top turf / steel deck strip
    ctx.fillStyle = '#33536b';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#4e7994';
    ctx.fillRect(x, y, w, 5);

    // Concrete armored fascia
    ctx.fillStyle = '#1d3047';
    ctx.fillRect(x, y + 14, w, h - 14);
    ctx.fillStyle = '#152336';
    ctx.fillRect(x, y + 36, w, h - 36);

    // Hazard stripe band
    const stripeY = y + 18;
    const stripeH = 12;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 8, stripeY, w - 16, stripeH);
    ctx.clip();
    ctx.fillStyle = '#d49a2a';
    ctx.fillRect(x + 8, stripeY, w - 16, stripeH);
    ctx.fillStyle = '#172234';
    for (let sx = x - 20; sx < x + w + 20; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, stripeY + stripeH);
      ctx.lineTo(sx + 10, stripeY);
      ctx.lineTo(sx + 20, stripeY);
      ctx.lineTo(sx + 10, stripeY + stripeH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Rivets & steel ribs
    ctx.fillStyle = '#2c4463';
    for (let rx = x + 16; rx < x + w - 16; rx += 38) {
      ctx.fillRect(rx, y + 40, 4, h - 46);
    }
    ctx.fillStyle = '#6f96b3';
    for (let rx = x + 14; rx < x + w - 14; rx += 28) {
      ctx.fillRect(rx, y + 8, 4, 3);
    }

    // Sandbags & ammo crate detail on outer edge
    const bagX = flip ? x + w - 68 : x + 16;
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(bagX - 2, y - 16, 42, 18);
    ctx.fillStyle = '#4f6448';
    ctx.fillRect(bagX, y - 14, 38, 14);
    ctx.fillStyle = '#738e66';
    ctx.fillRect(bagX + 2, y - 12, 34, 4);
    ctx.fillStyle = '#2e3e2d';
    ctx.fillRect(bagX + 14, y - 14, 2, 14);
    ctx.restore();
  }

  function renderScene(timeSec) {
    const { w, h } = resize();
    const portrait = h > w * 1.05;

    // 1. Clean flat-banded twilight sky (no garish AI neon gradients)
    const bands = [
      [0.00, 0.22, '#101d32'],
      [0.22, 0.40, '#162a46'],
      [0.40, 0.54, '#1f3b5e'],
      [0.54, 0.65, '#2b5073'],
      [0.65, 0.74, '#3d6986'],
      [0.74, 1.00, '#17293f']
    ];
    for (const [y0, y1, color] of bands) {
      ctx.fillStyle = color;
      ctx.fillRect(0, Math.floor(y0 * h), w, Math.ceil((y1 - y0) * h) + 2);
    }

    // Subtle crisp 2D tactical horizon glow + clean flat dusk sun
    const sunX = w * 0.5;
    const sunY = h * (portrait ? 0.56 : 0.62);
    const sunR = Math.min(w, h) * (portrait ? 0.11 : 0.085);
    ctx.fillStyle = '#f2c16622';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5cb73';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5a34d';
    ctx.fillRect(sunX - sunR, sunY + sunR * 0.28, sunR * 2, sunR * 0.14);
    ctx.fillRect(sunX - sunR, sunY + sunR * 0.52, sunR * 2, sunR * 0.12);

    // 2. Crisp twinkling pixel stars
    for (const st of stars) {
      const a = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 1.9 + st.phase));
      ctx.fillStyle = `rgba(225,240,255,${a.toFixed(2)})`;
      ctx.fillRect(Math.round(st.x * w), Math.round(st.y * h), st.size, st.size);
    }

    // 3. Sweeping radar searchlight cones from far outpost
    const towerX = w * (portrait ? 0.16 : 0.22);
    const towerY = h * (portrait ? 0.59 : 0.64);
    const sweep = -Math.PI * 0.46 + Math.sin(timeSec * 0.65) * 0.42;
    ctx.save();
    ctx.translate(towerX, towerY - 38);
    ctx.rotate(sweep);
    const cone = ctx.createLinearGradient(0, 0, 0, -Math.max(w, h) * 0.55);
    cone.addColorStop(0, 'rgba(135, 215, 255, 0.17)');
    cone.addColorStop(1, 'rgba(135, 215, 255, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -Math.max(w, h) * 0.55);
    ctx.lineTo(42, -Math.max(w, h) * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Drifting stylized flat 2D clouds (far layer)
    for (const cl of clouds) {
      if (cl.layer !== 0) continue;
      const cx = (((cl.x + timeSec * cl.speed) % 1.24) - 0.12) * w;
      drawCloud(cx, cl.y * h, cl.w, cl.h, '#3b6487', '#264768');
    }

    // 5. Distant artillery tracer arc (subtle, periodic every 6s)
    const cycle = (timeSec % 6.2) / 6.2;
    if (cycle < 0.45) {
      const p = cycle / 0.45;
      const ax = w * 0.18 + (w * 0.64) * p;
      const ay = h * 0.58 - Math.sin(p * Math.PI) * h * 0.26;
      const bx = w * 0.18 + (w * 0.64) * Math.max(0, p - 0.08);
      const by = h * 0.58 - Math.sin(Math.max(0, p - 0.08) * Math.PI) * h * 0.26;
      ctx.strokeStyle = 'rgba(255, 218, 122, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.fillStyle = '#fff3b8';
      ctx.fillRect(Math.round(ax) - 2, Math.round(ay) - 2, 4, 4);
    } else if (cycle < 0.58) {
      const burst = (cycle - 0.45) / 0.13;
      const ex = w * 0.82;
      const ey = h * 0.58;
      ctx.fillStyle = `rgba(255, 206, 112, ${(0.55 * (1 - burst)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 6 + burst * 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Far & mid mountain silhouettes
    drawMountainRidge(
      w, h, h * (portrait ? 0.66 : 0.70),
      [[0, 0.11], [0.14, 0.22], [0.28, 0.12], [0.42, 0.18], [0.57, 0.10], [0.73, 0.23], [0.88, 0.14], [1, 0.19]],
      '#1e3754', '#2d4f73'
    );

    // Drifting clouds (near layer)
    for (const cl of clouds) {
      if (cl.layer !== 1) continue;
      const cx = (((cl.x + timeSec * cl.speed) % 1.24) - 0.12) * w;
      drawCloud(cx, cl.y * h, cl.w, cl.h, '#4d7a9c', '#315678');
    }

    // Radar outpost silhouette on left ridge
    ctx.fillStyle = '#13253a';
    ctx.fillRect(towerX - 10, towerY - 34, 20, 38);
    ctx.fillRect(towerX - 16, towerY - 12, 32, 16);
    ctx.fillStyle = '#6ec4e8';
    ctx.fillRect(towerX - 5, towerY - 28, 10, 4);
    // Spinning radar bar
    const dishW = Math.max(4, Math.abs(Math.cos(timeSec * 1.4)) * 24);
    ctx.fillStyle = '#89b4d4';
    ctx.fillRect(towerX - dishW / 2, towerY - 42, dishW, 4);
    ctx.fillRect(towerX - 1, towerY - 40, 2, 7);

    // Mid hills & fortified valley road
    drawMountainRidge(
      w, h, h * (portrait ? 0.74 : 0.77),
      [[0, 0.08], [0.18, 0.13], [0.35, 0.06], [0.50, 0.04], [0.66, 0.07], [0.84, 0.14], [1, 0.09]],
      '#162940', null
    );

    // Midground pine cutouts
    const treeScale = portrait ? 0.75 : 1;
    for (const tx of [0.06, 0.11, 0.29, 0.71, 0.89, 0.94]) {
      drawPine(tx * w, h * (portrait ? 0.72 : 0.74), treeScale, '#112136');
    }

    // Tactical valley highway floor + subtle grid
    const roadY = h * (portrait ? 0.73 : 0.80);
    ctx.fillStyle = '#122033';
    ctx.fillRect(0, roadY, w, h - roadY);
    ctx.fillStyle = '#1d324d';
    ctx.fillRect(0, roadY + 12, w, 34);
    ctx.fillStyle = '#2d4b6e';
    for (let dx = ((timeSec * 14) % 44) - 44; dx < w + 44; dx += 44) {
      ctx.fillRect(dx, roadY + 27, 22, 4);
    }

    // 7. Patrolling Blue starter tank on midground tactical road
    const spriteFrame = Math.floor(timeSec * 7);
    const blueTravel = ((timeSec * 0.055) % 1.36) - 0.18;
    drawTankToContext(heroBlue.ctx, 'blue', spriteFrame + 2, false);
    const blueScale = portrait ? Math.max(0.75, w / 460) : Math.max(0.95, Math.min(1.35, w / 960));
    const blueW = Math.round(104 * blueScale);
    const blueH = Math.round(80 * blueScale);
    const blueX = Math.round(blueTravel * w);
    const blueY = Math.round(roadY + 26 - blueH * 0.82);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heroBlue.el, blueX, blueY, blueW, blueH);
    // Crisp 2D exhaust dust puff behind blue tank
    for (let d = 0; d < 2; d++) {
      const p = (timeSec * 1.8 + d * 0.5) % 1;
      ctx.fillStyle = `rgba(170, 204, 232, ${(0.34 * (1 - p)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(blueX - 4 - p * 26, blueY + blueH * 0.76 - p * 10, 4 + p * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Foreground armored flank platforms + Green (left) & Red (right) hero tanks
    const deckY = Math.round(h * (portrait ? 0.83 : 0.78));
    const deckW = Math.round(portrait ? w * 0.42 : Math.min(w * 0.30, 380));
    const deckH = h - deckY + 12;
    drawBunkerPlatform(-8, deckY, deckW + 8, deckH, false);
    drawBunkerPlatform(w - deckW, deckY, deckW + 8, deckH, true);

    drawTankToContext(heroGreen.ctx, 'green', spriteFrame, false);
    drawTankToContext(heroRed.ctx, 'red', spriteFrame + 5, true);

    const heroW = Math.round(portrait ? Math.min(w * 0.36, 168) : Math.min(w * 0.23, h * 0.42, 270));
    const heroH = Math.round(heroW * 80 / 104);
    const greenX = Math.round(portrait ? w * 0.03 : Math.max(18, deckW * 0.14));
    const redX = Math.round(portrait ? w - heroW - w * 0.03 : w - heroW - Math.max(18, deckW * 0.14));
    const heroY = Math.round(deckY - heroH * 0.88);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heroGreen.el, greenX, heroY, heroW, heroH);
    ctx.drawImage(heroRed.el, redX, heroY, heroW, heroH);

    // 9. Ambient drifting sparks/dust motes
    for (const em of embers) {
      const ex = (((em.x + timeSec * em.vx) % 1) + 1) % 1;
      const ey = 0.52 + ((((em.y - 0.52 + timeSec * em.vy) % 0.48) + 0.48) % 0.48);
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(timeSec * 3.1 + em.phase));
      ctx.fillStyle = `rgba(255, 224, 140, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(ex * w), Math.round(ey * h), em.size, em.size);
    }
  }

  let rafId = 0;
  function tick(now) {
    if (!lobby.hidden && !document.hidden) {
      renderScene(now / 1000);
    }
    if (!reduced) rafId = requestAnimationFrame(tick);
  }

  renderScene(0);
  if (!reduced) rafId = requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (!lobby.hidden) renderScene(performance.now() / 1000); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !lobby.hidden && reduced) renderScene(0);
  });
})();
