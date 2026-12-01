import { useMemo, useState, type ReactElement } from 'react';
import {
  ArrowRight,
  Calendar,
  Eye,
  Info,
  Megaphone,
  MessageCircle,
  Printer,
  Share2,
  Target,
  X,
} from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';
import { HorizontalMetricBars } from './SitCharts';
import { DESTINATION_MEDIA, formatCop } from './formatters';

export interface SitMarketingModuleProps {
  onGoToQuotation: (packageId: string) => void;
}

const BUDGET_ITEMS = [
  {
    id: 'diseno',
    label: 'Diseño de piezas gráficas y carruseles',
    amountCop: 120_000,
    color: '#059669',
  },
  {
    id: 'video',
    label: 'Producción y edición básica de videos',
    amountCop: 150_000,
    color: '#0D9488',
  },
  {
    id: 'pauta',
    label: 'Pauta digital de prueba',
    amountCop: 200_000,
    color: '#064E3B',
  },
] as const;

const TOTAL_MARKETING_BUDGET_COP = BUDGET_ITEMS.reduce(
  (sum, item) => sum + item.amountCop,
  0,
);

const PROMO_CHANNELS = [
  {
    name: 'Instagram',
    role: 'Carruseles fotográficos, historias interactivas y piezas visuales de alto impacto sobre cultura, patrimonio y gastronomía.',
    frequency: '3 publicaciones y 3 historias/semana (plan de prueba)',
  },
  {
    name: 'Facebook',
    role: 'Publicaciones informativas detalladas de paquetes, itinerarios, condiciones académicas y atención a familias y grupos.',
    frequency: 'Difusión paralela al calendario semanal',
  },
  {
    name: 'TikTok',
    role: 'Videos breves dinámicos destacando experiencias icónicas de México Mágico y Perú Ancestral.',
    frequency: 'Videos cortos semanales según etapa de campaña',
  },
  {
    name: 'WhatsApp Business',
    role: 'Canal directo de atención consultiva para resolver dudas, enviar cotizaciones y hacer seguimiento (sin número comercial real).',
    frequency: 'Atención bajo consulta (simulación académica)',
  },
] as const;

const WEEKLY_CALENDAR = [
  {
    week: 'Semana 1',
    focus: 'Lanzamiento de la agencia y presentación de la campaña',
    detail:
      'Presentación de Rutas de América Latina («Experiencias que inspiran»), propuesta de valor y concepto «Dos destinos, miles de historias».',
  },
  {
    week: 'Semana 2',
    focus: 'Promoción de México Mágico',
    detail:
      'Carruseles culturales, gastronomía tradicional, Ciudad de México, Teotihuacán, Oaxaca, Chichén Itzá y extensión opcional a Cancún.',
  },
  {
    week: 'Semana 3',
    focus: 'Promoción de Perú Ancestral',
    detail:
      'Videos breves de historia incaica y paisajes andinos: Lima, Cusco, Valle Sagrado, Ollantaytambo y Machu Picchu.',
  },
  {
    week: 'Semana 4',
    focus: 'Conversión, preguntas frecuentes y seguimiento',
    detail:
      'Resolución de dudas sobre inclusiones/exclusiones, tarifas simuladas y llamado a la acción hacia el simulador de cotizaciones.',
  },
] as const;

