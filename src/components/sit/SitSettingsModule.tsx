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
      {/* Estado técnico del almacenamiento */}
      <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <div className="flex items-center gap-2">
          <HardDrive className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-[#F5F0E6]">
            Estado técnico y persistencia local
          </h2>
        </div>

        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3">
            <dt className="text-[#C8C1B4]">Clave exclusiva localStorage</dt>
            <dd className="mt-1 font-mono text-[11px] text-[#D9B77D]">
              {SIT_STORAGE_KEY}
            </dd>
          </div>
          <div className="rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3">
            <dt className="text-[#C8C1B4]">Versión de esquema / semilla</dt>
            <dd className="mt-1 font-semibold text-[#F5F0E6]">
              v{snapshot.schemaVersion} · Semilla {snapshot.seedVersion}
            </dd>
          </div>
          <div className="rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3">
            <dt className="text-[#C8C1B4]">Última actualización</dt>
            <dd className="mt-1 font-mono text-[11px] text-[#F5F0E6]">
              {snapshot.updatedAt.slice(0, 19).replace('T', ' ')} UTC
            </dd>
          </div>
          <div className="rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3">
            <dt className="text-[#C8C1B4]">Estado de almacenamiento</dt>
            <dd className="mt-1 font-semibold text-[#7AE0AE]">
              {storageWarning ? 'Advertencia activa' : 'Operativo (aislado)'}
            </dd>
          </div>
        </dl>

        {storageWarning && (
          <p className="mt-3 text-xs text-[#F1CA7E]">{storageWarning}</p>
        )}
      </section>

      {/* Respaldo e Importación */}
      <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
              Respaldo e importación validada (JSON)
            </h3>
            <p className="text-xs text-[#C8C1B4]">
              La importación valida esquema Zod, versión, unicidad de IDs, referencias y
              ausencia de sobreventa antes de sobrescribir el estado actual.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/35 bg-[#081522] px-3 py-1.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar respaldo JSON
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D9B77D] px-3 py-1.5 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Cargar archivo JSON
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            rows={4}
            placeholder="O pega aquí el contenido de una copia JSON del SIT…"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] p-3 font-mono text-[11px] text-[#F5F0E6] placeholder:text-[#C8C1B4]/50"
          />
          <button
            type="button"
            onClick={handleImportText}
            className="rounded-[3px] border border-[#7AB8E8]/45 bg-[#7AB8E8]/15 px-3.5 py-1.5 text-xs font-semibold text-[#9DD0F5] hover:bg-[#7AB8E8]/25 cursor-pointer"
          >
            Validar e importar texto JSON
          </button>
        </div>
      </section>

      {feedback && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-[4px] border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#48B882]/45 bg-[#48B882]/12 text-[#7AE0AE]'
              : 'border-[#E57373]/45 bg-[#E57373]/12 text-[#F29D9D]'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Restablecimiento seguro */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#E57373]/35 bg-[#241219]/60 p-5">
        <div className="max-w-2xl space-y-1">
          <h3 className="font-display text-base font-semibold text-[#F29D9D]">
            Restablecer datos iniciales del SIT
          </h3>
          <p className="text-xs leading-relaxed text-[#C8C1B4]">
            Devuelve cotizaciones, reservas, habitaciones y encuestas a la semilla
            académica exacta (6 reservas, 12 pax, COP 62.400.000, 75 % ocupación, 4,6/5).
            Esta acción <strong>no elimina</strong> tus preferencias audiovisuales,
            calidad gráfica ni progreso de exploración.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#E57373]/55 bg-[#E57373]/15 px-4 py-2 text-xs font-semibold text-[#F29D9D] hover:bg-[#E57373]/25 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restablecer simulación SIT
        </button>
      </section>

      {/* Modal de confirmación de restablecimiento */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-sit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-[4px] border border-[#E57373]/45 bg-[#081522] p-6 shadow-2xl">
            <h3
              id="reset-sit-title"
              className="font-display text-base font-semibold text-[#F5F0E6]"
            >
              ¿Restablecer el Sistema de Información Turístico?
            </h3>
            <p className="text-xs leading-relaxed text-[#C8C1B4]">
              Se restaurará la semilla académica oficial en{' '}
              <code className="text-[#D9B77D]">{SIT_STORAGE_KEY}</code>. Si deseas
              conservar los cambios actuales, exporta primero una copia JSON.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="rounded-[3px] border border-[#D9B77D]/35 px-3 py-1.5 text-xs text-[#D9B77D] hover:border-[#D9B77D] cursor-pointer"
              >
                Exportar copia primero
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-[3px] border border-[#D9B77D]/25 px-3 py-1.5 text-xs text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-[3px] bg-[#E57373] px-3.5 py-1.5 text-xs font-semibold text-[#050E17] hover:bg-[#EE8E8E] cursor-pointer"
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
