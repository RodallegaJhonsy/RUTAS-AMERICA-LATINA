export type FlightPhase =
  | 'LOADING'
  | 'BOARDING'
  | 'CABIN_ENTRY'
  | 'SEATED'
  | 'TAXI'
  | 'TAKEOFF'
  | 'CLIMB'
  | 'CRUISE'
  | 'DESCENT'
  | 'LANDING'
  | 'ARRIVAL'
  | 'COMPLETE';

export interface FlightPhaseConfig {
  phase: Exclude<FlightPhase, 'LOADING' | 'COMPLETE'>;
  durationSec: number;
  reducedDurationSec: number;
  label: string;
  shortLabel: string;
}

export const FLIGHT_PHASES: readonly FlightPhaseConfig[] = [
  {
    phase: 'BOARDING',
    durationSec: 5.0,
    reducedDurationSec: 2.0,
    label: 'Embarque en plataforma',
    shortLabel: 'Embarque',
  },
  {
    phase: 'CABIN_ENTRY',
    durationSec: 4.0,
    reducedDurationSec: 1.8,
    label: 'Ingreso a la cabina',
    shortLabel: 'Cabina',
  },
  {
    phase: 'SEATED',
    durationSec: 3.0,
    reducedDurationSec: 1.4,
    label: 'Asiento junto a la ventanilla',
    shortLabel: 'Asiento',
  },
  {
    phase: 'TAXI',
    durationSec: 3.5,
    reducedDurationSec: 1.4,
    label: 'Rodaje hacia pista',
    shortLabel: 'Rodaje',
  },
  {
    phase: 'TAKEOFF',
    durationSec: 4.0,
    reducedDurationSec: 1.8,
    label: 'Despegue',
    shortLabel: 'Despegue',
  },
  {
    phase: 'CLIMB',
    durationSec: 4.0,
    reducedDurationSec: 1.8,
    label: 'Ascenso sobre las nubes',
    shortLabel: 'Ascenso',
  },
  {
    phase: 'CRUISE',
    durationSec: 6.5,
    reducedDurationSec: 2.2,
    label: 'Vuelo de crucero',
    shortLabel: 'Crucero',
  },
  {
    phase: 'DESCENT',
    durationSec: 4.0,
    reducedDurationSec: 1.6,
    label: 'Descenso hacia destino',
    shortLabel: 'Descenso',
  },
  {
    phase: 'LANDING',
    durationSec: 3.5,
    reducedDurationSec: 1.6,
    label: 'Aterrizaje en pista',
    shortLabel: 'Aterrizaje',
  },
  {
    phase: 'ARRIVAL',
    durationSec: 2.5,
    reducedDurationSec: 1.4,
    label: 'Llegada a terminal',
    shortLabel: 'Llegada',
  },
] as const;

export interface DestinationFlightCopy {
  id: 'mexico' | 'peru';
  countryName: string;
  routeTitle: string;
  airportCode: string;
  airportLabel: string;
  boardingHeadline: string;
  boardingAnnouncement: string;
  cruiseCaption: string;
  arrivalHeadline: string;
  arrivalAnnouncement: string;
  accentHex: string;
  arrivalSkyTop: string;
  arrivalSkyHorizon: string;
  arrivalSunColor: string;
}

export const DESTINATION_FLIGHT_COPY: Record<'mexico' | 'peru', DestinationFlightCopy> = {
  mexico: {
    id: 'mexico',
    countryName: 'México',
    routeTitle: 'México Mágico: Entre culturas y tradiciones',
    airportCode: 'MEX',
    airportLabel: 'Aeropuerto de llegada · Ciudad de México (referencia ilustrativa)',
    boardingHeadline: 'Abordando vuelo hacia México',
    boardingAnnouncement:
      'Bienvenidos a bordo de Rutas de América Latina. Nuestro próximo destino es México. Prepárense para descubrir su historia, sus tradiciones y sus paisajes.',
    cruiseCaption:
      'Crucero ilustrativo rumbo a Ciudad de México, Teotihuacán, Oaxaca, Chichén Itzá y Cancún. Arrastra para explorar el interior de la cabina.',
    arrivalHeadline: 'Bienvenido a México — México Mágico: Entre culturas y tradiciones',
    arrivalAnnouncement:
      'Bienvenido a México. México Mágico: Entre culturas y tradiciones. Gracias por viajar con Rutas de América Latina.',
    accentHex: '#D9B77D',
    arrivalSkyTop: '#1A3B63',
    arrivalSkyHorizon: '#E8A872',
    arrivalSunColor: '#FFD6A5',
  },
  peru: {
    id: 'peru',
    countryName: 'Perú',
    routeTitle: 'Perú Ancestral: Un viaje hacia la historia de los Incas',
    airportCode: 'LIM',
    airportLabel: 'Aeropuerto de llegada · Lima (referencia ilustrativa)',
    boardingHeadline: 'Abordando vuelo hacia Perú',
    boardingAnnouncement:
      'Bienvenidos a bordo de Rutas de América Latina. Nuestro próximo destino es Perú. Una experiencia que nos llevará a descubrir la historia ancestral de los Andes.',
    cruiseCaption:
      'Crucero ilustrativo rumbo a Lima, Cusco, Valle Sagrado, Aguas Calientes y Machu Picchu. Arrastra para explorar el interior de la cabina.',
    arrivalHeadline: 'Bienvenido al Perú — Perú Ancestral: Un viaje hacia la historia de los Incas',
    arrivalAnnouncement:
      'Bienvenido al Perú. Perú Ancestral: Un viaje hacia la historia de los Incas. Gracias por viajar con Rutas de América Latina.',
    accentHex: '#48B882',
    arrivalSkyTop: '#163554',
    arrivalSkyHorizon: '#B8D4E6',
    arrivalSunColor: '#FFE8C2',
  },
};

