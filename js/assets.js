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
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderLanternSprite() {
    const c = createOffscreen(140, 170);
    const ctx = c.getContext('2d');
    const cx = 70;
    const cy = 88;

    // Warm outer halo
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 66);
    halo.addColorStop(0, 'rgba(255, 245, 175, 0.95)');
    halo.addColorStop(0.38, 'rgba(255, 190, 58, 0.52)');
    halo.addColorStop(0.75, 'rgba(255, 120, 20, 0.14)');
    halo.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    // Top ring
    ctx.strokeStyle = '#ffdf78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, 26, 8, 0, Math.PI * 2);
    ctx.stroke();

    // Dome cap
    const goldGrad = ctx.createLinearGradient(cx - 26, 34, cx + 26, 134);
    goldGrad.addColorStop(0, '#ffe88a');
    goldGrad.addColorStop(0.5, '#e8961c');
    goldGrad.addColorStop(1, '#8c3f06');

    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#5c2300';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 22, 54);
    ctx.quadraticCurveTo(cx, 28, cx + 22, 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glass body
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath();
    ctx.moveTo(cx - 24, 55);
    ctx.lineTo(cx + 24, 55);
    ctx.lineTo(cx + 18, 114);
    ctx.lineTo(cx - 18, 114);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6c2900';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner bright flame core
    const flame = ctx.createRadialGradient(cx, 84, 3, cx, 84, 22);
    flame.addColorStop(0, '#ffffff');
    flame.addColorStop(0.5, '#ffdf64');
    flame.addColorStop(1, 'rgba(255, 145, 0, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(cx, 84, 22, 0, Math.PI * 2);
    ctx.fill();

    // Brass lattice bars
    ctx.strokeStyle = '#994708';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 9, 55);
    ctx.lineTo(cx - 6, 114);
    ctx.moveTo(cx + 9, 55);
    ctx.lineTo(cx + 6, 114);
    ctx.stroke();

    // Base pedestal
    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#5c2300';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 20, 114);
    ctx.lineTo(cx + 20, 114);
    ctx.lineTo(cx + 12, 130);
    ctx.lineTo(cx - 12, 130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    return c;
  }

  function renderBarrierSprite() {
    const c = createOffscreen(180, 120);
    const ctx = c.getContext('2d');

    // Legs
    ctx.fillStyle = '#5b2a10';
    ctx.strokeStyle = '#2d1104';
    ctx.lineWidth = 3;
    [28, 136].forEach((x) => {
      roundRect(ctx, x, 54, 16, 56, 4);
      ctx.fill();
      ctx.stroke();
    });

    // Crossbar
    roundRect(ctx, 14, 22, 152, 46, 8);
    ctx.fillStyle = '#fff3d6';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Diagonal red-orange bazaar stripes
    ctx.fillStyle = '#d62839';
    for (let sx = -20; sx < 180; sx += 34) {
      ctx.beginPath();
      ctx.moveTo(sx, 20);
      ctx.lineTo(sx + 18, 20);
      ctx.lineTo(sx + 4, 70);
      ctx.lineTo(sx - 14, 70);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    roundRect(ctx, 14, 22, 152, 46, 8);
    ctx.strokeStyle = '#541807';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Highlight edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 26);
    ctx.lineTo(160, 26);
    ctx.stroke();

    return c;
  }

  function drawWoodenCrate(ctx, x, y, size) {
    const grad = ctx.createLinearGradient(x, y, x + size, y + size);
    grad.addColorStop(0, '#eab05c');
    grad.addColorStop(0.6, '#c47228');
    grad.addColorStop(1, '#8c4411');

    roundRect(ctx, x, y, size, size, 6);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#4a1f04';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Inner inset
    const pad = size * 0.14;
    ctx.fillStyle = '#a45618';
    ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);

    // X braces
    ctx.strokeStyle = '#db9140';
    ctx.lineWidth = Math.max(5, size * 0.1);
    ctx.beginPath();
    ctx.moveTo(x + pad, y + pad);
    ctx.lineTo(x + size - pad, y + size - pad);
    ctx.moveTo(x + size - pad, y + pad);
    ctx.lineTo(x + pad, y + size - pad);
    ctx.stroke();

    // Frame border
    ctx.strokeStyle = '#5c2808';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
  }

  function renderCratesSprite() {
    const c = createOffscreen(180, 210);
    const ctx = c.getContext('2d');

    // Bottom crate + stacked top crate (clearly tall)
    drawWoodenCrate(ctx, 30, 102, 98);
    drawWoodenCrate(ctx, 56, 18, 86);

    return c;
  }

  function renderBannerSprite() {
    const c = createOffscreen(200, 210);
    const ctx = c.getContext('2d');

    // Two tall side poles leaving clear open gap below
    const poleGrad = ctx.createLinearGradient(0, 12, 0, 200);
    poleGrad.addColorStop(0, '#9e531d');
    poleGrad.addColorStop(1, '#4c2107');

    [16, 170].forEach((px) => {
      roundRect(ctx, px, 14, 14, 186, 5);
      ctx.fillStyle = poleGrad;
      ctx.fill();
      ctx.strokeStyle = '#2d1103';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    // Overhead crimson-gold bazaar awning/banner
    const bannerGrad = ctx.createLinearGradient(0, 16, 0, 106);
    bannerGrad.addColorStop(0, '#c81e3f');
    bannerGrad.addColorStop(1, '#780b23');

    roundRect(ctx, 12, 16, 176, 86, 10);
    ctx.fillStyle = bannerGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Scalloped gold trim at bottom edge
    ctx.fillStyle = '#ffd55a';
    for (let sx = 20; sx < 176; sx += 22) {
      ctx.beginPath();
      ctx.arc(sx + 8, 102, 8, 0, Math.PI);
      ctx.fill();
    }

    // Center downward chevron cue ("slide under")
    ctx.strokeStyle = '#ffe999';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(82, 48);
    ctx.lineTo(100, 68);
    ctx.lineTo(118, 48);
    ctx.stroke();

    return c;
  }

  function renderBoosterOrb(type) {
    const c = createOffscreen(140, 140);
    const ctx = c.getContext('2d');
    const cx = 70;
    const cy = 70;

    const palette = {
      jump: { inner: '#fff7c2', mid: '#ffca28', outer: 'rgba(255, 175, 0, 0)', stroke: '#7a3c00' },
      speed: { inner: '#d9fbff', mid: '#00d2ff', outer: 'rgba(0, 195, 255, 0)', stroke: '#004766' },
      shield: { inner: '#d4fff3', mid: '#14e8b4', outer: 'rgba(20, 232, 180, 0)', stroke: '#045742' }
    }[type];

    // Outer aura
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 62);
    glow.addColorStop(0, palette.inner);
    glow.addColorStop(0.55, palette.mid);
    glow.addColorStop(1, palette.outer);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();

    // Solid core orb
    const orb = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 34);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.35, palette.inner);
    orb.addColorStop(1, palette.mid);
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Symbol inside orb
    ctx.strokeStyle = palette.stroke;
    ctx.fillStyle = palette.stroke;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'jump') {
      // Double upward chevrons
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 8);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 13, cy + 8);
      ctx.moveTo(cx - 13, cy - 3);
      ctx.lineTo(cx, cy - 16);
      ctx.lineTo(cx + 13, cy - 3);
      ctx.stroke();
    } else if (type === 'speed') {
      // Lightning bolt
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
      // Shield icon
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
    const c = createOffscreen(180, 210);
    const ctx = c.getContext('2d');

    if (variant === 'arch_lamp') {
      // Ornate bazaar lamp post with hanging lantern
      ctx.fillStyle = '#3b1f47';
      ctx.fillRect(82, 42, 12, 160);
      ctx.strokeStyle = '#ffcb6b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(88, 46);
      ctx.quadraticCurveTo(118, 26, 134, 52);
      ctx.stroke();

      const glow = ctx.createRadialGradient(134, 72, 4, 134, 72, 34);
      glow.addColorStop(0, '#fff7c2');
      glow.addColorStop(0.5, 'rgba(255, 180, 50, 0.55)');
      glow.addColorStop(1, 'rgba(255, 130, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(134, 72, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe388';
      roundRect(ctx, 124, 56, 20, 28, 6);
      ctx.fill();
      return c;
    }

    // Market stall / cart
    const isCart = variant === 'cart';
    const bodyColor = isCart ? '#b44820' : '#73294a';
    const awningA = isCart ? '#d9383a' : '#c92444';
    const awningB = '#fff1d0';

    // Warm interior glow
    const glow = ctx.createRadialGradient(90, 118, 12, 90, 118, 76);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.72)');
    glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(10, 50, 160, 130);

    // Posts
    ctx.fillStyle = '#4e2412';
    ctx.fillRect(26, 62, 10, 134);
    ctx.fillRect(144, 62, 10, 134);

    // Counter / Cart body
    roundRect(ctx, 22, 128, 136, 62, 8);
    ctx.fillStyle = bodyColor;
    ctx.fill();
    ctx.strokeStyle = '#331208';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Goods bowls
    ['#f59e0b', '#fbbf24', '#ef4444'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(52 + i * 38, 128, 14, Math.PI, 0);
      ctx.fill();
    });

    // Striped awning
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(12, 72);
    ctx.lineTo(32, 34);
    ctx.lineTo(148, 34);
    ctx.lineTo(168, 72);
    ctx.closePath();
    ctx.clip();

    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
      ctx.fillRect(12 + i * 20, 34, 20, 42);
    }
    ctx.restore();

    ctx.strokeStyle = '#4f1608';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 72);
    ctx.lineTo(32, 34);
    ctx.lineTo(148, 34);
    ctx.lineTo(168, 72);
    ctx.closePath();
    ctx.stroke();

    if (isCart) {
      // Wheel
      ctx.strokeStyle = '#3b1908';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(90, 184, 22, 0, Math.PI * 2);
      ctx.stroke();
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

      // 1. Twilight Sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#130b2e');
      sky.addColorStop(0.45, '#2b1659');
      sky.addColorStop(0.78, '#6e286b');
      sky.addColorStop(1, '#d85d68');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizonY + 4);

      // 2. Stars
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 73 + 19) % 100) * 0.01 * width;
        const sy = ((i * 47 + 11) % 62) * 0.01 * horizonY;
        const r = (i % 3 === 0 ? 1.6 : 0.95);
        ctx.fillStyle = `rgba(255, 248, 225, ${0.35 + (i % 4) * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Horizon Sunset Glow
      const sunGlow = ctx.createRadialGradient(width * 0.5, horizonY, 8, width * 0.5, horizonY, width * 0.55);
      sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.72)');
      sunGlow.addColorStop(0.45, 'rgba(255, 130, 95, 0.28)');
      sunGlow.addColorStop(1, 'rgba(255, 100, 90, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, horizonY + 10);

      // 4. Distant Waterfront Bay Band
      const bayTop = horizonY - height * 0.045;
      const bayGrad = ctx.createLinearGradient(0, bayTop, 0, horizonY + 4);
      bayGrad.addColorStop(0, '#2a2a72');
      bayGrad.addColorStop(1, '#583b8c');
      ctx.fillStyle = bayGrad;
      ctx.fillRect(0, bayTop, width, horizonY - bayTop + 4);

      // Shimmering water lines
      ctx.fillStyle = 'rgba(255, 216, 130, 0.34)';
      for (let i = 0; i < 7; i++) {
        const wy = bayTop + 4 + i * 3.5;
        const ww = width * (0.28 - i * 0.025);
        ctx.fillRect(width * 0.5 - ww * 0.5, wy, ww, 1.5);
      }

      // 5. Distant City Skyline & Central Minaret/Lighthouse Silhouette
      ctx.fillStyle = '#331c57';
      const buildings = [
        [0.04, 0.07, 0.06],
        [0.11, 0.09, 0.045],
        [0.19, 0.06, 0.05],
        [0.27, 0.10, 0.038],
        [0.485, 0.03, 0.09],
        [0.64, 0.08, 0.042],
        [0.74, 0.11, 0.058],
        [0.86, 0.10, 0.05]
      ];
      buildings.forEach(([rx, rw, rh]) => {
        const bx = width * rx;
        const bw = width * rw;
        const bh = height * rh;
        ctx.fillRect(bx, bayTop - bh, bw, bh + 2);
      });

      // Spire tip on central tower
      ctx.beginPath();
      ctx.moveTo(width * 0.485, bayTop - height * 0.09);
      ctx.lineTo(width * 0.5, bayTop - height * 0.125);
      ctx.lineTo(width * 0.515, bayTop - height * 0.09);
      ctx.closePath();
      ctx.fill();

      // 6. Sidewalk Base Gradient below horizon
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      groundGrad.addColorStop(0, '#2e164c');
      groundGrad.addColorStop(0.35, '#25113e');
      groundGrad.addColorStop(1, '#150826');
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
