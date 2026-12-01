import type { AmbientProfile, StationTransitionKind } from '@/content/schemas';

/**
 * Servicio centralizado y multicanal de audio, ambientación y audioguía.
 * Canales separados:
 * - Entorno (`ambientGain`): brisa, olas, viento, ambiente urbano o andino sintetizado offline.
 * - Música ambiental (`musicGain`): pad armónico sutil diferenciado para México y Perú (síntesis offline).
 * - Audio espacial (`spatialGain` + `StereoPannerNode`): canal hidráulico en el piloto 3D caminable.
 * - Efectos (`sfxGain`): señales discretas de interacción y transición entre estaciones.
 * - Narración (`speechSynthesis`): audioguía en español (voz sintética) con atenuación automática
 *   (ducking) de música y ambiente durante la locución y prevención de solapamientos.
 *
 * Nota de integridad: todos los sonidos ambientales/musicales generados por Web Audio API son
 * ambientaciones sintetizadas offline, nunca grabaciones de campo atribuidas falsamente al lugar.
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Canal de entorno
  private noiseSource: AudioBufferSourceNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;

  // Canal musical sutil (acorde armónico por destino)
  private musicOscA: OscillatorNode | null = null;
  private musicOscB: OscillatorNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private currentDestination: 'mexico' | 'peru' | null = null;

  // Canal espacial (agua del canal inca en el piloto 3D en primera persona)
  private spatialSource: AudioBufferSourceNode | null = null;
  private spatialFilter: BiquadFilterNode | null = null;
  private spatialPanner: StereoPannerNode | null = null;
  private spatialGain: GainNode | null = null;
  private spatialActive = false;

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

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.85;
      this.ambientGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.45;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMutedAndVolume(muted: boolean, volume: number): void {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, volume));
    if (muted) {
      this.stopNarration();
      this.fadeMaster(0, 0.25);
    } else {
      if (this.currentProfile) {
        this.ensureAmbient(this.currentProfile);
      }
      if (this.currentDestination) {
        this.ensureDestinationMusic(this.currentDestination);
      }
      if (this.spatialActive) {
        this.ensureSpatialNodes();
      }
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

  public setDestinationMusic(dest: 'mexico' | 'peru' | null): void {
    this.currentDestination = dest;
    if (!dest) {
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      }
      return;
    }
    if (!this.muted) {
      this.ensureDestinationMusic(dest);
    }
  }

  private ensureDestinationMusic(dest: 'mexico' | 'peru'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    if (!this.musicOscA) {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.6;

      oscA.type = 'sine';
      oscB.type = 'triangle';

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(this.musicGain);

      oscA.start();
      oscB.start();

      this.musicOscA = oscA;
      this.musicOscB = oscB;
      this.musicFilter = filter;
    }

    const now = ctx.currentTime;
    // Armonía cálida (México: Re/La) vs pentatónica andina (Perú: Mi/Si)
    const freqs = dest === 'peru' ? [164.81, 246.94] : [146.83, 220.0];
    this.musicOscA.frequency.setTargetAtTime(freqs[0]!, now, 0.5);
    this.musicOscB?.frequency.setTargetAtTime(freqs[1]!, now, 0.5);
    this.musicFilter?.frequency.setTargetAtTime(
      dest === 'peru' ? 460 : 540,
      now,
      0.5,
    );
    const musicTarget = this.speaking ? 0.04 : 0.14;
    this.musicGain.gain.setTargetAtTime(musicTarget, now, 0.5);
  }

  private ensureAmbient(profile: AmbientProfile): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    if (!this.noiseSource) {
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i] ?? 0;
        data[i] = (data[i] ?? 0) * 2.4;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(this.ambientGain);
      source.start();
      lfo.start();

      this.noiseSource = source;
      this.filterNode = filter;
      this.lfo = lfo;
      this.lfoGain = lfoGain;
    }

    if (this.filterNode && this.lfo && this.lfoGain) {
      const now = ctx.currentTime;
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

  // Audio espacial para la fuente de agua del piloto 3D caminable
  private ensureSpatialNodes(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.spatialSource) return;

    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 1.2;

    const panner = ctx.createStereoPanner();
    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(panner);
    panner.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.spatialSource = src;
    this.spatialFilter = filter;
    this.spatialPanner = panner;
    this.spatialGain = gain;
  }

  public startSpatialWater(): void {
    this.spatialActive = true;
    if (!this.muted) {
      this.ensureSpatialNodes();
    }
  }

  public updateSpatialWater(distanceMeters: number, stereoPan: number): void {
    if (!this.spatialActive || this.muted || !this.ctx || !this.spatialGain || !this.spatialPanner) {
      return;
    }
    const attenuation = Math.max(0, 1 - distanceMeters / 18);
    const level = attenuation * attenuation * 0.42;
    const now = this.ctx.currentTime;
    this.spatialGain.gain.setTargetAtTime(level, now, 0.12);
    this.spatialPanner.pan.setTargetAtTime(
      Math.max(-1, Math.min(1, stereoPan)),
      now,
      0.1,
    );
    if (this.spatialFilter) {
      this.spatialFilter.frequency.setTargetAtTime(
        650 + attenuation * 700,
        now,
        0.15,
      );
    }
  }

  public stopSpatialWater(): void {
    this.spatialActive = false;
    if (this.spatialGain && this.ctx) {
      this.spatialGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
  }

  public playInteractionCue(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playTransitionCue(kind: StationTransitionKind): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'train' ? 'triangle' : 'sine';
    const startFreq = kind === 'flight' ? 180 : kind === 'train' ? 120 : 220;
    const endFreq = kind === 'flight' ? 320 : kind === 'train' ? 170 : 280;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.35);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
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
      if (!this.muted) {
        this.fadeMaster(this.volume * 0.05, 0.3);
        if (this.musicGain && this.ctx) {
          this.musicGain.gain.setTargetAtTime(0.03, this.ctx.currentTime, 0.25);
        }
      }
      this.emit();
    };
    utterance.onend = () => {
      this.speaking = false;
      if (!this.muted && this.currentProfile) {
        this.fadeMaster(this.volume * 0.16, 0.4);
        if (this.musicGain && this.ctx && this.currentDestination) {
          this.musicGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.4);
        }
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
        if (this.musicGain && this.ctx && this.currentDestination) {
          this.musicGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.35);
        }
      }
      this.emit();
    }
  }

  public stopAll(): void {
    this.stopNarration();
    this.stopSpatialWater();
    this.currentProfile = null;
    this.currentDestination = null;
    this.fadeMaster(0, 0.2);
  }
}

export const audioService = new AudioService();
