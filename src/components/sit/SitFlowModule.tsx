import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Database,
  Globe,
  Pause,
  Plane,
  Play,
  RotateCcw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';
import { formatCop } from './formatters';

interface FlowStage {
  id: string;
  order: number;
  title: string;
  shortLabel: string;
  icon: typeof User;
  role: string;
  receives: string;
  processes: string;
  transmits: string;
  exampleMx: string;
  examplePe: string;
}

const FLOW_STAGES: FlowStage[] = [
  {
    id: 'cliente',
    order: 1,
    title: 'Cliente / Visitante',
    shortLabel: 'Cliente',
    icon: User,
    role: 'Inicia la demanda turística seleccionando un circuito cultural y definiendo la cantidad de viajeros.',
    receives: 'Información inmersiva de destinos, itinerarios de 5 días / 4 noches y tarifas simuladas en COP.',
    processes: 'Evalúa el destino de interés (México Mágico o Perú Ancestral) y el tamaño de su grupo.',
    transmits: 'Solicitud de cotización con paquete, pasajeros y periodo de viaje.',
    exampleMx: 'Un viajero explora Ciudad de México, Teotihuacán, Oaxaca y Chichén Itzá y solicita cotización para 2 personas.',
    examplePe: 'Un viajero recorre Lima, Cusco, Valle Sagrado y Machu Picchu y consulta disponibilidad para 2 personas.',
  },
  {
    id: 'plataforma',
    order: 2,
    title: 'Plataforma Web Inmersiva',
    shortLabel: 'Plataforma web',
    icon: Globe,
    role: 'Canal digital que conecta las experiencias inmersivas públicas con los módulos operativos del SIT.',
    receives: 'Interacciones del visitante, selección de destino y parámetros del simulador.',
    processes: 'Valida formatos de entrada con Zod, aplica reglas de interfaz sin recopilar datos personales reales.',
    transmits: 'Petición estructurada hacia el servicio de cotizaciones y reservas.',
    exampleMx: 'La interfaz muestra México Mágico (COP 4.800.000/pax) y aclara que Cancún es extensión opcional.',
    examplePe: 'La interfaz presenta Perú Ancestral (COP 5.600.000/pax) con vuelos internacionales excluidos.',
  },
  {
    id: 'cotizacion',
    order: 3,
    title: 'Cotización y Reserva',
    shortLabel: 'Cotización y reserva',
    icon: ClipboardList,
    role: 'Calcula tarifas unitarias, costos estimados y habitaciones requeridas antes de formalizar la reserva.',
    receives: 'Código de paquete, número de pasajeros y fechas o salida seleccionada.',
    processes: 'Ejecuta quotationService (tarifa × pasajeros, habitaciones = techo(pax/2), sin suplemento individual inicial).',
    transmits: 'Cotización estructurada (COT-XXX) lista para convertirse en reserva (R-XXX).',
    exampleMx: '2 pasajeros en México Mágico = COP 9.600.000 (1 habitación doble, margen estimado COP 2.300.000).',
    examplePe: '2 pasajeros en Perú Ancestral = COP 11.200.000 (1 habitación doble, margen estimado COP 3.200.000).',
  },
  {
    id: 'sit',
    order: 4,
    title: 'Sistema de Información (SIT)',
    shortLabel: 'Sistema de información',
    icon: Database,
    role: 'Núcleo lógico que centraliza inventarios, reglas anti-sobreventa, persistencia local e indicadores KPI.',
    receives: 'Solicitudes de cotización, reserva, confirmación, cancelación y encuestas.',
    processes: 'Verifica disponibilidad física, bloquea habitaciones, guarda instantáneas de precio/costo en localStorage y recalcula KPIs.',
    transmits: 'Asignaciones de inventario hacia alojamiento/proveedores y métricas actualizadas al Dashboard.',
    exampleMx: 'Controla las 4 habitaciones dobles de México (3 ocupadas en semilla: HAB-MX-01 a 03; 1 disponible: HAB-MX-04).',
    examplePe: 'Controla las 4 habitaciones dobles de Perú (3 ocupadas en semilla: HAB-PE-01 a 03; 1 disponible: HAB-PE-04).',
  },
  {
    id: 'proveedores',
    order: 5,
    title: 'Hotel y Proveedores Simulados',
    shortLabel: 'Hotel y proveedores',
    icon: Building2,
    role: 'Representa la red operativa ficticia de alojamiento, transporte interno y guianza cultural.',
    receives: 'Orden de bloqueo de habitación doble y requerimientos de traslado/guianza por paquete.',
    processes: 'Asigna unidad habitacional específica (p. ej. HAB-MX-04) y coordina logística del itinerario.',
    transmits: 'Disponibilidad confirmada y estructura de costos operativos (operational-costs.json).',
    exampleMx: 'Hotel Simulado México + Operador Terrestre + Guianza Cultural (costo operativo total COP 3.650.000/pax).',
    examplePe: 'Hotel Simulado Perú + Operador de Tren y Transporte + Guianza Patrimonial (costo COP 4.000.000/pax).',
  },
  {
    id: 'confirmacion',
    order: 6,
    title: 'Confirmación y Comprobante',
    shortLabel: 'Confirmación',
    icon: CheckCircle2,
    role: 'Formaliza el estado de la reserva, actualiza finanzas efectivas y emite comprobante imprimible.',
    receives: 'Confirmación explícita del operador o visitante en la simulación.',
    processes: 'Cambia estado PENDIENTE → CONFIRMADA de forma idempotente, reconoce ingresos/costos y genera comprobante.',
    transmits: 'Código de reserva confirmado, pasajeros asignados y reflejo inmediato en el Dashboard.',
    exampleMx: 'Reserva confirmada R-001 (México): 2 pasajeros ficticios, HAB-MX-01, COP 9.600.000 reconocidos.',
    examplePe: 'Reserva confirmada R-004 (Perú): 2 pasajeros ficticios, HAB-PE-01, COP 11.200.000 reconocidos.',
  },
  {
    id: 'viaje',
    order: 7,
    title: 'Viaje y Evaluación de Calidad',
    shortLabel: 'Viaje',
    icon: Plane,
    role: 'Cierra el ciclo turístico mediante la ejecución del circuito y la encuesta de satisfacción posterior.',
    receives: 'Experiencia vivida por el pasajero y calificación en escala 1 a 5 más recomendación.',
    processes: 'Registra la encuesta en surveyService y recalcula el índice de satisfacción y recomendación.',
    transmits: 'Retroalimentación continua para la toma de decisiones en el Centro SIT.',
    exampleMx: 'Encuesta post-viaje de México alimenta el promedio global (base inicial 4,6/5 = 92 % satisfacción).',
    examplePe: 'Encuesta post-viaje de Perú actualiza recomendación (base inicial 100 %) sin alterar datos semilla.',
  },
];

