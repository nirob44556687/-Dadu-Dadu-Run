// Procedural Web Audio API synthesizer for Dadu Dadi Run (zero external audio files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private stepIndex = 0;
  private coinStreak = 0;
  private lastCoinTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setSettings(music: boolean, sfx: boolean): void {
    this.musicEnabled = music;
    this.sfxEnabled = sfx;
    if (!music) {
      this.stopMusic();
    } else if (this.musicPlaying) {
      this.startMusicLoop();
    }
  }

  public startMusic(): void {
    this.musicPlaying = true;
    if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public pauseMusic(): void {
    this.stopMusic();
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Playful upbeat chase bassline + melody (Bouncy Indian-street-chase pentatonic groove)
    const melodyNotes = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33];
    const bassNotes = [130.81, 130.81, 196.0, 130.81, 174.61, 174.61, 196.0, 146.83];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.musicPlaying) return;
      const c = this.ensureContext();
      if (!c || c.state !== 'running') return;

      const now = c.currentTime;
      const idx = this.stepIndex % melodyNotes.length;
      this.stepIndex++;

      // Bass pulse
      const bassOsc = c.createOscillator();
      const bassGain = c.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassNotes[idx], now);
      bassGain.gain.setValueAtTime(0.06, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      bassOsc.connect(bassGain);
      bassGain.connect(c.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.18);

      // Lead plucky bounce on alternating steps
      if (idx % 2 === 0 || idx === 5) {
        const leadOsc = c.createOscillator();
        const leadGain = c.createGain();
        leadOsc.type = 'sine';
        leadOsc.frequency.setValueAtTime(melodyNotes[idx], now);
        leadGain.gain.setValueAtTime(0.045, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        leadOsc.connect(leadGain);
        leadGain.connect(c.destination);
        leadOsc.start(now);
        leadOsc.stop(now + 0.15);
      }

      // Light shaker tick
      if (idx % 2 === 1) {
        const hiOsc = c.createOscillator();
        const hiGain = c.createGain();
        hiOsc.type = 'square';
        hiOsc.frequency.setValueAtTime(1400, now);
        hiGain.gain.setValueAtTime(0.008, now);
        hiGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        hiOsc.connect(hiGain);
        hiGain.connect(c.destination);
        hiOsc.start(now);
        hiOsc.stop(now + 0.035);
      }
    }, 185);
  }

  public playFootstep(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playLaneSwitch(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.07);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playJump(isSuper = false): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSuper ? 320 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(isSuper ? 880 : 620, now + 0.18);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playSlide(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playCoin(isBag = false): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (now - this.lastCoinTime < 0.7) {
      this.coinStreak = Math.min(8, this.coinStreak + 1);
    } else {
      this.coinStreak = 0;
    }
    this.lastCoinTime = now;

    const baseFreq = isBag ? 660 : 880 + this.coinStreak * 55;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isBag ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.setValueAtTime(baseFreq * 1.33, now + 0.05);
    gain.gain.setValueAtTime(isBag ? 0.16 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isBag ? 0.25 : 0.14));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isBag ? 0.26 : 0.15));
  }

  public playPowerUp(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  public playShieldBreak(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playCrash(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Cartoon thud + comic descending whistle
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sawtooth';
    thud.frequency.setValueAtTime(160, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.32);
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.35);

    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(740, now + 0.12);
    whistle.frequency.exponentialRampToValueAtTime(220, now + 0.55);
    wGain.gain.setValueAtTime(0.11, now + 0.12);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.57);
    whistle.connect(wGain);
    wGain.connect(ctx.destination);
    whistle.start(now + 0.12);
    whistle.stop(now + 0.58);
  }

  public playButtonClick(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }
}

export const soundEngine = new SoundEngine();
