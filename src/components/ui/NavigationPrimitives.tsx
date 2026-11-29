import { useEffect, type ReactElement } from 'react';
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Destination, RoomId } from '@/content/schemas';
import { formatCop } from '@/content';
import { ROOMS } from '@/experience/routes';

export interface ProgressIndicatorProps {
  currentRoomNumber: number;
  totalRooms?: number;
  visitedCount: number;
}

export function ProgressIndicator({
  currentRoomNumber,
  totalRooms = ROOMS.length,
  visitedCount,
}: ProgressIndicatorProps): ReactElement {
  const percentage = Math.round((visitedCount / totalRooms) * 100);
  return (
    <div
      className="flex items-center gap-3 text-xs text-[#C8C1B4]"
      aria-label={`Sala ${currentRoomNumber} de ${totalRooms}. ${visitedCount} salas exploradas.`}
    >
      <span className="whitespace-nowrap font-medium text-[#D9B77D]">
        Sala {currentRoomNumber} / {totalRooms}
      </span>
      <div
        className="hidden sm:block h-1 w-24 overflow-hidden bg-[#142C44]"
        role="progressbar"
        aria-label="Progreso de exploración de salas"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div
          className="h-full bg-[#D9B77D] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export interface DestinationSelectorProps {
  destinations: readonly Destination[];
  onSelect: (destinationId: 'mexico' | 'peru') => void;
}

export function DestinationSelector({
  destinations,
  onSelect,
}: DestinationSelectorProps): ReactElement {
  return (
    <div
      className="grid gap-4 md:grid-cols-2"
      role="group"
      aria-label="Selector de destino turístico"
    >
      {destinations.map((dest) => {
        const isMexico = dest.id === 'mexico';
        return (
          <button
            key={dest.id}
            type="button"
            onClick={() => onSelect(dest.id)}
            className={`group flex flex-col justify-between gap-4 rounded-[4px] border bg-[#081522]/85 p-5 text-left transition-colors duration-200 hover:bg-[#142C44]/85 cursor-pointer ${
              isMexico
                ? 'border-[#D48C54]/45 hover:border-[#D48C54]'
                : 'border-[#D9B77D]/45 hover:border-[#E7CCA0]'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] ${
                    isMexico ? 'text-[#D48C54]' : 'text-[#D9B77D]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {isMexico ? 'Sala 2 · México' : 'Sala 3 · Perú'}
                </span>
                <span className="text-xs text-[#C8C1B4]">
                  {dest.durationDays} días / {dest.durationNights} noches
                </span>
              </div>
              <h3 className="font-display text-xl text-[#F5F0E6]">
                {dest.title}
              </h3>
              <p className="text-xs uppercase tracking-[0.14em] text-[#D9B77D]/90">
                {dest.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-[#C8C1B4]">
                {dest.commercialDescription}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[#D9B77D]/20 pt-3">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#C8C1B4]">
                  Tarifa académica simulada
                </span>
                <span className="text-sm font-semibold text-[#F5F0E6]">
                  {formatCop(dest.simulatedPriceCop)} / persona
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#D9B77D] group-hover:translate-x-0.5 transition-transform">
                Explorar
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export interface ExplorationMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeRoomId: RoomId;
  visitedRooms: string[];
  onNavigate: (path: string) => void;
}

export function ExplorationMenu({
  open,
  onOpenChange,
  activeRoomId,
  visitedRooms,
  onNavigate,
}: ExplorationMenuProps): ReactElement {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="exploration-drawer"
        aria-label={
          open
            ? 'Salas — cerrar menú de exploración'
            : 'Salas — abrir menú de exploración'
        }
        className="inline-flex items-center gap-2 rounded-[3px] border border-[#D9B77D]/40 bg-[#081522]/90 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
        <span>Salas</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#050E17]/80"
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <nav
            id="exploration-drawer"
            aria-label="Menú de exploración de salas"
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#D9B77D]/30 bg-[#081522] p-6"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#D9B77D]/20 pb-4">
                <div className="flex items-center gap-2 text-[#D9B77D]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span className="font-display text-sm uppercase tracking-[0.16em]">
                    Mapa de Salas
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Cerrar menú"
                  className="rounded-[3px] p-1 text-[#C8C1B4] hover:bg-[#142C44] hover:text-[#F5F0E6] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <ul className="space-y-2">
                {ROOMS.map((room) => {
                  const isActive = room.id === activeRoomId;
                  const isVisited = visitedRooms.includes(room.id);
                  return (
                    <li key={room.id}>
                      <a
                        href={room.path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(room.path);
                          onOpenChange(false);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-start justify-between gap-3 rounded-[3px] border px-4 py-3 transition-colors ${
                          isActive
                            ? 'border-[#D9B77D] bg-[#142C44] text-[#F5F0E6]'
                            : 'border-[#D9B77D]/20 bg-[#081522] text-[#C8C1B4] hover:border-[#D9B77D]/55 hover:text-[#F5F0E6]'
                        }`}
                      >
                        <div>
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
                            Sala {room.number}
                          </span>
                          <span className="font-display text-sm text-[#F5F0E6]">
                            {room.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#C8C1B4]">
                            {room.subtitle}
                          </span>
                        </div>
                        {isVisited && (
                          <span className="mt-1 shrink-0 text-[10px] uppercase tracking-wider text-[#48B882]">
                            Visitada
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-6 space-y-2 border-t border-[#D9B77D]/20 pt-4 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8C1B4]">
                Utilidades y transparencia
              </p>
              <div className="grid grid-cols-3 gap-2">
                <a
                  href="/creditos"
                  className="rounded-[3px] border border-[#D9B77D]/25 px-3 py-2 text-center text-[#F5F0E6] hover:border-[#D9B77D]"
                >
                  Créditos
                </a>
                <a
                  href="/sin-webgl"
                  className="rounded-[3px] border border-[#D9B77D]/25 px-3 py-2 text-center text-[#F5F0E6] hover:border-[#D9B77D]"
                >
                  Sin WebGL
                </a>
                <a
                  href="/admin"
                  className="inline-flex items-center justify-center gap-1 rounded-[3px] border border-[#D9B77D]/25 px-3 py-2 text-center text-[#F5F0E6] hover:border-[#D9B77D]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  Admin
                </a>
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
