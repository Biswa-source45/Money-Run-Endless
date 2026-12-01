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

  class AssetStore {
    constructor() {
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
        prop_lamp: renderSideStall('arch_lamp')
      };

      this.backdrop = null;
      this.backdropW = 0;
      this.backdropH = 0;
    }

    getBackdrop(width, height, horizonY) {
      if (this.backdrop && this.backdropW === width && this.backdropH === height) {
        return this.backdrop;
      }

      const c = createOffscreen(width, height);
      const ctx = c.getContext('2d');

      // 1. Rich Twilight Sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#11092b');
      sky.addColorStop(0.42, '#281456');
      sky.addColorStop(0.76, '#6f296a');
      sky.addColorStop(1, '#dd6169');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizonY + 4);

      // 2. Twinkling stars + subtle crescent moon glow
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 73 + 19) % 100) * 0.01 * width;
        const sy = ((i * 47 + 11) % 60) * 0.01 * horizonY;
        const r = i % 3 === 0 ? 1.6 : 0.95;
        ctx.fillStyle = `rgba(255, 248, 225, ${0.32 + (i % 4) * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Horizon Sunset Bloom
      const sunGlow = ctx.createRadialGradient(width * 0.5, horizonY, 8, width * 0.5, horizonY, width * 0.62);
      sunGlow.addColorStop(0, 'rgba(255, 220, 140, 0.78)');
      sunGlow.addColorStop(0.42, 'rgba(255, 136, 98, 0.30)');
      sunGlow.addColorStop(1, 'rgba(255, 100, 90, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, horizonY + 12);

      // 4. Distant Waterfront Bay Band
      const bayTop = horizonY - height * 0.048;
      const bayGrad = ctx.createLinearGradient(0, bayTop, 0, horizonY + 4);
      bayGrad.addColorStop(0, '#2a2a75');
      bayGrad.addColorStop(1, '#5e3c91');
      ctx.fillStyle = bayGrad;
      ctx.fillRect(0, bayTop, width, horizonY - bayTop + 4);

      // Shimmering water reflections
      ctx.fillStyle = 'rgba(255, 218, 134, 0.36)';
      for (let i = 0; i < 8; i++) {
        const wy = bayTop + 4 + i * 3.2;
        const ww = width * (0.28 - i * 0.022);
        ctx.fillRect(width * 0.5 - ww * 0.5, wy, ww, 1.5);
      }

      // 5. Distant City Skyline & Central Minaret/Lighthouse
      ctx.fillStyle = '#331c59';
      const buildings = [
        [0.01, 0.09, 0.065],
        [0.10, 0.09, 0.048],
        [0.19, 0.07, 0.052],
        [0.27, 0.10, 0.038],
        [0.485, 0.03, 0.092],
        [0.64, 0.08, 0.042],
        [0.74, 0.11, 0.058],
        [0.86, 0.13, 0.062]
      ];
      buildings.forEach(([rx, rw, rh]) => {
        const bx = width * rx;
        const bw = width * rw;
        const bh = height * rh;
        ctx.fillRect(bx, bayTop - bh, bw, bh + 2);
      });

      ctx.beginPath();
      ctx.moveTo(width * 0.485, bayTop - height * 0.092);
      ctx.lineTo(width * 0.5, bayTop - height * 0.128);
      ctx.lineTo(width * 0.515, bayTop - height * 0.092);
      ctx.closePath();
      ctx.fill();

      // 6. Sidewalk Base Gradient below horizon (warm terracotta-plum stone)
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      groundGrad.addColorStop(0, '#5a2d5e');
      groundGrad.addColorStop(0.28, '#391a52');
      groundGrad.addColorStop(1, '#1c0b33');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      this.backdrop = c;
      this.backdropW = width;
      this.backdropH = height;
      return c;
    }
  }

  LanternRun.Assets = new AssetStore();
})(window);
