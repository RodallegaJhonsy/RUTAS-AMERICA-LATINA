import type { ReactElement, ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Inbox,
  Loader2,
} from 'lucide-react';
import { Button } from './Button';

export interface LoadingScreenProps {
  title?: string;
  description?: string;
}

export function LoadingScreen({
  title = 'Preparando escenario',
  description = 'Cargando módulo bajo demanda…',
}: LoadingScreenProps): ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-6 py-16 text-center"
    >
      <Loader2
        className="h-8 w-8 animate-spin text-[#D9B77D]"
        aria-hidden="true"
      />
      <div className="space-y-1">
        <p className="font-display text-base tracking-widest uppercase text-[#F5F0E6]">
          {title}
        </p>
        <p className="text-sm text-[#C8C1B4]">{description}</p>
      </div>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps): ReactElement {
  return (
    <div className="flex flex-col items-start gap-3 rounded-[4px] border border-[#D9B77D]/25 bg-[#081522]/75 p-6">
      <Inbox className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />
      <div className="space-y-1">
        <h3 className="font-display text-base text-[#F5F0E6]">{title}</h3>
        <p className="text-sm leading-relaxed text-[#C8C1B4]">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'No fue posible cargar esta vista',
  description,
  onRetry,
}: ErrorStateProps): ReactElement {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-[4px] border border-[#E57373]/45 bg-[#1C1116]/90 p-6"
    >
      <AlertTriangle className="h-5 w-5 text-[#E57373]" aria-hidden="true" />
      <div className="space-y-1">
        <h3 className="font-display text-base text-[#F5F0E6]">{title}</h3>
        <p className="text-sm leading-relaxed text-[#F5F0E6]/85">{description}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}

export type AvailabilityTone =
  | 'disponible'
  | 'limitado'
  | 'agotado'
  | 'en-desarrollo';

export interface AvailabilityBadgeProps {
  tone: AvailabilityTone;
  label: string;
}

const BADGE_STYLE: Record<AvailabilityTone, string> = {
  disponible: 'border-[#48B882]/45 bg-[#276749]/30 text-[#C8F3DD]',
  limitado: 'border-[#E2B15B]/45 bg-[#5C4418]/40 text-[#F7DFB0]',
  agotado: 'border-[#E57373]/45 bg-[#5E1E22]/40 text-[#F8CBCB]',
  'en-desarrollo': 'border-[#D9B77D]/40 bg-[#142C44]/85 text-[#E7CCA0]',
};

export function AvailabilityBadge({
  tone,
  label,
}: AvailabilityBadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] ${BADGE_STYLE[tone]}`}
    >
      {tone === 'disponible' && (
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {tone === 'limitado' && (
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {tone === 'agotado' && (
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {tone === 'en-desarrollo' && (
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

export interface AcademicSimulationBannerProps {
  compact?: boolean;
  className?: string;
}

export function AcademicSimulationBanner({
  compact = false,
  className = '',
}: AcademicSimulationBannerProps): ReactElement {
  return (
    <aside
      aria-label="Aviso de simulación académica"
      className={`flex items-start gap-3 rounded-[3px] border border-[#D9B77D]/35 bg-[#142C44]/70 px-4 py-3 text-xs text-[#F5F0E6] ${className}`}
    >
      <GraduationCap
        className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B77D]"
        aria-hidden="true"
      />
      <p className="leading-relaxed">
        <strong className="font-semibold text-[#D9B77D]">
          Simulación académica:
        </strong>{' '}
        {compact
          ? 'Los datos, tarifas y reservas son ficticios para práctica universitaria (Universidad del Pacífico). No se procesan pagos ni reservas reales.'
          : 'Rutas de América Latina es una agencia operadora simulada para la asignatura Sistemas de Información Turísticos (Universidad del Pacífico, 2026). Todas las tarifas, cupos, reservas y encuestas son ficticios y no constituyen una oferta comercial vigente.'}
      </p>
    </aside>
  );
}

export function PhasePlaceholderNotice({
  phase,
  summary,
  plannedFeatures,
}: {
  phase: string;
  summary: string;
  plannedFeatures: string[];
}): ReactElement {
  return (
    <section className="rounded-[4px] border border-[#D9B77D]/30 bg-[#081522]/80 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#D9B77D]">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em]">
            Módulo planificado · {phase}
          </span>
        </div>
        <AvailabilityBadge tone="en-desarrollo" label="En desarrollo" />
      </div>
      <p className="text-sm leading-relaxed text-[#C8C1B4]">{summary}</p>
      <ul className="grid gap-2 text-sm text-[#F5F0E6]/90 sm:grid-cols-2">
        {plannedFeatures.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2 border-l border-[#D9B77D]/40 pl-3 py-0.5"
          >
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
