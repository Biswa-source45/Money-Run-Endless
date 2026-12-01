(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});
  const CFG = LanternRun.CONFIG;

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function loadSave() {
    try {
      const raw = global.localStorage.getItem(CFG.STORAGE_KEY);
      if (!raw) return { bestScore: 0, bestLanterns: 0, muted: false };
      const parsed = JSON.parse(raw);
      return {
        bestScore: Number(parsed.bestScore) || 0,
        bestLanterns: Number(parsed.bestLanterns) || 0,
        muted: Boolean(parsed.muted)
      };
    } catch (_) {
      return { bestScore: 0, bestLanterns: 0, muted: false };
    }
  }

  function writeSave(save) {
    try {
      global.localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify(save));
    } catch (_) {
      // Ignore storage quota / privacy mode restrictions
    }
  }

  function pulseClass(el, className, durationMs = 260) {
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    if (durationMs > 0) {
      global.setTimeout(() => el.classList.remove(className), durationMs);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const stageEl = document.getElementById('game-stage');
    const canvas = document.getElementById('game-canvas');
    const screenFx = document.getElementById('screen-fx');
    const hudEl = document.getElementById('hud');
    const swipeHint = document.getElementById('swipe-hint');

    // HUD elements
    const hudLanterns = document.getElementById('hud-lanterns');
    const hudScore = document.getElementById('hud-score');
    const hudTime = document.getElementById('hud-time');
    const pillLanterns = document.getElementById('pill-lanterns');
    const pillScore = document.getElementById('pill-score');
    const livesPill = document.getElementById('lives-pill');
    const heartEls = Array.from(livesPill.querySelectorAll('.heart'));
    const boosterBar = document.getElementById('booster-bar');

    // Overlays & buttons
    const overlayStart = document.getElementById('overlay-start');
    const overlayPause = document.getElementById('overlay-pause');
    const overlayGameOver = document.getElementById('overlay-gameover');

    const startBestScore = document.getElementById('start-best-score');
    const startBestLanterns = document.getElementById('start-best-lanterns');
    const finalScore = document.getElementById('final-score');
    const finalLanterns = document.getElementById('final-lanterns');
    const finalTime = document.getElementById('final-time');
    const finalBest = document.getElementById('final-best');
    const newRecordBadge = document.getElementById('new-record-badge');

    const btnStart = document.getElementById('btn-start');
    const btnPause = document.getElementById('btn-pause');
    const btnSound = document.getElementById('btn-sound');
    const iconSoundOn = document.getElementById('icon-sound-on');
    const iconSoundOff = document.getElementById('icon-sound-off');
    const btnResume = document.getElementById('btn-resume');
    const btnRestartPause = document.getElementById('btn-restart-pause');
    const btnRetry = document.getElementById('btn-retry');
    const btnMenu = document.getElementById('btn-menu');

    const save = loadSave();
    LanternRun.Audio.setMuted(save.muted);

    let hintDismissed = false;
    let hintTimeout = null;
    const lastHud = {
      score: -1,
      lanterns: -1,
      time: '',
      lives: -1
    };
    const boosterPills = {};

    function syncSoundIcon() {
      iconSoundOn.classList.toggle('hidden', save.muted);
      iconSoundOff.classList.toggle('hidden', !save.muted);
    }

    function syncStartStats() {
      startBestScore.textContent = save.bestScore.toLocaleString();
      startBestLanterns.textContent = save.bestLanterns.toLocaleString();
    }

    function showOverlay(target) {
      [overlayStart, overlayPause, overlayGameOver].forEach((ov) => {
        const active = ov === target;
        ov.classList.toggle('active', active);
        ov.setAttribute('aria-hidden', String(!active));
      });
    }

    function hideHint() {
      if (hintDismissed) return;
      hintDismissed = true;
      swipeHint.classList.add('fade-out');
      global.setTimeout(() => swipeHint.classList.add('hidden'), 460);
    }

    function showHint() {
      hintDismissed = false;
      swipeHint.classList.remove('hidden', 'fade-out');
      if (hintTimeout) global.clearTimeout(hintTimeout);
      hintTimeout = global.setTimeout(hideHint, 6500);
    }

    function updateBoosterHud(boosters) {
      const types = ['jump', 'speed', 'shield'];
      for (let i = 0; i < types.length; i++) {
        const t = types[i];
        const remaining = boosters[t];
        let pill = boosterPills[t];

        if (remaining > 0) {
          const cfg = CFG.BOOSTERS[t];
          if (!pill) {
            pill = document.createElement('div');
            pill.className = 'booster-pill';
            pill.dataset.type = t;

            const label = document.createElement('span');
            label.textContent = cfg.label;
            const bar = document.createElement('div');
            bar.className = 'booster-progress';

            pill.appendChild(label);
            pill.appendChild(bar);
            boosterBar.appendChild(pill);
            boosterPills[t] = pill;
          }
          const pct = Math.max(0, Math.min(100, (remaining / cfg.duration) * 100));
          pill.lastChild.style.width = pct.toFixed(1) + '%';
        } else if (pill) {
          pill.remove();
          delete boosterPills[t];
        }
      }

      if (!screenFx.classList.contains('fx-hit') && !screenFx.classList.contains('fx-shield')) {
        screenFx.classList.toggle('fx-speed', boosters.speed > 0);
      }
    }

    const engine = new LanternRun.GameEngine(canvas, {
      onLantern() {
        pulseClass(pillLanterns, 'bump', 220);
        pulseClass(pillScore, 'bump', 220);
      },

      onHit() {
        pulseClass(livesPill, 'shake', 360);
        screenFx.classList.remove('fx-speed', 'fx-shield');
        pulseClass(screenFx, 'fx-hit', 300);
      },

      onShieldSave() {
        screenFx.classList.remove('fx-speed', 'fx-hit');
        pulseClass(screenFx, 'fx-shield', 320);
      },

      onHudUpdate({ score, lanterns, elapsed, lives, boosters, force }) {
        if (force || score !== lastHud.score) {
          lastHud.score = score;
          hudScore.textContent = score.toLocaleString();
        }
        if (force || lanterns !== lastHud.lanterns) {
          lastHud.lanterns = lanterns;
          hudLanterns.textContent = lanterns.toLocaleString();
        }
        const timeStr = formatTime(elapsed);
        if (force || timeStr !== lastHud.time) {
          lastHud.time = timeStr;
          hudTime.textContent = timeStr;
        }
        if (force || lives !== lastHud.lives) {
          lastHud.lives = lives;
          heartEls.forEach((h, idx) => {
            const alive = idx < lives;
            h.classList.toggle('active', alive);
            h.classList.toggle('lost', !alive);
          });
        }
        updateBoosterHud(boosters);
      },

      onGameOver({ score, lanterns, elapsed }) {
        let isNewRecord = false;
        if (score > save.bestScore) {
          save.bestScore = score;
          isNewRecord = true;
        }
        if (lanterns > save.bestLanterns) {
          save.bestLanterns = lanterns;
        }
        writeSave(save);

        finalScore.textContent = score.toLocaleString();
        finalLanterns.textContent = lanterns.toLocaleString();
        finalTime.textContent = formatTime(elapsed);
        finalBest.textContent = save.bestScore.toLocaleString();
        newRecordBadge.classList.toggle('hidden', !isNewRecord);

        screenFx.classList.remove('fx-speed');
        showOverlay(overlayGameOver);
      }
    });

    function startRun() {
      LanternRun.Audio.unlock();
      showOverlay(null);
      hudEl.classList.remove('hidden');
      showHint();
      engine.startGame();
    }

    function pauseRun() {
      if (engine.state !== 'PLAYING') return;
      engine.pauseGame();
      showOverlay(overlayPause);
    }

    function resumeRun() {
      if (engine.state !== 'PAUSED') return;
      LanternRun.Audio.unlock();
      showOverlay(null);
      engine.resumeGame();
    }

    function openMenu() {
      syncStartStats();
      hudEl.classList.add('hidden');
      swipeHint.classList.add('hidden');
      showOverlay(overlayStart);
      engine.returnToMenu();
    }

    // Input wiring
    new LanternRun.InputController(stageEl, (action) => {
      if (action === 'pause') {
        if (engine.state === 'PLAYING') pauseRun();
        else if (engine.state === 'PAUSED') resumeRun();
        return;
      }

      if (engine.state === 'PLAYING') {
        LanternRun.Audio.unlock();
        hideHint();
        engine.handleAction(action);
      }
    });

    btnStart.addEventListener('click', startRun);
    btnRetry.addEventListener('click', startRun);
    btnRestartPause.addEventListener('click', startRun);
    btnPause.addEventListener('click', pauseRun);
    btnResume.addEventListener('click', resumeRun);
    btnMenu.addEventListener('click', openMenu);

    btnSound.addEventListener('click', () => {
      save.muted = !save.muted;
      LanternRun.Audio.setMuted(save.muted);
      if (!save.muted) LanternRun.Audio.unlock();
      syncSoundIcon();
      writeSave(save);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && engine.state === 'PLAYING') {
        pauseRun();
      }
    });

    global.addEventListener('resize', () => engine.resize());
    if (global.ResizeObserver) {
      new ResizeObserver(() => engine.resize()).observe(stageEl);
    }

    syncSoundIcon();
    syncStartStats();
    engine.startLoop();
  });
})(window);
