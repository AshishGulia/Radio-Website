import type { RadioStation } from '../data/stations';

class RadioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private stepTimer: number | null = null;
  private currentStation: RadioStation | null = null;
  private isPlaying = false;
  private volume = 0.72;
  private muted = false;
  private stepIndex = 0;

  private ensureContext(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 1200;
      this.filterNode.Q.value = 1.1;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.filterNode.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
  }

  public start(station: RadioStation): void {
    this.ensureContext();
    const switching = this.isPlaying && this.currentStation?.id !== station.id;
    this.currentStation = station;
    this.isPlaying = true;

    if (this.filterNode && this.ctx) {
      this.filterNode.frequency.setTargetAtTime(
        station.sound.filterCutoff,
        this.ctx.currentTime,
        0.15
      );
    }

    if (switching) {
      this.playTuningSweep();
    }

    // Do not run synthetic oscillator chord loops over real radio/song audio streams
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public updateStation(station: RadioStation): void {
    const wasSame = this.currentStation?.id === station.id;
    this.currentStation = station;
    if (!this.isPlaying) return;

    this.ensureContext();
    if (!wasSame) {
      this.playTuningSweep();
    }
    if (this.filterNode && this.ctx) {
      this.filterNode.frequency.setTargetAtTime(
        station.sound.filterCutoff,
        this.ctx.currentTime,
        0.15
      );
    }
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) {
      return false;
    }
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  private playTuningSweep(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const duration = 0.16;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * 0.14 * env;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1400, now);
    bandpass.frequency.exponentialRampToValueAtTime(2800, now + duration);
    bandpass.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + duration);
  }

  private restartSequencer(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (!this.currentStation || !this.isPlaying) return;

    this.stepIndex = 0;
    const eighthMs = (60 / this.currentStation.sound.bpm / 2) * 1000;
    this.triggerStep();
    this.stepTimer = window.setInterval(() => {
      this.triggerStep();
    }, eighthMs);
  }

  private triggerStep(): void {
    if (!this.ctx || !this.filterNode || !this.currentStation || !this.isPlaying) {
      return;
    }

    const { chords, arpScale, waveform, grooveStyle } = this.currentStation.sound;
    const now = this.ctx.currentTime;
    const barStep = this.stepIndex % 8;
    const chordIdx = Math.floor(this.stepIndex / 8) % chords.length;
    const chord = chords[chordIdx];

    // Warm polyphonic pad / electric chord on beat 0 (and syncopated stab for bossa/dub)
    const shouldPlayChord =
      barStep === 0 ||
      (grooveStyle === 'bossa' && (barStep === 3 || barStep === 6)) ||
      (grooveStyle === 'dub' && barStep === 4) ||
      (grooveStyle === 'jazz' && barStep === 5);

    if (shouldPlayChord) {
      const dur = grooveStyle === 'ambient' ? 1.9 : 0.75;
      const level = barStep === 0 ? 0.085 : 0.055;
      chord.forEach((freq, idx) => {
        this.playTone(freq, now + idx * 0.014, dur, waveform, level);
      });
    }

    // Sub bass anchor
    if (barStep === 0 || (grooveStyle !== 'ambient' && barStep === 4)) {
      const bassFreq = chord[0] * 0.5;
      this.playTone(bassFreq, now, 0.45, 'sine', 0.16);
    }

    // Melodic shimmer note
    if (barStep % 2 === 0 || grooveStyle === 'jazz') {
      if ((this.stepIndex + chordIdx) % 3 !== 0) {
        const note = arpScale[(this.stepIndex * 2 + chordIdx) % arpScale.length];
        this.playTone(note, now, 0.34, 'sine', 0.04);
      }
    }

    // Gentle brushed percussive pulse
    if (grooveStyle !== 'ambient' && (barStep === 2 || barStep === 6)) {
      this.playSoftHat(now);
    }

    this.stepIndex += 1;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ): void {
    if (!this.ctx || !this.filterNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filterNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playSoftHat(startTime: number): void {
    if (!this.ctx || !this.filterNode) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3800;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.filterNode);
    src.start(startTime);
  }

  private crackleTimer: number | null = null;

  public setVinylCrackle(enabled: boolean): void {
    if (enabled) {
      this.ensureContext();
      if (this.crackleTimer === null && this.ctx) {
        this.crackleTimer = window.setInterval(() => {
          if (!this.isPlaying || !this.ctx || !this.masterGain) return;
          if (Math.random() < 0.45) {
            const now = this.ctx.currentTime;
            const buffer = this.ctx.createBuffer(1, 240, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < 240; i++) {
              data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.04 ? 0.85 : 0.04);
            }
            const src = this.ctx.createBufferSource();
            src.buffer = buffer;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.018, now);
            src.connect(gain);
            if (this.filterNode) {
              gain.connect(this.filterNode);
            } else {
              gain.connect(this.masterGain);
            }
            src.start(now);
          }
        }, 110);
      }
    } else {
      if (this.crackleTimer !== null) {
        window.clearInterval(this.crackleTimer);
        this.crackleTimer = null;
      }
    }
  }
}

export const radioEngine = new RadioAudioEngine();
