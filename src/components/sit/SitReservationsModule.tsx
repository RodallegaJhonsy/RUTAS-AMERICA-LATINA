import { useMemo, useState, type ReactElement } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Plus,
  Printer,
  Search,
  XCircle,
} from 'lucide-react';
import type { CountryCode, Reservation, ReservationStatus } from '@/types/sit';
import { triggerBrowserDownload } from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';
import {
  formatCop,
  formatIsoDateShort,
  getExportDateStamp,
  getReservationStatusMeta,
} from './formatters';

export function SitReservationsModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const createReservation = useSitStore((s) => s.createReservation);
  const confirmReservation = useSitStore((s) => s.confirmReservation);
  const cancelReservation = useSitStore((s) => s.cancelReservation);
  const exportReservationsCsv = useSitStore((s) => s.exportReservationsCsv);

  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<'ALL' | CountryCode>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReservationStatus>('ALL');
  const [showNewForm, setShowNewForm] = useState(false);

  // Formulario de nueva reserva simulada
  const [newPkgId, setNewPkgId] = useState('MX-MAGICO');
  const [newPax, setNewPax] = useState(2);
  const [newCustomerLabel, setNewCustomerLabel] = useState('');
  const [newStatus, setNewStatus] = useState<'PENDIENTE' | 'CONFIRMADA'>('PENDIENTE');
  const [newNotes, setNewNotes] = useState('');

  // Estados de interacción y diálogos
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [voucherTarget, setVoucherTarget] = useState<Reservation | null>(null);

  const customerMap = useMemo(
    () => new Map(snapshot.customers.map((c) => [c.id, c])),
    [snapshot.customers],
  );
  const destMap = useMemo(
    () => new Map(snapshot.destinations.map((d) => [d.id, d])),
    [snapshot.destinations],
  );
  const pkgMap = useMemo(
    () => new Map(snapshot.packages.map((p) => [p.id, p])),
    [snapshot.packages],
  );

  const filteredReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.reservations.filter((r) => {
      const dest = destMap.get(r.destinationId);
      const customer = customerMap.get(r.customerId);
      if (countryFilter !== 'ALL' && dest?.code !== countryFilter) return false;
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (q) {
        const hay = `${r.code} ${r.packageId} ${customer?.displayLabel ?? ''} ${r.assignedRoomIds.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snapshot.reservations, destMap, customerMap, countryFilter, statusFilter, search]);

  const handleCreate = () => {
    setFeedback(null);
    const res = createReservation({
      packageId: newPkgId,
      passengerCount: newPax,
      customerLabel: newCustomerLabel.trim() || undefined,
      status: newStatus,
      notes: newNotes.trim() || null,
      origin: 'VISITOR',
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Reserva ${res.data.code} creada (${res.data.status}) · Habitación(es): ${res.data.assignedRoomIds.join(', ')}.`,
    });
    setNewCustomerLabel('');
    setNewNotes('');
    setShowNewForm(false);
  };

  const handleConfirm = (reservationId: string) => {
    setFeedback(null);
    const res = confirmReservation(reservationId);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Reserva ${res.data.code} confirmada. Ingresos y margen actualizados dinámicamente.`,
    });
  };

  const handleCancelConfirmed = () => {
    if (!cancelTarget) return;
    setFeedback(null);
    const res = cancelReservation(cancelTarget.id);
    setCancelTarget(null);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Reserva ${res.data.code} cancelada. Habitaciones liberadas e indicadores recalculados.`,
    });
  };

  const handleDownloadCsv = () => {
    const csv = exportReservationsCsv();
    triggerBrowserDownload(
      csv,
      `rutas-latam-reservas-${getExportDateStamp()}.csv`,
      'text/csv;charset=utf-8',
    );
  };

  return (
    <div className="space-y-5">
      {/* Barra de herramientas */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#C8C1B4]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar reservas"
              placeholder="Buscar código, cliente o hab…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52 rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] py-1.5 pl-8 pr-3 text-xs text-[#F5F0E6] placeholder:text-[#C8C1B4]/50"
            />
          </div>

          <select
            aria-label="Filtrar reservas por destino"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todos los destinos</option>
            <option value="MX">México</option>
            <option value="PE">Perú</option>
          </select>

          <select
            aria-label="Filtrar reservas por estado"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | ReservationStatus)
            }
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/30 bg-[#081522] px-3 py-1.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D9B77D] px-3.5 py-1.5 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showNewForm ? 'Cerrar formulario' : 'Nueva reserva simulada'}
          </button>
        </div>
      </div>

      {/* Formulario inline de nueva reserva */}
      {showNewForm && (
        <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/35 bg-[#0D2134] p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
              Registrar nueva reserva simulada (sin datos personales reales)
            </h3>
            <span className="text-[11px] text-[#D9B77D]">
              Validación anti-sobreventa activa
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs">
              <span className="text-[#C8C1B4]">Paquete</span>
              <select
                value={newPkgId}
                onChange={(e) => setNewPkgId(e.target.value)}
                className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-2 text-xs text-[#F5F0E6]"
              >
                {snapshot.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {formatCop(p.pricePerPassengerCop)}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-[#C8C1B4]">Pasajeros</span>
              <input
                type="number"
                min={1}
                max={8}
                value={newPax}
                onChange={(e) => setNewPax(Number.parseInt(e.target.value, 10) || 1)}
                className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-2 text-xs text-[#F5F0E6]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-[#C8C1B4]">Cliente ficticio</span>
              <input
                type="text"
                maxLength={80}
                placeholder="Ej. Cliente simulado 07"
                value={newCustomerLabel}
                onChange={(e) => setNewCustomerLabel(e.target.value)}
                className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-2 text-xs text-[#F5F0E6]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-[#C8C1B4]">Estado inicial</span>
              <select
                value={newStatus}
                onChange={(e) =>
                  setNewStatus(e.target.value as 'PENDIENTE' | 'CONFIRMADA')
                }
                className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-2 text-xs text-[#F5F0E6]"
              >
                <option value="PENDIENTE">Pendiente</option>
                <option value="CONFIRMADA">Confirmada</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              maxLength={200}
              placeholder="Notas operativas de la simulación (opcional)"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="flex-1 rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-3 py-2 text-xs text-[#F5F0E6]"
            />
            <button
              type="button"
              onClick={handleCreate}
              className="rounded-[3px] bg-[#48B882] px-4 py-2 text-xs font-semibold text-[#050E17] hover:bg-[#62CC98] cursor-pointer"
            >
              Guardar reserva simulada
            </button>
          </div>
        </section>
      )}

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

      {/* Tabla de reservas */}
      <div className="overflow-x-auto rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-[#D9B77D]/20 bg-[#050E17]/70 text-[11px] uppercase tracking-[0.12em] text-[#C8C1B4]">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Cliente ficticio</th>
              <th className="px-4 py-3">Destino / Paquete</th>
              <th className="px-4 py-3">Pax</th>
              <th className="px-4 py-3">Habitaciones</th>
              <th className="px-4 py-3">Importe COP</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D9B77D]/10">
            {filteredReservations.map((res) => {
              const customer = customerMap.get(res.customerId);
              const dest = destMap.get(res.destinationId);
              const statusMeta = getReservationStatusMeta(res.status);

              return (
                <tr key={res.id} className="hover:bg-[#142C44]/40">
                  <td className="px-4 py-3 font-mono font-semibold text-[#D9B77D]">
                    {res.code}
                    <span className="ml-1.5 text-[10px] font-normal text-[#C8C1B4]">
                      ({res.origin})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#F5F0E6]">
                    {customer?.displayLabel ?? res.customerId}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[#F5F0E6]">
                      {dest?.country ?? res.destinationId}
                    </span>
                    <span className="block text-[11px] text-[#C8C1B4]">
                      {res.packageId}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#F5F0E6]">{res.passengerCount}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#E7CCA0]">
                    {res.assignedRoomIds.length > 0
                      ? res.assignedRoomIds.join(', ')
                      : 'Liberadas'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#F5F0E6]">
                    {formatCop(res.totalPriceCop)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusMeta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {res.status === 'PENDIENTE' && (
                        <button
                          type="button"
                          onClick={() => handleConfirm(res.id)}
                          className="rounded-[2px] border border-[#48B882]/45 bg-[#48B882]/15 px-2 py-1 text-[11px] font-medium text-[#7AE0AE] hover:bg-[#48B882]/25 cursor-pointer"
                        >
                          Confirmar
                        </button>
                      )}
                      {res.status !== 'CANCELADA' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(res)}
                          className="rounded-[2px] border border-[#E57373]/40 bg-[#E57373]/10 px-2 py-1 text-[11px] font-medium text-[#F29D9D] hover:bg-[#E57373]/25 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setVoucherTarget(res)}
                        title="Ver comprobante imprimible"
                        className="inline-flex items-center gap-1 rounded-[2px] border border-[#D9B77D]/30 bg-[#081522] px-2 py-1 text-[11px] text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
                      >
                        <Printer className="h-3 w-3" aria-hidden="true" />
                        Comprobante
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredReservations.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#C8C1B4]">
                  No hay reservas que coincidan con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de confirmación de cancelación */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-[4px] border border-[#E57373]/45 bg-[#081522] p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-[#F29D9D]">
              <XCircle className="h-5 w-5" aria-hidden="true" />
              <h3 id="cancel-dialog-title" className="font-display text-base font-semibold">
                Confirmar cancelación de reserva {cancelTarget.code}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#C8C1B4]">
              Al cancelar esta reserva se liberarán de inmediato las habitaciones{' '}
              <strong className="text-[#F5F0E6]">
                {cancelTarget.assignedRoomIds.join(', ') || 'asignadas'}
              </strong>{' '}
              y se recalcularán los indicadores financieros y de ocupación del Dashboard.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-[3px] border border-[#D9B77D]/30 px-3.5 py-1.5 text-xs text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
              >
                Mantener reserva
              </button>
              <button
                type="button"
                onClick={handleCancelConfirmed}
                className="rounded-[3px] bg-[#E57373] px-3.5 py-1.5 text-xs font-semibold text-[#050E17] hover:bg-[#EE8E8E] cursor-pointer"
              >
                Sí, cancelar y liberar cupo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de comprobante imprimible */}
      {voucherTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voucher-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-xl space-y-4 rounded-[4px] border border-[#D9B77D]/45 bg-[#081522] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#D9B77D]/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
                  {snapshot.agency.name} · {snapshot.agency.slogan}
                </p>
                <h3 id="voucher-dialog-title" className="font-display text-lg font-semibold text-[#F5F0E6]">
                  Comprobante de Reserva Simulada · {voucherTarget.code}
                </h3>
              </div>
              <span className="rounded-[2px] border border-[#D9B77D]/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#D9B77D]">
                {voucherTarget.status}
              </span>
            </div>

            <dl className="grid gap-2 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#C8C1B4]">Paquete</dt>
                <dd className="font-semibold text-[#F5F0E6]">
                  {pkgMap.get(voucherTarget.packageId)?.name ?? voucherTarget.packageId}
                </dd>
              </div>
              <div>
                <dt className="text-[#C8C1B4]">Cliente ficticio</dt>
                <dd className="font-semibold text-[#F5F0E6]">
                  {customerMap.get(voucherTarget.customerId)?.displayLabel ??
                    voucherTarget.customerId}
                </dd>
              </div>
              <div>
                <dt className="text-[#C8C1B4]">Pasajeros</dt>
                <dd className="text-[#F5F0E6]">
                  {voucherTarget.passengerCount} ({voucherTarget.passengerIds.join(', ')})
                </dd>
              </div>
              <div>
                <dt className="text-[#C8C1B4]">Habitaciones asignadas</dt>
                <dd className="text-[#F5F0E6]">
                  {voucherTarget.assignedRoomIds.join(', ') || 'Liberadas'}
                </dd>
              </div>
              <div>
                <dt className="text-[#C8C1B4]">Salida / Periodo</dt>
                <dd className="text-[#F5F0E6]">
                  {voucherTarget.startDate
                    ? formatIsoDateShort(voucherTarget.startDate)
                    : voucherTarget.periodLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[#C8C1B4]">Importe total simulado</dt>
                <dd className="font-display text-base font-semibold text-[#E7CCA0]">
                  {formatCop(voucherTarget.totalPriceCop)}
                </dd>
              </div>
            </dl>

            <p className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] p-3 text-[11px] text-[#C8C1B4]">
              {snapshot.agency.academicSimulationDisclaimer}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVoucherTarget(null)}
                className="rounded-[3px] border border-[#D9B77D]/30 px-3.5 py-1.5 text-xs text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D9B77D] px-3.5 py-1.5 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Imprimir comprobante
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
