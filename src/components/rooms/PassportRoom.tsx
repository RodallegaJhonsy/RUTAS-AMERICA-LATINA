import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Globe,
  Heart,
  Star,
} from 'lucide-react';
import { DESTINATION_MEDIA, formatCop, formatPercent, formatScore } from '@/components/sit/formatters';
import { SitSurveysModule } from '@/components/sit/SitSurveysModule';
import { useSitStore } from '@/stores/sitStore';

export interface RoomNavProps {
  onNavigate: (path: string) => void;
}

const VOTE_STORAGE_KEY = 'rutas-america-latina:vote:v1';

interface LocalVoteState {
  mexico: number;
  peru: number;
  lastChoice: 'MX' | 'PE' | null;
}

function loadLocalVotes(): LocalVoteState {
  if (typeof window === 'undefined') {
    return { mexico: 0, peru: 0, lastChoice: null };
  }
  try {
    const raw = window.localStorage.getItem(VOTE_STORAGE_KEY);
    if (!raw) return { mexico: 0, peru: 0, lastChoice: null };
    const parsed = JSON.parse(raw) as Partial<LocalVoteState>;
    return {
      mexico: typeof parsed.mexico === 'number' && parsed.mexico >= 0 ? parsed.mexico : 0,
      peru: typeof parsed.peru === 'number' && parsed.peru >= 0 ? parsed.peru : 0,
      lastChoice:
        parsed.lastChoice === 'MX' || parsed.lastChoice === 'PE'
          ? parsed.lastChoice
          : null,
    };
  } catch {
    return { mexico: 0, peru: 0, lastChoice: null };
  }
}

function saveLocalVotes(state: LocalVoteState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Almacenamiento local restringido
  }
}

