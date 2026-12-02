(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  const LANES = [-1, 0, 1];
  const BOOSTER_TYPES = ['jump', 'speed', 'shield'];

  class PatternSpawner {
    constructor(engine) {
      this.engine = engine;
      this.reset();
    }

    reset() {
      this.waveTimer = 0.75;
      this.propTimer = 0.05;
      this.buildingTimer = 0.04;
      this.boosterTimer = 8.5;
      this.boosterBag = [];
      this.lastSafeLane = 0;
      this.lastLeftBldg = '';
      this.lastRightBldg = '';
    }

    _nextBoosterType() {
      if (this.boosterBag.length === 0) {
        this.boosterBag = [...BOOSTER_TYPES];
        for (let i = this.boosterBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.boosterBag[i], this.boosterBag[j]] = [this.boosterBag[j], this.boosterBag[i]];
        }
      }
      return this.boosterBag.pop();
    }

    update(dt, speed, elapsed) {
      this.waveTimer -= dt * (speed / LanternRun.CONFIG.BASE_SPEED);
      if (this.waveTimer <= 0) {
        this._spawnWave(elapsed);
        const minGap = Math.max(0.76, 1.24 - elapsed * 0.0045);
        this.waveTimer = minGap + Math.random() * 0.34;
      }

      this.propTimer -= dt * (speed / LanternRun.CONFIG.BASE_SPEED);
      if (this.propTimer <= 0) {
        this._spawnSideProps();
        this.propTimer = 0.30 + Math.random() * 0.14;
      }

      this.buildingTimer -= dt * (speed / LanternRun.CONFIG.BASE_SPEED);
      if (this.buildingTimer <= 0) {
        this._spawnCityBuildings();
        this.buildingTimer = 0.27;
      }

      this.boosterTimer -= dt;
      if (this.boosterTimer <= 0) {
        // Wait briefly if an obstacle wave is about to spawn so boosters sit cleanly between waves
        if (this.waveTimer < 0.28) {
          this.boosterTimer = 0.2;
        } else {
          this._spawnBooster();
          this.boosterTimer = 11.5 + Math.random() * 5.0;
        }
      }
    }

    _pickDistinctBuilding(excludeA, excludeB) {
      const pool = LanternRun.Assets.buildingTypes;
      const choices = pool.filter((b) => b !== excludeA && b !== excludeB);
      return choices[Math.floor(Math.random() * choices.length)];
    }

    _spawnCityBuildings() {
      const leftB = this._pickDistinctBuilding(this.lastLeftBldg, '');
      const rightB = this._pickDistinctBuilding(this.lastRightBldg, leftB);
      this.lastLeftBldg = leftB;
      this.lastRightBldg = rightB;

      this.engine.spawnEntity({ kind: 'building', type: leftB, lane: -2.95, y: 0, z: 1.07 });
      this.engine.spawnEntity({ kind: 'building', type: rightB, lane: 2.95, y: 0, z: 1.09 });

      if (this.engine.width >= 560) {
        const farL = this._pickDistinctBuilding(leftB, rightB);
        const farR = this._pickDistinctBuilding(rightB, farL);
        this.engine.spawnEntity({ kind: 'building', type: farL, lane: -4.45, y: 0, z: 1.10 });
        this.engine.spawnEntity({ kind: 'building', type: farR, lane: 4.45, y: 0, z: 1.11 });
      }
    }

    _spawnSideProps() {
      const propTypes = ['prop_stall', 'prop_cart', 'prop_lamp', 'prop_palm'];
      const leftType = propTypes[Math.floor(Math.random() * propTypes.length)];
      const rightType = propTypes[Math.floor(Math.random() * propTypes.length)];
      this.engine.spawnEntity({ kind: 'prop', type: leftType, lane: -2.05, y: 0, z: 1.05 });
      this.engine.spawnEntity({ kind: 'prop', type: rightType, lane: 2.05, y: 0, z: 1.05 });
    }

    _spawnBooster() {
      const type = this._nextBoosterType();
      const lane = LANES[Math.floor(Math.random() * LANES.length)];
      this.engine.spawnEntity({
        kind: 'booster',
        type,
        lane,
        y: 0.25,
        z: 1.04
      });
    }

    _spawnWave(elapsed) {
      const difficulty = Math.min(1, elapsed / 75);
      const safeLane = LANES[Math.floor(Math.random() * LANES.length)];
      this.lastSafeLane = safeLane;

      const otherLanes = LANES.filter((l) => l !== safeLane);
      const obstaclePool = ['barrier', 'crates', 'banner'];

      // Decide 1 or 2 obstacles (always leaving at least 1 completely clear lane)
      const twoObstacles = Math.random() < 0.32 + difficulty * 0.36;
      const obsLanes = twoObstacles ? otherLanes : [otherLanes[Math.floor(Math.random() * otherLanes.length)]];

      for (let i = 0; i < obsLanes.length; i++) {
        const obsType = obstaclePool[Math.floor(Math.random() * obstaclePool.length)];
        this.engine.spawnEntity({
          kind: 'obstacle',
          type: obsType,
          lane: obsLanes[i],
          y: 0,
          z: 1.02
        });

        // Rewarding jump arc of lanterns over low barriers
        if (obsType === 'barrier' && Math.random() < 0.65) {
          const arcOffsets = [-0.08, -0.04, 0, 0.04, 0.08];
          const arcHeights = [0.22, 0.56, 0.78, 0.56, 0.22];
          for (let k = 0; k < arcOffsets.length; k++) {
            this.engine.spawnEntity({
              kind: 'lantern',
              type: 'lantern',
              lane: obsLanes[i],
              y: arcHeights[k],
              z: 1.02 + arcOffsets[k]
            });
          }
        }
      }

      // Line of lanterns along the safe lane
      if (Math.random() < 0.85) {
        const count = 3 + Math.floor(Math.random() * 3);
        const startZ = 0.94;
        for (let i = 0; i < count; i++) {
          this.engine.spawnEntity({
            kind: 'lantern',
            type: 'lantern',
            lane: safeLane,
            y: 0.16,
            z: startZ + i * 0.068
          });
        }
      }
    }
  }

  LanternRun.PatternSpawner = PatternSpawner;
})(window);