export interface FlightSampleState {
  phase: FlightPhase;
  phaseIndex: number;
  phaseProgress: number;
  totalProgress: number;
  isInsideCabin: boolean;
  canLookAround: boolean;
  showExteriorAircraft: boolean;
  showAirport: boolean;
  isArrivalAirport: boolean;
  /** Altitud ilustrativa en metros visuales (0 en pista, ~120 en crucero) */
  altitude: number;
  /** Velocidad normalizada 0..1 para desplazamiento de pista, nubes y audio */
  speed: number;
  /** Cabeceo del fuselaje en radianes (+ nariz arriba) */
  pitchRad: number;
  /** Alabeo suave en radianes */
  rollRad: number;
  /** Desplazamiento longitudinal a lo largo de la pista (metros visuales) */
  runwayZ: number;
  /** Velocidad de desplazamiento de nubes 3D */
  cloudSpeed: number;
  /** Opacidad / presencia de capa de nubes */
  cloudPresence: number;
  /** Intensidad de vibración sutil (0..1) */
  turbulence: number;
}

export function getTotalFlightDuration(reducedMotion: boolean): number {
  return FLIGHT_PHASES.reduce(
    (sum, item) => sum + (reducedMotion ? item.reducedDurationSec : item.durationSec),
    0,
  );
}

