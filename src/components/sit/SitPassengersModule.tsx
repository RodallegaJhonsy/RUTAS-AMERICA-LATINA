import { useMemo, useState, type ReactElement } from 'react';
import { Search, Users } from 'lucide-react';
import type { CountryCode } from '@/types/sit';
import { useSitStore } from '@/stores/sitStore';
import { getReservationStatusMeta } from './formatters';

export function SitPassengersModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<'ALL' | CountryCode>('ALL');

  const resMap = useMemo(
    () => new Map(snapshot.reservations.map((r) => [r.id, r])),
    [snapshot.reservations],
  );
  const destMap = useMemo(
    () => new Map(snapshot.destinations.map((d) => [d.id, d])),
    [snapshot.destinations],
  );
  const customerMap = useMemo(
    () => new Map(snapshot.customers.map((c) => [c.id, c])),
    [snapshot.customers],
  );

  const filteredPassengers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.passengers.filter((p) => {
      const res = resMap.get(p.reservationId);
      const dest = res ? destMap.get(res.destinationId) : undefined;
      if (countryFilter !== 'ALL' && dest?.code !== countryFilter) return false;
      if (q) {
        const hay = `${p.code} ${p.displayLabel} ${res?.code ?? ''} ${dest?.country ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snapshot.passengers, resMap, destMap, search, countryFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Users className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          <span>
            <strong className="text-[#0F172A]">{snapshot.passengers.length}</strong>{' '}
            pasajeros ficticios vinculados a{' '}
            <strong className="text-[#0F172A]">{snapshot.customers.length}</strong>{' '}
            clientes simulados (sin datos personales reales).
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar pasajeros"
              placeholder="Buscar P-01, R-001…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <select
            aria-label="Filtrar pasajeros por destino"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Todos los destinos</option>
            <option value="MX">México</option>
            <option value="PE">Perú</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            <tr>
              <th className="px-4 py-3.5">ID Pasajero</th>
              <th className="px-4 py-3.5">Nombre ficticio</th>
              <th className="px-4 py-3.5">Cliente titular</th>
              <th className="px-4 py-3.5">Destino</th>
              <th className="px-4 py-3.5">Reserva</th>
              <th className="px-4 py-3.5">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredPassengers.map((p) => {
              const res = resMap.get(p.reservationId);
              const dest = res ? destMap.get(res.destinationId) : undefined;
              const customer = customerMap.get(p.customerId);
              const statusMeta = res ? getReservationStatusMeta(res.status) : null;

              return (
                <tr key={p.id} className="transition-colors hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#059669]">
                    {p.code}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    {p.displayLabel}
                  </td>
                  <td className="px-4 py-3.5 text-[#475569]">
                    {customer?.displayLabel ?? p.customerId}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    {dest?.country ?? '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[#0D9488]">
                    {res?.code ?? p.reservationId}
                  </td>
                  <td className="px-4 py-3.5">
                    {statusMeta ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                        {statusMeta.label}
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredPassengers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748B]">
                  No se encontraron pasajeros para los filtros seleccionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
