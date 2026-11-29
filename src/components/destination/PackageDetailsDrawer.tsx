import { useEffect, type ReactElement } from 'react';
import {
  ArrowRight,
  Check,
  GraduationCap,
  Minus,
  X,
} from 'lucide-react';
import type { Destination } from '@/content/schemas';
import { formatCop } from '@/content';

export interface PackageDetailsDrawerProps {
  open: boolean;
  destination: Destination;
  onClose: () => void;
  onGoToSimulator: () => void;
}

/**
 * Panel secundario bajo demanda («Detalles del paquete»).
 * Muestra exclusivamente información comercial simulada para el visitante;
 * nunca expone costos internos de operación.
 */
export function PackageDetailsDrawer({
  open,
  destination,
  onClose,
  onGoToSimulator,
}: PackageDetailsDrawerProps): ReactElement | null {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#030912]/80 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#D9B77D]/35 bg-[#081522] p-6 text-[#F5F0E6] shadow-2xl">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#D9B77D]/20 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D]">
                Detalles del paquete
              </p>
              <h2
                id="package-drawer-title"
                className="mt-1 font-display text-2xl text-[#F5F0E6]"
              >
                {destination.title}
              </h2>
              <p className="text-xs text-[#C8C1B4]">{destination.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalles del paquete"
              className="rounded p-1 text-[#C8C1B4] hover:bg-[#142C44] hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-baseline justify-between rounded-[4px] border border-[#D9B77D]/30 bg-[#142C44]/55 p-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#C8C1B4]">
                Tarifa por persona
              </span>
              <span className="font-display text-2xl text-[#F5F0E6]">
                {formatCop(destination.simulatedPriceCop)}
              </span>
            </div>
            <span className="text-xs font-medium text-[#D9B77D]">
              {destination.durationDays} días / {destination.durationNights} noches
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#C8C1B4]">
            {destination.commercialDescription}
          </p>

          <div className="space-y-2.5">
            <h3 className="font-display text-xs uppercase tracking-[0.18em] text-[#D9B77D]">
              Servicios incluidos
            </h3>
            <ul className="space-y-1.5 text-sm text-[#F5F0E6]/90">
              {destination.includes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#48B882]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-xs uppercase tracking-[0.18em] text-[#D9B77D]">
              No incluye
            </h3>
            <ul className="space-y-1.5 text-sm text-[#C8C1B4]">
              {destination.excludes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Minus
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B77D]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {destination.operationalNote && (
            <p className="border-t border-[#D9B77D]/20 pt-3 text-xs leading-relaxed text-[#E7CCA0]">
              {destination.operationalNote}
            </p>
          )}
        </div>

        <div className="mt-6 space-y-3 border-t border-[#D9B77D]/20 pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToSimulator();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9B77D] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            <span>Ir al simulador de cotización</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#C8C1B4]">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B77D]"
              aria-hidden="true"
            />
            <span>
              Simulación académica (Universidad del Pacífico). No se procesan
              pagos ni reservas reales.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