export default function PassportRoom({
  onNavigate,
}: RoomNavProps): ReactElement {
  const hydrate = useSitStore((s) => s.hydrate);
  const hydrated = useSitStore((s) => s.hydrated);
  const snapshot = useSitStore((s) => s.snapshot);
  const getIndicators = useSitStore((s) => s.getIndicators);

  const [votes, setVotes] = useState<LocalVoteState>({
    mexico: 0,
    peru: 0,
    lastChoice: null,
  });
  const [showSurvey, setShowSurvey] = useState<boolean>(false);

  useEffect(() => {
    if (!hydrated) hydrate();
    setVotes(loadLocalVotes());
  }, [hydrated, hydrate]);

  const indicators = useMemo(
    () => getIndicators(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const handleVote = (choice: 'MX' | 'PE') => {
    const next: LocalVoteState = {
      mexico: votes.mexico + (choice === 'MX' ? 1 : 0),
      peru: votes.peru + (choice === 'PE' ? 1 : 0),
      lastChoice: choice,
    };
    setVotes(next);
    saveLocalVotes(next);
  };

  const totalVotes = votes.mexico + votes.peru;
  const mxVotePct = totalVotes > 0 ? Math.round((votes.mexico / totalVotes) * 100) : 0;
  const peVotePct = totalVotes > 0 ? Math.round((votes.peru / totalVotes) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Hero cinematográfico de cierre */}
      <section className="relative overflow-hidden rounded-[6px] border border-[#D9B77D]/30 bg-[#050E17]">
        <div className="grid sm:grid-cols-2">
          <div className="relative h-56 sm:h-72">
            <img
              src={DESTINATION_MEDIA.MX.hero}
              alt={DESTINATION_MEDIA.MX.alt}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050E17]/40 via-transparent to-[#050E17]/90" />
          </div>
          <div className="relative h-56 sm:h-72">
            <img
              src={DESTINATION_MEDIA.PE.hero}
              alt={DESTINATION_MEDIA.PE.alt}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#050E17]/40 via-transparent to-[#050E17]/90" />
          </div>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#050E17] via-[#050E17]/65 to-[#050E17]/45 p-6 text-center">
          <span className="rounded-full border border-[#D9B77D]/45 bg-[#081522]/85 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D]">
            Campaña académica · Dos destinos, miles de historias
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-wide text-[#F5F0E6] sm:text-4xl">
            {snapshot.agency.name}
          </h1>
          <p className="mt-1.5 font-display text-sm tracking-[0.22em] uppercase text-[#E7CCA0]">
            «{snapshot.agency.slogan}»
          </p>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#C8C1B4] sm:text-sm">
            Gracias por recorrer nuestra experiencia inmersiva y el Sistema de
            Información Turístico simulado. Desde las pirámides de México hasta la
            ciudadela de Machu Picchu, cada dato del recorrido respalda una gestión
            turística transparente y medible.
          </p>
        </div>
      </section>

      {/* Resumen dinámico de la simulación del SIT */}
      <section aria-label="Resumen de indicadores de la simulación" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
              Resultados vivos del SIT
            </p>
            <h2 className="font-display text-xl font-semibold text-[#F5F0E6]">
              Balance general de la simulación académica
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/sala/dashboard')}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/35 bg-[#0B1C2C] px-3.5 py-1.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <Database className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            Abrir Dashboard completo
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Ingresos confirmados
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#E7CCA0]">
              {formatCop(indicators.financial.revenueCop)}
            </p>
            <p className="mt-1 text-[11px] text-[#C8C1B4]">
              Margen bruto: {formatCop(indicators.financial.grossMarginCop)} (
              {formatPercent(indicators.financial.grossMarginPercent)})
            </p>
          </div>

          <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Reservas y pasajeros
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#F5F0E6]">
              {indicators.financial.confirmedReservations} reservas ·{' '}
              {indicators.financial.confirmedPassengers} pax
            </p>
            <p className="mt-1 text-[11px] text-[#C8C1B4]">
              México Mágico y Perú Ancestral
            </p>
          </div>

          <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Ocupación hotelera
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#F5F0E6]">
              {formatPercent(indicators.occupancy.occupancyRatePercent)}
            </p>
            <p className="mt-1 text-[11px] text-[#C8C1B4]">
              {indicators.occupancy.occupiedRooms} de {indicators.occupancy.totalRooms}{' '}
              habitaciones dobles
            </p>
          </div>

          <div className="rounded-[4px] border border-[#48B882]/30 bg-[#0B1C2C]/85 p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Satisfacción y recomendación
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#7AE0AE]">
              {formatScore(indicators.surveys.averageSatisfaction)}
            </p>
            <p className="mt-1 text-[11px] text-[#C8C1B4]">
              Índice {formatPercent(indicators.surveys.satisfactionIndexPercent)} ·{' '}
              {formatPercent(indicators.surveys.recommendationRatePercent)} recomienda
            </p>
          </div>
        </div>
      </section>

      {/* Votación local de la sesión (sin votos iniciales fabricados) */}
      <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
              Votación de cierre en vivo
            </p>
            <h2 className="font-display text-xl font-semibold text-[#F5F0E6]">
              ¿Cuál destino te inspiró más hoy?
            </h2>
          </div>
          <span className="text-[11px] text-[#C8C1B4]">
            Votos locales de esta sesión: {totalVotes} (no se sincronizan entre dispositivos)
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => handleVote('MX')}
            className="group relative flex items-center justify-between overflow-hidden rounded-[4px] border border-[#D48C54]/40 bg-[#050E17]/80 p-4 text-left transition-all hover:border-[#D48C54] cursor-pointer"
          >
            <div>
              <p className="font-display text-base font-semibold text-[#F5F0E6]">
                México Mágico
              </p>
              <p className="text-xs text-[#C8C1B4]">Entre culturas y tradiciones</p>
              <p className="mt-2 text-xs font-semibold text-[#E7CCA0]">
                {votes.mexico} voto(s) ({mxVotePct} %)
              </p>
            </div>
            <Heart
              className="h-6 w-6 text-[#D48C54] transition-transform group-hover:scale-110"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => handleVote('PE')}
            className="group relative flex items-center justify-between overflow-hidden rounded-[4px] border border-[#D9B77D]/40 bg-[#050E17]/80 p-4 text-left transition-all hover:border-[#D9B77D] cursor-pointer"
          >
            <div>
              <p className="font-display text-base font-semibold text-[#F5F0E6]">
                Perú Ancestral
              </p>
              <p className="text-xs text-[#C8C1B4]">
                Un viaje hacia la historia de los Incas
              </p>
              <p className="mt-2 text-xs font-semibold text-[#E7CCA0]">
                {votes.peru} voto(s) ({peVotePct} %)
              </p>
            </div>
            <Heart
              className="h-6 w-6 text-[#D9B77D] transition-transform group-hover:scale-110"
              aria-hidden="true"
            />
          </button>
        </div>

        {votes.lastChoice && (
          <p role="status" className="inline-flex items-center gap-1.5 text-xs text-[#7AE0AE]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Voto registrado localmente para{' '}
            {votes.lastChoice === 'MX' ? 'México Mágico' : 'Perú Ancestral'}.
          </p>
        )}
      </section>

      {/* Encuesta final desplegable */}
      <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
              Evaluación de la experiencia
            </p>
            <h2 className="font-display text-lg font-semibold text-[#F5F0E6]">
              Encuesta de satisfacción del SIT
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowSurvey((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-[3px] bg-[#D9B77D] px-4 py-2 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            {showSurvey ? 'Ocultar encuesta' : 'Responder encuesta final'}
          </button>
        </div>

        {showSurvey && <SitSurveysModule />}
      </section>

      {/* Navegación final y créditos académicos */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D9B77D]/20 pt-6 text-xs text-[#C8C1B4]">
        <div className="space-y-1">
          <p className="font-semibold text-[#F5F0E6]">
            {snapshot.agency.institution} · {snapshot.agency.program} ({snapshot.agency.year})
          </p>
          <p>
            Autoras: {snapshot.agency.authors.join(', ')} · Docente:{' '}
            {snapshot.agency.professor}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/35 bg-[#081522] px-3.5 py-2 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            Volver al Planeta Tierra
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/sala/centro-sit')}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D9B77D] px-3.5 py-2 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            Centro SIT
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}
