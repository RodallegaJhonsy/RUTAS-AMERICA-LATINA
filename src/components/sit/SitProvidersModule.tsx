import { useMemo, useState, type ReactElement } from 'react';
import { Building2, Search } from 'lucide-react';
import type { CountryCode, ProviderCategory } from '@/types/sit';
import { useSitStore } from '@/stores/sitStore';

export function SitProvidersModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<'ALL' | CountryCode>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProviderCategory>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.providers.filter((p) => {
      if (countryFilter !== 'ALL' && p.countryCode !== countryFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.code} ${p.name} ${p.city} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snapshot.providers, search, countryFilter, categoryFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
        <div className="flex items-center gap-2 text-xs text-[#C8C1B4]">
          <Building2 className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span>
            Directorio de proveedores ficticios del estudio académico (sin relaciones comerciales reales).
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
              aria-label="Buscar proveedores"
              placeholder="Buscar proveedor o ciudad…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] py-1.5 pl-8 pr-3 text-xs text-[#F5F0E6]"
            />
          </div>

          <select
            aria-label="Filtrar proveedores por país"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todos los países</option>
            <option value="MX">México</option>
            <option value="PE">Perú</option>
          </select>

          <select
            aria-label="Filtrar proveedores por categoría"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'ALL' | ProviderCategory)
            }
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todas las categorías</option>
            <option value="HOTEL">Alojamiento</option>
            <option value="TRANSPORTE">Transporte</option>
            <option value="GUIA">Guianza</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((prov) => (
          <article
            key={prov.id}
            className="flex flex-col justify-between gap-3 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#D9B77D]">
                  {prov.code}
                </span>
                <span className="rounded-[2px] border border-[#7AB8E8]/35 bg-[#7AB8E8]/12 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#9DD0F5]">
                  {prov.category}
                </span>
              </div>
              <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                {prov.name}
              </h3>
              <p className="text-xs text-[#C8C1B4]">
                {prov.countryCode === 'MX' ? 'México' : 'Perú'} · {prov.city}
              </p>
            </div>

            <p className="border-t border-[#D9B77D]/12 pt-2.5 text-[11px] text-[#C8C1B4]">
              {prov.academicNote}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
