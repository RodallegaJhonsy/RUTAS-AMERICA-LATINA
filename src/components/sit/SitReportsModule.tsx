import { useState, type ReactElement } from 'react';
import { Download, FileSpreadsheet, FileJson, Printer } from 'lucide-react';
import { triggerBrowserDownload } from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';
import { formatCop, getExportDateStamp } from './formatters';

export function SitReportsModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const exportReservationsCsv = useSitStore((s) => s.exportReservationsCsv);
  const exportPassengersCsv = useSitStore((s) => s.exportPassengersCsv);
  const exportIndicatorsCsv = useSitStore((s) => s.exportIndicatorsCsv);
  const exportSurveysCsv = useSitStore((s) => s.exportSurveysCsv);
  const exportJson = useSitStore((s) => s.exportJson);

  const [selectedResId, setSelectedResId] = useState<string>(
    snapshot.reservations[0]?.id ?? '',
  );
  const [lastExportMsg, setLastExportMsg] = useState<string | null>(null);

  const stamp = getExportDateStamp();

  const runDownload = (
    content: string,
    filename: string,
    mimeType: string,
    label: string,
  ) => {
    triggerBrowserDownload(content, filename, mimeType);
    setLastExportMsg(`Archivo generado: ${filename} (${label}).`);
  };

  const selectedReservation =
    snapshot.reservations.find((r) => r.id === selectedResId) ??
    snapshot.reservations[0];

  return (
    <div className="space-y-6">
      <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <h2 className="font-display text-base font-semibold text-[#F5F0E6]">
          Exportación de datos en el navegador (CSV UTF-8 con BOM y JSON)
        </h2>
        <p className="mt-1 text-xs text-[#C8C1B4]">
          Todos los archivos se generan localmente sin servidor externo, incluyen escape RFC 4180
          y protección contra inyección de fórmulas en hojas de cálculo.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            onClick={() =>
              runDownload(
                exportReservationsCsv(),
                `rutas-latam-reservas-${stamp}.csv`,
                'text/csv;charset=utf-8',
                'Reservas CSV',
              )
            }
            className="flex items-center justify-between rounded-[4px] border border-[#D9B77D]/25 bg-[#050E17]/80 p-3.5 text-left transition-colors hover:border-[#D9B77D] cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-[#F5F0E6]">Reservas (CSV)</p>
              <p className="text-[11px] text-[#C8C1B4]">
                {snapshot.reservations.length} registros
              </p>
            </div>
            <FileSpreadsheet className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              runDownload(
                exportPassengersCsv(),
                `rutas-latam-pasajeros-${stamp}.csv`,
                'text/csv;charset=utf-8',
                'Pasajeros CSV',
              )
            }
            className="flex items-center justify-between rounded-[4px] border border-[#D9B77D]/25 bg-[#050E17]/80 p-3.5 text-left transition-colors hover:border-[#D9B77D] cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-[#F5F0E6]">
                Pasajeros ficticios (CSV)
              </p>
              <p className="text-[11px] text-[#C8C1B4]">
                {snapshot.passengers.length} registros
              </p>
            </div>
            <FileSpreadsheet className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              runDownload(
                exportIndicatorsCsv(),
                `rutas-latam-indicadores-${stamp}.csv`,
                'text/csv;charset=utf-8',
                'Indicadores KPI CSV',
              )
            }
            className="flex items-center justify-between rounded-[4px] border border-[#D9B77D]/25 bg-[#050E17]/80 p-3.5 text-left transition-colors hover:border-[#D9B77D] cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-[#F5F0E6]">Indicadores KPI (CSV)</p>
              <p className="text-[11px] text-[#C8C1B4]">Resumen consolidado</p>
            </div>
            <Download className="h-4 w-4 text-[#48B882]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              runDownload(
                exportSurveysCsv(),
                `rutas-latam-encuestas-${stamp}.csv`,
                'text/csv;charset=utf-8',
                'Encuestas CSV',
              )
            }
            className="flex items-center justify-between rounded-[4px] border border-[#D9B77D]/25 bg-[#050E17]/80 p-3.5 text-left transition-colors hover:border-[#D9B77D] cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-[#F5F0E6]">Encuestas (CSV)</p>
              <p className="text-[11px] text-[#C8C1B4]">
                {snapshot.surveys.length} respuestas
              </p>
            </div>
            <FileSpreadsheet className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              runDownload(
                exportJson(),
                `rutas-latam-sit-backup-${stamp}.json`,
                'application/json;charset=utf-8',
                'Respaldo JSON completo',
              )
            }
            className="flex items-center justify-between rounded-[4px] border border-[#7AB8E8]/35 bg-[#050E17]/80 p-3.5 text-left transition-colors hover:border-[#7AB8E8] cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-[#F5F0E6]">
                Copia completa (JSON)
              </p>
              <p className="text-[11px] text-[#C8C1B4]">
                Esquema v{snapshot.schemaVersion}
              </p>
            </div>
            <FileJson className="h-4 w-4 text-[#7AB8E8]" aria-hidden="true" />
          </button>
        </div>

        {lastExportMsg && (
          <p role="status" className="mt-3 text-xs text-[#7AE0AE]">
            {lastExportMsg}
          </p>
        )}
      </section>

      {/* Vista imprimible de comprobante */}
      <section className="space-y-4 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
            Comprobante imprimible de reserva simulada
          </h3>
          <div className="flex items-center gap-2">
            <select
              aria-label="Seleccionar reserva para comprobante"
              value={selectedReservation?.id ?? ''}
              onChange={(e) => setSelectedResId(e.target.value)}
              className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
            >
              {snapshot.reservations.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} — {r.packageId} ({r.status})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D9B77D] px-3.5 py-1.5 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Imprimir
            </button>
          </div>
        </div>

        {selectedReservation && (
          <div className="rounded-[4px] border border-[#D9B77D]/30 bg-[#050E17]/85 p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9B77D]/20 pb-3">
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F0E6]">
                  {snapshot.agency.name} — {snapshot.agency.slogan}
                </p>
                <p className="text-[11px] text-[#C8C1B4]">
                  {snapshot.agency.institution} · {snapshot.agency.city} ({snapshot.agency.year})
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-[#D9B77D]">
                {selectedReservation.code} · {selectedReservation.status}
              </span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[#C8C1B4]">Paquete</p>
                <p className="font-semibold text-[#F5F0E6]">
                  {selectedReservation.packageId}
                </p>
              </div>
              <div>
                <p className="text-[#C8C1B4]">Pasajeros / Habitaciones</p>
                <p className="font-semibold text-[#F5F0E6]">
                  {selectedReservation.passengerCount} pax ·{' '}
                  {selectedReservation.assignedRoomIds.join(', ') || 'Liberadas'}
                </p>
              </div>
              <div>
                <p className="text-[#C8C1B4]">Importe total simulado</p>
                <p className="font-display text-base font-semibold text-[#E7CCA0]">
                  {formatCop(selectedReservation.totalPriceCop)}
                </p>
              </div>
            </div>

            <p className="mt-3 border-t border-[#D9B77D]/15 pt-2.5 text-[11px] text-[#C8C1B4]">
              {snapshot.agency.academicSimulationDisclaimer}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
