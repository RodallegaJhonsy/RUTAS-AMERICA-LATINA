/**
 * Servicio centralizado de audio (arquitectura preparada desde Fase 1).
 * En Fase 1 gestiona el estado y la política de no reproducción automática;
 * en Fase 4 conectará los canales de ambiente y narración verificados.
 */
export interface AudioChannelStatus {
  ready: boolean;
  hasActiveTrack: boolean;
  activeLabel: string | null;
}

class AudioService {
  private activeLabel: string | null = null;

  public getStatus(): AudioChannelStatus {
    return {
      ready: false,
      hasActiveTrack: false,
      activeLabel: this.activeLabel,
    };
  }

  public stopAll(): void {
    this.activeLabel = null;
  }
}

export const audioService = new AudioService();
