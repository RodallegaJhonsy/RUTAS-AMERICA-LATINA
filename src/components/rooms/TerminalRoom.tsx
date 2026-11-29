import type { ReactElement } from 'react';
import { Compass, Database, Globe2, Layers } from 'lucide-react';
import { DESTINATIONS } from '@/content';
import {
  AcademicSimulationBanner,
  AccessibilityControls,
  AvailabilityBadge,
  BrandLogo,
  DestinationSelector,
  ImmersiveNavButton,
} from '@/components/ui';

export interface TerminalRoomProps {
  onNavigate: (path: string) => void;
}

export default function TerminalRoom({
  onNavigate,
}: TerminalRoomProps): ReactElement {
  return (
    <div className="orbital-backdrop cartographic-grid relative flex min-h-[calc(100dvh-4.25rem)] flex-col justify-between">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Bloque cinematográfico principal + espacio reservado para el globo WebGL (Fase 3) */}
        <section
          aria-labelledby="terminal-heading"
          className="grid items-center gap-8 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <AvailabilityBadge
                tone="en-desarrollo"
                label="Fase 1 · Escenario provisional"
              />
              <span className="text-xs uppercase tracking-[0.2em] text-[#C8C1B4]">
                Universidad del Pacífico · 2026
              </span>
            </div>

            <div className="space-y-3">
              <BrandLogo variant="horizontal" tone="dark" showSlogan={false} />
              <h1
                id="terminal-heading"
                className="font-display text-3xl font-semibold tracking-[0.06em] text-[#F5F0E6] sm:text-4xl lg:text-5xl"
              >
                Experiencias que inspiran
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#C8C1B4] sm:text-base">
                Terminal turística virtual de la agencia operadora académica{' '}
                <strong className="font-medium text-[#F5F0E6]">
                  Rutas de América Latina
                </strong>
                . Explora dos recorridos culturales por México y Perú junto con
                el sistema de información turístico que respalda la operación.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ImmersiveNavButton
                eyebrow="Sala 2 · 5 estaciones"
                label="Explorar México Mágico"
                meta="CDMX · Teotihuacán · Oaxaca · Chichén Itzá · Cancún*"
                accent="mexico"
                onClick={() => onNavigate('/sala/mexico')}
              />
              <ImmersiveNavButton
                eyebrow="Sala 3 · 5 estaciones"
                label="Explorar Perú Ancestral"
                meta="Lima · Cusco · Valle Sagrado · Ollantaytambo · Machu Picchu"
                accent="peru"
                onClick={() => onNavigate('/sala/peru')}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/sala/centro-sit')}
                className="inline-flex items-center gap-2 rounded-[3px] border border-[#3B8C66]/55 bg-[#276749]/25 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6] hover:border-[#48B882] hover:bg-[#276749]/40 transition-colors cursor-pointer"
              >
                <Database className="h-4 w-4 text-[#48B882]" aria-hidden="true" />
                <span>Acceder al Sistema de Información Turístico</span>
              </button>
              <a
                href="/sin-webgl"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs text-[#C8C1B4] underline decoration-[#D9B77D]/45 underline-offset-4 hover:text-[#F5F0E6]"
              >
                Vista alternativa sin WebGL
              </a>
            </div>
          </div>

          {/* Espacio reservado explícitamente para el planeta Tierra 3D WebGL (Fase 3) */}
          <aside
            aria-label="Espacio reservado para el planeta Tierra tridimensional"
            className="lg:col-span-5"
          >
            <div className="relative flex aspect-square max-h-[380px] w-full mx-auto flex-col items-center justify-center rounded-[4px] border border-[#D9B77D]/30 bg-[#050E17]/75 p-6 text-center">
              <div
                className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[#D9B77D]/25"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-14 rounded-full border border-[#142C44]"
                aria-hidden="true"
              />
              <Globe2
                className="h-10 w-10 text-[#D9B77D]"
                strokeWidth={1.4}
                aria-hidden="true"
              />
              <p className="mt-4 font-display text-sm uppercase tracking-[0.18em] text-[#F5F0E6]">
                Planeta Tierra 3D (WebGL)
              </p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#C8C1B4]">
                Espacio reservado para el globo tridimensional interactivo en
                React Three Fiber con texturas terrestres verificadas, atmósfera
                y vuelo de cámara hacia México y Perú.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-[2px] border border-[#D9B77D]/35 bg-[#142C44]/70 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#E7CCA0]">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Planificado · Fase 3
              </span>
            </div>
          </aside>
        </section>

        {/* Selector detallado de destinos */}
        <section aria-labelledby="destinos-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9B77D]/20 pb-3">
            <div className="flex items-center gap-2 text-[#D9B77D]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <h2
                id="destinos-heading"
                className="font-display text-sm uppercase tracking-[0.2em] text-[#F5F0E6]"
              >
                Destinos de la operación académica
              </h2>
            </div>
            <span className="text-xs text-[#C8C1B4]">
              2 paquetes · 10 estaciones estructuradas
            </span>
          </div>

          <DestinationSelector
            destinations={DESTINATIONS}
            onSelect={(id) => onNavigate(`/sala/${id}`)}
          />
        </section>

        {/* Controles rápidos de accesibilidad y aviso académico */}
        <section
          aria-label="Preferencias de accesibilidad y aviso"
          className="space-y-4 border-t border-[#D9B77D]/20 pt-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <AccessibilityControls />
            <p className="text-xs text-[#C8C1B4]">
              * Cancún corresponde a una extensión recreativa opcional del
              paquete México Mágico.
            </p>
          </div>
          <AcademicSimulationBanner />
        </section>
      </div>
    </div>
  );
}
