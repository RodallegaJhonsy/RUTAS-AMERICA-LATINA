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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
        <div className="flex items-center gap-2 text-xs text-[#C8C1B4]">
          <Users className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span>
            <strong className="text-[#F5F0E6]">{snapshot.passengers.length}</strong>{' '}
            pasajeros ficticios vinculados a{' '}
            <strong className="text-[#F5F0E6]">{snapshot.customers.length}</strong>{' '}
            clientes simulados (sin PII real).
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#C8C1B4]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar pasajeros"
              placeholder="Buscar P-01, R-001…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] py-1.5 pl-8 pr-3 text-xs text-[#F5F0E6] placeholder:text-[#C8C1B4]/50"
            />
          </div>

          <select
            aria-label="Filtrar pasajeros por destino"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todos los destinos</option>
            <option value="MX">México</option>
            <option value="PE">Perú</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-[#D9B77D]/20 bg-[#050E17]/70 text-[11px] uppercase tracking-[0.12em] text-[#C8C1B4]">
            <tr>
              <th className="px-4 py-3">ID Pasajero</th>
              <th className="px-4 py-3">Nombre ficticio</th>
              <th className="px-4 py-3">Cliente titular</th>
              <th className="px-4 py-3">Destino</th>
              <th className="px-4 py-3">Reserva</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D9B77D]/10">
            {filteredPassengers.map((p) => {
              const res = resMap.get(p.reservationId);
              const dest = res ? destMap.get(res.destinationId) : undefined;
              const customer = customerMap.get(p.customerId);
              const statusMeta = res ? getReservationStatusMeta(res.status) : null;

              return (
                <tr key={p.id} className="hover:bg-[#142C44]/40">
                  <td className="px-4 py-3 font-mono font-semibold text-[#D9B77D]">
                    {p.code}
                  </td>
                  <td className="px-4 py-3 text-[#F5F0E6]">{p.displayLabel}</td>
                  <td className="px-4 py-3 text-[#C8C1B4]">
                    {customer?.displayLabel ?? p.customerId}
                  </td>
                  <td className="px-4 py-3 text-[#F5F0E6]">
                    {dest?.country ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#E7CCA0]">
                    {res?.code ?? p.reservationId}
                  </td>
                  <td className="px-4 py-3">
                    {statusMeta ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusMeta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                        {statusMeta.label}
                      </span>
                    ) : (
                      <span className="text-[#C8C1B4]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredPassengers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#C8C1B4]">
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
