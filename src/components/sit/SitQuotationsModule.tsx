import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Minus,
  Plus,
  Printer,
  Users,
} from 'lucide-react';
import type { Quotation } from '@/types/sit';
import { calculateRoomsRequired, getAvailableRooms } from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';
import {
  DESTINATION_MEDIA,
  formatCop,
  getQuotationStatusMeta,
} from './formatters';

export interface SitQuotationsModuleProps {
  initialPackageId?: string;
  onConvertSuccess: (reservationId: string) => void;
}

const DEMO_EXTRA_PERIOD = 'Salida demostrativa adicional (escenario independiente)';

export function SitQuotationsModule({
  initialPackageId,
  onConvertSuccess,
}: SitQuotationsModuleProps): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getPackages = useSitStore((s) => s.getPackages);
  const createQuotation = useSitStore((s) => s.createQuotation);
  const convertQuotationToReservation = useSitStore(
    (s) => s.convertQuotationToReservation,
  );

  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    initialPackageId || 'MX-MAGICO',
  );
  const [passengerCount, setPassengerCount] = useState<number>(2);
  const [periodMode, setPeriodMode] = useState<'BASE' | 'DEMO'>('BASE');
  const [notes, setNotes] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [latestQuotation, setLatestQuotation] = useState<Quotation | null>(null);
  const [customerLabel, setCustomerLabel] = useState<string>('');

  useEffect(() => {
    if (initialPackageId) {
      setSelectedPackageId(initialPackageId);
    }
  }, [initialPackageId]);

  const packages = useMemo(
    () => getPackages({ activeOnly: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const selectedPkg = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? packages[0]!,
    [packages, selectedPackageId],
  );

  const activePeriodLabel =
    periodMode === 'BASE'
      ? snapshot.settings.defaultPeriodLabel
      : DEMO_EXTRA_PERIOD;

  const availableRoomsForPeriod = useMemo(
    () =>
      getAvailableRooms(snapshot, selectedPkg.id, {
        startDate: null,
        endDate: null,
        periodLabel: activePeriodLabel,
      }),
    [snapshot, selectedPkg.id, activePeriodLabel],
  );

  const roomsRequired = calculateRoomsRequired(passengerCount, 2);
  const availableCapacityPax = availableRoomsForPeriod.reduce(
    (sum, r) => sum + r.capacity,
    0,
  );
  const hasCapacity = availableCapacityPax >= passengerCount;
  const previewTotalCop = selectedPkg.pricePerPassengerCop * passengerCount;

  const handleGenerateQuotation = () => {
    setFeedback(null);
    const res = createQuotation({
      packageId: selectedPkg.id,
      passengerCount,
      periodLabel: activePeriodLabel,
      notes: notes.trim() || null,
      origin: 'VISITOR',
    });

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }

    setLatestQuotation(res.data);
    setFeedback({
      type: 'ok',
      text: `Cotización ${res.data.code} generada correctamente (simulación académica).`,
    });
  };

  const handleConvert = (
    quotationId: string,
    status: 'PENDIENTE' | 'CONFIRMADA',
  ) => {
    setFeedback(null);
    const res = convertQuotationToReservation(quotationId, {
      status,
      customerLabel: customerLabel.trim() || undefined,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Reserva simulada ${res.data.code} creada (${res.data.status}) con habitación ${res.data.assignedRoomIds.join(', ')}.`,
    });
    onConvertSuccess(res.data.id);
  };

  return (
    <div className="space-y-6">
      {/* Indicador de pasos */}
      <ol className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs shadow-xs sm:grid-cols-4">
        {[
          { num: 1, label: 'Destino', active: true },
          { num: 2, label: 'Configuración', active: true },
          { num: 3, label: 'Resumen tarifario', active: true },
          { num: 4, label: 'Reserva simulada', active: Boolean(latestQuotation) },
        ].map((step) => (
          <li
            key={step.num}
            className="flex items-center gap-2 rounded-lg px-2 py-1"
          >
            <span
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                step.active
                  ? 'bg-[#059669] text-white'
                  : 'bg-[#F1F5F9] text-[#64748B]'
              }`}
            >
              {step.num}
            </span>
            <span
              className={`font-medium ${
                step.active ? 'text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {/* Layout moderno de 2 columnas: izquierda pasos 1-2, derecha resumen sticky */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Paso 1: Destino */}
          <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              1. Selecciona el paquete turístico
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {packages.map((pkg) => {
                const media = DESTINATION_MEDIA[pkg.countryCode];
                const isSelected = pkg.id === selectedPkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setSelectedPackageId(pkg.id);
                      setFeedback(null);
                    }}
                    aria-pressed={isSelected}
                    className={`overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#059669] bg-emerald-50/40 ring-2 ring-[#059669]/20'
                        : 'border-[#E2E8F0] bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="relative h-28 w-full overflow-hidden">
                      <img
                        src={media.hero}
                        alt={media.alt}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#064E3B]">
                        {pkg.durationDays}d / {pkg.durationNights}n
                      </span>
                    </div>
                    <div className="p-3.5">
                      <h3 className="text-sm font-semibold text-[#0F172A]">
                        {pkg.name}
                      </h3>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold text-[#059669]">
                          {formatCop(pkg.pricePerPassengerCop)}
                        </span>
                        <span className="text-[11px] font-medium text-[#64748B]">
                          {pkg.availableRooms}/{pkg.totalRooms} hab. libres
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Paso 2: Configuración */}
          <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              2. Configura viajeros y salida
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div>
                <label
                  htmlFor="sit-quote-pax"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  Cantidad de pasajeros
                </label>
                <p className="text-xs text-[#64748B]">
                  Requiere <strong>{roomsRequired}</strong> habitación(es) doble(s) ·
                  Máx. {selectedPkg.maxPassengersPerDeparture} pax
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Disminuir pasajeros"
                  onClick={() => setPassengerCount((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  id="sit-quote-pax"
                  type="number"
                  min={1}
                  max={selectedPkg.maxPassengersPerDeparture}
                  value={passengerCount}
                  onChange={(e) => {
                    const val = Number.parseInt(e.target.value, 10);
                    setPassengerCount(Number.isFinite(val) ? Math.max(1, val) : 1);
                  }}
                  className="h-9 w-16 rounded-lg border border-[#E2E8F0] bg-white text-center text-sm font-semibold text-[#0F172A]"
                />
                <button
                  type="button"
                  aria-label="Aumentar pasajeros"
                  onClick={() =>
                    setPassengerCount((p) =>
                      Math.min(selectedPkg.maxPassengersPerDeparture, p + 1),
                    )
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F172A]">
                Salida turística de la simulación
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPeriodMode('BASE')}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                    periodMode === 'BASE'
                      ? 'border-[#059669] bg-emerald-50/50 text-[#0F172A]'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-emerald-300'
                  }`}
                >
                  <p className="font-semibold">Salida base del estudio</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Respeta las 3 habitaciones ya ocupadas en semilla
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodMode('DEMO')}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                    periodMode === 'DEMO'
                      ? 'border-[#059669] bg-emerald-50/50 text-[#0F172A]'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-emerald-300'
                  }`}
                >
                  <p className="font-semibold">Salida demostrativa adicional</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Escenario independiente (4 habitaciones libres)
                  </p>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sit-quote-notes"
                className="block text-xs font-semibold text-[#0F172A]"
              >
                Notas de la simulación (opcional, sin datos personales reales)
              </label>
              <input
                id="sit-quote-notes"
                type="text"
                maxLength={240}
                placeholder="Ej. Consulta demostrativa de grupo universitario"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>

            {!hasCapacity && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Sin cupo suficiente en esta salida ({availableRoomsForPeriod.length}{' '}
                  habitación(es) / {availableCapacityPax} cupo(s) disponibles). Reduce los
                  pasajeros, cancela una reserva existente o elige la salida demostrativa
                  adicional.
                </span>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha sticky: Paso 3 Resumen */}
        <aside className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
              Resumen de cotización
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#0F172A]">
              {selectedPkg.name}
            </h2>
          </div>

          <dl className="space-y-2.5 border-y border-[#E2E8F0] py-4 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Duración</dt>
              <dd className="font-medium text-[#0F172A]">
                {selectedPkg.durationDays} días / {selectedPkg.durationNights} noches
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Tarifa por pasajero</dt>
              <dd className="font-medium text-[#0F172A]">
                {formatCop(selectedPkg.pricePerPassengerCop)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Viajeros / Habitaciones</dt>
              <dd className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                <Users className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                {passengerCount} pax ·{' '}
                <BedDouble className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                {roomsRequired} hab.
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Disponibilidad en salida</dt>
              <dd
                className={`font-semibold ${
                  hasCapacity ? 'text-[#16A34A]' : 'text-[#DC2626]'
                }`}
              >
                {availableRoomsForPeriod.length} hab. ({availableCapacityPax} pax)
              </dd>
            </div>
          </dl>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-[#0F172A]">
              Total estimado
            </span>
            <span className="text-2xl font-bold text-[#059669]">
              {formatCop(previewTotalCop)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleGenerateQuotation}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] cursor-pointer"
          >
            Generar cotización simulada
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="text-[11px] leading-relaxed text-[#64748B]">
            Excluye vuelos internacionales, gastos personales y servicios no descritos.
            Simulación académica sin pagos reales.
          </p>
        </aside>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Paso 4: Resultado reciente y conversión */}
      {latestQuotation && (
        <section className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
                Paso 4 · Cotización generada ({latestQuotation.code})
              </p>
              <h3 className="mt-0.5 text-lg font-bold text-[#0F172A]">
                {formatCop(latestQuotation.totalPriceCop)} ·{' '}
                {latestQuotation.passengerCount} pasajero(s) ·{' '}
                {latestQuotation.roomsRequired} habitación(es)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
              Imprimir cotización
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              maxLength={80}
              placeholder="Etiqueta de cliente ficticio (ej. Viajero Demo 07)"
              value={customerLabel}
              onChange={(e) => setCustomerLabel(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
            />
            <button
              type="button"
              onClick={() => handleConvert(latestQuotation.id, 'PENDIENTE')}
              className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 cursor-pointer"
            >
              Convertir en reserva pendiente
            </button>
            <button
              type="button"
              onClick={() => handleConvert(latestQuotation.id, 'CONFIRMADA')}
              className="inline-flex items-center justify-center rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
            >
              Confirmar reserva simulada
            </button>
          </div>
        </section>
      )}

      {/* Historial de cotizaciones */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Cotizaciones registradas en la sesión ({snapshot.quotations.length})
        </h3>
        {snapshot.quotations.length === 0 ? (
          <p className="mt-3 text-xs text-[#64748B]">
            Aún no hay cotizaciones generadas. Configura los parámetros arriba y pulsa
            «Generar cotización simulada».
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-3">Código</th>
                  <th className="py-2.5 pr-3">Paquete</th>
                  <th className="py-2.5 pr-3">Pasajeros</th>
                  <th className="py-2.5 pr-3">Hab.</th>
                  <th className="py-2.5 pr-3">Total COP</th>
                  <th className="py-2.5 pr-3">Estado</th>
                  <th className="py-2.5 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {snapshot.quotations.map((q) => {
                  const statusMeta = getQuotationStatusMeta(q.status);
                  return (
                    <tr key={q.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3 font-mono font-semibold text-[#059669]">
                        {q.code}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#0F172A]">
                        {q.packageId}
                      </td>
                      <td className="py-3 pr-3 text-[#475569]">{q.passengerCount}</td>
                      <td className="py-3 pr-3 text-[#475569]">{q.roomsRequired}</td>
                      <td className="py-3 pr-3 font-semibold text-[#0F172A]">
                        {formatCop(q.totalPriceCop)}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {q.status === 'VIGENTE' ? (
                          <button
                            type="button"
                            onClick={() => handleConvert(q.id, 'CONFIRMADA')}
                            className="rounded-lg bg-[#059669] px-3 py-1 text-xs font-medium text-white hover:bg-[#047857] cursor-pointer"
                          >
                            Reservar
                          </button>
                        ) : (
                          <span className="font-mono text-xs text-[#64748B]">
                            {q.convertedReservationId ?? '—'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
