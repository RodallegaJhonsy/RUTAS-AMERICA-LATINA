import { Suspense, lazy, useEffect, useState, type ReactElement } from 'react';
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
  Megaphone,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Star,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';

const SitAccommodationModule = lazy(() =>
  import('./SitAccommodationModule').then((m) => ({ default: m.SitAccommodationModule })),
);
const SitDashboardModule = lazy(() =>
  import('./SitDashboardModule').then((m) => ({ default: m.SitDashboardModule })),
);
const SitFinanceModule = lazy(() =>
  import('./SitFinanceModule').then((m) => ({ default: m.SitFinanceModule })),
);
const SitFlowModule = lazy(() =>
  import('./SitFlowModule').then((m) => ({ default: m.SitFlowModule })),
);
const SitMarketingModule = lazy(() =>
  import('./SitMarketingModule').then((m) => ({ default: m.SitMarketingModule })),
);
const SitPackagesModule = lazy(() =>
  import('./SitPackagesModule').then((m) => ({ default: m.SitPackagesModule })),
);
const SitPassengersModule = lazy(() =>
  import('./SitPassengersModule').then((m) => ({ default: m.SitPassengersModule })),
);
const SitProvidersModule = lazy(() =>
  import('./SitProvidersModule').then((m) => ({ default: m.SitProvidersModule })),
);
const SitQuotationsModule = lazy(() =>
  import('./SitQuotationsModule').then((m) => ({ default: m.SitQuotationsModule })),
);
const SitReportsModule = lazy(() =>
  import('./SitReportsModule').then((m) => ({ default: m.SitReportsModule })),
);
const SitReservationsModule = lazy(() =>
  import('./SitReservationsModule').then((m) => ({ default: m.SitReservationsModule })),
);
const SitSettingsModule = lazy(() =>
  import('./SitSettingsModule').then((m) => ({ default: m.SitSettingsModule })),
);
const SitSurveysModule = lazy(() =>
  import('./SitSurveysModule').then((m) => ({ default: m.SitSurveysModule })),
);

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
  | 'marketing'
  | 'encuestas'
  | 'reportes'
  | 'configuracion';

