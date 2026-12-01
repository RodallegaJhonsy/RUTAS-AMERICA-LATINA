import { useEffect, useState, type ReactElement } from 'react';
import {
  BedDouble,
  Building2,
  Calculator,
  CalendarCheck2,
  ClipboardList,
  Compass,
  Download,
  Flag,
  Globe,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  Star,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';
import { SitAccommodationModule } from './SitAccommodationModule';
import { SitDashboardModule } from './SitDashboardModule';
import { SitFinanceModule } from './SitFinanceModule';
import { SitFlowModule } from './SitFlowModule';
import { SitPackagesModule } from './SitPackagesModule';
import { SitPassengersModule } from './SitPassengersModule';
import { SitProvidersModule } from './SitProvidersModule';
import { SitQuotationsModule } from './SitQuotationsModule';
import { SitReportsModule } from './SitReportsModule';
import { SitReservationsModule } from './SitReservationsModule';
import { SitSettingsModule } from './SitSettingsModule';
import { SitSurveysModule } from './SitSurveysModule';

export type SitModuleId =
  | 'resumen'
  | 'flujo'
  | 'paquetes'
  | 'cotizaciones'
  | 'reservas'
  | 'pasajeros'
  | 'alojamiento'
  | 'proveedores'
  | 'finanzas'
  | 'encuestas'
  | 'reportes'
  | 'configuracion';

interface NavItem {
  id: SitModuleId;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'resumen',
    label: 'Resumen',
    subtitle: 'Dashboard inteligente e indicadores KPI',
    icon: LayoutDashboard,
  },
  {
    id: 'flujo',
    label: 'Funcionamiento del SIT',
    subtitle: 'Diagrama interactivo y simulación guiada',
    icon: Workflow,
  },
  {
    id: 'paquetes',
    label: 'Paquetes',
    subtitle: 'México Mágico y Perú Ancestral',
    icon: Package,
  },
  {
    id: 'cotizaciones',
    label: 'Cotizaciones',
    subtitle: 'Simulador tarifario y disponibilidad',
    icon: ClipboardList,
  },
  {
    id: 'reservas',
    label: 'Reservas',
    subtitle: 'Gestión operativa, confirmación y cancelación',
    icon: CalendarCheck2,
  },
  {
    id: 'pasajeros',
    label: 'Pasajeros',
    subtitle: 'Clientes y viajeros ficticios vinculados',
    icon: Users,
  },
  {
    id: 'alojamiento',
    label: 'Alojamiento',
    subtitle: 'Inventario visual de habitaciones dobles',
    icon: BedDouble,
  },
  {
    id: 'proveedores',
    label: 'Proveedores',
    subtitle: 'Red operativa simulada del estudio',
    icon: Building2,
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    subtitle: 'Ingresos, costos operativos y margen bruto',
    icon: Calculator,
  },
  {
    id: 'encuestas',
    label: 'Encuestas',
    subtitle: 'Satisfacción general y recomendación',
    icon: Star,
  },
  {
    id: 'reportes',
    label: 'Reportes',
    subtitle: 'Exportación CSV/JSON y comprobantes',
    icon: Download,
  },
  {
    id: 'configuracion',
    label: 'Configuración',
    subtitle: 'Respaldo, importación y restablecimiento',
    icon: Settings,
  },
];

export interface SitCenterAppProps {
  initialModule?: SitModuleId;
  onNavigate?: (path: string) => void;
}

