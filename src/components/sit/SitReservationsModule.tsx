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

  const [newPkgId, setNewPkgId] = useState('MX-MAGICO');
  const [newPax, setNewPax] = useState(2);
  const [newCustomerLabel, setNewCustomerLabel] = useState('');
  const [newStatus, setNewStatus] = useState<'PENDIENTE' | 'CONFIRMADA'>('PENDIENTE');
  const [newNotes, setNewNotes] = useState('');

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
      {/* Barra de búsqueda, filtros y acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar reservas"
              placeholder="Buscar código, cliente o hab…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-56 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <select
            aria-label="Filtrar reservas por destino"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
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
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#047857] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showNewForm ? 'Cerrar formulario' : 'Nueva reserva simulada'}
          </button>
        </div>
      </div>

      {/* Formulario inline de nueva reserva */}
      {showNewForm && (
        <section className="space-y-4 rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Registrar nueva reserva simulada (sin datos personales reales)
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              Validación anti-sobreventa activa
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#334155]">Paquete</span>
              <select
                value={newPkgId}
                onChange={(e) => setNewPkgId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A]"
              >
                {snapshot.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {formatCop(p.pricePerPassengerCop)}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#334155]">Pasajeros</span>
              <input
                type="number"
                min={1}
                max={8}
                value={newPax}
                onChange={(e) => setNewPax(Number.parseInt(e.target.value, 10) || 1)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#334155]">Cliente ficticio</span>
              <input
                type="text"
                maxLength={80}
                placeholder="Ej. Cliente simulado 07"
                value={newCustomerLabel}
                onChange={(e) => setNewCustomerLabel(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#334155]">Estado inicial</span>
              <select
                value={newStatus}
                onChange={(e) =>
                  setNewStatus(e.target.value as 'PENDIENTE' | 'CONFIRMADA')
                }
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A]"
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
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
            <button
              type="button"
              onClick={handleCreate}
              className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
            >
              Guardar reserva simulada
            </button>
          </div>
        </section>
      )}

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

      {/* Tabla moderna de reservas */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
        <table className="w-full min-w-[840px] text-left text-xs">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            <tr>
              <th className="px-4 py-3.5">Código</th>
              <th className="px-4 py-3.5">Cliente ficticio</th>
              <th className="px-4 py-3.5">Destino / Paquete</th>
              <th className="px-4 py-3.5">Pax</th>
              <th className="px-4 py-3.5">Habitaciones</th>
              <th className="px-4 py-3.5">Importe COP</th>
              <th className="px-4 py-3.5">Estado</th>
              <th className="px-4 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredReservations.map((res) => {
              const customer = customerMap.get(res.customerId);
              const dest = destMap.get(res.destinationId);
              const statusMeta = getReservationStatusMeta(res.status);

              return (
                <tr key={res.id} className="transition-colors hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#059669]">
                    {res.code}
                    <span className="ml-1.5 font-sans text-[10px] font-medium text-[#94A3B8]">
                      ({res.origin})
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    {customer?.displayLabel ?? res.customerId}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-semibold text-[#0F172A]">
                      {dest?.country ?? res.destinationId}
                    </span>
                    <span className="block text-[11px] text-[#64748B]">
                      {res.packageId}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    {res.passengerCount}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#475569]">
                    {res.assignedRoomIds.length > 0
                      ? res.assignedRoomIds.join(', ')
                      : 'Liberadas'}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#0F172A]">
                    {formatCop(res.totalPriceCop)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {res.status === 'PENDIENTE' && (
                        <button
                          type="button"
                          onClick={() => handleConfirm(res.id)}
                          className="rounded-lg bg-[#059669] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#047857] cursor-pointer"
                        >
                          Confirmar
                        </button>
                      )}
                      {res.status !== 'CANCELADA' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(res)}
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setVoucherTarget(res)}
                        title="Ver comprobante imprimible"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                        Comprobante
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredReservations.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-[#64748B]">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2.5 text-[#DC2626]">
              <XCircle className="h-5 w-5" aria-hidden="true" />
              <h3 id="cancel-dialog-title" className="text-base font-bold text-[#0F172A]">
                Confirmar cancelación de reserva {cancelTarget.code}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              Al cancelar esta reserva se liberarán de inmediato las habitaciones{' '}
              <strong className="text-[#0F172A]">
                {cancelTarget.assignedRoomIds.join(', ') || 'asignadas'}
              </strong>{' '}
              y se recalcularán los indicadores financieros y de ocupación del Dashboard.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Mantener reserva
              </button>
              <button
                type="button"
                onClick={handleCancelConfirmed}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xl space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
                  {snapshot.agency.name} · {snapshot.agency.slogan}
                </p>
                <h3 id="voucher-dialog-title" className="mt-0.5 text-lg font-bold text-[#0F172A]">
                  Comprobante de Reserva Simulada · {voucherTarget.code}
                </h3>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {voucherTarget.status}
              </span>
            </div>

            <dl className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#64748B]">Paquete</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">
                  {pkgMap.get(voucherTarget.packageId)?.name ?? voucherTarget.packageId}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Cliente ficticio</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A]">
                  {customerMap.get(voucherTarget.customerId)?.displayLabel ??
                    voucherTarget.customerId}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Pasajeros</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {voucherTarget.passengerCount} ({voucherTarget.passengerIds.join(', ')})
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Habitaciones asignadas</dt>
                <dd className="mt-0.5 font-mono text-[#0F172A]">
                  {voucherTarget.assignedRoomIds.join(', ') || 'Liberadas'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Salida / Periodo</dt>
                <dd className="mt-0.5 text-[#0F172A]">
                  {voucherTarget.startDate
                    ? formatIsoDateShort(voucherTarget.startDate)
                    : voucherTarget.periodLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Importe total simulado</dt>
                <dd className="mt-0.5 text-base font-bold text-[#059669]">
                  {formatCop(voucherTarget.totalPriceCop)}
                </dd>
              </div>
            </dl>

            <p className="rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
              {snapshot.agency.academicSimulationDisclaimer}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVoucherTarget(null)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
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
