import { SIT_SCHEMA_VERSION, SitStateSnapshotSchema } from '@/schemas/sit';
import type { ServiceResult, SitStateSnapshot } from '@/types/sit';
import { isRoomBlockingStatus, periodsOverlap } from './accommodationService';
import { getSitIndicators } from './indicatorsService';

const UTF8_BOM = '\uFEFF';

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  let text = String(value);
  // Prevenir inyección de fórmulas en hojas de cálculo solo en cadenas de texto
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildCsv(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>,
): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return `${UTF8_BOM}${lines.join('\r\n')}`;
}

export function exportReservationsToCsv(state: SitStateSnapshot): string {
  const pkgMap = new Map(state.packages.map((p) => [p.id, p.name]));
  const destMap = new Map(state.destinations.map((d) => [d.id, d.country]));

  const headers = [
    'codigo',
    'estado',
    'origen',
    'pais',
    'paquete_id',
    'paquete',
    'cliente_id',
    'pasajeros',
    'habitaciones_asignadas',
    'tarifa_unitaria_cop',
    'costo_unitario_cop',
    'ingreso_total_cop',
    'costo_total_cop',
    'margen_bruto_cop',
    'periodo',
    'fecha_salida',
    'fecha_regreso',
    'simulacion_academica',
  ];

  const rows = state.reservations.map((r) => [
    r.code,
    r.status,
    r.origin,
    destMap.get(r.destinationId) ?? r.destinationId,
    r.packageId,
    pkgMap.get(r.packageId) ?? r.packageId,
    r.customerId,
    r.passengerCount,
    r.assignedRoomIds.join('; '),
    r.unitPriceCop,
    r.unitCostCop,
    r.totalPriceCop,
    r.totalCostCop,
    r.grossMarginCop,
    r.periodLabel,
    r.startDate ?? '',
    r.endDate ?? '',
    r.isAcademicSimulation ? 'SI' : 'NO',
  ]);

  return buildCsv(headers, rows);
}

export function exportPassengersToCsv(state: SitStateSnapshot): string {
  const resMap = new Map(state.reservations.map((r) => [r.id, r]));

  const headers = [
    'pasajero_codigo',
    'etiqueta_ficticia',
    'reserva_codigo',
    'estado_reserva',
    'paquete_id',
    'cliente_id',
    'origen',
    'dato_ficticio',
  ];

  const rows = state.passengers.map((p) => {
    const res = resMap.get(p.reservationId);
    return [
      p.code,
      p.displayLabel,
      res?.code ?? p.reservationId,
      res?.status ?? '',
      res?.packageId ?? '',
      p.customerId,
      p.origin,
      p.isFictitious ? 'SI' : 'NO',
    ];
  });

  return buildCsv(headers, rows);
}

export function exportSurveysToCsv(state: SitStateSnapshot): string {
  const destMap = new Map(state.destinations.map((d) => [d.id, d.name]));

  const headers = [
    'codigo',
    'encuestado_ficticio',
    'origen',
    'destino',
    'paquete_id',
    'q1_informacion',
    'q2_proceso_reserva',
    'q3_atencion',
    'q4_itinerario',
    'satisfaccion_general',
    'recomendaria',
    'comentario_mejora',
    'fecha_registro',
  ];

  const rows = state.surveys.map((s) => [
    s.code,
    s.respondentLabel,
    s.origin,
    s.destinationId ? (destMap.get(s.destinationId) ?? s.destinationId) : 'General',
    s.packageId ?? '',
    s.q1Information ?? '',
    s.q2BookingProcess ?? '',
    s.q3CustomerService ?? '',
    s.q4Itinerary ?? '',
    s.overallSatisfaction,
    s.wouldRecommend,
    s.improvementComment ?? '',
    s.createdAt,
  ]);

  return buildCsv(headers, rows);
}

export function exportIndicatorsToCsv(state: SitStateSnapshot): string {
  const indicators = getSitIndicators(state);

  const headers = ['categoria', 'indicador', 'valor', 'unidad'];
  const rows: Array<Array<string | number>> = [
    ['Simulación', 'Aviso académico', state.agency.academicSimulationDisclaimer, 'texto'],
    ['Reservas', 'Reservas confirmadas', indicators.financial.confirmedReservations, 'reservas'],
    ['Reservas', 'Reservas pendientes', indicators.financial.pendingReservations, 'reservas'],
    ['Reservas', 'Reservas canceladas', indicators.financial.cancelledReservations, 'reservas'],
    ['Pasajeros', 'Pasajeros confirmados', indicators.financial.confirmedPassengers, 'pasajeros'],
    ['Pasajeros', 'Pasajeros pendientes', indicators.financial.pendingPassengers, 'pasajeros'],
    ['Ocupación', 'Habitaciones totales activas', indicators.occupancy.totalRooms, 'habitaciones'],
    ['Ocupación', 'Habitaciones ocupadas', indicators.occupancy.occupiedRooms, 'habitaciones'],
    ['Ocupación', 'Habitaciones disponibles', indicators.occupancy.availableRooms, 'habitaciones'],
    ['Ocupación', 'Tasa de ocupación hotelera', indicators.occupancy.occupancyRatePercent, '%'],
    ['Finanzas', 'Ingresos confirmados', indicators.financial.revenueCop, 'COP'],
    ['Finanzas', 'Costos operativos confirmados', indicators.financial.costCop, 'COP'],
    ['Finanzas', 'Margen bruto confirmado', indicators.financial.grossMarginCop, 'COP'],
    ['Finanzas', 'Margen bruto porcentual', indicators.financial.grossMarginPercent, '%'],
    ['Calidad', 'Total encuestas registradas', indicators.surveys.totalResponses, 'encuestas'],
    ['Calidad', 'Satisfacción promedio', indicators.surveys.averageSatisfaction, 'escala 1-5'],
    ['Calidad', 'Índice de satisfacción', indicators.surveys.satisfactionIndexPercent, '%'],
    ['Calidad', 'Tasa de recomendación', indicators.surveys.recommendationRatePercent, '%'],
  ];

  return buildCsv(headers, rows);
}

