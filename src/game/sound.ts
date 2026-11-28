class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  public playClick(): void {
    this.playTone(680, 0.045, 'square', 0.06, 0);
  }

  public playTurn(): void {
    this.playTone(260, 0.028, 'triangle', 0.045, 0);
  }

  public playEat(): void {
    this.playTone(587.33, 0.06, 'square', 0.08, 0);
    this.playTone(880, 0.09, 'square', 0.08, 0.055);
  }

  public playPause(): void {
    this.playTone(523.25, 0.06, 'square', 0.065, 0);
    this.playTone(392.0, 0.09, 'square', 0.065, 0.065);
  }

  public playResume(): void {
    this.playTone(392.0, 0.06, 'square', 0.065, 0);
    this.playTone(523.25, 0.09, 'square', 0.065, 0.065);
  }

  public playStart(): void {
    this.playTone(440, 0.06, 'square', 0.07, 0);
    this.playTone(554.37, 0.06, 'square', 0.07, 0.06);
    this.playTone(659.25, 0.1, 'square', 0.07, 0.12);
  }

  public playGameOver(): void {
    this.playTone(392.0, 0.1, 'square', 0.09, 0);
    this.playTone(349.23, 0.1, 'square', 0.09, 0.11);
    this.playTone(311.13, 0.11, 'square', 0.09, 0.22);
    this.playTone(220.0, 0.24, 'square', 0.09, 0.34);
  }
}

export const soundEngine = new RetroSoundEngine();
