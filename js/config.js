(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  LanternRun.CONFIG = {
    MAX_LIVES: 3,
    HIT_INVINCIBLE_SEC: 1.45,
    SWIPE_THRESHOLD_PX: 22,
    INPUT_BUFFER_SEC: 0.14,

    // World & 2.5D projection tuning (world depth z: 1.0 = horizon, 0.0 = camera)
    PLAYER_Z: 0.13,
    HORIZON_RATIO: 0.34,
    GROUND_RATIO: 0.90,
    FOV_SCALE: 0.24,
    LANE_WORLD_STEP: 0.31,

    // Forward speed (z-units per second)
    BASE_SPEED: 0.56,
    MAX_BONUS_SPEED: 0.44,
    SPEED_ACCEL_PER_SEC: 0.0055,
    SPEED_BOOSTER_MULT: 1.62,

    // Player movement & vertical physics (y in normalized obstacle-height units)
    LANE_LERP_SPEED: 16,
    GRAVITY: 15.2,
    JUMP_VELOCITY: 5.55,
    HIGH_JUMP_VELOCITY: 7.55,
    SLIDE_DURATION_SEC: 0.62,
    BARRIER_CLEAR_Y: 0.62,
    CRATE_CLEAR_Y: 1.18,

    // Collision thresholds
    HIT_DEPTH_WINDOW: 0.048,
    COLLECT_DEPTH_WINDOW: 0.068,
    LANE_HIT_TOLERANCE: 0.44,
    LANE_COLLECT_TOLERANCE: 0.56,
    LANTERN_MAGNET_RANGE_Z: 0.22,

    // Scoring
    SCORE_PER_SECOND: 18,
    LANTERN_POINTS: 50,
    SMASH_POINTS: 100,

    // Booster durations (seconds)
    BOOSTERS: {
      jump: { label: 'High Jump', duration: 8.5, color: '#ffd54f' },
      speed: { label: 'Speed Run 2×', duration: 6.0, color: '#38e2ff' },
      shield: { label: 'Shield Run', duration: 10.0, color: '#34f5c5' }
    },

    STORAGE_KEY: 'lantern_run_save_v1'
  };
})(window);
