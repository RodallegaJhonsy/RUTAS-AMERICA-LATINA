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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Building2 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          <span>
            Directorio de proveedores ficticios del estudio académico (sin relaciones comerciales reales).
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
              aria-label="Buscar proveedores"
              placeholder="Buscar proveedor o ciudad…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <select
            aria-label="Filtrar proveedores por país"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value as 'ALL' | CountryCode)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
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
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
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
            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#059669]">
                  {prov.code}
                </span>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                  {prov.category}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">{prov.name}</h3>
              <p className="text-xs text-[#64748B]">
                {prov.countryCode === 'MX' ? 'México' : 'Perú'} · {prov.city}
              </p>
            </div>

            <p className="border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#64748B]">
              {prov.academicNote}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
