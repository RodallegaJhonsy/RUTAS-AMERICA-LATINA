import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CheckCircle2,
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

  const handleConvert = (quotationId: string, status: 'PENDIENTE' | 'CONFIRMADA') => {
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
      {/* Paso 1: Selección de destino */}
      <section className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
          Paso 1 · Selección del paquete turístico
        </p>
        <div className="grid gap-4 md:grid-cols-2">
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
                className={`flex overflow-hidden rounded-[4px] border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#D9B77D] bg-[#142C44]'
                    : 'border-[#D9B77D]/20 bg-[#0B1C2C]/80 hover:border-[#D9B77D]/50'
                }`}
              >
                <img
                  src={media.hero}
                  alt={media.alt}
                  className="h-32 w-32 shrink-0 object-cover sm:w-36"
                />
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B77D]">
                      {pkg.durationDays} días / {pkg.durationNights} noches
                    </span>
                    <h3 className="mt-0.5 font-display text-sm font-semibold text-[#F5F0E6]">
                      {pkg.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-display text-base font-semibold text-[#E7CCA0]">
                      {formatCop(pkg.pricePerPassengerCop)}
                    </span>
                    <span className="text-[11px] text-[#C8C1B4]">
                      {pkg.availableRooms}/{pkg.totalRooms} hab. libres (base)
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pasos 2 y 3: Configuración y Resumen en vivo */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5 lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
            Paso 2 · Configuración de la cotización
          </p>

          <div className="space-y-2">
            <label
              htmlFor="sit-quote-pax"
              className="block text-xs font-medium text-[#F5F0E6]"
            >
              Cantidad de pasajeros (1 a {selectedPkg.maxPassengersPerDeparture})
            </label>
            <div className="flex items-center gap-3">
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
                className="w-28 rounded-[3px] border border-[#D9B77D]/30 bg-[#050E17] px-3 py-2 text-sm text-[#F5F0E6]"
              />
              <span className="text-xs text-[#C8C1B4]">
                Requiere <strong className="text-[#F5F0E6]">{roomsRequired}</strong>{' '}
                habitación(es) doble(s)
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#F5F0E6]">
              Salida turística de la simulación
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPeriodMode('BASE')}
                className={`rounded-[3px] border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  periodMode === 'BASE'
                    ? 'border-[#D9B77D] bg-[#142C44] text-[#F5F0E6]'
                    : 'border-[#D9B77D]/20 bg-[#050E17] text-[#C8C1B4]'
                }`}
              >
                <p className="font-semibold">Salida base del estudio</p>
                <p className="mt-0.5 text-[11px] opacity-80">
                  Respeta las 3 habitaciones ya ocupadas en semilla
                </p>
              </button>
              <button
                type="button"
                onClick={() => setPeriodMode('DEMO')}
                className={`rounded-[3px] border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  periodMode === 'DEMO'
                    ? 'border-[#D9B77D] bg-[#142C44] text-[#F5F0E6]'
                    : 'border-[#D9B77D]/20 bg-[#050E17] text-[#C8C1B4]'
                }`}
              >
                <p className="font-semibold">Salida demostrativa adicional</p>
                <p className="mt-0.5 text-[11px] opacity-80">
                  Escenario separado (4 habitaciones libres)
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sit-quote-notes"
              className="block text-xs font-medium text-[#F5F0E6]"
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
              className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-3 py-2 text-xs text-[#F5F0E6] placeholder:text-[#C8C1B4]/50"
            />
          </div>

          {!hasCapacity && (
            <div className="flex items-start gap-2 rounded-[3px] border border-[#E57373]/40 bg-[#E57373]/10 p-3 text-xs text-[#F29D9D]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Sin cupo suficiente en esta salida ({availableRoomsForPeriod.length}{' '}
                habitación(es) / {availableCapacityPax} cupo(s) disponibles). Reduce los
                pasajeros, cancela una reserva existente o selecciona la salida demostrativa
                adicional.
              </span>
            </div>
          )}
        </section>

        {/* Paso 3: Resumen */}
        <section className="flex flex-col justify-between space-y-4 rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90 p-5 lg:col-span-6">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
              Paso 3 · Resumen tarifario (simulación académica)
            </p>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-2 border-b border-[#D9B77D]/12 pb-2">
                <dt className="text-[#C8C1B4]">Paquete</dt>
                <dd className="font-semibold text-[#F5F0E6]">{selectedPkg.name}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#D9B77D]/12 pb-2">
                <dt className="text-[#C8C1B4]">Duración</dt>
                <dd className="text-[#F5F0E6]">
                  {selectedPkg.durationDays} días / {selectedPkg.durationNights} noches
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#D9B77D]/12 pb-2">
                <dt className="text-[#C8C1B4]">Tarifa por pasajero</dt>
                <dd className="text-[#F5F0E6]">
                  {formatCop(selectedPkg.pricePerPassengerCop)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#D9B77D]/12 pb-2">
                <dt className="text-[#C8C1B4]">Pasajeros / Habitaciones</dt>
                <dd className="inline-flex items-center gap-2 text-[#F5F0E6]">
                  <Users className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  {passengerCount} pax ·{' '}
                  <BedDouble className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  {roomsRequired} hab. doble(s)
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#D9B77D]/12 pb-2">
                <dt className="text-[#C8C1B4]">Disponibilidad en salida</dt>
                <dd
                  className={
                    hasCapacity
                      ? 'font-semibold text-[#7AE0AE]'
                      : 'font-semibold text-[#F29D9D]'
                  }
                >
                  {availableRoomsForPeriod.length} hab. ({availableCapacityPax} pax)
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-2">
                <dt className="text-sm font-semibold text-[#F5F0E6]">
                  Total estimado (COP)
                </dt>
                <dd className="font-display text-2xl font-semibold text-[#E7CCA0]">
                  {formatCop(previewTotalCop)}
                </dd>
              </div>
            </dl>

            <p className="text-[11px] text-[#C8C1B4]">
              Excluye vuelos internacionales, gastos personales y servicios no descritos.
              Simulación académica sin pagos reales.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateQuotation}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#D9B77D] px-4 py-2.5 text-xs font-semibold text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
          >
            Generar cotización simulada
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-[4px] border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#48B882]/45 bg-[#48B882]/12 text-[#7AE0AE]'
              : 'border-[#E57373]/45 bg-[#E57373]/12 text-[#F29D9D]'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Paso 4: Resultado reciente y conversión a reserva */}
      {latestQuotation && (
        <section className="space-y-4 rounded-[4px] border border-[#48B882]/35 bg-[#0A2026]/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7AE0AE]">
                Paso 4 · Cotización generada ({latestQuotation.code})
              </p>
              <h3 className="font-display text-lg font-semibold text-[#F5F0E6]">
                {formatCop(latestQuotation.totalPriceCop)} ·{' '}
                {latestQuotation.passengerCount} pasajero(s) ·{' '}
                {latestQuotation.roomsRequired} habitación(es)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/35 bg-[#081522] px-3 py-1.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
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
              className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-3 py-2 text-xs text-[#F5F0E6] placeholder:text-[#C8C1B4]/50 sm:col-span-1"
            />
            <button
              type="button"
              onClick={() => handleConvert(latestQuotation.id, 'PENDIENTE')}
              className="inline-flex items-center justify-center gap-1.5 rounded-[3px] border border-[#E2B15B]/45 bg-[#E2B15B]/15 px-3 py-2 text-xs font-semibold text-[#F1CA7E] hover:bg-[#E2B15B]/25 cursor-pointer"
            >
              Convertir en reserva pendiente
            </button>
            <button
              type="button"
              onClick={() => handleConvert(latestQuotation.id, 'CONFIRMADA')}
              className="inline-flex items-center justify-center gap-1.5 rounded-[3px] bg-[#48B882] px-3 py-2 text-xs font-semibold text-[#050E17] hover:bg-[#62CC98] cursor-pointer"
            >
              Confirmar reserva simulada
            </button>
          </div>
        </section>
      )}

      {/* Historial de cotizaciones */}
      <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
          Cotizaciones registradas en la sesión ({snapshot.quotations.length})
        </h3>
        {snapshot.quotations.length === 0 ? (
          <p className="mt-3 text-xs text-[#C8C1B4]">
            Aún no hay cotizaciones generadas. Configura los parámetros arriba y pulsa
            «Generar cotización simulada».
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-[#D9B77D]/20 text-[11px] uppercase tracking-[0.12em] text-[#C8C1B4]">
                <tr>
                  <th className="py-2 pr-3">Código</th>
                  <th className="py-2 pr-3">Paquete</th>
                  <th className="py-2 pr-3">Pasajeros</th>
                  <th className="py-2 pr-3">Hab.</th>
                  <th className="py-2 pr-3">Total COP</th>
                  <th className="py-2 pr-3">Estado</th>
                  <th className="py-2 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9B77D]/10">
                {snapshot.quotations.map((q) => {
                  const statusMeta = getQuotationStatusMeta(q.status);
                  return (
                    <tr key={q.id} className="text-[#F5F0E6]">
                      <td className="py-2.5 pr-3 font-mono text-[#D9B77D]">{q.code}</td>
                      <td className="py-2.5 pr-3">{q.packageId}</td>
                      <td className="py-2.5 pr-3">{q.passengerCount}</td>
                      <td className="py-2.5 pr-3">{q.roomsRequired}</td>
                      <td className="py-2.5 pr-3 font-medium">{formatCop(q.totalPriceCop)}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-flex rounded-[2px] border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        {q.status === 'VIGENTE' ? (
                          <button
                            type="button"
                            onClick={() => handleConvert(q.id, 'CONFIRMADA')}
                            className="rounded-[2px] border border-[#48B882]/45 bg-[#48B882]/15 px-2.5 py-1 text-[11px] font-medium text-[#7AE0AE] hover:bg-[#48B882]/25 cursor-pointer"
                          >
                            Reservar
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#C8C1B4]">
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
