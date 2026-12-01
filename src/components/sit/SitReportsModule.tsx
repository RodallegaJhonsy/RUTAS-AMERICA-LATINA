import { useState, type ReactElement } from 'react';
import { Download, FileJson, FileSpreadsheet, Printer } from 'lucide-react';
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
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#0F172A]">
          Exportación de datos en el navegador (CSV UTF-8 con BOM y JSON)
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Todos los archivos se generan localmente sin servidor externo, incluyen escape RFC 4180
          y protección contra inyección de fórmulas en hojas de cálculo.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: 'Reservas (CSV)',
              meta: `${snapshot.reservations.length} registros`,
              icon: FileSpreadsheet,
              onClick: () =>
                runDownload(
                  exportReservationsCsv(),
                  `rutas-latam-reservas-${stamp}.csv`,
                  'text/csv;charset=utf-8',
                  'Reservas CSV',
                ),
            },
            {
              title: 'Pasajeros ficticios (CSV)',
              meta: `${snapshot.passengers.length} registros`,
              icon: FileSpreadsheet,
              onClick: () =>
                runDownload(
                  exportPassengersCsv(),
                  `rutas-latam-pasajeros-${stamp}.csv`,
                  'text/csv;charset=utf-8',
                  'Pasajeros CSV',
                ),
            },
            {
              title: 'Indicadores KPI (CSV)',
              meta: 'Resumen consolidado',
              icon: Download,
              onClick: () =>
                runDownload(
                  exportIndicatorsCsv(),
                  `rutas-latam-indicadores-${stamp}.csv`,
                  'text/csv;charset=utf-8',
                  'Indicadores KPI CSV',
                ),
            },
            {
              title: 'Encuestas (CSV)',
              meta: `${snapshot.surveys.length} respuestas`,
              icon: FileSpreadsheet,
              onClick: () =>
                runDownload(
                  exportSurveysCsv(),
                  `rutas-latam-encuestas-${stamp}.csv`,
                  'text/csv;charset=utf-8',
                  'Encuestas CSV',
                ),
            },
            {
              title: 'Copia completa (JSON)',
              meta: `Esquema v${snapshot.schemaVersion}`,
              icon: FileJson,
              onClick: () =>
                runDownload(
                  exportJson(),
                  `rutas-latam-sit-backup-${stamp}.json`,
                  'application/json;charset=utf-8',
                  'Respaldo JSON completo',
                ),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left transition-all hover:border-[#059669] hover:bg-emerald-50/40 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">{item.meta}</p>
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#059669] ring-1 ring-inset ring-[#E2E8F0]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        {lastExportMsg && (
          <p role="status" className="mt-3 text-xs font-medium text-[#16A34A]">
            {lastExportMsg}
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            Comprobante imprimible de reserva simulada
          </h3>
          <div className="flex items-center gap-2">
            <select
              aria-label="Seleccionar reserva para comprobante"
              value={selectedReservation?.id ?? ''}
              onChange={(e) => setSelectedResId(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Imprimir
            </button>
          </div>
        </div>

        {selectedReservation && (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  {snapshot.agency.name} — {snapshot.agency.slogan}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {snapshot.agency.institution} · {snapshot.agency.city} ({snapshot.agency.year})
                </p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-xs font-semibold text-emerald-700">
                {selectedReservation.code} · {selectedReservation.status}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[#64748B]">Paquete</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {selectedReservation.packageId}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Pasajeros / Habitaciones</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {selectedReservation.passengerCount} pax ·{' '}
                  {selectedReservation.assignedRoomIds.join(', ') || 'Liberadas'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Importe total simulado</p>
                <p className="mt-0.5 text-base font-bold text-[#059669]">
                  {formatCop(selectedReservation.totalPriceCop)}
                </p>
              </div>
            </div>

            <p className="mt-4 border-t border-[#E2E8F0] pt-3 text-[11px] text-[#64748B]">
              {snapshot.agency.academicSimulationDisclaimer}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
