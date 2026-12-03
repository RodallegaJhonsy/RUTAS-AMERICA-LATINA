import { useEffect, useRef, type ReactElement } from 'react';
import { audioService } from '@/experience/audioService';
import {
  DESTINATION_FLIGHT_COPY,
  type FlightPhase,
} from './FlightTimeline';

export interface FlightAudioControllerProps {
  destinationId: 'mexico' | 'peru';
  phase: FlightPhase;
  speed: number;
  muted: boolean;
  volume: number;
  paused: boolean;
}

/**
 * Controlador de audio procedimental para la experiencia de vuelo 3D:
 * - Sintetiza un rumor realista de cabina / turbina / flujo de aire con Web Audio API
 *   (respetando el estado global de silencio y volumen, sin archivos externos pesados).
 * - Dispara anuncios de embarque y llegada diferenciados para México y Perú mediante `audioService`.
 * - Libera completamente nodos y locuciones al pausar, silenciar, omitir o desmontar.
 */
export function FlightAudioController({
  destinationId,
  phase,
  speed,
  muted,
  volume,
  paused,
}: FlightAudioControllerProps): ReactElement {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const humOscRef = useRef<OscillatorNode | null>(null);
  const spokenPhasesRef = useRef<Set<FlightPhase>>(new Set());

  // Reiniciar registro de anuncios cuando cambia el destino o se repite el vuelo
  useEffect(() => {
    if (phase === 'BOARDING' || phase === 'LOADING') {
      spokenPhasesRef.current.clear();
    }
  }, [destinationId, phase]);

  // Crear y limpiar grafo Web Audio para ambiente de cabina / motores
  useEffect(() => {
    if (muted || paused || typeof window === 'undefined') {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.15);
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // Ruido rosa filtrado para flujo aerodinámico / cabina presurizada
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;

      noise.connect(filter);
      filter.connect(master);
      noise.start();

      // Tono grave suave de turbina
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 68;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.14;
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start();

      ctxRef.current = ctx;
      gainRef.current = master;
      filterRef.current = filter;
      humOscRef.current = osc;
    }

    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
  }, [muted, paused]);

  // Modular frecuencia e intensidad según fase y velocidad del avión
  useEffect(() => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    const filter = filterRef.current;
    const osc = humOscRef.current;
    if (!ctx || !gain || !filter || !osc) return;

    if (muted || paused || phase === 'COMPLETE' || phase === 'LOADING') {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
      return;
    }

    const baseLevel = phase === 'BOARDING' ? 0.05 : 0.08 + speed * 0.13;
    const targetGain = Math.min(0.24, baseLevel * Math.max(0.1, volume));
    const targetFreq = 180 + speed * 520;
    const targetHum = 58 + speed * 54;

    gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.25);
    filter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.25);
    osc.frequency.setTargetAtTime(targetHum, ctx.currentTime, 0.25);
  }, [muted, paused, phase, speed, volume]);

  // Anuncios hablados diferenciados al embarcar y llegar
  useEffect(() => {
    if (muted || paused) {
      audioService.stopNarration();
      return;
    }
    const copy = DESTINATION_FLIGHT_COPY[destinationId];
    if (
      (phase === 'CABIN_ENTRY' || phase === 'BOARDING') &&
      !spokenPhasesRef.current.has('BOARDING')
    ) {
      spokenPhasesRef.current.add('BOARDING');
      audioService.speak(copy.boardingAnnouncement);
    } else if (phase === 'ARRIVAL' && !spokenPhasesRef.current.has('ARRIVAL')) {
      spokenPhasesRef.current.add('ARRIVAL');
      audioService.speak(copy.arrivalAnnouncement);
    }
  }, [destinationId, phase, muted, paused]);

  // Limpieza total al desmontar
  useEffect(() => {
    return () => {
      audioService.stopNarration();
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
        gainRef.current = null;
        filterRef.current = null;
        humOscRef.current = null;
      }
    };
  }, []);

  return <></>;
}
