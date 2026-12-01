import { useState, type ReactElement } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { SIT_STORAGE_KEY, triggerBrowserDownload } from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';
import { getExportDateStamp } from './formatters';

export function SitSettingsModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const storageWarning = useSitStore((s) => s.storageWarning);
  const exportJson = useSitStore((s) => s.exportJson);
  const importJson = useSitStore((s) => s.importJson);
  const resetSimulation = useSitStore((s) => s.resetSimulation);

  const [jsonInput, setJsonInput] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const handleExportBackup = () => {
    const stamp = getExportDateStamp();
    triggerBrowserDownload(
      exportJson(),
      `rutas-latam-sit-backup-${stamp}.json`,
      'application/json;charset=utf-8',
    );
    setFeedback({
      type: 'ok',
      text: `Copia de seguridad descargada (rutas-latam-sit-backup-${stamp}.json).`,
    });
  };

  const handleImportText = () => {
    setFeedback(null);
    if (!jsonInput.trim()) {
      setFeedback({
        type: 'error',
        text: 'Pega un JSON válido o carga un archivo antes de importar.',
      });
      return;
    }
    const res = importJson(jsonInput);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }
    setJsonInput('');
    setFeedback({
      type: 'ok',
      text: 'Copia JSON validada e importada correctamente. Todos los indicadores fueron recalculados.',
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importJson(content);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.message });
      } else {
        setFeedback({
          type: 'ok',
          text: `Archivo "${file.name}" validado e importado correctamente.`,
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    resetSimulation();
    setConfirmResetOpen(false);
    setFeedback({
      type: 'ok',
      text: 'Simulación SIT restablecida a la semilla académica oficial. Las preferencias audiovisuales y el progreso del recorrido se mantuvieron intactos.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Información de almacenamiento */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <HardDrive className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#0F172A]">
            Estado técnico y almacenamiento local
          </h2>
        </div>

        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <dt className="text-[#64748B]">Clave exclusiva localStorage</dt>
            <dd className="mt-1 font-mono text-[11px] font-semibold text-[#059669]">
              {SIT_STORAGE_KEY}
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <dt className="text-[#64748B]">Versión de esquema / semilla</dt>
            <dd className="mt-1 font-semibold text-[#0F172A]">
              v{snapshot.schemaVersion} · Semilla {snapshot.seedVersion}
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <dt className="text-[#64748B]">Última actualización</dt>
            <dd className="mt-1 font-mono text-[11px] text-[#0F172A]">
              {snapshot.updatedAt.slice(0, 19).replace('T', ' ')} UTC
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <dt className="text-[#64748B]">Estado</dt>
            <dd className="mt-1 font-semibold text-[#16A34A]">
              {storageWarning ? 'Advertencia activa' : 'Operativo (aislado)'}
            </dd>
          </div>
        </dl>

        {storageWarning && (
          <p className="mt-3 text-xs font-medium text-[#D97706]">{storageWarning}</p>
        )}
      </section>

      {/* Respaldo e Importación separados claramente */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Respaldo de datos (JSON)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              Descarga una instantánea completa del estado actual del SIT para conservar
              tus pruebas o transferirlas a otro navegador.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#059669] hover:bg-emerald-50/40 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              Exportar respaldo JSON
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Importación validada (JSON)
              </h3>
              <p className="text-xs text-[#64748B]">
                Valida esquema Zod, referencias y ausencia de sobreventa antes de aplicar.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Cargar archivo
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <textarea
            rows={3}
            placeholder="O pega aquí el contenido de una copia JSON del SIT…"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-[11px] text-[#0F172A] placeholder:text-[#94A3B8]"
          />
          <button
            type="button"
            onClick={handleImportText}
            className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 cursor-pointer"
          >
            Validar e importar texto JSON
          </button>
        </section>
      </div>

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

      {/* Protección de datos y alcance académico */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-[#0F172A]">
          Protección de datos y alcance académico
        </h3>
        <div className="mt-3 grid gap-3 text-xs text-[#475569] sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#0F172A]">Minimización y datos ficticios</p>
            <p className="mt-1 leading-relaxed">
              No se solicitan, almacenan ni publican documentos de identidad, teléfonos,
              direcciones, correos ni datos bancarios reales. Todos los viajeros usan
              códigos ficticios.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#0F172A]">Almacenamiento local sin sincronización</p>
            <p className="mt-1 leading-relaxed">
              Los cambios se guardan únicamente en el navegador local mediante{' '}
              <code>localStorage</code>. No existe sincronización entre dispositivos ni
              servidores externos.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#0F172A]">Demostración académica (sin pagos ni autenticación real)</p>
            <p className="mt-1 leading-relaxed">
              La ruta <code>/admin</code> y el Centro SIT son vistas de demostración sin
              control de acceso criptográfico real y no procesan pagos ni reservas
              comerciales.
            </p>
          </div>
        </div>
      </section>

      {/* Zona de restablecimiento */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50/50 p-5">
        <div className="max-w-2xl space-y-1">
          <h3 className="text-base font-bold text-red-800">
            Restablecer datos iniciales del SIT
          </h3>
          <p className="text-xs leading-relaxed text-red-700/90">
            Devuelve cotizaciones, reservas, habitaciones y encuestas a la semilla
            académica exacta (6 reservas, 12 pax, COP 62.400.000, 75 % ocupación, 4,6/5).
            Esta acción <strong>no elimina</strong> tus preferencias audiovisuales,
            calidad gráfica ni progreso de exploración.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restablecer simulación SIT
        </button>
      </section>

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-sit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <h3 id="reset-sit-title" className="text-base font-bold text-[#0F172A]">
              ¿Restablecer el Sistema de Información Turístico?
            </h3>
            <p className="text-xs leading-relaxed text-[#475569]">
              Se restaurará la semilla académica oficial en{' '}
              <code className="rounded bg-[#F1F5F9] px-1 text-[#059669]">
                {SIT_STORAGE_KEY}
              </code>
              . Si deseas conservar los cambios actuales, exporta primero una copia JSON.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#059669] hover:bg-emerald-50 cursor-pointer"
              >
                Exportar copia primero
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Sí, restablecer SIT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
