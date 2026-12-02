// Emberfall — Lantern Keeper: all sound, synthesized live with WebAudio.
// One file, one job: tiny bleeps and chimes, no audio files, no network.

export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  // AudioContext needs a user gesture; call from the first key/click handler.
  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, slideTo, delay = 0, vol = 1) {
    if (!this.context || this.muted) return;
    try {
      const t0 = this.context.currentTime + delay;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.9 * vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish; a failed beep must never break the game.
    }
  }

  catchEmber(combo) {
    const step = Math.min(combo, 12);
    this.tone(520 + step * 28, 0.12, 'sine', 780 + step * 28);
  }

  catchSunshard() {
    this.tone(660, 0.1, 'triangle', 990);
    this.tone(990, 0.12, 'triangle', 1320, 0.07);
    this.tone(1320, 0.18, 'triangle', 1760, 0.14);
  }

  catchFrost() {
    this.tone(880, 0.22, 'sine', 440);
    this.tone(1174, 0.22, 'sine', 587, 0.05, 0.6);
  }

  catchHeart() {
    this.tone(523, 0.12, 'triangle');
    this.tone(659, 0.12, 'triangle', undefined, 0.09);
    this.tone(784, 0.2, 'triangle', undefined, 0.18);
  }

  hitCinder() {
    this.tone(160, 0.3, 'sawtooth', 55, 0, 1);
    this.tone(90, 0.35, 'square', 40, 0.02, 0.7);
  }

  waveClear() {
    this.tone(523, 0.12, 'triangle');
    this.tone(659, 0.12, 'triangle', undefined, 0.1);
    this.tone(784, 0.12, 'triangle', undefined, 0.2);
    this.tone(1046, 0.26, 'triangle', undefined, 0.3);
  }

  gameOver() {
    this.tone(392, 0.25, 'triangle', 370);
    this.tone(311, 0.25, 'triangle', 294, 0.22);
    this.tone(233, 0.5, 'triangle', 196, 0.44);
  }

  start() {
    this.tone(392, 0.1, 'triangle');
    this.tone(523, 0.1, 'triangle', undefined, 0.08);
    this.tone(659, 0.18, 'triangle', undefined, 0.16);
  }
}
