(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  class InputController {
    constructor(targetEl, onAction) {
      this.targetEl = targetEl;
      this.onAction = onAction;
      this.threshold = LanternRun.CONFIG.SWIPE_THRESHOLD_PX;

      this.activeTouchId = null;
      this.startX = 0;
      this.startY = 0;
      this.gestureConsumed = false;

      this._bindEvents();
    }

    _emit(action) {
      if (this.onAction) {
        this.onAction(action);
      }
    }

    _evaluateSwipe(x, y) {
      if (this.gestureConsumed) return;
      const dx = x - this.startX;
      const dy = y - this.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (absX < this.threshold && absY < this.threshold) return;

      this.gestureConsumed = true;
      if (absX > absY) {
        this._emit(dx > 0 ? 'right' : 'left');
      } else {
        this._emit(dy < 0 ? 'up' : 'down');
      }
    }

    _bindEvents() {
      // Touch events with passive: false prevent Safari/Android scroll & back-swipe lag
      this.targetEl.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 0) return;
          if (e.target && e.target.closest('button')) return;
          const t = e.changedTouches[0];
          this.activeTouchId = t.identifier;
          this.startX = t.clientX;
          this.startY = t.clientY;
          this.gestureConsumed = false;
        },
        { passive: true }
      );

      this.targetEl.addEventListener(
        'touchmove',
        (e) => {
          if (this.activeTouchId === null) return;
          e.preventDefault();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === this.activeTouchId) {
              this._evaluateSwipe(t.clientX, t.clientY);
              break;
            }
          }
        },
        { passive: false }
      );

      const clearTouch = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === this.activeTouchId) {
            this.activeTouchId = null;
            this.gestureConsumed = false;
            break;
          }
        }
      };
      this.targetEl.addEventListener('touchend', clearTouch, { passive: true });
      this.targetEl.addEventListener('touchcancel', clearTouch, { passive: true });

      // Mouse / stylus drag support on desktop without double-firing touch
      let mouseDown = false;
      this.targetEl.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (e.target && e.target.closest('button')) return;
        mouseDown = true;
        this.startX = e.clientX;
        this.startY = e.clientY;
        this.gestureConsumed = false;
      });

      global.addEventListener('mousemove', (e) => {
        if (!mouseDown) return;
        this._evaluateSwipe(e.clientX, e.clientY);
      });

      global.addEventListener('mouseup', () => {
        mouseDown = false;
        this.gestureConsumed = false;
      });

      // Keyboard controls
      global.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        switch (e.code) {
          case 'ArrowLeft':
          case 'KeyA':
            e.preventDefault();
            this._emit('left');
            break;
          case 'ArrowRight':
          case 'KeyD':
            e.preventDefault();
            this._emit('right');
            break;
          case 'ArrowUp':
          case 'KeyW':
          case 'Space':
            e.preventDefault();
            this._emit('up');
            break;
          case 'ArrowDown':
          case 'KeyS':
            e.preventDefault();
            this._emit('down');
            break;
          case 'KeyP':
          case 'Escape':
            e.preventDefault();
            this._emit('pause');
            break;
          default:
            break;
        }
      });
    }
  }

  LanternRun.InputController = InputController;
})(window);
