(function (global) {
  'use strict';

  const LanternRun = (global.LanternRun = global.LanternRun || {});

  class SoundSynth {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    playTone({ freq = 440, endFreq = freq, duration = 0.12, type = 'sine', gain = 0.12, delay = 0 }) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(env);
      env.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playLantern(streak = 0) {
      const pitchBoost = Math.min(streak * 28, 220);
      this.playTone({ freq: 660 + pitchBoost, endFreq: 990 + pitchBoost, duration: 0.11, type: 'triangle', gain: 0.1 });
      this.playTone({ freq: 990 + pitchBoost, endFreq: 1320 + pitchBoost, duration: 0.12, type: 'sine', gain: 0.06, delay: 0.03 });
    }

    playSwipe() {
      this.playTone({ freq: 240, endFreq: 390, duration: 0.075, type: 'sine', gain: 0.06 });
    }

    playJump(high = false) {
      this.playTone({
        freq: high ? 320 : 250,
        endFreq: high ? 780 : 540,
        duration: high ? 0.19 : 0.14,
        type: 'triangle',
        gain: 0.1
      });
    }

    playSlide() {
      this.playTone({ freq: 340, endFreq: 140, duration: 0.12, type: 'sine', gain: 0.08 });
    }

    playBooster() {
      this.playTone({ freq: 523.25, duration: 0.11, type: 'triangle', gain: 0.11, delay: 0 });
      this.playTone({ freq: 659.25, duration: 0.11, type: 'triangle', gain: 0.11, delay: 0.07 });
      this.playTone({ freq: 783.99, duration: 0.18, type: 'sine', gain: 0.12, delay: 0.14 });
    }

    playShieldBreak() {
      this.playTone({ freq: 720, endFreq: 210, duration: 0.22, type: 'sawtooth', gain: 0.09 });
    }

    playSmash() {
      this.playTone({ freq: 180, endFreq: 65, duration: 0.14, type: 'square', gain: 0.09 });
    }

    playHit() {
      this.playTone({ freq: 170, endFreq: 52, duration: 0.26, type: 'sawtooth', gain: 0.14 });
      this.playTone({ freq: 110, endFreq: 42, duration: 0.24, type: 'triangle', gain: 0.12, delay: 0.03 });
    }

    playGameOver() {
      this.playTone({ freq: 392, endFreq: 311, duration: 0.2, type: 'triangle', gain: 0.11, delay: 0 });
      this.playTone({ freq: 311, endFreq: 233, duration: 0.34, type: 'triangle', gain: 0.11, delay: 0.18 });
    }
  }

  LanternRun.Audio = new SoundSynth();
})(window);