interface SimulationStep {
  stepNumber: number;
  stageIndex: number;
  title: string;
  detail: string;
  liveDataLabel: string;
}

export function SitFlowModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getPackageById = useSitStore((s) => s.getPackageById);
  const getOccupancySummary = useSitStore((s) => s.getOccupancySummary);
  const getFinancialSummary = useSitStore((s) => s.getFinancialSummary);

  const [selectedStageIndex, setSelectedStageIndex] = useState<number>(0);
  const [demoDestination, setDemoDestination] = useState<'MX' | 'PE'>('MX');
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [simStepIndex, setSimStepIndex] = useState<number>(-1);

  const pkgId = demoDestination === 'MX' ? 'MX-MAGICO' : 'PE-ANCESTRAL';
  const pkgSummary = useMemo(
    () => getPackageById(pkgId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot, pkgId],
  );
  const occupancy = useMemo(
    () => getOccupancySummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );
  const financial = useMemo(
    () => getFinancialSummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const simulationSteps: SimulationStep[] = useMemo(() => {
    const destName = demoDestination === 'MX' ? 'México Mágico' : 'Perú Ancestral';
    const unitPrice = pkgSummary?.pricePerPassengerCop ?? 0;
    const unitCost = pkgSummary?.unitCostCop ?? 0;
    const samplePax = 2;
    const sampleTotal = unitPrice * samplePax;
    const sampleMargin = (unitPrice - unitCost) * samplePax;
    const availRooms = pkgSummary?.availableRooms ?? 0;
    const totalRooms = pkgSummary?.totalRooms ?? 4;
    const nextRoomCode = demoDestination === 'MX' ? 'HAB-MX-04' : 'HAB-PE-04';

    return [
      {
        stepNumber: 1,
        stageIndex: 0,
        title: '1. Selección de destino',
        detail: `El cliente elige el circuito ${destName} para ${samplePax} pasajeros ficticios.`,
        liveDataLabel: `Destino activo: ${destName} (${pkgId})`,
      },
      {
        stepNumber: 2,
        stageIndex: 1,
        title: '2. Generación de cotización',
        detail: `La plataforma valida parámetros y solicita el cálculo tarifario en COP.`,
        liveDataLabel: `Tarifa unitaria: ${formatCop(unitPrice)} × ${samplePax} = ${formatCop(sampleTotal)}`,
      },
      {
        stepNumber: 3,
        stageIndex: 2,
        title: '3. Consulta de datos del paquete',
        detail: `packageService obtiene itinerario (5d/4n), rubros operativos y margen unitario.`,
        liveDataLabel: `Costo unitario: ${formatCop(unitCost)} · Margen proyectado (2 pax): ${formatCop(sampleMargin)}`,
      },
      {
        stepNumber: 4,
        stageIndex: 3,
        title: '4. Verificación de disponibilidad',
        detail: `accommodationService evalúa habitaciones activas y reservas bloqueantes sin sobreventa.`,
        liveDataLabel: `Disponibles en ${demoDestination}: ${availRooms} de ${totalRooms} habitaciones dobles`,
      },
      {
        stepNumber: 5,
        stageIndex: 4,
        title: '5. Consulta de habitaciones y proveedores',
        detail: `Se identifica el hotel simulado y la unidad disponible (${availRooms > 0 ? nextRoomCode : 'Sin cupo en salida base'}).`,
        liveDataLabel: `Ocupación global actual: ${occupancy.occupiedRooms}/${occupancy.totalRooms} (${occupancy.occupancyRatePercent} %)`,
      },
      {
        stepNumber: 6,
        stageIndex: 3,
        title: '6. Representación de solicitud de reserva',
        detail: `El SIT prepara la estructura de reserva (sin modificar registros reales hasta confirmación explícita).`,
        liveDataLabel: `Reservas registradas: ${financial.totalReservations} (${financial.confirmedReservations} confirmadas)`,
      },
      {
        stepNumber: 7,
        stageIndex: 5,
        title: '7. Procesamiento de confirmación',
        detail: `Al confirmar en el Simulador de Reservas, el estado pasa a CONFIRMADA y se reconocen ingresos/costos.`,
        liveDataLabel: `Ingresos confirmados actuales: ${formatCop(financial.revenueCop)}`,
      },
      {
        stepNumber: 8,
        stageIndex: 6,
        title: '8. Resultado final y seguimiento',
        detail: `El viaje culmina con la encuesta de satisfacción que retroalimenta el Dashboard Inteligente.`,
        liveDataLabel: `Demostración visual completada (ningún registro fue alterado).`,
      },
    ];
  }, [demoDestination, pkgId, pkgSummary, occupancy, financial]);

  useEffect(() => {
    if (!simRunning) return;
    const timer = window.setInterval(() => {
      setSimStepIndex((prev) => {
        const next = prev + 1;
        if (next >= simulationSteps.length) {
          setSimRunning(false);
          return simulationSteps.length - 1;
        }
        const stageIdx = simulationSteps[next]?.stageIndex ?? 0;
        setSelectedStageIndex(stageIdx);
        return next;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [simRunning, simulationSteps]);

  const handleStartOrToggleSim = () => {
    if (simRunning) {
      setSimRunning(false);
      return;
    }
    if (simStepIndex < 0 || simStepIndex >= simulationSteps.length - 1) {
      setSimStepIndex(0);
      setSelectedStageIndex(simulationSteps[0]?.stageIndex ?? 0);
    }
    setSimRunning(true);
  };

  const handleResetSim = () => {
    setSimRunning(false);
    setSimStepIndex(-1);
    setSelectedStageIndex(0);
  };

  const activeStage = FLOW_STAGES[selectedStageIndex] ?? FLOW_STAGES[0]!;
  const currentSimStep =
    simStepIndex >= 0 ? simulationSteps[simStepIndex] ?? null : null;

  return (
    <div className="space-y-6">
      {/* Barra superior de control */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#0F172A]">
            Cadena de procesamiento del Sistema de Información Turístico
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[#64748B]">
            Haz clic en cada etapa para inspeccionar entradas, procesamiento y salidas, o ejecuta la simulación guiada con los datos vivos del sistema (solo lectura).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDemoDestination('MX')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                demoDestination === 'MX'
                  ? 'bg-[#059669] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Ejemplo México
            </button>
            <button
              type="button"
              onClick={() => setDemoDestination('PE')}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                demoDestination === 'PE'
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Ejemplo Perú
            </button>
          </div>

          <button
            type="button"
            onClick={handleStartOrToggleSim}
            className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] cursor-pointer"
          >
            {simRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pausar demostración
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {simStepIndex >= simulationSteps.length - 1
                  ? 'Repetir simulación'
                  : 'Simular funcionamiento del SIT'}
              </>
            )}
          </button>

          {simStepIndex >= 0 && (
            <button
              type="button"
              onClick={handleResetSim}
              aria-label="Reiniciar visualización del flujo"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar
            </button>
          )}
        </div>
      </div>

      {/* Estado en vivo de la simulación */}
      {currentSimStep && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#059669] animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wide text-[#064E3B]">
                Demostración visual · Paso {currentSimStep.stepNumber} de{' '}
                {simulationSteps.length}
              </span>
            </div>
            <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              Solo lectura (no modifica reservas)
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#0F172A]">
            {currentSimStep.title}
          </p>
          <p className="mt-0.5 text-xs text-[#475569]">{currentSimStep.detail}</p>
          <p className="mt-2 font-mono text-xs font-medium text-[#064E3B]">
            {currentSimStep.liveDataLabel}
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70">
            <div
              className="h-full rounded-full bg-[#059669] transition-all duration-300"
              style={{
                width: `${Math.round(((simStepIndex + 1) / simulationSteps.length) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Diagrama de 7 nodos interactivos */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {FLOW_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = idx === selectedStageIndex;
            const isCompletedInSim =
              currentSimStep !== null && idx < currentSimStep.stageIndex;
            const isActiveInSim =
              currentSimStep !== null && idx === currentSimStep.stageIndex;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStageIndex(idx)}
                aria-pressed={isSelected}
                className={`group relative flex flex-col items-start gap-2.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isActiveInSim
                    ? 'border-[#059669] bg-emerald-50 ring-2 ring-[#059669]/25'
                    : isSelected
                      ? 'border-[#059669] bg-[#F8FAFC] shadow-xs'
                      : isCompletedInSim
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-[#E2E8F0] bg-white hover:border-emerald-300 hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                      isActiveInSim || isSelected
                        ? 'border-emerald-200 bg-[#059669] text-white'
                        : isCompletedInSim
                          ? 'border-emerald-200 bg-emerald-100 text-[#059669]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#94A3B8]">
                    0{stage.order}
                  </span>
                </div>
                <span className="text-xs font-semibold leading-snug text-[#0F172A]">
                  {stage.shortLabel}
                </span>
                <span className="text-[11px] font-medium text-[#64748B]">
                  {isActiveInSim
                    ? 'Procesando…'
                    : isCompletedInSim
                      ? 'Verificado'
                      : 'Inspeccionar'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel contextual del nodo seleccionado */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#059669]">
              Etapa 0{activeStage.order}
            </span>
            <h3 className="text-base font-semibold text-[#0F172A]">
              {activeStage.title}
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-[#475569]">
            {activeStage.role}
          </p>

          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0D9488]">
                Información que recibe
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {activeStage.receives}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#059669]">
                Procesamiento en el SIT
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {activeStage.processes}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#064E3B]">
                Información que transmite
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {activeStage.transmits}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
              Aplicación al estudio ({demoDestination === 'MX' ? 'México' : 'Perú'})
            </p>
            <p className="text-sm leading-relaxed text-[#0F172A]">
              {demoDestination === 'MX'
                ? activeStage.exampleMx
                : activeStage.examplePe}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3.5 text-xs text-[#475569]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B]">
              <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              Privacidad por diseño
            </p>
            <p className="mt-1 leading-relaxed">
              El SIT opera con códigos ficticios y almacenamiento local aislado
              (<code className="text-[#064E3B]">rutas-america-latina:sit:v1</code>). Sin
              pagos ni datos personales reales.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
