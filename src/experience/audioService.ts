import type { AmbientProfile } from '@/content/schemas';

/**
 * Servicio centralizado de audio y audioguía.
 * - Ambiente sonoro sutil generado mediante Web Audio API (sin archivos ficticios,
 *   funciona 100 % offline y respeta la política de cero reproducción automática).
 * - Audioguía en español mediante Web Speech API (rotulada como voz sintética,
 *   con transcripción siempre visible y prevención de narraciones simultáneas).
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private currentProfile: AmbientProfile | null = null;
  private muted = true;
  private volume = 0.7;
  private speaking = false;
  private listeners = new Set<() => void>();

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public setMutedAndVolume(muted: boolean, volume: number): void {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, volume));
    if (muted) {
      this.stopNarration();
      this.fadeMaster(0, 0.25);
    } else if (this.currentProfile) {
      this.ensureAmbient(this.currentProfile);
      const target = this.speaking ? this.volume * 0.06 : this.volume * 0.16;
      this.fadeMaster(target, 0.5);
    }
  }

  public setAmbientProfile(profile: AmbientProfile | null): void {
    this.currentProfile = profile;
    if (!profile) {
      this.fadeMaster(0, 0.35);
      return;
    }
    if (!this.muted) {
      this.ensureAmbient(profile);
    }
  }

  private ensureAmbient(profile: AmbientProfile): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    // Reconstruir filtro suavemente si no existe la fuente
    if (!this.noiseSource && this.masterGain) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i] ?? 0;
        data[i] = (data[i] ?? 0) * 2.4;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(this.masterGain);
      source.start();
      lfo.start();

      this.noiseSource = source;
      this.filterNode = filter;
      this.lfo = lfo;
      this.lfoGain = lfoGain;
    }

    if (this.filterNode && this.lfo && this.lfoGain && this.ctx) {
      const now = this.ctx.currentTime;
      const cfg: Record<
        AmbientProfile,
        { freq: number; lfoHz: number; lfoDepth: number }
      > = {
        waves: { freq: 380, lfoHz: 0.11, lfoDepth: 220 },
        wind: { freq: 520, lfoHz: 0.16, lfoDepth: 260 },
        nature: { freq: 640, lfoHz: 0.22, lfoDepth: 160 },
        andean: { freq: 460, lfoHz: 0.14, lfoDepth: 240 },
        urban: { freq: 290, lfoHz: 0.08, lfoDepth: 70 },
      };
      const c = cfg[profile];
      this.filterNode.frequency.setTargetAtTime(c.freq, now, 0.4);
      this.lfo.frequency.setTargetAtTime(c.lfoHz, now, 0.4);
      this.lfoGain.gain.setTargetAtTime(c.lfoDepth, now, 0.4);
      const target = this.speaking ? this.volume * 0.05 : this.volume * 0.16;
      this.fadeMaster(target, 0.6);
    }
  }

  private fadeMaster(target: number, durationSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, durationSec / 3);
  }

  public speak(text: string): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    this.stopNarration();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-MX';
    utterance.rate = 0.96;
    utterance.volume = this.muted ? 0.8 : this.volume;

    const voices = window.speechSynthesis.getVoices();
    const esVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es-mx')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es'));
    if (esVoice) utterance.voice = esVoice;

    utterance.onstart = () => {
      this.speaking = true;
      if (!this.muted) this.fadeMaster(this.volume * 0.05, 0.3);
      this.emit();
    };
    utterance.onend = () => {
      this.speaking = false;
      if (!this.muted && this.currentProfile) {
        this.fadeMaster(this.volume * 0.16, 0.4);
      }
      this.emit();
    };
    utterance.onerror = () => {
      this.speaking = false;
      this.emit();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }

  public stopNarration(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.speaking) {
      this.speaking = false;
      if (!this.muted && this.currentProfile) {
        this.fadeMaster(this.volume * 0.16, 0.35);
      }
      this.emit();
    }
  }

  public stopAll(): void {
    this.stopNarration();
    this.currentProfile = null;
    this.fadeMaster(0, 0.2);
  }
}

export const audioService = new AudioService();