export function SitCenterApp({
  initialModule = 'resumen',
  onNavigate,
}: SitCenterAppProps): ReactElement {
  const hydrate = useSitStore((s) => s.hydrate);
  const hydrated = useSitStore((s) => s.hydrated);
  const agency = useSitStore((s) => s.snapshot.agency);

  const [activeModule, setActiveModule] = useState<SitModuleId>(initialModule);
  const [quotePackageId, setQuotePackageId] = useState<string>('MX-MAGICO');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0]!;

  const go = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== 'undefined') {
      window.location.href = path;
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
      {/* Barra lateral adaptable */}
      <aside
        aria-label="Módulos del Centro SIT"
        className={`${
          sidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex w-72 shadow-2xl' : 'hidden'
        } shrink-0 flex-col border-r border-[#D9B77D]/20 bg-[#050E17] lg:static lg:flex lg:w-64`}
      >
        <div className="flex items-center justify-between border-b border-[#D9B77D]/15 px-4 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
              Centro de Operaciones
            </p>
            <p className="font-display text-sm font-semibold text-[#F5F0E6]">
              Centro SIT · v1
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú lateral del Centro SIT"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#D9B77D]/25 text-[#C8C1B4] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setSidebarOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-[3px] px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'border border-[#D9B77D]/45 bg-[#142C44] font-semibold text-[#F5F0E6]'
                    : 'border border-transparent text-[#C8C1B4] hover:bg-[#0B1C2C] hover:text-[#F5F0E6]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#D9B77D]' : 'text-[#C8C1B4]/80'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Accesos directos a la experiencia pública */}
        <div className="space-y-1.5 border-t border-[#D9B77D]/15 p-3">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C8C1B4]/75">
            Experiencia Turística
          </p>
          <button
            type="button"
            onClick={() => go('/')}
            className="flex w-full items-center gap-2 rounded-[3px] border border-[#D9B77D]/20 bg-[#081522] px-2.5 py-1.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            Planeta Tierra 3D
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => go('/sala/mexico')}
              className="flex items-center justify-center gap-1 rounded-[3px] border border-[#D9B77D]/20 bg-[#081522] px-2 py-1.5 text-[11px] text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <Compass className="h-3 w-3 text-[#D48C54]" aria-hidden="true" />
              México
            </button>
            <button
              type="button"
              onClick={() => go('/sala/peru')}
              className="flex items-center justify-center gap-1 rounded-[3px] border border-[#D9B77D]/20 bg-[#081522] px-2 py-1.5 text-[11px] text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <Compass className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              Perú
            </button>
          </div>
          <button
            type="button"
            onClick={() => go('/sala/pasaporte')}
            className="flex w-full items-center gap-2 rounded-[3px] border border-[#48B882]/35 bg-[#0A2226] px-2.5 py-1.5 text-xs font-medium text-[#7AE0AE] hover:border-[#48B882] cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            Sala de Cierre
          </button>
        </div>
      </aside>

      {/* Fondo semitransparente para menú móvil */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Cerrar menú lateral"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Área principal del módulo activo */}
      <div className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">
        {/* Encabezado contextual */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#D9B77D]/20 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir navegación del Centro SIT"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#D9B77D]/30 bg-[#0B1C2C] text-[#F5F0E6] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
                Centro SIT · Navegación de demostración académica
              </p>
              <h1 className="font-display text-2xl font-semibold text-[#F5F0E6]">
                {currentNav.label}
              </h1>
              <p className="text-xs text-[#C8C1B4]">{currentNav.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#48B882]/35 bg-[#48B882]/10 px-2.5 py-1 text-[11px] font-medium text-[#7AE0AE]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#48B882]" />
              Simulación académica activa
            </span>
          </div>
        </header>

        {/* Contenido dinámico del módulo */}
        <div className="min-h-[420px]">
          {activeModule === 'resumen' && <SitDashboardModule />}
          {activeModule === 'flujo' && <SitFlowModule />}
          {activeModule === 'paquetes' && (
            <SitPackagesModule
              onSelectForQuotation={(pkgId) => {
                setQuotePackageId(pkgId);
                setActiveModule('cotizaciones');
              }}
            />
          )}
          {activeModule === 'cotizaciones' && (
            <SitQuotationsModule
              initialPackageId={quotePackageId}
              onConvertSuccess={() => setActiveModule('reservas')}
            />
          )}
          {activeModule === 'reservas' && <SitReservationsModule />}
          {activeModule === 'pasajeros' && <SitPassengersModule />}
          {activeModule === 'alojamiento' && <SitAccommodationModule />}
          {activeModule === 'proveedores' && <SitProvidersModule />}
          {activeModule === 'finanzas' && <SitFinanceModule />}
          {activeModule === 'encuestas' && <SitSurveysModule />}
          {activeModule === 'reportes' && <SitReportsModule />}
          {activeModule === 'configuracion' && <SitSettingsModule />}
        </div>

        {/* Aviso académico sobrio */}
        <p className="mt-8 border-t border-[#D9B77D]/15 pt-4 text-[11px] text-[#C8C1B4]/80">
          {agency.academicSimulationDisclaimer} · {agency.institution} ({agency.year}).
        </p>
      </div>
    </div>
  );
}
