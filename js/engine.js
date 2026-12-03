(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});
  const CFG = LanternRun.CONFIG;

  function drawRoundedRect(ctx, x, y, w, h, r) {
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

  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.callbacks = callbacks || {};

      this.spawner = new LanternRun.PatternSpawner(this);
      this._projectBound = this.project.bind(this);
      this.fadeCanvas = document.createElement('canvas');
      this.fadeCtx = this.fadeCanvas.getContext('2d');
      this.fadeScale = 0.85;
      this.entityPool = [];
      this.activeEntities = [];
      this.particlePool = [];
      this.activeParticles = [];
      this.popupPool = [];
      this.activePopups = [];

      this.width = 390;
      this.height = 844;
      this.dpr = 1;

      this.state = 'MENU'; // MENU | PLAYING | PAUSED | GAME_OVER
      this.rafId = null;
      this.lastTime = 0;

      this._initPools();
      this._resetRunState();
      this.resize();
    }

    _initPools() {
      for (let i = 0; i < 150; i++) {
        this.entityPool.push({ active: false, kind: '', type: '', lane: 0, y: 0, z: 0, hit: false });
      }
      for (let i = 0; i < 120; i++) {
        this.particlePool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, life: 0, maxLife: 0.4, color: '#fff' });
      }
      for (let i = 0; i < 18; i++) {
        this.popupPool.push({ active: false, text: '', x: 0, y: 0, vy: -50, life: 0, maxLife: 0.75, color: '#ffe57f' });
      }
    }

    _resetRunState() {
      // Return all active pooled objects
      while (this.activeEntities.length) {
        const e = this.activeEntities.pop();
        e.active = false;
        this.entityPool.push(e);
      }
      while (this.activeParticles.length) {
        const p = this.activeParticles.pop();
        p.active = false;
        this.particlePool.push(p);
      }
      while (this.activePopups.length) {
        const u = this.activePopups.pop();
        u.active = false;
        this.popupPool.push(u);
      }

      this.elapsed = 0;
      this.roadScroll = 0;
      this.lives = CFG.MAX_LIVES;
      this.lanterns = 0;
      this.timeScore = 0;
      this.bonusScore = 0;
      this.score = 0;
      this.lanternStreak = 0;
      this.streakTimer = 0;

      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.invincibleTimer = 0;
      this.dustTimer = 0;

      this.player = {
        targetLane: 0,
        laneX: 0,
        laneVel: 0,
        cameraLane: 0,
        y: 0,
        vy: 0,
        isJumping: false,
        isSliding: false,
        slideTimer: 0,
        runPhase: 0,
        squashY: 1,
        squashX: 1
      };

      this.boosters = {
        jump: 0,
        speed: 0,
        shield: 0
      };

      this.bufferedAction = null;
      this.bufferTimer = 0;

      this.spawner.reset();
      // Pre-populate continuous Z-locked 3D Arabian homes + sidewalk props (trees, seated cafe patrons, carts)
      const bldgs = LanternRun.Assets.buildingTypes;
      const leftProps = ['prop_cart', 'prop_tree', 'prop_palm'];
      const rightProps = ['prop_cafe_table', 'prop_palm', 'prop_tree'];
      let idx = 0;
      let z = 0.04;
      for (; z <= 0.98; z += 0.16) {
        const leftB = bldgs[idx % bldgs.length];
        const rightB = bldgs[(idx + 3) % bldgs.length];
        this.spawnEntity({ kind: 'building', type: leftB, lane: -2.02, y: 0, z });
        this.spawnEntity({ kind: 'building', type: rightB, lane: 2.02, y: 0, z });
        if (idx % 2 === 1 && z <= 0.92) {
          this.spawnEntity({ kind: 'prop', type: leftProps[idx % leftProps.length], lane: -1.78, y: 0, z: z + 0.04 });
          this.spawnEntity({ kind: 'prop', type: rightProps[idx % rightProps.length], lane: 1.78, y: 0, z: z + 0.07 });
        }
        idx++;
      }
      this.spawner.nextBuildingZ = z;
      this.spawner.lastLeftBldg = bldgs[(idx - 1) % bldgs.length];
      this.spawner.lastRightBldg = bldgs[(idx + 2) % bldgs.length];
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = Math.max(280, Math.round(rect.width));
      this.height = Math.max(400, Math.round(rect.height));

      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Low-res offscreen scratch canvas creates soft blurry 0->100% opacity ease-in for distant 3D homes
      this.fadeCanvas.width = Math.max(120, Math.round(this.width * this.fadeScale));
      this.fadeCanvas.height = Math.max(160, Math.round(this.height * this.fadeScale));

      this.horizonY = this.height * CFG.HORIZON_RATIO;
      this.playerGroundY = this.height * 0.82;
      this.roadHalfWidthAtPlayer = Math.min(this.width * 0.37, 215);
      this.unitHeightPx = this.height * 0.135;

      if (this.state !== 'PLAYING') {
        this.render();
      }
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;

        if (this.state === 'PLAYING') {
          this.update(dt);
        } else if (this.state === 'MENU') {
          this.elapsed += dt;
        }

        this.render();
        this.rafId = global.requestAnimationFrame(tick);
      };
      this.rafId = global.requestAnimationFrame(tick);
    }

    startGame() {
      this._resetRunState();
      this.state = 'PLAYING';
      this.startLoop();
      this._emitHud(true);
    }

    pauseGame() {
      if (this.state !== 'PLAYING') return;
      this.state = 'PAUSED';
    }

    resumeGame() {
      if (this.state !== 'PAUSED') return;
      this.state = 'PLAYING';
      this.lastTime = performance.now();
    }

    returnToMenu() {
      this._resetRunState();
      this.state = 'MENU';
      this.startLoop();
    }

    spawnEntity(data) {
      const entity = this.entityPool.length ? this.entityPool.pop() : {};
      entity.active = true;
      entity.kind = data.kind;
      entity.type = data.type;
      entity.lane = data.lane;
      entity.y = data.y || 0;
      entity.z = data.z;
      entity.hit = false;
      this.activeEntities.push(entity);
    }

    spawnParticle(x, y, vx, vy, size, life, color) {
      const p = this.particlePool.length ? this.particlePool.pop() : {};
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.size = size;
      p.life = life;
      p.maxLife = life;
      p.color = color;
      this.activeParticles.push(p);
    }

    spawnPopup(text, x, y, color = '#ffe57f') {
      const u = this.popupPool.length ? this.popupPool.pop() : {};
      u.active = true;
      u.text = text;
      u.x = x;
      u.y = y;
      u.vy = -56;
      u.life = 0.78;
      u.maxLife = 0.78;
      u.color = color;
      this.activePopups.push(u);
    }

    handleAction(action) {
      if (this.state !== 'PLAYING') return;

      if (action === 'left') {
        if (this.player.targetLane > -1) {
          this.player.targetLane -= 1;
          LanternRun.Audio.playSwipe();
        }
        return;
      }

      if (action === 'right') {
        if (this.player.targetLane < 1) {
          this.player.targetLane += 1;
          LanternRun.Audio.playSwipe();
        }
        return;
      }

      if (action === 'up') {
        if (!this.player.isJumping) {
          this._triggerJump();
        } else {
          this.bufferedAction = 'up';
          this.bufferTimer = CFG.INPUT_BUFFER_SEC;
        }
        return;
      }

      if (action === 'down') {
        if (this.player.isJumping) {
          // Fast-fall slam into immediate slide
          this.player.vy = -12.5;
          this.bufferedAction = 'down';
          this.bufferTimer = CFG.INPUT_BUFFER_SEC * 1.4;
        } else if (!this.player.isSliding) {
          this._triggerSlide();
        }
      }
    }

    _triggerJump() {
      const high = this.boosters.jump > 0;
      this.player.isSliding = false;
      this.player.slideTimer = 0;
      this.player.isJumping = true;
      this.player.vy = high ? CFG.HIGH_JUMP_VELOCITY : CFG.JUMP_VELOCITY;
      this.player.squashY = 1.24;
      this.player.squashX = 0.84;
      LanternRun.Audio.playJump(high);
    }

    _triggerSlide() {
      this.player.isSliding = true;
      this.player.slideTimer = CFG.SLIDE_DURATION_SEC;
      this.player.squashY = 0.62;
      this.player.squashX = 1.22;
      LanternRun.Audio.playSlide();
    }

    update(dt) {
      this.elapsed += dt;

      // Boosters countdown
      let speedBoostActive = false;
      for (const key of ['jump', 'speed', 'shield']) {
        if (this.boosters[key] > 0) {
          this.boosters[key] = Math.max(0, this.boosters[key] - dt);
        }
      }
      speedBoostActive = this.boosters.speed > 0;

      // Forward speed ramp
      const baseForward = CFG.BASE_SPEED + Math.min(CFG.MAX_BONUS_SPEED, this.elapsed * CFG.SPEED_ACCEL_PER_SEC);
      const currentSpeed = speedBoostActive ? baseForward * CFG.SPEED_BOOSTER_MULT : baseForward;
      this.roadScroll = (this.roadScroll + dt * currentSpeed) % 1;

      if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.streakTimer > 0) {
        this.streakTimer -= dt;
        if (this.streakTimer <= 0) this.lanternStreak = 0;
      }

      // Smooth critically-damped spring for fluid lane switching + camera pan
      const springForce = (this.player.targetLane - this.player.laneX) * CFG.LANE_SPRING_STIFFNESS;
      this.player.laneVel += (springForce - this.player.laneVel * CFG.LANE_SPRING_DAMPING) * dt;
      this.player.laneX += this.player.laneVel * dt;
      if (Math.abs(this.player.targetLane - this.player.laneX) < 0.002 && Math.abs(this.player.laneVel) < 0.02) {
        this.player.laneX = this.player.targetLane;
        this.player.laneVel = 0;
      }
      this.player.cameraLane += (this.player.laneX * CFG.CAMERA_LANE_FOLLOW - this.player.cameraLane) * Math.min(1, dt * 8.5);

      // Squash & stretch recovery
      this.player.squashX += (1 - this.player.squashX) * Math.min(1, dt * 11);
      this.player.squashY += (1 - this.player.squashY) * Math.min(1, dt * 11);

      // Vertical jump physics
      if (this.player.isJumping) {
        this.player.y += this.player.vy * dt;
        this.player.vy -= CFG.GRAVITY * dt;
        if (this.player.y <= 0) {
          this.player.y = 0;
          this.player.vy = 0;
          this.player.isJumping = false;
          this.player.squashY = 0.78;
          this.player.squashX = 1.18;
          const pPos = this.project(this.player.laneX, 0, CFG.PLAYER_Z);
          for (let i = 0; i < 6; i++) {
            this.spawnParticle(
              pPos.x + (Math.random() - 0.5) * 26,
              pPos.y,
              (Math.random() - 0.5) * 90,
              -20 - Math.random() * 45,
              4 + Math.random() * 4,
              0.32,
              'rgba(255, 224, 165, 0.75)'
            );
          }
        }
      }

      // Slide timer
      if (this.player.isSliding) {
        this.player.slideTimer -= dt;
        if (this.player.slideTimer <= 0) {
          this.player.isSliding = false;
        }
      }

      // Input buffer execution right upon landing
      if (this.bufferTimer > 0) {
        this.bufferTimer -= dt;
        if (!this.player.isJumping && this.bufferedAction) {
          const act = this.bufferedAction;
          this.bufferedAction = null;
          this.bufferTimer = 0;
          if (act === 'up') this._triggerJump();
          else if (act === 'down') this._triggerSlide();
        }
        if (this.bufferTimer <= 0) this.bufferedAction = null;
      }

      // Running cycle & footstep dust
      this.player.runPhase += dt * (11.5 + currentSpeed * 6.5);
      this.dustTimer -= dt;
      if (!this.player.isJumping && this.dustTimer <= 0) {
        this.dustTimer = speedBoostActive ? 0.045 : 0.085;
        const pPos = this.project(this.player.laneX, 0, CFG.PLAYER_Z);
        this.spawnParticle(
          pPos.x + (Math.random() - 0.5) * 18,
          pPos.y - 2,
          (Math.random() - 0.5) * 32,
          -14 - Math.random() * 24,
          speedBoostActive ? 5.5 : 4,
          0.32,
          speedBoostActive ? 'rgba(56, 226, 255, 0.72)' : 'rgba(255, 225, 175, 0.55)'
        );
      }

      // Continuous survival score
      const scoreMult = speedBoostActive ? 2 : 1;
      this.timeScore += CFG.SCORE_PER_SECOND * scoreMult * dt;
      this.score = Math.floor(this.timeScore + this.bonusScore);

      // Spawn new waves
      this.spawner.update(dt, currentSpeed, this.elapsed);

      // Update & collide entities
      this._updateEntities(dt, currentSpeed, speedBoostActive);
      this._updateParticles(dt);
      this._updatePopups(dt);

      this._emitHud(false);
    }

    _updateEntities(dt, currentSpeed, speedBoostActive) {
      for (let i = this.activeEntities.length - 1; i >= 0; i--) {
        const e = this.activeEntities[i];
        e.z -= currentSpeed * dt;

        // Speed Run magnetizes nearby lanterns smoothly toward runner's lane
        if (speedBoostActive && e.kind === 'lantern' && !e.hit && e.z < CFG.PLAYER_Z + CFG.LANTERN_MAGNET_RANGE_Z && e.z > CFG.PLAYER_Z - 0.03) {
          e.lane += (this.player.laneX - e.lane) * Math.min(1, dt * 14);
          e.y += (this.player.y + 0.25 - e.y) * Math.min(1, dt * 12);
        }

        if (!e.hit && e.kind !== 'prop' && e.kind !== 'building') {
          this._checkCollision(e, speedBoostActive);
        }

        const removeZ = e.kind === 'building' ? -0.145 : -0.04;
        if (e.z < removeZ || e.hit) {
          e.active = false;
          this.activeEntities.splice(i, 1);
          this.entityPool.push(e);
        }
      }
    }

    _checkCollision(e, speedBoostActive) {
      const dz = Math.abs(e.z - CFG.PLAYER_Z);
      const dl = Math.abs(e.lane - this.player.laneX);

      if (e.kind === 'lantern' || e.kind === 'booster') {
        if (dz < CFG.COLLECT_DEPTH_WINDOW && dl < CFG.LANE_COLLECT_TOLERANCE) {
          const dy = Math.abs(e.y - (this.player.y + (this.player.isSliding ? 0.1 : 0.3)));
          if (dy < 0.72) {
            e.hit = true;
            const pos = this.project(e.lane, e.y, CFG.PLAYER_Z);

            if (e.kind === 'lantern') {
              this.lanterns += 1;
              this.lanternStreak += 1;
              this.streakTimer = 1.6;
              const pts = CFG.LANTERN_POINTS * (speedBoostActive ? 2 : 1);
              this.bonusScore += pts;
              this.score = Math.floor(this.timeScore + this.bonusScore);
              LanternRun.Audio.playLantern(this.lanternStreak);
              this.spawnPopup(`+${pts}`, pos.x, pos.y - 36, '#ffe57f');
              for (let k = 0; k < 8; k++) {
                const ang = (Math.PI * 2 * k) / 8;
                this.spawnParticle(pos.x, pos.y - 16, Math.cos(ang) * 95, Math.sin(ang) * 95, 4.5, 0.35, '#ffd54f');
              }
              if (this.callbacks.onLantern) this.callbacks.onLantern();
            } else {
              const cfg = CFG.BOOSTERS[e.type];
              this.boosters[e.type] = cfg.duration;
              LanternRun.Audio.playBooster();
              this.spawnPopup(cfg.label.toUpperCase() + '!', pos.x, pos.y - 46, cfg.color);
              for (let k = 0; k < 14; k++) {
                const ang = (Math.PI * 2 * k) / 14;
                this.spawnParticle(pos.x, pos.y - 18, Math.cos(ang) * 130, Math.sin(ang) * 130, 5, 0.42, cfg.color);
              }
            }
          }
        }
        return;
      }

      if (e.kind === 'obstacle') {
        if (dz < CFG.HIT_DEPTH_WINDOW && dl < CFG.LANE_HIT_TOLERANCE) {
          let collided = false;
          if (e.type === 'barrier') {
            collided = this.player.y < CFG.BARRIER_CLEAR_Y;
          } else if (e.type === 'crates') {
            collided = this.player.y < CFG.CRATE_CLEAR_Y;
          } else if (e.type === 'banner') {
            // Sliding clears overhead banners; normal running or jumping hits them
            collided = !this.player.isSliding && this.player.y < 1.35;
          }

          if (!collided) return;
          e.hit = true;
          const pos = this.project(e.lane, 0.3, CFG.PLAYER_Z);

          if (speedBoostActive) {
            this.bonusScore += CFG.SMASH_POINTS;
            this.score = Math.floor(this.timeScore + this.bonusScore);
            this.shakeTimer = 0.16;
            this.shakeIntensity = 4;
            LanternRun.Audio.playSmash();
            this.spawnPopup(`SMASH +${CFG.SMASH_POINTS}`, pos.x, pos.y - 48, '#38e2ff');
            for (let k = 0; k < 14; k++) {
              this.spawnParticle(pos.x, pos.y, (Math.random() - 0.5) * 240, -60 - Math.random() * 140, 5.5, 0.45, '#f59e0b');
            }
            return;
          }

          if (this.boosters.shield > 0) {
            this.boosters.shield = 0;
            this.invincibleTimer = 0.85;
            this.shakeTimer = 0.22;
            this.shakeIntensity = 6;
            LanternRun.Audio.playShieldBreak();
            this.spawnPopup('SHIELD SAVED!', pos.x, pos.y - 52, '#34f5c5');
            for (let k = 0; k < 18; k++) {
              const ang = (Math.PI * 2 * k) / 18;
              this.spawnParticle(pos.x, pos.y - 18, Math.cos(ang) * 160, Math.sin(ang) * 160, 5, 0.45, '#34f5c5');
            }
            if (this.callbacks.onShieldSave) this.callbacks.onShieldSave();
            return;
          }

          if (this.invincibleTimer > 0) return;

          // Deduct 1 life; 3rd hit triggers Game Over
          this.lives -= 1;
          this.invincibleTimer = CFG.HIT_INVINCIBLE_SEC;
          this.shakeTimer = 0.32;
          this.shakeIntensity = 9;
          LanternRun.Audio.playHit();
          this.spawnPopup('-1 LIFE', pos.x, pos.y - 46, '#ff4769');
          for (let k = 0; k < 14; k++) {
            this.spawnParticle(pos.x, pos.y - 10, (Math.random() - 0.5) * 200, -40 - Math.random() * 130, 5, 0.42, '#ff4769');
          }

          if (this.callbacks.onHit) this.callbacks.onHit(this.lives);

          if (this.lives <= 0) {
            this.state = 'GAME_OVER';
            LanternRun.Audio.playGameOver();
            this._emitHud(true);
            if (this.callbacks.onGameOver) {
              this.callbacks.onGameOver({
                score: this.score,
                lanterns: this.lanterns,
                elapsed: this.elapsed
              });
            }
          }
        }
      }
    }

    _updateParticles(dt) {
      for (let i = this.activeParticles.length - 1; i >= 0; i--) {
        const p = this.activeParticles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        if (p.life <= 0) {
          p.active = false;
          this.activeParticles.splice(i, 1);
          this.particlePool.push(p);
        }
      }
    }

    _updatePopups(dt) {
      for (let i = this.activePopups.length - 1; i >= 0; i--) {
        const u = this.activePopups[i];
        u.life -= dt;
        u.y += u.vy * dt;
        if (u.life <= 0) {
          u.active = false;
          this.activePopups.splice(i, 1);
          this.popupPool.push(u);
        }
      }
    }

    _emitHud(force) {
      if (!this.callbacks.onHudUpdate) return;
      this.callbacks.onHudUpdate({
        score: this.score,
        lanterns: this.lanterns,
        elapsed: this.elapsed,
        lives: this.lives,
        boosters: this.boosters,
        force
      });
    }

    // 2.5D Perspective Projection (strict linear perspective, zero sideways curve)
    project(lane, y, z) {
      const fov = CFG.FOV_SCALE;
      const sHorizon = fov / (1 + fov);
      const sPlayer = fov / (CFG.PLAYER_Z + fov);
      const s = fov / (Math.max(0.002, z) + fov);

      const depthT = (s - sHorizon) / (sPlayer - sHorizon);
      const scale = Math.max(0.06, 0.12 + 0.88 * depthT);
      const screenY = this.horizonY + (this.playerGroundY - this.horizonY) * depthT - y * this.unitHeightPx * scale;
      const screenX = this.width * 0.5 + lane * CFG.LANE_WORLD_STEP * (this.roadHalfWidthAtPlayer / 0.48) * scale;

      return { x: screenX, y: screenY, scale, depthT };
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeIntensity * (this.shakeTimer / 0.32);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // 1. Pre-rendered twilight sky & distant waterfront backdrop
      const backdrop = LanternRun.Assets.getBackdrop(w, h, this.horizonY);
      ctx.drawImage(backdrop, 0, 0, w, h);

      // 2. Perspective 3-Lane Road, Sidewalk Promenade & Soft Horizon Glow
      this._renderRoad(ctx);
      this._renderHorizonMist(ctx);

      // 3. Depth-sorted entities + runner (no mid-loop mist cut that could blink brightness)
      const playerZ = CFG.PLAYER_Z;
      this.activeEntities.sort((a, b) => {
        const az = a.kind === 'building' ? a.z + 0.145 : a.z;
        const bz = b.kind === 'building' ? b.z + 0.145 : b.z;
        return bz - az;
      });

      let playerDrawn = false;
      for (let i = 0; i < this.activeEntities.length; i++) {
        const e = this.activeEntities[i];
        const ez = e.kind === 'building' ? e.z + 0.145 : e.z;
        if (!playerDrawn && ez < playerZ) {
          this._renderRunner(ctx);
          playerDrawn = true;
        }
        this._renderEntity(ctx, e);
      }
      if (!playerDrawn) {
        this._renderRunner(ctx);
      }

      // 4. Particles & Floating Score Popups
      this._renderParticles(ctx);
      this._renderPopups(ctx);

      // 5. Speed Run edge streaks
      if (this.boosters.speed > 0 && this.state === 'PLAYING') {
        this._renderSpeedLines(ctx);
      }

      ctx.restore();
    }

    _renderHorizonMist(ctx) {
      const mistH = this.height * 0.14;
      const mist = ctx.createLinearGradient(0, this.horizonY - 2, 0, this.horizonY + mistH);
      mist.addColorStop(0, 'rgba(196, 108, 134, 0.42)');
      mist.addColorStop(0.35, 'rgba(116, 52, 108, 0.22)');
      mist.addColorStop(1, 'rgba(32, 14, 56, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, this.horizonY - 2, this.width, mistH + 2);
    }

    _renderRoad(ctx) {
      // Subtle waterfront seawall ledge at horizon so the street meets the harbor cleanly
      ctx.fillStyle = '#4e2752';
      ctx.fillRect(0, this.horizonY - 2, this.width, 6);
      ctx.fillStyle = 'rgba(255, 214, 136, 0.45)';
      ctx.fillRect(0, this.horizonY - 2, this.width, 1.5);

      // Warm sandstone promenade sidewalks flanking both sides of the paved road
      [-1, 1].forEach((side) => {
        const inner = side * 1.55;
        const outer = side * 4.8;
        const sTopI = this.project(inner, 0, 1.0);
        const sTopO = this.project(outer, 0, 1.0);
        const sBotI = this.project(inner, 0, -0.02);
        const sBotO = this.project(outer, 0, -0.02);

        const walkGrad = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
        walkGrad.addColorStop(0, '#6a3c62');
        walkGrad.addColorStop(0.55, '#5b2e52');
        walkGrad.addColorStop(1, '#3b193d');
        ctx.fillStyle = walkGrad;
        ctx.beginPath();
        ctx.moveTo(sTopI.x, sTopI.y);
        ctx.lineTo(sTopO.x, sTopO.y);
        ctx.lineTo(sBotO.x, sBotO.y);
        ctx.lineTo(sBotI.x, sBotI.y);
        ctx.closePath();
        ctx.fill();
      });

      // Calm sidewalk stone seams (low-contrast to prevent visual strobing)
      const sideBands = 8;
      const sideStep = 1 / sideBands;
      const sideOffset = this.roadScroll % sideStep;
      ctx.strokeStyle = 'rgba(255, 206, 145, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= sideBands; i++) {
        const zLine = i * sideStep - sideOffset;
        if (zLine <= 0.01 || zLine >= 0.98) continue;
        [-1, 1].forEach((side) => {
          const pI = this.project(side * 1.55, 0, zLine);
          const pO = this.project(side * 3.6, 0, zLine);
          ctx.beginPath();
          ctx.moveTo(pI.x, pI.y);
          ctx.lineTo(pO.x, pO.y);
          ctx.stroke();
        });
      }

      const pTopL = this.project(-1.55, 0, 1.0);
      const pTopR = this.project(1.55, 0, 1.0);
      const pBotL = this.project(-1.55, 0, -0.02);
      const pBotR = this.project(1.55, 0, -0.02);

      // Paved cobblestone road base (warm twilight mauve-plum stone)
      const roadGrad = ctx.createLinearGradient(0, this.horizonY, 0, this.height);
      roadGrad.addColorStop(0, '#6a3c75');
      roadGrad.addColorStop(0.5, '#66346d');
      roadGrad.addColorStop(1, '#471e54');

      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(pTopL.x, pTopL.y);
      ctx.lineTo(pTopR.x, pTopR.y);
      ctx.lineTo(pBotR.x, pBotR.y);
      ctx.lineTo(pBotL.x, pBotL.y);
      ctx.closePath();
      ctx.fill();

      // Calm perspective cobblestone mortar courses (no high-frequency zebra strobing)
      const cobbleRows = 11;
      const rowStep = 1 / cobbleRows;
      const rowOffset = this.roadScroll % rowStep;
      const rowBaseIdx = Math.floor(this.roadScroll / rowStep);

      for (let i = 0; i <= cobbleRows; i++) {
        const zFront = i * rowStep - rowOffset;
        const zBack = zFront + rowStep;
        if (zBack <= 0 || zFront >= 1) continue;
        const czF = Math.max(0, zFront);
        const czB = Math.min(1, zBack);

        const pLF = this.project(-1.52, 0, czF);
        const pRF = this.project(1.52, 0, czF);
        const isAlt = (i + rowBaseIdx) % 2 === 0;

        if (zFront > 0.01 && zFront < 0.96) {
          ctx.strokeStyle = `rgba(34, 12, 48, ${0.14 + pLF.scale * 0.16})`;
          ctx.lineWidth = Math.max(0.8, 1.5 * pLF.scale);
          ctx.beginPath();
          ctx.moveTo(pLF.x, pLF.y);
          ctx.lineTo(pRF.x, pRF.y);
          ctx.stroke();

          // Staggered vertical cobblestone joints across the 3 lanes
          const jointShift = isAlt ? 0.24 : 0;
          for (let jl = -1.25 + jointShift; jl <= 1.35; jl += 0.48) {
            const jF = this.project(jl, 0, czF);
            const jB = this.project(jl, 0, czB);
            ctx.beginPath();
            ctx.moveTo(jF.x, jF.y);
            ctx.lineTo(jB.x, jB.y);
            ctx.stroke();
          }
        }
      }

      // Glowing warm golden curb strips (soft outer bloom + bright core)
      [-1.53, 1.53].forEach((curbLane) => {
        const top = this.project(curbLane, 0, 1.0);
        const bot = this.project(curbLane, 0, -0.02);

        ctx.strokeStyle = 'rgba(255, 196, 76, 0.34)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bot.x, bot.y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 232, 148, 0.95)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bot.x, bot.y);
        ctx.stroke();
      });

      // Glowing golden dashed lane dividers (-0.5 and +0.5) locked to world Z speed
      const dashCount = 12;
      const dashStep = 1 / dashCount;
      const dashOffset = this.roadScroll % dashStep;
      for (let i = 0; i <= dashCount; i++) {
        const zFront = i * dashStep - dashOffset;
        const zBack = zFront + dashStep * 0.48;
        if (zBack <= 0 || zFront >= 1) continue;
        const cf = Math.max(0, zFront);
        const cb = Math.min(1, zBack);

        [-0.5, 0.5].forEach((divLane) => {
          const p1 = this.project(divLane, 0, cb);
          const p2 = this.project(divLane, 0, cf);
          const alpha = 0.38 + p2.scale * 0.58;

          ctx.strokeStyle = `rgba(255, 190, 60, ${alpha * 0.38})`;
          ctx.lineWidth = Math.max(3, 11 * p2.scale);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 238, 162, ${alpha})`;
          ctx.lineWidth = Math.max(1.5, 4.4 * p2.scale);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      }
    }

    _renderEntity(ctx, e) {
      if (e.kind === 'building') {
        if (e.z >= 0.98 || e.z + 0.145 <= 0.008) return;

        // Short, clean 0% -> 100% horizon emergence (0.98 -> 0.84) so distant buildings
        // appear smoothly without creating a long ghostly semi-transparent tunnel.
        if (e.z > 0.84) {
          const t = Math.max(0, Math.min(1, (0.98 - e.z) / 0.14));
          const alpha = t * t * (3 - 2 * t);
          if (alpha <= 0.01) return;

          const sctx = this.fadeCtx;
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, this.fadeCanvas.width, this.fadeCanvas.height);
          sctx.setTransform(this.fadeScale, 0, 0, this.fadeScale, 0, 0);
          LanternRun.Render3D.drawBuilding(sctx, this._projectBound, e);

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(
            this.fadeCanvas,
            0,
            0,
            this.fadeCanvas.width,
            this.fadeCanvas.height,
            0,
            0,
            this.width,
            this.height
          );
          ctx.restore();
          return;
        }

        ctx.save();
        LanternRun.Render3D.drawBuilding(ctx, this._projectBound, e);
        ctx.restore();
        return;
      }

      const p = this.project(e.lane, e.y, e.z);
      const groundP = this.project(e.lane, 0, e.z);
      if (p.scale <= 0.05) return;

      // Short clean ease-in at horizon + soft fade-out past camera
      let fade = 1;
      if (e.z > 0.84) {
        const t = Math.max(0, Math.min(1, (0.98 - e.z) / 0.14));
        fade = t * t * (3 - 2 * t);
      } else if (e.z < 0.02) {
        fade = Math.max(0, (e.z + 0.03) / 0.05);
      }
      if (fade <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = fade;

      const sprites = LanternRun.Assets.sprites;

      if (e.kind === 'prop') {
        const spr = sprites[e.type];
        let w = 132 * p.scale;
        let h = 154 * p.scale;
        if (e.type === 'prop_palm') {
          w = 96 * p.scale;
          h = 142 * p.scale;
        } else if (e.type === 'prop_tree') {
          w = 136 * p.scale;
          h = 186 * p.scale;
        } else if (e.type === 'prop_cafe_table') {
          w = 134 * p.scale;
          h = 118 * p.scale;
        }
        ctx.fillStyle = 'rgba(16, 6, 26, 0.35)';
        ctx.beginPath();
        ctx.ellipse(groundP.x, groundP.y + 2 * p.scale, 30 * p.scale, 8 * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(p.x, p.y);
        if (e.lane > 0 && e.type !== 'prop_cafe_table') ctx.scale(-1, 1);
        ctx.drawImage(spr, -w * 0.5, -h * 0.94, w, h);
        ctx.restore();
        ctx.restore();
        return;
      }

      if (e.kind === 'lantern') {
        const bob = Math.sin(this.elapsed * 5.2 + e.z * 12) * 5 * p.scale;
        const spr = sprites.lantern;
        const w = 68 * p.scale;
        const h = 82 * p.scale;

        ctx.fillStyle = 'rgba(255, 195, 70, 0.25)';
        ctx.beginPath();
        ctx.ellipse(groundP.x, groundP.y, 18 * p.scale, 6 * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(spr, p.x - w * 0.5, p.y - h * 0.85 + bob, w, h);
        ctx.restore();
        return;
      }

      if (e.kind === 'booster') {
        const bob = Math.sin(this.elapsed * 6 + e.z * 10) * 7 * p.scale;
        const spr = sprites['booster_' + e.type];
        const size = 84 * p.scale;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(groundP.x, groundP.y, 20 * p.scale, 7 * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(spr, p.x - size * 0.5, p.y - size * 0.85 + bob, size, size);
        ctx.restore();
        return;
      }

      if (e.kind === 'obstacle') {
        ctx.fillStyle = 'rgba(12, 4, 24, 0.45)';
        ctx.beginPath();
        ctx.ellipse(groundP.x, groundP.y + 2 * p.scale, 42 * p.scale, 11 * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        LanternRun.Render3D.drawObstacle(ctx, this._projectBound, e, this.player.cameraLane);
      }

      ctx.restore();
    }

    _renderRunner(ctx) {
      // Invulnerability blink
      if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer * 16) % 2 === 1) {
        return;
      }

      const pGround = this.project(this.player.laneX, 0, CFG.PLAYER_Z);
      const pBody = this.project(this.player.laneX, this.player.y, CFG.PLAYER_Z);
      const s = pBody.scale;

      // Ground shadow shrinks smoothly with jump height
      const shadowScale = Math.max(0.45, 1 - this.player.y * 0.35);
      ctx.fillStyle = 'rgba(12, 4, 26, 0.5)';
      ctx.beginPath();
      ctx.ellipse(pGround.x, pGround.y + 4, 28 * s * shadowScale, 9 * s * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      const lean = Math.max(-0.26, Math.min(0.26, this.player.laneVel * 0.042));
      const sideHop = this.player.isJumping || this.player.isSliding ? 0 : Math.min(8 * s, Math.abs(this.player.laneVel) * 1.15 * s);
      const runBob = this.player.isJumping || this.player.isSliding ? 0 : Math.abs(Math.sin(this.player.runPhase)) * 5 * s;

      ctx.save();
      ctx.translate(pBody.x, pBody.y - runBob - sideHop);
      ctx.rotate(lean);
      ctx.scale(this.player.squashX, this.player.squashY);

      // High-jump golden aura ring
      if (this.boosters.jump > 0) {
        const jGlow = ctx.createRadialGradient(0, -36 * s, 6, 0, -36 * s, 48 * s);
        jGlow.addColorStop(0, 'rgba(255, 224, 92, 0.38)');
        jGlow.addColorStop(1, 'rgba(255, 175, 0, 0)');
        ctx.fillStyle = jGlow;
        ctx.beginPath();
        ctx.arc(0, -36 * s, 48 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      const stride = this.player.isJumping ? 0.65 : Math.sin(this.player.runPhase);
      const slideFactor = this.player.isSliding ? 0.54 : 1;

      ctx.save();
      ctx.scale(1, slideFactor);

      // Legs
      const leftLegY = -12 * s + stride * 9 * s;
      const rightLegY = -12 * s - stride * 9 * s;
      ctx.fillStyle = '#5f1930';
      drawRoundedRect(ctx, -13 * s, -28 * s, 10 * s, 26 * s + leftLegY * 0.35, 5 * s);
      ctx.fill();
      drawRoundedRect(ctx, 3 * s, -28 * s, 10 * s, 26 * s + rightLegY * 0.35, 5 * s);
      ctx.fill();

      // Boots
      ctx.fillStyle = '#3b150c';
      ctx.beginPath();
      ctx.ellipse(-8 * s, leftLegY + 6 * s, 6.5 * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(8 * s, rightLegY + 6 * s, 6.5 * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flowing arms
      ctx.fillStyle = '#fff0d6';
      drawRoundedRect(ctx, -21 * s, -54 * s - stride * 5 * s, 7 * s, 20 * s, 3.5 * s);
      ctx.fill();
      drawRoundedRect(ctx, 14 * s, -54 * s + stride * 5 * s, 7 * s, 20 * s, 3.5 * s);
      ctx.fill();

      // Tunic & crimson vest
      ctx.fillStyle = '#fff5e4';
      drawRoundedRect(ctx, -15 * s, -58 * s, 30 * s, 32 * s, 9 * s);
      ctx.fill();

      ctx.fillStyle = '#b41b39';
      drawRoundedRect(ctx, -13 * s, -57 * s, 26 * s, 27 * s, 7 * s);
      ctx.fill();

      // Golden shoulder satchel
      ctx.fillStyle = '#f5b324';
      ctx.strokeStyle = '#6c3400';
      ctx.lineWidth = 1.6 * s;
      drawRoundedRect(ctx, 8 * s, -39 * s, 12 * s, 13 * s, 3 * s);
      ctx.fill();
      ctx.stroke();

      // Head & flowing crimson scarf/headwrap
      ctx.fillStyle = '#d92649';
      ctx.beginPath();
      ctx.arc(0, -68 * s, 14.5 * s, 0, Math.PI * 2);
      ctx.fill();

      // Trailing scarf tail waving in wind & reacting smoothly to lateral turns
      const wave = Math.sin(this.elapsed * 14) * 6 * s;
      const turnWhip = -this.player.laneVel * 2.8 * s;
      ctx.fillStyle = '#c4193b';
      ctx.beginPath();
      ctx.moveTo(-6 * s, -62 * s);
      ctx.quadraticCurveTo(-24 * s + turnWhip * 0.5, -58 * s + wave, -34 * s + turnWhip, -48 * s + wave * 0.8);
      ctx.quadraticCurveTo(-22 * s + turnWhip * 0.4, -45 * s + wave * 0.4, -2 * s, -55 * s);
      ctx.closePath();
      ctx.fill();

      // Highlight rim on headwrap
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.55)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(0, -68 * s, 13 * s, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();

      ctx.restore();

      // Shield bubble aura
      if (this.boosters.shield > 0) {
        const pulse = 1 + Math.sin(this.elapsed * 7) * 0.04;
        const r = 46 * s * pulse;
        const shieldGrad = ctx.createRadialGradient(0, -40 * s, r * 0.3, 0, -40 * s, r);
        shieldGrad.addColorStop(0, 'rgba(52, 245, 197, 0.04)');
        shieldGrad.addColorStop(0.72, 'rgba(52, 245, 197, 0.22)');
        shieldGrad.addColorStop(1, 'rgba(130, 255, 228, 0.65)');
        ctx.fillStyle = shieldGrad;
        ctx.beginPath();
        ctx.arc(0, -40 * s, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(160, 255, 236, 0.88)';
        ctx.lineWidth = 2.4 * s;
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderParticles(ctx) {
      for (let i = 0; i < this.activeParticles.length; i++) {
        const p = this.activeParticles[i];
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    _renderPopups(ctx) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.activePopups.length; i++) {
        const u = this.activePopups[i];
        const alpha = Math.max(0, u.life / u.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(20, 6, 36, 0.85)';
        ctx.strokeText(u.text, u.x, u.y);
        ctx.fillStyle = u.color;
        ctx.fillText(u.text, u.x, u.y);
        ctx.restore();
      }
    }

    _renderSpeedLines(ctx) {
      ctx.save();
      ctx.strokeStyle = 'rgba(140, 240, 255, 0.25)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const xStart = this.width * (0.5 + side * (0.18 + (i * 0.04)));
        const yStart = this.horizonY + ((this.elapsed * 900 + i * 110) % (this.height * 0.5));
        ctx.beginPath();
        ctx.moveTo(xStart, yStart);
        ctx.lineTo(xStart + side * 24, yStart + 58);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  LanternRun.GameEngine = GameEngine;
})(window);
