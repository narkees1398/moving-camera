export class AudioManager {
  constructor(settings = {}) {
    this.ctx = null;
    this.volume = settings.masterVolume !== undefined ? settings.masterVolume : 0.7;
    this.enabled = settings.sfxEnabled !== undefined ? settings.sfxEnabled : true;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.12, type = 'sine', slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(0.15 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playJump() { this.playTone(260, 0.14, 'triangle', 520); }
  playShift() { this.playTone(180, 0.25, 'sawtooth', 420); }
  playCollect() { this.playTone(580, 0.12, 'sine', 880); }
  playDeath() { this.playTone(220, 0.28, 'sawtooth', 70); }
  playWin() {
    this.playTone(440, 0.14, 'triangle', 660);
    setTimeout(() => this.playTone(660, 0.22, 'triangle', 880), 120);
  }
}
