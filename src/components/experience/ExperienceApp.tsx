import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from 'react';
import { HelpCircle } from 'lucide-react';
import { getRoomById, parseExperiencePath } from '@/experience/routes';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  Button,
  ConfirmDialog,
  ErrorState,
  ExplorationMenu,
  FullscreenControl,
  LoadingScreen,
  Modal,
  ProgressIndicator,
} from '@/components/ui';
import { AppErrorBoundary } from '@/components/ui/AppErrorBoundary';

const TerminalRoom = lazy(() => import('@/components/rooms/TerminalRoom'));
const DestinationRoom = lazy(() => import('@/components/rooms/DestinationRoom'));
const SitCenterRoom = lazy(() => import('@/components/rooms/SitCenterRoom'));
const DashboardRoom = lazy(() => import('@/components/rooms/DashboardRoom'));
const SimulatorRoom = lazy(() => import('@/components/rooms/SimulatorRoom'));
const PassportRoom = lazy(() => import('@/components/rooms/PassportRoom'));

export interface ExperienceAppProps {
  initialPath: string;
}

export function ExperienceApp({
  initialPath,
}: ExperienceAppProps): ReactElement {
  const [pathname, setPathname] = useState<string>(initialPath);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const hydrateFromEnvironment = useExperienceStore(
    (s) => s.hydrateFromEnvironment,
  );
  const markRoomVisited = useExperienceStore((s) => s.markRoomVisited);
  const visitedRooms = useExperienceStore((s) => s.visitedRooms);
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion);
  const setMuted = useExperienceStore((s) => s.setMuted);
  const setQuality = useExperienceStore((s) => s.setQuality);

  const parsed = useMemo(() => parseExperiencePath(pathname), [pathname]);
  const activeRoom = useMemo(
    () => getRoomById(parsed.roomId),
    [parsed.roomId],
  );
  const isImmersiveFullscreen =
    parsed.isValid &&
    (parsed.roomId === 'terminal' ||
      parsed.roomId === 'mexico' ||
      parsed.roomId === 'peru');

  const isSitWorkspace =
    parsed.isValid &&
    (parsed.roomId === 'centro-sit' ||
      parsed.roomId === 'dashboard' ||
      parsed.roomId === 'simulador');

  useEffect(() => {
    hydrateFromEnvironment();
  }, [hydrateFromEnvironment]);

  useEffect(() => {
    markRoomVisited(parsed.roomId);
    if (typeof document !== 'undefined') {
      document.title =
        parsed.roomId === 'terminal'
          ? 'Rutas de América Latina — Experiencias que inspiran'
          : `${activeRoom.title} — Rutas de América Latina`;
    }
  }, [parsed.roomId, activeRoom.title, markRoomVisited]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window === 'undefined') return;
    if (nextPath !== window.location.pathname) {
      window.history.pushState({ path: nextPath }, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleResetPrefs = () => {
    setReducedMotion(false);
    setMuted(true);
    setQuality('medio');
    setResetConfirmOpen(false);
  };

  if (isImmersiveFullscreen) {
    return (
      <div className="min-h-dvh w-screen overflow-hidden bg-[#02060D] text-[#F5F0E6]">
        <a href="#contenido-principal" className="skip-link">
          Saltar al contenido principal
        </a>
        <main id="contenido-principal" className="h-dvh w-screen overflow-hidden">
          <AppErrorBoundary fallbackTitle="Error al cargar la experiencia inmersiva">
            <Suspense fallback={<div className="h-dvh w-screen bg-[#02060D]" />}>
              {parsed.roomId === 'terminal' && (
                <TerminalRoom onNavigate={navigate} />
              )}
              {parsed.roomId === 'mexico' && (
                <DestinationRoom
                  destinationId="mexico"
                  stationSlug={parsed.stationSlug}
                  activeRoomId={parsed.roomId}
                  visitedRooms={visitedRooms}
                  menuOpen={menuOpen}
                  onMenuOpenChange={setMenuOpen}
                  onNavigate={navigate}
                />
              )}
              {parsed.roomId === 'peru' && (
                <DestinationRoom
                  destinationId="peru"
                  stationSlug={parsed.stationSlug}
                  activeRoomId={parsed.roomId}
                  visitedRooms={visitedRooms}
                  menuOpen={menuOpen}
                  onMenuOpenChange={setMenuOpen}
                  onNavigate={navigate}
                />
              )}
            </Suspense>
          </AppErrorBoundary>
        </main>
      </div>
    );
  }

  if (isSitWorkspace) {
    return (
      <div className="sit-theme min-h-dvh w-full bg-[#F8FAFC] text-[#0F172A]">
        <a href="#contenido-principal" className="skip-link">
          Saltar al contenido principal
        </a>
        <main id="contenido-principal" className="min-h-dvh w-full">
          <AppErrorBoundary fallbackTitle="Error al cargar el Centro SIT">
            <Suspense
              fallback={
                <div className="flex min-h-dvh items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
                  Cargando Centro SIT…
                </div>
              }
            >
              {parsed.roomId === 'centro-sit' && (
                <SitCenterRoom onNavigate={navigate} />
              )}
              {parsed.roomId === 'dashboard' && (
                <DashboardRoom onNavigate={navigate} />
              )}
              {parsed.roomId === 'simulador' && (
                <SimulatorRoom onNavigate={navigate} />
              )}
            </Suspense>
          </AppErrorBoundary>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#081522] text-[#F5F0E6]">
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <header className="sticky top-0 z-40 border-b border-[#D9B77D]/20 bg-[#081522]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="shrink-0 focus-visible:outline-[#E7CCA0]"
            aria-label="Ir al inicio — Rutas de América Latina"
          >
            <span className="hidden sm:inline-flex">
              <BrandLogo variant="horizontal" tone="dark" showSlogan={false} />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandLogo variant="compact" tone="dark" />
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            <ProgressIndicator
              currentRoomNumber={activeRoom.number}
              visitedCount={visitedRooms.length}
            />
            <AudioControls compact />
            <FullscreenControl />
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Información de navegación y accesibilidad"
              title="Ayuda de navegación"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>
            <ExplorationMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              activeRoomId={parsed.roomId}
              visitedRooms={visitedRooms}
              onNavigate={navigate}
            />
          </div>
        </div>
      </header>

      <main id="contenido-principal" className="flex-1">
        {!parsed.isValid ? (
          <div className="mx-auto max-w-2xl px-4 py-16">
            <ErrorState
              title="Ruta no encontrada en el recorrido"
              description={`La dirección "${pathname}" no corresponde a una sala o estación válida de Rutas de América Latina.`}
              onRetry={() => navigate('/')}
            />
          </div>
        ) : (
          <Suspense
            fallback={
              <LoadingScreen
                title={activeRoom.title}
                description="Cargando módulo de sala…"
              />
            }
          >
            {parsed.roomId === 'centro-sit' && (
              <SitCenterRoom onNavigate={navigate} />
            )}
            {parsed.roomId === 'dashboard' && (
              <DashboardRoom onNavigate={navigate} />
            )}
            {parsed.roomId === 'simulador' && (
              <SimulatorRoom onNavigate={navigate} />
            )}
            {parsed.roomId === 'pasaporte' && (
              <PassportRoom onNavigate={navigate} />
            )}
          </Suspense>
        )}
      </main>

      <footer className="border-t border-[#D9B77D]/20 bg-[#050E17] py-5 text-xs text-[#C8C1B4]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <p>
            Rutas de América Latina — Simulación académica · Universidad del
            Pacífico (2026)
          </p>
          <nav
            aria-label="Enlaces institucionales y técnicos"
            className="flex flex-wrap items-center gap-4"
          >
            <a href="/creditos" className="hover:text-[#D9B77D]">
              Créditos y licencias
            </a>
            <a href="/sin-webgl" className="hover:text-[#D9B77D]">
              Alternativa sin WebGL
            </a>
            <a href="/admin" className="hover:text-[#D9B77D]">
              Panel administrativo
            </a>
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="hover:text-[#D9B77D] cursor-pointer"
            >
              Restablecer preferencias
            </button>
          </nav>
        </div>
      </footer>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Guía de navegación y accesibilidad"
        description="Rutas de América Latina — Immersive Experience"
        footer={
          <Button variant="primary" size="sm" onClick={() => setHelpOpen(false)}>
            Entendido
          </Button>
        }
      >
        <ul className="space-y-2 text-sm text-[#C8C1B4]">
          <li>
            • <strong className="text-[#F5F0E6]">Teclado:</strong> utiliza{' '}
            <kbd className="rounded border border-[#D9B77D]/40 px-1.5 py-0.5 text-xs text-[#F5F0E6]">
              Tab
            </kbd>{' '}
            y{' '}
            <kbd className="rounded border border-[#D9B77D]/40 px-1.5 py-0.5 text-xs text-[#F5F0E6]">
              Enter
            </kbd>{' '}
            para recorrer menús, destinos y estaciones;{' '}
            <kbd className="rounded border border-[#D9B77D]/40 px-1.5 py-0.5 text-xs text-[#F5F0E6]">
              Esc
            </kbd>{' '}
            cierra paneles y diálogos.
          </li>
          <li>
            • <strong className="text-[#F5F0E6]">Historial del navegador:</strong>{' '}
            cada sala y estación posee su propia URL; puedes recargar o usar los
            botones Atrás y Adelante sin perder tu ubicación.
          </li>
          <li>
            • <strong className="text-[#F5F0E6]">Audio y movimiento:</strong> el
            audio inicia silenciado por defecto y puedes activar el movimiento
            reducido en cualquier momento.
          </li>
        </ul>
      </Modal>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Restablecer preferencias locales"
        message="¿Deseas devolver el volumen, el perfil de calidad gráfica y la preferencia de movimiento reducido a sus valores iniciales?"
        confirmLabel="Restablecer"
        cancelLabel="Cancelar"
        onConfirm={handleResetPrefs}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
