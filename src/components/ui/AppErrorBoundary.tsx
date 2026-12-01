import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export interface AppErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error Boundary de seguridad para prevenir pantallas blancas ante fallos inesperados
 * en módulos WebGL, multimedia o carga diferida.
 */
export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public override state: AppErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[AppErrorBoundary]', error, info.componentStack);
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  public override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-6 py-12 text-center"
      >
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/10 text-amber-400">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-lg font-semibold">
            {this.props.fallbackTitle ?? 'No se pudo mostrar esta vista'}
          </h2>
          <p className="text-sm opacity-80">
            Ocurrió una interrupción al cargar el módulo. Puedes intentar cargarlo de
            nuevo o regresar a la pantalla principal sin perder tus datos guardados.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reintentar
          </button>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-current/25 px-4 py-2 text-xs font-medium hover:opacity-85"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Volver al inicio
          </a>
        </div>
      </div>
    );
  }
}