interface NavItem {
  id: SitModuleId | 'sala-cierre';
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  groupLabel: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupLabel: 'General',
    items: [
      {
        id: 'resumen',
        label: 'Resumen',
        subtitle: 'Indicadores clave y desempeño de la simulación',
        icon: LayoutDashboard,
      },
      {
        id: 'flujo',
        label: 'Funcionamiento del SIT',
        subtitle: 'Flujo interactivo de datos y simulación guiada',
        icon: Workflow,
      },
    ],
  },
  {
    groupLabel: 'Operaciones turísticas',
    items: [
      {
        id: 'paquetes',
        label: 'Paquetes',
        subtitle: 'Comparativa completa de México Mágico y Perú Ancestral',
        icon: Package,
      },
      {
        id: 'cotizaciones',
        label: 'Cotizaciones',
        subtitle: 'Simulador tarifario, cupos y conversión a reserva',
        icon: ClipboardList,
      },
      {
        id: 'reservas',
        label: 'Reservas',
        subtitle: 'Gestión de solicitudes, confirmaciones y cancelaciones',
        icon: CalendarCheck2,
      },
      {
        id: 'pasajeros',
        label: 'Pasajeros',
        subtitle: 'Clientes y viajeros ficticios asociados a reservas',
        icon: Users,
      },
      {
        id: 'alojamiento',
        label: 'Alojamiento',
        subtitle: 'Inventario en vivo de habitaciones dobles por destino',
        icon: BedDouble,
      },
      {
        id: 'proveedores',
        label: 'Proveedores',
        subtitle: 'Red operativa simulada de alojamiento, transporte y guianza',
        icon: Building2,
      },
    ],
  },
  {
    groupLabel: 'Análisis',
    items: [
      {
        id: 'finanzas',
        label: 'Finanzas',
        subtitle: 'Ingresos, costos operativos y margen bruto en COP',
        icon: Calculator,
      },
      {
        id: 'marketing',
        label: 'Promoción y Marketing',
        subtitle: 'Campaña «Dos destinos, miles de historias», presupuesto y folletos',
        icon: Megaphone,
      },
      {
        id: 'encuestas',
        label: 'Encuestas',
        subtitle: 'Satisfacción del visitante e índice de recomendación',
        icon: Star,
      },
      {
        id: 'reportes',
        label: 'Reportes',
        subtitle: 'Exportación CSV/JSON y comprobantes imprimibles',
        icon: Download,
      },
    ],
  },
  {
    groupLabel: 'Sistema',
    items: [
      {
        id: 'configuracion',
        label: 'Configuración',
        subtitle: 'Copia de seguridad, importación y restablecimiento local',
        icon: Settings,
      },
      {
        id: 'sala-cierre',
        label: 'Sala de cierre',
        subtitle: 'Resumen final, campaña y votación de destinos',
        icon: Flag,
      },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  const currentNav =
    ALL_ITEMS.find((item) => item.id === activeModule) ?? ALL_ITEMS[0]!;
  const currentGroup =
    NAV_GROUPS.find((g) => g.items.some((i) => i.id === activeModule))
      ?.groupLabel ?? 'General';

  const go = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== 'undefined') {
      window.location.href = path;
    }
  };

  const handleSelectNav = (id: NavItem['id']) => {
    if (id === 'sala-cierre') {
      setSidebarOpen(false);
      go('/sala/pasaporte');
      return;
    }
    setActiveModule(id);
    setSidebarOpen(false);
  };

  return (
    <div className="sit-theme flex min-h-dvh w-full bg-[#F8FAFC] text-[#0F172A]">
      {/* Barra lateral moderna y adaptable */}
      <aside
        aria-label="Módulos del Centro SIT"
        className={`${
          sidebarOpen
            ? 'fixed inset-y-0 left-0 z-50 flex w-64 shadow-xl'
            : 'hidden'
        } shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-dvh ${
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-60'
        }`}
      >
        {/* Marca del Centro SIT */}
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
          <div className={`flex items-center gap-2.5 overflow-hidden ${sidebarCollapsed ? 'lg:justify-center lg:w-full' : ''}`}>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#059669] text-white font-semibold text-xs shadow-xs">
              RA
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  Centro SIT
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  Rutas de América Latina
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú lateral"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Grupos de navegación */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              {!sidebarCollapsed && (
                <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {group.groupLabel}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeModule;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={sidebarCollapsed ? item.label : undefined}
                    onClick={() => handleSelectNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                      sidebarCollapsed ? 'lg:justify-center lg:px-0' : ''
                    } ${
                      isActive
                        ? 'bg-emerald-50 text-[#064E3B] ring-1 ring-inset ring-emerald-200/80'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#059669]' : 'text-[#64748B]'
                      }`}
                      aria-hidden="true"
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Accesos a la experiencia turística + botón contraer */}
        <div className="space-y-2 border-t border-[#E2E8F0] p-3">
          {!sidebarCollapsed && (
            <>
              <button
                type="button"
                onClick={() => go('/')}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#064E3B] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#047857] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Volver al Planeta 3D
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => go('/sala/mexico')}
                  className="flex items-center justify-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 text-xs font-medium text-[#334155] hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-[#064E3B] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                  México
                </button>
                <button
                  type="button"
                  onClick={() => go('/sala/peru')}
                  className="flex items-center justify-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 text-xs font-medium text-[#334155] hover:border-teal-300 hover:bg-teal-50/60 hover:text-[#064E3B] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                  Perú
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={
              sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'
            }
            className="hidden w-full items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:flex cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contraer menú</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Fondo móvil */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Cerrar menú lateral"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar contextual limpia */}
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir navegación del Centro SIT"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#64748B]">
                  Centro SIT <span className="mx-1 text-[#CBD5E1]">/</span>{' '}
                  {currentGroup}
                </p>
                <h1 className="truncate text-lg font-semibold text-[#0F172A] sm:text-xl">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                Simulación académica
              </span>
              <button
                type="button"
                onClick={() => go('/')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-[#064E3B] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span className="hidden sm:inline">Experiencia 3D</span>
              </button>
            </div>
          </div>
        </header>

        {/* Área de contenido */}
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
          <p className="mb-5 text-sm text-[#64748B]">{currentNav.subtitle}</p>

          <div className="flex-1">
            <Suspense
              fallback={
                <div className="flex h-48 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-xs text-[#64748B]">
                  Cargando módulo…
                </div>
              }
            >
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
              {activeModule === 'marketing' && (
                <SitMarketingModule
                  onGoToQuotation={(pkgId) => {
                    setQuotePackageId(pkgId);
                    setActiveModule('cotizaciones');
                  }}
                />
              )}
              {activeModule === 'encuestas' && <SitSurveysModule />}
              {activeModule === 'reportes' && <SitReportsModule />}
              {activeModule === 'configuracion' && <SitSettingsModule />}
            </Suspense>
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
            <p>
              {agency.academicSimulationDisclaimer} · {agency.institution} ({agency.year}).
            </p>
            <div className="flex items-center gap-4">
              <a href="/creditos" className="hover:text-[#059669]">
                Créditos y licencias
              </a>
              <a href="/sin-webgl" className="hover:text-[#059669]">
                Alternativa sin WebGL
              </a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