export function exportStateToJson(state: SitStateSnapshot): string {
  return JSON.stringify(state, null, 2);
}

function hasDuplicateIds(items: Array<{ id: string }>): boolean {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) return true;
    seen.add(item.id);
  }
  return false;
}

/**
 * Valida e importa una instantánea completa del SIT desde JSON.
 * Rechaza esquemas inválidos, versiones incompatibles, IDs duplicados,
 * referencias rotas y doble asignación de habitaciones en periodos solapados.
 */
export function importStateFromJson(
  rawJson: string,
): ServiceResult<SitStateSnapshot> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      code: 'IMPORT_ERROR',
      message: 'El archivo JSON no tiene una sintaxis válida.',
    };
  }

  const validated = SitStateSnapshotSchema.safeParse(parsedJson);
  if (!validated.success) {
    const firstIssue = validated.error.issues[0];
    return {
      ok: false,
      code: 'IMPORT_ERROR',
      message: `El archivo JSON no cumple el esquema del SIT: ${firstIssue?.message ?? 'estructura inválida'}.`,
    };
  }

  const snapshot = validated.data;
  if (snapshot.schemaVersion !== SIT_SCHEMA_VERSION) {
    return {
      ok: false,
      code: 'IMPORT_ERROR',
      message: `Versión de esquema no soportada (${snapshot.schemaVersion}). Se esperaba la versión ${SIT_SCHEMA_VERSION}.`,
    };
  }

  if (
    hasDuplicateIds(snapshot.destinations) ||
    hasDuplicateIds(snapshot.packages) ||
    hasDuplicateIds(snapshot.rooms) ||
    hasDuplicateIds(snapshot.customers) ||
    hasDuplicateIds(snapshot.passengers) ||
    hasDuplicateIds(snapshot.quotations) ||
    hasDuplicateIds(snapshot.reservations) ||
    hasDuplicateIds(snapshot.surveys)
  ) {
    return {
      ok: false,
      code: 'IMPORT_ERROR',
      message: 'El archivo JSON contiene identificadores duplicados.',
    };
  }

  const destinationIds = new Set(snapshot.destinations.map((d) => d.id));
  const packageIds = new Set(snapshot.packages.map((p) => p.id));
  const roomIds = new Set(snapshot.rooms.map((r) => r.id));
  const customerIds = new Set(snapshot.customers.map((c) => c.id));

  for (const res of snapshot.reservations) {
    if (!packageIds.has(res.packageId)) {
      return {
        ok: false,
        code: 'IMPORT_ERROR',
        message: `La reserva "${res.code}" referencia un paquete inexistente ("${res.packageId}").`,
      };
    }
    if (!destinationIds.has(res.destinationId)) {
      return {
        ok: false,
        code: 'IMPORT_ERROR',
        message: `La reserva "${res.code}" referencia un destino inexistente ("${res.destinationId}").`,
      };
    }
    if (!customerIds.has(res.customerId)) {
      return {
        ok: false,
        code: 'IMPORT_ERROR',
        message: `La reserva "${res.code}" referencia un cliente inexistente ("${res.customerId}").`,
      };
    }
    for (const roomId of res.assignedRoomIds) {
      if (!roomIds.has(roomId)) {
        return {
          ok: false,
          code: 'IMPORT_ERROR',
          message: `La reserva "${res.code}" referencia una habitación inexistente ("${roomId}").`,
        };
      }
    }
  }

  // Verificar que ninguna habitación esté asignada a dos reservas activas en periodos solapados
  const activeReservations = snapshot.reservations.filter((r) =>
    isRoomBlockingStatus(r.status),
  );
  for (let i = 0; i < activeReservations.length; i += 1) {
    const a = activeReservations[i]!;
    for (let j = i + 1; j < activeReservations.length; j += 1) {
      const b = activeReservations[j]!;
      const overlappingRooms = a.assignedRoomIds.filter((roomId) =>
        b.assignedRoomIds.includes(roomId),
      );
      if (
        overlappingRooms.length > 0 &&
        periodsOverlap(
          { startDate: a.startDate, endDate: a.endDate, periodLabel: a.periodLabel },
          { startDate: b.startDate, endDate: b.endDate, periodLabel: b.periodLabel },
        )
      ) {
        return {
          ok: false,
          code: 'IMPORT_ERROR',
          message: `Conflicto de sobreventa en la importación: las reservas "${a.code}" y "${b.code}" comparten habitación (${overlappingRooms.join(', ')}) en el mismo periodo.`,
        };
      }
    }
  }

  return { ok: true, data: snapshot };
}

/**
 * Helper seguro para descargar archivos generados en el navegador (CSV o JSON).
 */
export function triggerBrowserDownload(
  content: string,
  filename: string,
  mimeType: string,
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}
