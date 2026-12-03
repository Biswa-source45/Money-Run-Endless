(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  function createOffscreen(width, height) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function renderLanternSprite() {
    const c = createOffscreen(160, 190);
    const ctx = c.getContext('2d');
    const cx = 80;
    const cy = 96;

    // Soft multi-layered warm halo
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
    halo.addColorStop(0, 'rgba(255, 250, 195, 0.96)');
    halo.addColorStop(0.32, 'rgba(255, 198, 72, 0.56)');
    halo.addColorStop(0.68, 'rgba(255, 128, 28, 0.16)');
    halo.addColorStop(1, 'rgba(255, 95, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.fill();

    // Brass hanging ring & finial
    ctx.strokeStyle = '#ffe588';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, 25, 8, 0, Math.PI * 2);
    ctx.stroke();

    const brassGrad = ctx.createLinearGradient(cx - 28, 34, cx + 28, 146);
    brassGrad.addColorStop(0, '#fff0a3');
    brassGrad.addColorStop(0.45, '#e89b24');
    brassGrad.addColorStop(1, '#7a3304');

    // Ornate scalloped dome cap
    ctx.fillStyle = brassGrad;
    ctx.strokeStyle = '#4e1d02';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 26, 58);
    ctx.quadraticCurveTo(cx - 14, 34, cx, 31);
    ctx.quadraticCurveTo(cx + 14, 34, cx + 26, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faceted glowing glass body
    const glassGrad = ctx.createLinearGradient(cx - 24, 58, cx + 24, 122);
    glassGrad.addColorStop(0, '#fffbe0');
    glassGrad.addColorStop(0.5, '#ffe58f');
    glassGrad.addColorStop(1, '#ffb338');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 26, 58);
    ctx.lineTo(cx + 26, 58);
    ctx.lineTo(cx + 20, 122);
    ctx.lineTo(cx - 20, 122);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5c2200';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bright candle core
    const flame = ctx.createRadialGradient(cx, 90, 2, cx, 90, 22);
    flame.addColorStop(0, '#ffffff');
    flame.addColorStop(0.45, '#ffe87c');
    flame.addColorStop(1, 'rgba(255, 160, 0, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(cx, 90, 22, 0, Math.PI * 2);
    ctx.fill();

    // Glass specular highlight + lattice ribs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 17, 64);
    ctx.lineTo(cx - 13, 114);
    ctx.stroke();

    ctx.strokeStyle = '#8b3e06';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 9, 58);
    ctx.lineTo(cx - 7, 122);
    ctx.moveTo(cx + 9, 58);
    ctx.lineTo(cx + 7, 122);
    ctx.stroke();

    // Base pedestal & tassel
    ctx.fillStyle = brassGrad;
    ctx.strokeStyle = '#4e1d02';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 22, 122);
    ctx.lineTo(cx + 22, 122);
    ctx.lineTo(cx + 13, 138);
    ctx.lineTo(cx - 13, 138);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c81e3d';
    ctx.beginPath();
    ctx.moveTo(cx, 138);
    ctx.lineTo(cx - 5, 154);
    ctx.lineTo(cx + 5, 154);
    ctx.closePath();
    ctx.fill();

    return c;
  }

  function renderBarrierSprite() {
    const c = createOffscreen(190, 128);
    const ctx = c.getContext('2d');

    // Timber legs with shading
    const legGrad = ctx.createLinearGradient(0, 54, 0, 118);
    legGrad.addColorStop(0, '#7c3c19');
    legGrad.addColorStop(1, '#3e1908');

    ctx.strokeStyle = '#240c02';
    ctx.lineWidth = 3;
    [28, 146].forEach((x) => {
      roundRect(ctx, x, 54, 16, 62, 4);
      ctx.fillStyle = legGrad;
      ctx.fill();
      ctx.stroke();
    });

    // Crossbar board
    roundRect(ctx, 12, 20, 166, 50, 9);
    ctx.fillStyle = '#fff5dc';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Crisp bazaar crimson-amber hazard stripes
    ctx.fillStyle = '#cf223c';
    for (let sx = -24; sx < 200; sx += 34) {
      ctx.beginPath();
      ctx.moveTo(sx, 18);
      ctx.lineTo(sx + 18, 18);
      ctx.lineTo(sx + 2, 72);
      ctx.lineTo(sx - 16, 72);
      ctx.closePath();
      ctx.fill();
    }

    // Top bevel highlight & bottom shadow inside bar
    ctx.fillStyle = 'rgba(255, 248, 220, 0.3)';
    ctx.fillRect(12, 20, 166, 7);
    ctx.fillStyle = 'rgba(40, 8, 10, 0.25)';
    ctx.fillRect(12, 60, 166, 10);
    ctx.restore();

    roundRect(ctx, 12, 20, 166, 50, 9);
    ctx.strokeStyle = '#4a1406';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Brass rivets on crossbar corners
    ctx.fillStyle = '#ffd369';
    [
      [24, 30],
      [166, 30],
      [24, 60],
      [166, 60]
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    return c;
  }

  function drawWoodenCrate(ctx, x, y, size) {
    const grad = ctx.createLinearGradient(x, y, x + size, y + size);
    grad.addColorStop(0, '#efc073');
    grad.addColorStop(0.55, '#c4742a');
    grad.addColorStop(1, '#7e3a0c');

    roundRect(ctx, x, y, size, size, 7);
    ctx.fillStyle = grad;
    ctx.fill();

    // Recessed plank face
    const pad = size * 0.14;
    const inner = size - pad * 2;
    ctx.fillStyle = '#994e16';
    ctx.fillRect(x + pad, y + pad, inner, inner);

    // Horizontal wood plank seams
    ctx.strokeStyle = 'rgba(54, 20, 3, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      const py = y + pad + (inner * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x + pad, py);
      ctx.lineTo(x + size - pad, py);
      ctx.stroke();
    }

    // Diagonal cross-braces with highlight edge
    ctx.strokeStyle = '#df9a49';
    ctx.lineWidth = Math.max(5, size * 0.105);
    ctx.beginPath();
    ctx.moveTo(x + pad, y + pad);
    ctx.lineTo(x + size - pad, y + size - pad);
    ctx.moveTo(x + size - pad, y + pad);
    ctx.lineTo(x + pad, y + size - pad);
    ctx.stroke();

    // Inner frame & outer outline
    ctx.strokeStyle = '#4e1f05';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + pad, y + pad, inner, inner);

    roundRect(ctx, x, y, size, size, 7);
    ctx.strokeStyle = '#3d1703';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Corner iron rivets
    ctx.fillStyle = '#ffe099';
    const rOff = pad * 0.52;
    [
      [x + rOff, y + rOff],
      [x + size - rOff, y + rOff],
      [x + rOff, y + size - rOff],
      [x + size - rOff, y + size - rOff]
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function renderCratesSprite() {
    const c = createOffscreen(190, 220);
    const ctx = c.getContext('2d');

    drawWoodenCrate(ctx, 28, 108, 102);

    // Ambient occlusion shadow beneath top crate
    ctx.fillStyle = 'rgba(26, 8, 2, 0.38)';
    roundRect(ctx, 50, 102, 96, 12, 5);
    ctx.fill();

    drawWoodenCrate(ctx, 56, 20, 88);
    return c;
  }

  function renderBannerSprite() {
    const c = createOffscreen(210, 220);
    const ctx = c.getContext('2d');

    const poleGrad = ctx.createLinearGradient(0, 12, 0, 210);
    poleGrad.addColorStop(0, '#a85a22');
    poleGrad.addColorStop(1, '#441c05');

    [16, 180].forEach((px) => {
      roundRect(ctx, px, 14, 14, 196, 5);
      ctx.fillStyle = poleGrad;
      ctx.fill();
      ctx.strokeStyle = '#290f02';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Gold finial cap
      ctx.fillStyle = '#ffd55a';
      ctx.beginPath();
      ctx.arc(px + 7, 13, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Overhead crimson-gold bazaar tapestry
    const bannerGrad = ctx.createLinearGradient(0, 18, 0, 110);
    bannerGrad.addColorStop(0, '#cc1f43');
    bannerGrad.addColorStop(1, '#750a22');

    roundRect(ctx, 12, 18, 186, 88, 10);
    ctx.fillStyle = bannerGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffd466';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Inner ornamental frame
    roundRect(ctx, 22, 27, 166, 68, 6);
    ctx.strokeStyle = 'rgba(255, 224, 138, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Scalloped gold fringe
    ctx.fillStyle = '#ffd65c';
    for (let sx = 20; sx < 186; sx += 22) {
      ctx.beginPath();
      ctx.arc(sx + 8, 106, 8, 0, Math.PI);
      ctx.fill();
    }

    // Crisp double downward chevron cue ("slide under")
    ctx.strokeStyle = '#fff0ad';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    [42, 58].forEach((cy) => {
      ctx.beginPath();
      ctx.moveTo(86, cy);
      ctx.lineTo(105, cy + 16);
      ctx.lineTo(124, cy);
      ctx.stroke();
    });

    return c;
  }

  function renderBoosterOrb(type) {
    const c = createOffscreen(150, 150);
    const ctx = c.getContext('2d');
    const cx = 75;
    const cy = 75;

    const palette = {
      jump: { inner: '#fff9cc', mid: '#ffca28', outer: 'rgba(255, 175, 0, 0)', stroke: '#753800' },
      speed: { inner: '#dbfcff', mid: '#00d2ff', outer: 'rgba(0, 195, 255, 0)', stroke: '#004363' },
      shield: { inner: '#d9fff5', mid: '#14e8b4', outer: 'rgba(20, 232, 180, 0)', stroke: '#045742' }
    }[type];

    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 66);
    glow.addColorStop(0, palette.inner);
    glow.addColorStop(0.55, palette.mid);
    glow.addColorStop(1, palette.outer);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    const orb = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 34);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.35, palette.inner);
    orb.addColorStop(1, palette.mid);
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(cx, cy, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = palette.stroke;
    ctx.fillStyle = palette.stroke;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'jump') {
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 8);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 13, cy + 8);
      ctx.moveTo(cx - 13, cy - 3);
      ctx.lineTo(cx, cy - 16);
      ctx.lineTo(cx + 13, cy - 3);
      ctx.stroke();
    } else if (type === 'speed') {
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 18);
      ctx.lineTo(cx - 12, cy + 2);
      ctx.lineTo(cx - 1, cy + 2);
      ctx.lineTo(cx - 5, cy + 18);
      ctx.lineTo(cx + 12, cy - 2);
      ctx.lineTo(cx + 1, cy - 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 17);
      ctx.lineTo(cx + 15, cy - 10);
      ctx.lineTo(cx + 13, cy + 5);
      ctx.quadraticCurveTo(cx, cy + 18, cx, cy + 19);
      ctx.quadraticCurveTo(cx, cy + 18, cx - 13, cy + 5);
      ctx.lineTo(cx - 15, cy - 10);
      ctx.closePath();
      ctx.stroke();
    }

    return c;
  }

  function renderSideStall(variant) {
    const c = createOffscreen(190, 220);
    const ctx = c.getContext('2d');

    if (variant === 'arch_lamp') {
      // Wrought-iron bazaar lamp post with warm light pool
      ctx.fillStyle = '#331942';
      ctx.fillRect(86, 40, 12, 168);
      ctx.fillStyle = '#4e2763';
      roundRect(ctx, 78, 192, 28, 18, 4);
      ctx.fill();

      ctx.strokeStyle = '#ffd170';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(92, 46);
      ctx.quadraticCurveTo(122, 24, 140, 52);
      ctx.stroke();

      const glow = ctx.createRadialGradient(140, 74, 4, 140, 74, 40);
      glow.addColorStop(0, '#fff9cc');
      glow.addColorStop(0.48, 'rgba(255, 186, 62, 0.56)');
      glow.addColorStop(1, 'rgba(255, 130, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(140, 74, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe58f';
      roundRect(ctx, 130, 56, 20, 29, 6);
      ctx.fill();
      ctx.strokeStyle = '#6c2900';
      ctx.lineWidth = 2;
      ctx.stroke();
      return c;
    }

    const isCart = variant === 'cart';
    const bodyGrad = ctx.createLinearGradient(22, 128, 22, 194);
    bodyGrad.addColorStop(0, isCart ? '#c45224' : '#852e52');
    bodyGrad.addColorStop(1, isCart ? '#7d2a0d' : '#4a1530');
    const awningA = isCart ? '#d9353c' : '#c81e42';
    const awningB = '#fff1d0';

    // Warm interior lantern glow spilling outward
    const glow = ctx.createRadialGradient(95, 118, 10, 95, 118, 84);
    glow.addColorStop(0, 'rgba(255, 214, 116, 0.78)');
    glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(10, 44, 170, 140);

    // Timber posts
    ctx.fillStyle = '#4e2412';
    ctx.fillRect(28, 62, 10, 136);
    ctx.fillRect(152, 62, 10, 136);

    // Hanging bazaar lantern inside stall
    ctx.fillStyle = '#ffe688';
    ctx.beginPath();
    ctx.arc(95, 92, 10, 0, Math.PI * 2);
    ctx.fill();

    // Goods bowls / spice pyramids
    ['#f59e0b', '#fbbf24', '#ef4444'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(55 + i * 40, 130, 15, Math.PI, 0);
      ctx.fill();
    });

    // Counter / Cart body
    roundRect(ctx, 22, 130, 146, 64, 8);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = '#331208';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Striped canopy awning
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(12, 74);
    ctx.lineTo(32, 34);
    ctx.lineTo(158, 34);
    ctx.lineTo(178, 74);
    ctx.closePath();
    ctx.clip();

    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
      ctx.fillRect(12 + i * 19, 34, 19, 44);
    }
    ctx.fillStyle = 'rgba(30, 8, 18, 0.16)';
    ctx.fillRect(12, 64, 166, 12);
    ctx.restore();

    ctx.strokeStyle = '#4f1608';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 74);
    ctx.lineTo(32, 34);
    ctx.lineTo(158, 34);
    ctx.lineTo(178, 74);
    ctx.closePath();
    ctx.stroke();

    if (isCart) {
      // Spoked cart wheel
      ctx.strokeStyle = '#3b1908';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(95, 188, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      for (let a = 0; a < 4; a++) {
        const ang = (Math.PI * a) / 4;
        ctx.beginPath();
        ctx.moveTo(95 - Math.cos(ang) * 20, 188 - Math.sin(ang) * 20);
        ctx.lineTo(95 + Math.cos(ang) * 20, 188 + Math.sin(ang) * 20);
        ctx.stroke();
      }
    }

    return c;
  }

  function renderPalmPlanter() {
    const c = createOffscreen(140, 200);
    const ctx = c.getContext('2d');

    // Warm terracotta urn
    const potGrad = ctx.createLinearGradient(44, 134, 96, 192);
    potGrad.addColorStop(0, '#d86c36');
    potGrad.addColorStop(1, '#7c3214');
    ctx.fillStyle = potGrad;
    ctx.strokeStyle = '#3d1506';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, 136);
    ctx.lineTo(94, 136);
    ctx.lineTo(84, 190);
    ctx.lineTo(56, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rim
    roundRect(ctx, 42, 128, 56, 12, 5);
    ctx.fillStyle = '#e37b44';
    ctx.fill();
    ctx.stroke();

    // Trunk & lush Arabian palm fronds
    ctx.fillStyle = '#5a3219';
    ctx.fillRect(65, 86, 10, 44);

    const fronds = [
      [-42, -16, -24, -46],
      [42, -16, 24, -46],
      [-48, 8, -28, -22],
      [48, 8, 28, -22],
      [0, -56, -12, -32],
      [14, -52, 6, -28]
    ];
    fronds.forEach(([ex, ey, cx, cy], idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? '#2f7a44' : '#419b58';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(70, 90);
      ctx.quadraticCurveTo(70 + cx, 90 + cy, 70 + ex, 90 + ey);
      ctx.stroke();
    });

    return c;
  }

  function renderStreetTree() {
    const c = createOffscreen(160, 220);
    const ctx = c.getContext('2d');

    // Stone planter box
    roundRect(ctx, 50, 174, 60, 34, 6);
    ctx.fillStyle = '#9e533b';
    ctx.fill();
    ctx.strokeStyle = '#3d1912';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Trunk & main branches
    ctx.fillStyle = '#5c331c';
    ctx.beginPath();
    ctx.moveTo(72, 176);
    ctx.lineTo(75, 96);
    ctx.lineTo(86, 96);
    ctx.lineTo(90, 176);
    ctx.closePath();
    ctx.fill();

    // Layered leafy canopy with warm evening rim light
    const puffs = [
      [80, 74, 46, '#235e38'],
      [52, 92, 32, '#2d7544'],
      [108, 92, 32, '#2d7544'],
      [80, 56, 36, '#398c51'],
      [66, 78, 28, '#46a35e'],
      [96, 76, 26, '#4da864']
    ];
    puffs.forEach(([px, py, r, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft warm amber light from nearby street lanterns
    const warmRim = ctx.createRadialGradient(64, 84, 6, 76, 82, 54);
    warmRim.addColorStop(0, 'rgba(255, 220, 130, 0.28)');
    warmRim.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = warmRim;
    ctx.beginPath();
    ctx.arc(76, 82, 54, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  function renderCafePatrons() {
    const c = createOffscreen(170, 150);
    const ctx = c.getContext('2d');

    // Warm ambient lantern pool around table
    const pool = ctx.createRadialGradient(85, 84, 6, 85, 84, 68);
    pool.addColorStop(0, 'rgba(255, 208, 108, 0.36)');
    pool.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(85, 84, 68, 0, Math.PI * 2);
    ctx.fill();

    // Helper for seated person in chair
    function drawSeatedPerson(px, facingRight, shirtCol, headCol) {
      const dir = facingRight ? 1 : -1;
      // Chair back & legs
      ctx.strokeStyle = '#3d1b0c';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px - dir * 16, 72);
      ctx.lineTo(px - dir * 16, 132);
      ctx.moveTo(px - dir * 16, 102);
      ctx.lineTo(px + dir * 8, 102);
      ctx.lineTo(px + dir * 8, 132);
      ctx.stroke();

      // Seated legs
      ctx.strokeStyle = '#2d1c3d';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(px - dir * 6, 98);
      ctx.lineTo(px + dir * 10, 102);
      ctx.lineTo(px + dir * 14, 128);
      ctx.stroke();

      // Torso
      ctx.fillStyle = shirtCol;
      roundRect(ctx, px - 12, 64, 24, 36, 8);
      ctx.fill();

      // Reaching arm holding tea/snack
      ctx.strokeStyle = shirtCol;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(px + dir * 6, 72);
      ctx.lineTo(px + dir * 22, 82);
      ctx.stroke();

      // Head & cap/scarf
      ctx.fillStyle = '#d9a47e';
      ctx.beginPath();
      ctx.arc(px, 52, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = headCol;
      ctx.beginPath();
      ctx.arc(px - dir * 1, 48, 11, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
    }

    drawSeatedPerson(42, true, '#e8dcc8', '#8c1e38');
    drawSeatedPerson(128, false, '#4c75a8', '#f2e6d5');

    // Round wooden cafe table in center
    ctx.strokeStyle = '#471d0a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(85, 92);
    ctx.lineTo(85, 132);
    ctx.moveTo(69, 132);
    ctx.lineTo(101, 132);
    ctx.stroke();

    ctx.fillStyle = '#9c5223';
    ctx.strokeStyle = '#3d1806';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(85, 90, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing tea glasses & snack platter on table
    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(74, 79, 5, 9);
    ctx.fillRect(92, 79, 5, 9);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(85, 86, 6, Math.PI, 0);
    ctx.fill();

    return c;
  }

  function drawPointedArch(ctx, cx, bottomY, width, height) {
    const hw = width * 0.5;
    const springY = bottomY - height * 0.58;
    ctx.beginPath();
    ctx.moveTo(cx - hw, bottomY);
    ctx.lineTo(cx - hw, springY);
    ctx.quadraticCurveTo(cx - hw, bottomY - height * 0.88, cx, bottomY - height);
    ctx.quadraticCurveTo(cx + hw, bottomY - height * 0.88, cx + hw, springY);
    ctx.lineTo(cx + hw, bottomY);
    ctx.closePath();
  }

  function drawKeyholeArch(ctx, cx, bottomY, width, height) {
    const r = width * 0.5;
    const neckW = width * 0.72;
    const arcCenterY = bottomY - height + r;
    ctx.beginPath();
    ctx.moveTo(cx - neckW * 0.5, bottomY);
    ctx.lineTo(cx - neckW * 0.5, arcCenterY + r * 0.35);
    ctx.arc(cx, arcCenterY, r, Math.PI * 0.78, Math.PI * 0.22, false);
    ctx.lineTo(cx + neckW * 0.5, bottomY);
    ctx.closePath();
  }

  function drawWarmWindowGlow(ctx, cx, cy, radius) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
    g.addColorStop(0, '#fff4bf');
    g.addColorStop(0.55, '#e89d3c');
    g.addColorStop(1, '#5e2420');
    return g;
  }

  function drawFacadeBase(ctx, x, y, w, h, topColor, botColor, strokeCol = '#3b1b24') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, topColor);
    g.addColorStop(1, botColor);
    roundRect(ctx, x, y, w, h, 5);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function renderWindtowerHouse(ctx) {
    // 1. Al-Bastakiya Heritage Barjeel Windtower (Warm Limestone & Teak)
    // Tall central Barjeel windtower rising above roof
    drawFacadeBase(ctx, 84, 24, 92, 108, '#f0dec6', '#b5997d');
    // Windtower recessed louver vents
    ctx.fillStyle = '#4a2b20';
    [102, 130, 158].forEach((vx) => {
      roundRect(ctx, vx - 7, 42, 14, 62, 3);
      ctx.fill();
    });
    // Protruding teak timber poles along tower
    ctx.fillStyle = '#5c3621';
    for (let px = 88; px <= 164; px += 18) {
      ctx.fillRect(px, 34, 6, 8);
    }

    // Main two-story limestone body
    drawFacadeBase(ctx, 18, 118, 224, 232, '#ebd7be', '#a68972');

    // Teak timber beam row under roof eaves
    ctx.fillStyle = '#593420';
    for (let bx = 26; bx <= 222; bx += 22) {
      roundRect(ctx, bx, 128, 10, 7, 2);
      ctx.fill();
    }

    // Calm upper shuttered windows
    [66, 194].forEach((wx) => {
      roundRect(ctx, wx - 16, 156, 32, 42, 4);
      ctx.fillStyle = drawWarmWindowGlow(ctx, wx, 177, 26);
      ctx.fill();
      ctx.strokeStyle = '#522e1d';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    // Recessed dark teak doorway with subtle warm lantern
    drawPointedArch(ctx, 130, 350, 96, 118);
    ctx.fillStyle = '#4b271b';
    ctx.fill();
    ctx.strokeStyle = '#331810';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawPointedArch(ctx, 130, 350, 74, 96);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 130, 300, 56);
    ctx.fill();
  }

  function renderMedinaBlueHouse(ctx) {
    // 2. Moroccan Medina Indigo-Blue & Whitewash House
    // Stepped upper wing (left) + lower terrace (right)
    drawFacadeBase(ctx, 18, 72, 134, 278, '#5878b5', '#2a3c6e', '#1c254d');
    drawFacadeBase(ctx, 140, 126, 102, 224, '#4b68a3', '#23335e', '#1c254d');

    // Chalk-white plaster top trim & terracotta tile eaves
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(18, 72, 134, 9);
    ctx.fillRect(140, 126, 102, 9);

    ctx.fillStyle = '#b9533c';
    roundRect(ctx, 14, 62, 142, 12, 4);
    ctx.fill();
    roundRect(ctx, 138, 116, 108, 12, 4);
    ctx.fill();

    // Small white-framed upper window
    drawPointedArch(ctx, 84, 160, 34, 44);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 84, 140, 26);
    ctx.fill();
    ctx.strokeStyle = '#f5ede0';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Keyhole Moorish archway doorway with crisp white trim
    drawKeyholeArch(ctx, 130, 350, 94, 122);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 130, 294, 58);
    ctx.fill();
    ctx.strokeStyle = '#f5ede0';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  function renderDomePalace(ctx) {
    // 3. Pearl-Ivory & Jade-Tile Riad Pavilion
    // Graceful central brass/sandstone dome + flanking slender turrets
    const domeGrad = ctx.createRadialGradient(118, 52, 8, 130, 68, 58);
    domeGrad.addColorStop(0, '#fce3a6');
    domeGrad.addColorStop(0.55, '#cfa05b');
    domeGrad.addColorStop(1, '#75472c');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.moveTo(76, 98);
    ctx.quadraticCurveTo(78, 28, 130, 18);
    ctx.quadraticCurveTo(182, 28, 184, 98);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#47251d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Finial spire
    ctx.strokeStyle = '#ffe599';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 18);
    ctx.lineTo(130, 6);
    ctx.stroke();

    // Corner turrets
    [24, 212].forEach((tx) => {
      drawFacadeBase(ctx, tx, 66, 24, 42, '#f2e6d5', '#bfaa99');
      ctx.fillStyle = '#387670';
      ctx.beginPath();
      ctx.arc(tx + 12, 66, 12, Math.PI, 0);
      ctx.fill();
    });

    // Main pearl-ivory facade
    drawFacadeBase(ctx, 18, 96, 224, 254, '#f2e7d8', '#b09a8b');

    // Muted jade-teal ceramic tile band
    ctx.fillStyle = '#34736c';
    ctx.fillRect(18, 114, 224, 18);
    ctx.strokeStyle = '#d9b46c';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(20, 116, 220, 14);

    // Double street arcade
    [82, 178].forEach((ax) => {
      drawPointedArch(ctx, ax, 350, 74, 116);
      ctx.fillStyle = drawWarmWindowGlow(ctx, ax, 294, 52);
      ctx.fill();
      ctx.strokeStyle = '#5c3b2c';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    });
  }

  function renderTerracottaRiad(ctx) {
    // 4. Marrakech Rose-Terracotta Riad with Carved Mashrabiya & Pergola
    // Asymmetric stepped profile (tall left, pergola terrace right)
    drawFacadeBase(ctx, 18, 66, 148, 284, '#cf7059', '#753437');
    drawFacadeBase(ctx, 152, 134, 90, 216, '#bd614d', '#692d31');

    // Shaded timber pergola over right terrace
    ctx.fillStyle = '#522918';
    ctx.fillRect(156, 116, 86, 8);
    ctx.fillRect(160, 116, 7, 22);
    ctx.fillRect(230, 116, 7, 22);

    // Projecting carved cedarwood Mashrabiya balcony
    drawFacadeBase(ctx, 42, 136, 98, 72, '#693620', '#3d1c10', '#2b1209');
    ctx.fillStyle = drawWarmWindowGlow(ctx, 91, 172, 34);
    ctx.fillRect(54, 148, 74, 46);
    ctx.strokeStyle = '#472213';
    ctx.lineWidth = 2.5;
    for (let lx = 66; lx <= 116; lx += 12) {
      ctx.beginPath();
      ctx.moveTo(lx, 148);
      ctx.lineTo(lx, 194);
      ctx.stroke();
    }

    // Olive-green framed ground doorway
    drawPointedArch(ctx, 130, 350, 88, 108);
    ctx.fillStyle = '#4b6b48';
    ctx.fill();
    ctx.strokeStyle = '#331715';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawPointedArch(ctx, 130, 350, 62, 84);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 130, 308, 44);
    ctx.fill();
  }

  function renderSaffronSouq(ctx) {
    // 5. Low-Slung Saffron Ochre Souq Shopfront with Burgundy Awning & Rooftop Urns
    drawFacadeBase(ctx, 14, 146, 232, 204, '#dea95d', '#8c5a30');

    // Rooftop clay amphora urns
    [54, 206].forEach((ux) => {
      ctx.fillStyle = '#b55636';
      ctx.strokeStyle = '#4a1c12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(ux, 132, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Warm recessed shop alcove
    roundRect(ctx, 36, 222, 188, 126, 8);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 130, 286, 86);
    ctx.fill();
    ctx.strokeStyle = '#4d2614';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Deep burgundy fabric awning (calm solid tone, no harsh stripes)
    ctx.fillStyle = '#7d1e3b';
    ctx.strokeStyle = '#3d0c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 194);
    ctx.lineTo(238, 194);
    ctx.lineTo(246, 236);
    ctx.lineTo(14, 236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold trim along awning edge
    ctx.fillStyle = '#f2c36b';
    ctx.fillRect(16, 231, 228, 5);
  }

  function renderCeladonVilla(ctx) {
    // 6. Twilight Seafoam-Celadon Cupola Villa
    // Rounded copper-patina cupola on right side
    const cupGrad = ctx.createRadialGradient(174, 62, 6, 180, 72, 46);
    cupGrad.addColorStop(0, '#8ad1bd');
    cupGrad.addColorStop(0.6, '#488a7b');
    cupGrad.addColorStop(1, '#264d4a');
    ctx.fillStyle = cupGrad;
    ctx.beginPath();
    ctx.arc(180, 96, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f3b3b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Main seafoam-jade plaster body + sandstone plinth
    drawFacadeBase(ctx, 18, 96, 224, 254, '#6aa199', '#315860', '#1d3740');
    ctx.fillStyle = '#946951';
    ctx.fillRect(19, 282, 222, 67);

    // Upper recessed arched loggia window
    drawPointedArch(ctx, 84, 194, 62, 68);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 84, 162, 40);
    ctx.fill();
    ctx.strokeStyle = '#e8d7be';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tall sandstone-framed entry arch
    drawPointedArch(ctx, 152, 350, 96, 128);
    ctx.fillStyle = drawWarmWindowGlow(ctx, 152, 292, 62);
    ctx.fill();
    ctx.strokeStyle = '#dfc39d';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  function renderArabianBuilding(variant) {
    const c = createOffscreen(260, 360);
    const ctx = c.getContext('2d');

    switch (variant) {
      case 'bldg_windtower':
        renderWindtowerHouse(ctx);
        break;
      case 'bldg_medina_blue':
        renderMedinaBlueHouse(ctx);
        break;
      case 'bldg_dome_palace':
        renderDomePalace(ctx);
        break;
      case 'bldg_terracotta_riad':
        renderTerracottaRiad(ctx);
        break;
      case 'bldg_saffron_souq':
        renderSaffronSouq(ctx);
        break;
      case 'bldg_celadon_villa':
      default:
        renderCeladonVilla(ctx);
        break;
    }

    return c;
  }

  const BUILDING_TYPES = [
    'terracotta_bazaar',
    'cream_cafe',
    'windtower',
    'medina_indigo',
    'pearl_dome',
    'saffron_souq'
  ];

  class AssetStore {
    constructor() {
      this.buildingTypes = BUILDING_TYPES;
      this.sprites = {
        lantern: renderLanternSprite(),
        barrier: renderBarrierSprite(),
        crates: renderCratesSprite(),
        banner: renderBannerSprite(),
        booster_jump: renderBoosterOrb('jump'),
        booster_speed: renderBoosterOrb('speed'),
        booster_shield: renderBoosterOrb('shield'),
        prop_stall: renderSideStall('stall'),
        prop_cart: renderSideStall('cart'),
        prop_lamp: renderSideStall('arch_lamp'),
        prop_palm: renderPalmPlanter(),
        prop_tree: renderStreetTree(),
        prop_cafe_table: renderCafePatrons()
      };

      this.backdrop = null;
      this.backdropW = 0;
      this.backdropH = 0;

      // Load generated 3D-illustrated Arabian waterfront skyline backdrop
      this.horizonImg = new Image();
      this.horizonLoaded = false;
      this.horizonImg.onload = () => {
        this.horizonLoaded = true;
        this.backdrop = null; // Rebuild cached backdrop with crisp city art
      };
      this.horizonImg.src = 'assets/city-horizon.jpg';
    }

    getBackdrop(width, height, horizonY) {
      if (this.backdrop && this.backdropW === width && this.backdropH === height) {
        return this.backdrop;
      }

      const c = createOffscreen(width, height);
      const ctx = c.getContext('2d');

      // 1. Rich Twilight Sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#130b33');
      sky.addColorStop(0.38, '#2d1963');
      sky.addColorStop(0.74, '#7d2f74');
      sky.addColorStop(1, '#e67873');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizonY + 4);

      // 2. Twinkling stars
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 73 + 19) % 100) * 0.01 * width;
        const sy = ((i * 47 + 11) % 58) * 0.01 * horizonY;
        const r = i % 3 === 0 ? 1.6 : 0.95;
        ctx.fillStyle = `rgba(255, 248, 225, ${0.32 + (i % 4) * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Horizon Sunset Bloom
      const sunGlow = ctx.createRadialGradient(width * 0.5, horizonY, 8, width * 0.5, horizonY, width * 0.65);
      sunGlow.addColorStop(0, 'rgba(255, 226, 152, 0.84)');
      sunGlow.addColorStop(0.42, 'rgba(255, 146, 108, 0.34)');
      sunGlow.addColorStop(1, 'rgba(255, 100, 90, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, horizonY + 12);

      // 4. Distant Desert Hills & Arabian Skyline Silhouette
      const bayTop = horizonY - height * 0.056;
      ctx.fillStyle = 'rgba(72, 34, 92, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, bayTop);
      ctx.quadraticCurveTo(width * 0.18, bayTop - height * 0.075, width * 0.38, bayTop - height * 0.01);
      ctx.quadraticCurveTo(width * 0.66, bayTop - height * 0.065, width, bayTop - height * 0.015);
      ctx.lineTo(width, bayTop + 4);
      ctx.closePath();
      ctx.fill();

      // Arabian city silhouette (domes, minarets, citadel towers)
      ctx.fillStyle = '#361e5c';
      const towers = [
        [0.0, 0.11, 0.065],
        [0.10, 0.10, 0.048],
        [0.20, 0.09, 0.055],
        [0.30, 0.09, 0.036],
        [0.483, 0.034, 0.098],
        [0.62, 0.09, 0.042],
        [0.72, 0.12, 0.062],
        [0.85, 0.15, 0.068]
      ];
      towers.forEach(([rx, rw, rh]) => {
        const bx = width * rx;
        const bw = width * rw;
        const bh = height * rh;
        ctx.fillRect(bx, bayTop - bh, bw, bh + 2);
      });

      // Domes & slender minarets
      [
        [0.08, 0.042, 0.062],
        [0.24, 0.036, 0.052],
        [0.78, 0.048, 0.062],
        [0.92, 0.04, 0.066]
      ].forEach(([cxr, rr, baseH]) => {
        const cx = width * cxr;
        const r = width * rr;
        const by = bayTop - height * baseH;
        ctx.beginPath();
        ctx.arc(cx, by, r, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx - 1.5, by - r - height * 0.018, 3, height * 0.02);
      });

      // Central lighthouse / grand minaret spire
      ctx.beginPath();
      ctx.moveTo(width * 0.483, bayTop - height * 0.098);
      ctx.lineTo(width * 0.5, bayTop - height * 0.138);
      ctx.lineTo(width * 0.517, bayTop - height * 0.098);
      ctx.closePath();
      ctx.fill();

      // Tiny warm golden skyline lights
      ctx.fillStyle = 'rgba(255, 224, 130, 0.78)';
      for (let i = 0; i < 24; i++) {
        const lx = ((i * 43 + 7) % 94 + 3) * 0.01 * width;
        const ly = bayTop - 4 - ((i * 19) % 24);
        ctx.fillRect(lx, ly, 2.2, 2.2);
      }

      // 5. Shimmering Sapphire Waterfront Bay + Dhow Sailboats
      const bayGrad = ctx.createLinearGradient(0, bayTop, 0, horizonY + 4);
      bayGrad.addColorStop(0, '#22368a');
      bayGrad.addColorStop(0.55, '#3b4aa8');
      bayGrad.addColorStop(1, '#7a4d9c');
      ctx.fillStyle = bayGrad;
      ctx.fillRect(0, bayTop, width, horizonY - bayTop + 4);

      // Tiny traditional Arabian dhow sailboat sails
      [0.37, 0.61].forEach((sxr, idx) => {
        const sx = width * sxr;
        const sy = bayTop + (idx === 0 ? 11 : 14);
        ctx.fillStyle = 'rgba(255, 244, 224, 0.72)';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 8, sy - 12);
        ctx.lineTo(sx + 10, sy);
        ctx.closePath();
        ctx.fill();
      });

      // Shimmering golden water reflections
      ctx.fillStyle = 'rgba(255, 222, 138, 0.44)';
      for (let i = 0; i < 9; i++) {
        const wy = bayTop + 4 + i * 3.1;
        const ww = width * (0.30 - i * 0.022);
        ctx.fillRect(width * 0.5 - ww * 0.5, wy, ww, 1.6);
      }

      // 6. Sidewalk Promenade Ground Gradient (warm desert sandstone + twilight purple)
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      groundGrad.addColorStop(0, '#6b385f');
      groundGrad.addColorStop(0.32, '#432056');
      groundGrad.addColorStop(1, '#200c36');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // 7. Overlay generated 3D-illustrated Arabian waterfront horizon artwork if decoded
      if (this.horizonLoaded && this.horizonImg.naturalWidth > 0) {
        const iw = this.horizonImg.naturalWidth;
        const ih = this.horizonImg.naturalHeight;
        // Crop right at shoreline (0..62% of image) so the city sits directly ahead of the road
        // and the bay water flanks the city shoreline cleanly without cutting off the street.
        const srcH = ih * 0.625;
        const destH = horizonY + 8;
        const scale = Math.max(width / iw, destH / srcH);
        const drawW = iw * scale;
        const drawH = srcH * scale;
        const dx = (width - drawW) * 0.5;
        const dy = destH - drawH;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, destH);
        ctx.clip();
        ctx.drawImage(this.horizonImg, 0, 0, iw, srcH, dx, dy, drawW, drawH);

        // Soft twilight blend along bottom 18px of horizon so road & buildings merge naturally
        const blend = ctx.createLinearGradient(0, horizonY - 14, 0, destH);
        blend.addColorStop(0, 'rgba(92, 48, 96, 0)');
        blend.addColorStop(1, 'rgba(84, 42, 92, 0.85)');
        ctx.fillStyle = blend;
        ctx.fillRect(0, horizonY - 14, width, 24);
        ctx.restore();
      }

      this.backdrop = c;
      this.backdropW = width;
      this.backdropH = height;
      return c;
    }
  }

  LanternRun.Assets = new AssetStore();
})(window);