export function SitMarketingModule({
  onGoToQuotation,
}: SitMarketingModuleProps): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getPackages = useSitStore((s) => s.getPackages);
  const getFinancialSummary = useSitStore((s) => s.getFinancialSummary);

  const [enlargedPkgId, setEnlargedPkgId] = useState<string | null>(null);

  const packages = useMemo(
    () => getPackages({ activeOnly: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );
  const financial = useMemo(
    () => getFinancialSummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  // Operaciones generadas por visitantes durante la sesión (sin atribuir las 6 reservas semilla)
  const sessionQuotationsCount = snapshot.quotations.filter(
    (q) => q.origin !== 'SEED',
  ).length;
  const sessionReservationsCount = snapshot.reservations.filter(
    (r) => r.origin !== 'SEED' && r.status !== 'CANCELADA',
  ).length;

  const budgetBarItems = BUDGET_ITEMS.map((item) => ({
    id: item.id,
    label: item.label,
    value: item.amountCop,
    max: TOTAL_MARKETING_BUDGET_COP,
    displayValue: `${formatCop(item.amountCop)} (${Math.round((item.amountCop / TOTAL_MARKETING_BUDGET_COP) * 100)} %)`,
    color: item.color,
  }));

  const enlargedPkg = enlargedPkgId
    ? packages.find((p) => p.id === enlargedPkgId) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Encabezado de campaña oficial */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50 p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-[#064E3B]">
              <Megaphone className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
              Campaña promocional oficial del estudio
            </span>
            <h2 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
              «Dos destinos, miles de historias»
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
              <strong>Objetivo:</strong> dar a conocer los paquetes turísticos México Mágico
              y Perú Ancestral y generar solicitudes de información y cotización.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-right shadow-xs">
            <p className="text-[11px] font-medium text-[#64748B]">
              Presupuesto promocional simulado
            </p>
            <p className="text-xl font-bold text-[#059669]">
              {formatCop(TOTAL_MARKETING_BUDGET_COP)}
            </p>
            <p className="text-[11px] text-[#64748B]">Plan de prueba · 4 semanas</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B]">
              <Target className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
              Público objetivo
            </p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              Parejas, familias y grupos pequeños interesados en cultura, historia,
              gastronomía y viajes organizados hacia América Latina.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B]">
              <Share2 className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Frecuencia de prueba definida
            </p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              <strong>3 publicaciones y 3 historias por semana</strong> durante un mes
              (cuatro semanas temáticas), sin cuentas reales ni publicación externa.
            </p>
          </div>
        </div>
      </section>

      {/* Canales y Calendario */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
            <MessageCircle className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            Canales de promoción (simulados)
          </h3>
          <div className="space-y-2.5">
            {PROMO_CHANNELS.map((ch) => (
              <div
                key={ch.name}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0F172A]">{ch.name}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#64748B] ring-1 ring-inset ring-[#E2E8F0]">
                    Sin perfil externo
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[#475569]">{ch.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
            <Calendar className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            Calendario promocional (4 semanas)
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {WEEKLY_CALENDAR.map((item) => (
              <article
                key={item.week}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs"
              >
                <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  {item.week}
                </span>
                <h4 className="mt-2 font-bold text-[#0F172A]">{item.focus}</h4>
                <p className="mt-1 leading-relaxed text-[#475569]">{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Presupuesto promocional y separación respecto al margen bruto */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Desglose del presupuesto promocional
              </h3>
              <p className="text-xs text-[#64748B]">
                Separado de los costos operativos de los paquetes (no se descuenta del margen bruto base)
              </p>
            </div>
            <span className="text-sm font-bold text-[#059669]">
              Total: {formatCop(TOTAL_MARKETING_BUDGET_COP)}
            </span>
          </div>

          <HorizontalMetricBars items={budgetBarItems} />

          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              <tr>
                <th className="py-2">Concepto</th>
                <th className="py-2 text-right">Presupuesto COP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {BUDGET_ITEMS.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 text-[#334155]">{item.label}</td>
                  <td className="py-2 text-right font-mono font-medium text-[#0F172A]">
                    {formatCop(item.amountCop)}
                  </td>
                </tr>
              ))}
              <tr className="font-bold text-[#064E3B]">
                <td className="pt-2.5">Total presupuesto promocional</td>
                <td className="pt-2.5 text-right font-mono">
                  {formatCop(TOTAL_MARKETING_BUDGET_COP)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs text-[#334155]">
            <strong className="text-[#064E3B]">
              Escenario informativo separado (no corresponde a utilidad neta):
            </strong>{' '}
            Margen bruto actual ({formatCop(financial.grossMarginCop)}) menos presupuesto
            promocional simulado ({formatCop(TOTAL_MARKETING_BUDGET_COP)}) ={' '}
            <strong className="text-[#0F172A]">
              {formatCop(financial.grossMarginCop - TOTAL_MARKETING_BUDGET_COP)}
            </strong>
            . El margen bruto oficial del estudio se mantiene intacto en{' '}
            {formatCop(financial.grossMarginCop)}.
          </div>
        </section>

        {/* Indicadores de marketing: transparencia total sin inventar métricas */}
        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Indicadores de marketing
            </h3>
            <p className="text-xs text-[#64748B]">
              Distinción estricta entre métricas de campaña no ejecutada y registros del simulador
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              {
                label: 'Alcance en redes sociales',
                value: 'Sin datos',
                source: 'Campaña aún no ejecutada externamente',
              },
              {
                label: 'Interacciones (me gusta, comentarios, compartidos)',
                value: 'Sin datos',
                source: 'Campaña aún no ejecutada externamente',
              },
              {
                label: 'Consultas recibidas en canales externos',
                value: 'Sin datos',
                source: 'Sin integración con redes reales',
              },
              {
                label: 'Cotizaciones generadas en el simulador (sesión)',
                value: String(sessionQuotationsCount),
                source: 'Dato real del simulador local (origin ≠ SEED)',
              },
              {
                label: 'Reservas nuevas generadas en el simulador (sesión)',
                value: String(sessionReservationsCount),
                source:
                  'Dato real del simulador local (las 6 reservas semilla no se atribuyen a campaña)',
              },
            ].map((ind) => (
              <div
                key={ind.label}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <div>
                  <p className="font-semibold text-[#0F172A]">{ind.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">{ind.source}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-[#059669] ring-1 ring-inset ring-[#E2E8F0]">
                  {ind.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Folletos y piezas promocionales */}
      <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Folletos y piezas promocionales académicas
            </h3>
            <p className="text-xs text-[#64748B]">
              Piezas generadas con las fotografías verificadas del proyecto y los datos
              oficiales de cada paquete. Las imágenes promocionales son ilustrativas y no
              modifican los servicios contratados.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
          <span>
            Nota de auditoría: los archivos independientes de folletos comerciales no se
            encontraban adjuntos dentro de <code>docs/fuentes-originales/</code>; estas
            fichas promocionales reutilizan únicamente el contenido oficial del documento
            académico y recursos locales verificados.
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => {
            const media = DESTINATION_MEDIA[pkg.countryCode];
            return (
              <article
                key={pkg.id}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={media.hero}
                    alt={media.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2 text-white">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Dos destinos, miles de historias
                      </p>
                      <h4 className="text-base font-bold">{pkg.name}</h4>
                    </div>
                    <span className="rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#059669]">
                      {formatCop(pkg.pricePerPassengerCop)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 p-4 text-xs">
                  <p className="text-[#475569]">
                    <strong>Duración:</strong> {pkg.durationDays} días /{' '}
                    {pkg.durationNights} noches · <strong>Incluye:</strong> alojamiento,
                    desayunos, traslados programados, guía/coordinación y asistencia.
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    No incluye tiquetes internacionales ni gastos personales. Simulación
                    académica; no corresponde a oferta comercial vigente.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEnlargedPkgId(pkg.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      Ampliar folleto
                    </button>
                    <button
                      type="button"
                      onClick={() => onGoToQuotation(pkg.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1.5 font-semibold text-white hover:bg-[#047857] cursor-pointer"
                    >
                      Cotizar en simulador
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Modal de ampliación e impresión del folleto */}
      {enlargedPkg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="brochure-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
            <div className="relative h-56">
              <img
                src={DESTINATION_MEDIA[enlargedPkg.countryCode].hero}
                alt={DESTINATION_MEDIA[enlargedPkg.countryCode].alt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
              <button
                type="button"
                aria-label="Cerrar folleto"
                onClick={() => setEnlargedPkgId(null)}
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0F172A] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-5 bottom-4 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {snapshot.agency.name} · «{snapshot.agency.slogan}»
                </p>
                <h3 id="brochure-modal-title" className="mt-0.5 text-xl font-bold">
                  {enlargedPkg.name}
                </h3>
              </div>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <span className="font-semibold text-[#0F172A]">
                  Duración: {enlargedPkg.durationDays} días / {enlargedPkg.durationNights}{' '}
                  noches
                </span>
                <span className="text-lg font-bold text-[#059669]">
                  {formatCop(enlargedPkg.pricePerPassengerCop)} / persona
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-[#064E3B]">Incluye</p>
                  <ul className="mt-1.5 space-y-1 text-[#475569]">
                    {enlargedPkg.includes.map((i) => (
                      <li key={i}>• {i}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-[#475569]">No incluye</p>
                  <ul className="mt-1.5 space-y-1 text-[#475569]">
                    {enlargedPkg.excludes.map((i) => (
                      <li key={i}>• {i}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="rounded-xl bg-[#F8FAFC] p-3 text-[11px] text-[#64748B]">
                {snapshot.agency.academicSimulationDisclaimer} Los recorridos están
                sujetos a logística y los mapas son ilustrativos.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                  Imprimir / Guardar PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = enlargedPkg.id;
                    setEnlargedPkgId(null);
                    onGoToQuotation(id);
                  }}
                  className="rounded-lg bg-[#059669] px-4 py-2 font-semibold text-white hover:bg-[#047857] cursor-pointer"
                >
                  Ir al simulador
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