export function getPhaseStartTime(
  targetPhase: Exclude<FlightPhase, 'LOADING' | 'COMPLETE'>,
  reducedMotion: boolean,
): number {
  let acc = 0;
  for (const item of FLIGHT_PHASES) {
    if (item.phase === targetPhase) return acc;
    acc += reducedMotion ? item.reducedDurationSec : item.durationSec;
  }
  return 0;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function sampleFlightTimeline(
  elapsedSec: number,
  reducedMotion: boolean,
): FlightSampleState {
  const totalDuration = getTotalFlightDuration(reducedMotion);
  const clamped = Math.max(0, Math.min(elapsedSec, totalDuration));
  const totalProgress = totalDuration > 0 ? clamped / totalDuration : 1;

  if (elapsedSec >= totalDuration) {
    return {
      phase: 'COMPLETE',
      phaseIndex: FLIGHT_PHASES.length - 1,
      phaseProgress: 1,
      totalProgress: 1,
      isInsideCabin: true,
      canLookAround: true,
      showExteriorAircraft: false,
      showAirport: true,
      isArrivalAirport: true,
      altitude: 0,
      speed: 0,
      pitchRad: 0,
      rollRad: 0,
      runwayZ: 0,
      cloudSpeed: 0.4,
      cloudPresence: 0.25,
      turbulence: 0,
    };
  }

  let acc = 0;
  let activeIdx = 0;
  let phaseProgress = 0;

  for (let i = 0; i < FLIGHT_PHASES.length; i++) {
    const cfg = FLIGHT_PHASES[i]!;
    const dur = reducedMotion ? cfg.reducedDurationSec : cfg.durationSec;
    if (clamped < acc + dur || i === FLIGHT_PHASES.length - 1) {
      activeIdx = i;
      phaseProgress = dur > 0 ? clamp01((clamped - acc) / dur) : 1;
      break;
    }
    acc += dur;
  }

  const phase = FLIGHT_PHASES[activeIdx]!.phase;
  const s = smoothstep(phaseProgress);

  let isInsideCabin = false;
  let canLookAround = false;
  let showExteriorAircraft = false;
  let showAirport = true;
  let isArrivalAirport = false;
  let altitude = 0;
  let speed = 0;
  let pitchRad = 0;
  let rollRad = 0;
  let runwayZ = 0;
  let cloudSpeed = 0.4;
  let cloudPresence = 0.22;
  let turbulence = 0;

  switch (phase) {
    case 'BOARDING':
      isInsideCabin = false;
      showExteriorAircraft = true;
      showAirport = true;
      altitude = 0;
      speed = 0;
      runwayZ = 0;
      cloudSpeed = 0.3;
      cloudPresence = 0.25;
      break;

    case 'CABIN_ENTRY':
      isInsideCabin = true;
      showExteriorAircraft = false;
      showAirport = true;
      altitude = 0;
      speed = 0;
      runwayZ = 0;
      cloudSpeed = 0.3;
      cloudPresence = 0.25;
      break;

    case 'SEATED':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = true;
      altitude = 0;
      speed = 0.04;
      runwayZ = 0;
      cloudSpeed = 0.35;
      cloudPresence = 0.28;
      break;

    case 'TAXI':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = true;
      altitude = 0;
      speed = lerp(0.06, 0.22, s);
      runwayZ = lerp(0, 55, s);
      turbulence = 0.16;
      cloudSpeed = 0.6;
      cloudPresence = 0.3;
      break;

    case 'TAKEOFF': {
      isInsideCabin = true;
      canLookAround = true;
      showAirport = true;
      const liftoffT = clamp01((phaseProgress - 0.52) / 0.48);
      const liftoffSmooth = smoothstep(liftoffT);
      speed = lerp(0.22, 0.85, s);
      runwayZ = lerp(55, 320, phaseProgress * phaseProgress * 0.65 + phaseProgress * 0.35);
      altitude = lerp(0, 32, liftoffSmooth);
      pitchRad = lerp(0, 0.17, liftoffSmooth);
      turbulence = liftoffT < 0.15 ? 0.55 : lerp(0.45, 0.2, liftoffSmooth);
      cloudSpeed = lerp(1.5, 9, s);
      cloudPresence = lerp(0.32, 0.65, liftoffSmooth);
      break;
    }

    case 'CLIMB':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = phaseProgress < 0.45;
      speed = lerp(0.85, 1.0, s);
      runwayZ = lerp(320, 620, phaseProgress);
      altitude = lerp(32, 125, s);
      pitchRad = lerp(0.17, 0.03, s);
      rollRad = Math.sin(phaseProgress * Math.PI) * 0.045;
      turbulence = lerp(0.28, 0.08, s);
      cloudSpeed = lerp(9, 18, s);
      cloudPresence = lerp(0.65, 1.0, s);
      break;

    case 'CRUISE':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = false;
      speed = 1.0;
      altitude = 125;
      pitchRad = 0.015;
      rollRad = Math.sin(phaseProgress * Math.PI * 2) * 0.018;
      turbulence = 0.04;
      cloudSpeed = 19;
      cloudPresence = 1.0;
      break;

    case 'DESCENT':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = phaseProgress > 0.45;
      isArrivalAirport = true;
      speed = lerp(1.0, 0.65, s);
      runwayZ = lerp(-560, -240, phaseProgress);
      altitude = lerp(125, 24, s);
      pitchRad = lerp(0.015, -0.095, Math.sin(phaseProgress * Math.PI * 0.85));
      rollRad = -Math.sin(phaseProgress * Math.PI) * 0.035;
      turbulence = lerp(0.08, 0.25, s);
      cloudSpeed = lerp(18, 7, s);
      cloudPresence = lerp(1.0, 0.45, s);
      break;

    case 'LANDING': {
      isInsideCabin = true;
      canLookAround = true;
      showAirport = true;
      isArrivalAirport = true;
      const touchdownT = clamp01((phaseProgress - 0.48) / 0.52);
      const flareT = clamp01(phaseProgress / 0.48);
      speed = lerp(0.65, 0.14, smoothstep(touchdownT));
      runwayZ = lerp(-240, -18, smoothstep(phaseProgress));
      altitude = lerp(24, 0, smoothstep(flareT));
      pitchRad =
        phaseProgress < 0.48
          ? lerp(-0.06, 0.055, smoothstep(flareT))
          : lerp(0.055, 0, smoothstep(touchdownT));
      turbulence =
        Math.abs(phaseProgress - 0.48) < 0.09
          ? 0.65
          : lerp(0.25, 0.12, touchdownT);
      cloudSpeed = lerp(6, 0.8, s);
      cloudPresence = lerp(0.45, 0.26, s);
      break;
    }

    case 'ARRIVAL':
      isInsideCabin = true;
      canLookAround = true;
      showAirport = true;
      isArrivalAirport = true;
      speed = lerp(0.14, 0, s);
      runwayZ = lerp(-18, 0, s);
      altitude = 0;
      pitchRad = 0;
      turbulence = lerp(0.08, 0, s);
      cloudSpeed = 0.35;
      cloudPresence = 0.24;
      break;
  }

  return {
    phase,
    phaseIndex: activeIdx,
    phaseProgress,
    totalProgress,
    isInsideCabin,
    canLookAround,
    showExteriorAircraft,
    showAirport,
    isArrivalAirport,
    altitude,
    speed,
    pitchRad,
    rollRad,
    runwayZ,
    cloudSpeed,
    cloudPresence,
    turbulence,
  };
}
