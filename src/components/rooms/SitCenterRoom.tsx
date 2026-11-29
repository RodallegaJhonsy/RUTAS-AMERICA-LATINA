import type { ReactElement } from 'react';
import { ArrowRight, Database, Lock, Workflow } from 'lucide-react';
import {
  AcademicSimulationBanner,
  Button,
  InfoPanel,
  PhasePlaceholderNotice,
} from '@/components/ui';

export interface RoomNavProps {
  onNavigate: (path: string) => void;
}

const SIT_FLOW = [
  '1. Cliente',
  '2. Plataforma Web',
  '3. Solicitud / Reserva',
  '4. Base de Datos (SQLite)',
  '5. Proveedor Simulado',
  '6. Confirmación y Cupo',
  '7. Viaje y Evaluación',
];

export default function SitCenterRoom({
  onNavigate,
}: RoomNavProps): ReactElement {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-[#D9B77D]/20 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
            <Database className="h-4 w-4" aria-hidden="true" />
            Sala 4 · Centro de Sistemas de Información Turísticos
          </span>
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('/sala/dashboard')}
          >
            Ir al Dashboard
          </Button>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#F5F0E6]">
          Arquitectura del Sistema de Información Turístico
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
          Un sistema de información turístico integra personas, procedimientos,
          datos y herramientas tecnológicas para planear, promocionar, operar y
          evaluar los servicios de la agencia.
        </p>
      </header>

      <InfoPanel
        eyebrow="Flujo operativo del estudio"
        title="Cadena de información turística"
      >
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {SIT_FLOW.map((step) => (
            <li
              key={step}
              className="flex items-center gap-2 rounded-[3px] border border-[#D9B77D]/25 bg-[#142C44]/55 px-3 py-3 text-xs font-medium text-[#F5F0E6]"
            >
              <Workflow
                className="h-3.5 w-3.5 shrink-0 text-[#D9B77D]"
                aria-hidden="true"
              />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </InfoPanel>

      <div className="grid gap-6 md:grid-cols-2">
        <InfoPanel
          eyebrow="Protección de datos"
          title="Privacidad por diseño"
        >
          <p className="flex items-start gap-2">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-[#48B882]"
              aria-hidden="true"
            />
            <span>
              La plataforma no solicita, almacena ni publica datos personales
              reales (nombres, documentos, teléfonos, direcciones ni datos
              financieros). Los registros semilla utilizan códigos ficticios.
            </span>
          </p>
        </InfoPanel>

        <InfoPanel
          eyebrow="Estrategia promocional"
          title="Campaña «Dos destinos, miles de historias»"
        >
          <p>
            Presupuesto simulado de COP $470.000 distribuido en diseño gráfico,
            edición básica de video y pauta digital de prueba. Sin resultados de
            campaña reportados hasta que exista ejecución verificable.
          </p>
        </InfoPanel>
      </div>

      <PhasePlaceholderNotice
        phase="Fase 6"
        summary="La visualización interactiva paso a paso del flujo de reservas, el recorrido vivo por los 8 pasos del proceso de reserva y la tabla comparativa de herramientas SIT se completarán en la Fase 6, conectados a los datos de la Fase 2."
        plannedFeatures={[
          'Diagrama interactivo operable por teclado',
          'Seguimiento en vivo de una reserva semilla (R-001)',
          'Lista de verificación previa al viaje (Anexo B)',
          'Ficha completa de campaña sin métricas fabricadas',
        ]}
      />

      <AcademicSimulationBanner compact />
    </div>
  );
}
