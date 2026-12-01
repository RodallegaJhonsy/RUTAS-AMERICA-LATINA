import { beforeEach, describe, expect, it } from 'vitest';
import { createInitialSitSnapshot } from '@/data/sit';
import {
  SIT_STORAGE_KEY,
  cancelReservation,
  confirmReservation,
  convertQuotationToReservation,
  createQuotation,
  createReservation,
  createSurvey,
  exportIndicatorsToCsv,
  exportPassengersToCsv,
  exportReservationsToCsv,
  exportStateToJson,
  exportSurveysToCsv,
  getFinancialSummary,
  getOccupancySummary,
  getPackageSummary,
  getSitIndicators,
  getSurveySummary,
  importStateFromJson,
  listPackages,
  listReservations,
  loadSitState,
  resetSitState,
  saveSitState,
  updateReservation,
  type StorageLike,
} from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  keys(): string[] {
    return Array.from(this.map.keys());
  }
}

describe('SIT — Sistema de Información Turístico (Fase 2)', () => {
  let memoryStorage: MemoryStorage;

  beforeEach(() => {
    memoryStorage = new MemoryStorage();
    useSitStore.getState().resetSimulation(memoryStorage);
  });

  it('1. inicializa la semilla académica oficial exacta e inmutable', () => {
    const a = createInitialSitSnapshot();
    const b = createInitialSitSnapshot();

    expect(a.agency.name).toBe('Rutas de América Latina');
    expect(a.agency.slogan).toBe('Experiencias que inspiran');
    expect(a.agency.currency).toBe('COP');
    expect(a.agency.academicSimulationDisclaimer).toContain('Simulación académica');
    expect(a.reservations).toHaveLength(6);
    expect(a.passengers).toHaveLength(12);
    expect(a.rooms).toHaveLength(8);
    expect(a.surveys).toHaveLength(10);

    // Verificar inmutabilidad entre copias
    a.reservations.pop();
    expect(b.reservations).toHaveLength(6);
  });

  it('2. calcula dinámicamente ambos paquetes oficiales (México y Perú) y sus costos operativos', () => {
    const state = createInitialSitSnapshot();
    const packages = listPackages(state);
    expect(packages).toHaveLength(2);

    const mx = getPackageSummary(state, 'MX-MAGICO');
    expect(mx).not.toBeNull();
    expect(mx?.durationDays).toBe(5);
    expect(mx?.durationNights).toBe(4);
    expect(mx?.pricePerPassengerCop).toBe(4_800_000);
    expect(mx?.unitCostCop).toBe(3_650_000);
    expect(mx?.unitGrossMarginCop).toBe(1_150_000);
    expect(mx?.totalRooms).toBe(4);
    expect(mx?.occupiedRooms).toBe(3);
    expect(mx?.availableRooms).toBe(1);

    const pe = getPackageSummary(state, 'PE-ANCESTRAL');
    expect(pe).not.toBeNull();
    expect(pe?.durationDays).toBe(5);
    expect(pe?.durationNights).toBe(4);
    expect(pe?.pricePerPassengerCop).toBe(5_600_000);
    expect(pe?.unitCostCop).toBe(4_000_000);
    expect(pe?.unitGrossMarginCop).toBe(1_600_000);
    expect(pe?.totalRooms).toBe(4);
    expect(pe?.occupiedRooms).toBe(3);
    expect(pe?.availableRooms).toBe(1);
  });

  it('3. calcula cotizaciones exactas (incluyendo pasajero individual sin suplemento) y las convierte en reserva', () => {
    const state = createInitialSitSnapshot();

    // 1 pasajero individual: 1 habitación doble, sin suplemento individual
    const singleQuote = createQuotation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 1,
    });
    expect(singleQuote.ok).toBe(true);
    if (!singleQuote.ok) return;

    expect(singleQuote.data.quotation.roomsRequired).toBe(1);
    expect(singleQuote.data.quotation.unitPriceCop).toBe(4_800_000);
    expect(singleQuote.data.quotation.totalPriceCop).toBe(4_800_000);
    expect(singleQuote.data.quotation.estimatedTotalCostCop).toBe(3_650_000);
    expect(singleQuote.data.quotation.estimatedGrossMarginCop).toBe(1_150_000);

    // Conversión de cotización a reserva
    const converted = convertQuotationToReservation(
      singleQuote.data.state,
      singleQuote.data.quotation.id,
      { status: 'CONFIRMADA' },
    );
    expect(converted.ok).toBe(true);
    if (!converted.ok) return;

    expect(converted.data.reservation.quotationId).toBe(
      singleQuote.data.quotation.id,
    );
    expect(converted.data.reservation.assignedRoomIds).toEqual(['HAB-MX-04']);
    const updatedQuote = converted.data.state.quotations.find(
      (q) => q.id === singleQuote.data.quotation.id,
    );
    expect(updatedQuote?.status).toBe('CONVERTIDA');
    expect(updatedQuote?.convertedReservationId).toBe(
      converted.data.reservation.id,
    );
  });

  it('4. crea reservas válidas con asignación automática de habitaciones y pasajeros ficticios', () => {
    const state = createInitialSitSnapshot();
    const res = createReservation(state, {
      packageId: 'PE-ANCESTRAL',
      passengerCount: 2,
      status: 'PENDIENTE',
      notes: 'Reserva de prueba académica',
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.reservation.code).toBe('R-007');
    expect(res.data.reservation.status).toBe('PENDIENTE');
    expect(res.data.reservation.assignedRoomIds).toEqual(['HAB-PE-04']);
    expect(res.data.reservation.passengerIds).toHaveLength(2);
    expect(res.data.reservation.totalPriceCop).toBe(11_200_000);
    expect(res.data.reservation.totalCostCop).toBe(8_000_000);
    expect(res.data.reservation.grossMarginCop).toBe(3_200_000);
    expect(res.data.reservation.isAcademicSimulation).toBe(true);

    // Actualizar notas sin alterar montos
    const updated = updateReservation(res.data.state, res.data.reservation.id, {
      notes: 'Nota actualizada',
    });
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.data.reservation.notes).toBe('Nota actualizada');
    expect(updated.data.reservation.totalPriceCop).toBe(11_200_000);
  });

  it('5. rechaza reservas inválidas (0 pasajeros, paquete inexistente, fechas invertidas)', () => {
    const state = createInitialSitSnapshot();

    const zeroPax = createReservation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 0,
    });
    expect(zeroPax.ok).toBe(false);
    if (!zeroPax.ok) expect(zeroPax.code).toBe('VALIDATION_ERROR');

    const badPkg = createReservation(state, {
      packageId: 'PAQUETE-INEXISTENTE',
      passengerCount: 2,
    });
    expect(badPkg.ok).toBe(false);
    if (!badPkg.ok) expect(badPkg.code).toBe('NOT_FOUND');

    const invertedDates = createReservation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 2,
      startDate: '2026-07-15',
      endDate: '2026-07-10',
    });
    expect(invertedDates.ok).toBe(false);
    if (!invertedDates.ok) expect(invertedDates.code).toBe('VALIDATION_ERROR');
  });

  it('6. impide sobreventa cuando no hay habitaciones suficientes disponibles', () => {
    const state = createInitialSitSnapshot();

    // En MX-MAGICO solo queda 1 habitación doble libre (HAB-MX-04, máx 2 pax)
    const overbooked = createReservation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 3,
    });
    expect(overbooked.ok).toBe(false);
    if (!overbooked.ok) expect(overbooked.code).toBe('OVERBOOKING');

    // Ocupar la última habitación con 2 pax debe funcionar
    const lastRoom = createReservation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 2,
      status: 'PENDIENTE',
    });
    expect(lastRoom.ok).toBe(true);
    if (!lastRoom.ok) return;

    // Intentar una reserva adicional en el mismo periodo debe bloquearse
    const blocked = createReservation(lastRoom.data.state, {
      packageId: 'MX-MAGICO',
      passengerCount: 1,
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.code).toBe('OVERBOOKING');
  });

  it('7. impide crear reservas con identificador o código duplicado', () => {
    const state = createInitialSitSnapshot();
    const dup = createReservation(state, {
      id: 'R-001',
      code: 'R-001',
      packageId: 'MX-MAGICO',
      passengerCount: 1,
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.code).toBe('DUPLICATE_ID');
  });

  it('8. confirma de forma idempotente y cancela liberando habitaciones inmediatamente', () => {
    const state = createInitialSitSnapshot();

    const created = createReservation(state, {
      packageId: 'MX-MAGICO',
      passengerCount: 2,
      status: 'PENDIENTE',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Mientras está PENDIENTE, ocupa habitación pero no suma ingresos confirmados
    expect(getOccupancySummary(created.data.state).occupiedRooms).toBe(7);
    expect(getFinancialSummary(created.data.state).revenueCop).toBe(62_400_000);
    expect(
      getFinancialSummary(created.data.state).pendingProjectedRevenueCop,
    ).toBe(9_600_000);

    // Confirmar una vez
    const confirmed1 = confirmReservation(
      created.data.state,
      created.data.reservation.id,
    );
    expect(confirmed1.ok).toBe(true);
    if (!confirmed1.ok) return;
    expect(getFinancialSummary(confirmed1.data.state).revenueCop).toBe(
      72_000_000,
    );

    // Confirmar una segunda vez (idempotencia: no duplica habitaciones ni ingresos)
    const confirmed2 = confirmReservation(
      confirmed1.data.state,
      created.data.reservation.id,
    );
    expect(confirmed2.ok).toBe(true);
    if (!confirmed2.ok) return;
    expect(getFinancialSummary(confirmed2.data.state).revenueCop).toBe(
      72_000_000,
    );
    expect(getOccupancySummary(confirmed2.data.state).occupiedRooms).toBe(7);

    // Cancelar libera la habitación y revierte ingresos confirmados
    const cancelled = cancelReservation(
      confirmed2.data.state,
      created.data.reservation.id,
    );
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;
    expect(cancelled.data.reservation.status).toBe('CANCELADA');
    expect(cancelled.data.reservation.assignedRoomIds).toEqual([]);
    expect(getOccupancySummary(cancelled.data.state).occupiedRooms).toBe(6);
    expect(getFinancialSummary(cancelled.data.state).revenueCop).toBe(
      62_400_000,
    );
  });

  it('9. reproduce dinámicamente los indicadores financieros exactos del estudio base', () => {
    const state = createInitialSitSnapshot();
    const fin = getFinancialSummary(state);

    expect(fin.confirmedReservations).toBe(6);
    expect(fin.confirmedPassengers).toBe(12);
    expect(fin.revenueCop).toBe(62_400_000);
    expect(fin.costCop).toBe(45_900_000);
    expect(fin.grossMarginCop).toBe(16_500_000);
    expect(fin.grossMarginPercent).toBeCloseTo(26.44, 2);

    const mx = fin.byDestination.find((d) => d.countryCode === 'MX');
    const pe = fin.byDestination.find((d) => d.countryCode === 'PE');
    expect(mx?.revenueCop).toBe(28_800_000);
    expect(mx?.costCop).toBe(21_900_000);
    expect(mx?.grossMarginCop).toBe(6_900_000);
    expect(pe?.revenueCop).toBe(33_600_000);
    expect(pe?.costCop).toBe(24_000_000);
    expect(pe?.grossMarginCop).toBe(9_600_000);

    // Filtrar reservas por país
    expect(listReservations(state, { countryCode: 'MX' })).toHaveLength(3);
    expect(listReservations(state, { countryCode: 'PE' })).toHaveLength(3);
  });

  it('10. calcula ocupación hotelera inicial exacta (6/8 = 75%) y actualiza al reservar/cancelar', () => {
    const state = createInitialSitSnapshot();
    const occ = getOccupancySummary(state);

    expect(occ.totalRooms).toBe(8);
    expect(occ.occupiedRooms).toBe(6);
    expect(occ.availableRooms).toBe(2);
    expect(occ.occupancyRatePercent).toBe(75);
    expect(
      occ.byDestination.find((d) => d.countryCode === 'MX')?.occupancyRatePercent,
    ).toBe(75);
    expect(
      occ.byDestination.find((d) => d.countryCode === 'PE')?.occupancyRatePercent,
    ).toBe(75);
  });

  it('11. calcula satisfacción inicial exacta (4.6/5 = 92%, 100% recomendación) sin inventar Q1-Q4 y actualiza con nuevas encuestas', () => {
    const state = createInitialSitSnapshot();
    const summary = getSurveySummary(state);

    expect(summary.totalResponses).toBe(10);
    expect(summary.seedResponses).toBe(10);
    expect(summary.visitorResponses).toBe(0);
    expect(summary.averageSatisfaction).toBe(4.6);
    expect(summary.satisfactionIndexPercent).toBe(92);
    expect(summary.recommendationCount).toBe(10);
    expect(summary.recommendationRatePercent).toBe(100);
    expect(summary.detailedAverages.q1Information).toBeNull();
    expect(summary.detailedAverages.q2BookingProcess).toBeNull();
    expect(summary.detailedAverages.q3CustomerService).toBeNull();
    expect(summary.detailedAverages.q4Itinerary).toBeNull();

    // Agregar una encuesta de visitante con calificación 3 y recomendación NO
    const added = createSurvey(state, {
      destinationId: 'DEST-PE',
      packageId: 'PE-ANCESTRAL',
      q1Information: 5,
      q2BookingProcess: 4,
      q3CustomerService: 5,
      q4Itinerary: 4,
      overallSatisfaction: 3,
      wouldRecommend: 'NO',
      improvementComment: 'Incluir más tiempo en el Valle Sagrado.',
      origin: 'VISITOR',
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const updatedSummary = getSurveySummary(added.data.state);
    expect(updatedSummary.totalResponses).toBe(11);
    expect(updatedSummary.visitorResponses).toBe(1);
    // (46 + 3) / 11 = 4.4545 -> 4.45
    expect(updatedSummary.averageSatisfaction).toBe(4.45);
    // 49 / 55 * 100 = 89.09
    expect(updatedSummary.satisfactionIndexPercent).toBe(89.09);
    // 10 / 11 * 100 = 90.91
    expect(updatedSummary.recommendationRatePercent).toBe(90.91);
    expect(updatedSummary.detailedAverages.q1Information).toBe(5);
    expect(updatedSummary.detailedAverages.q2BookingProcess).toBe(4);
  });

  it('12. persiste y restaura correctamente en localStorage, soporta SSR (storage null) y recupera JSON corrupto', () => {
    // SSR sin storage
    const ssrLoad = loadSitState(null);
    expect(ssrLoad.source).toBe('seed');
    expect(ssrLoad.state.reservations).toHaveLength(6);

    // Guardar un cambio y restaurar
    const initial = createInitialSitSnapshot();
    const res = createReservation(initial, {
      packageId: 'MX-MAGICO',
      passengerCount: 2,
      status: 'CONFIRMADA',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const saved = saveSitState(res.data.state, memoryStorage);
    expect(saved.ok).toBe(true);

    const reloaded = loadSitState(memoryStorage);
    expect(reloaded.source).toBe('storage');
    expect(reloaded.state.reservations).toHaveLength(7);

    // JSON corrupto se recupera a la semilla oficial con advertencia
    memoryStorage.setItem(SIT_STORAGE_KEY, '{json-corrupto');
    const recovered = loadSitState(memoryStorage);
    expect(recovered.source).toBe('recovered_from_error');
    expect(recovered.warning).not.toBeNull();
    expect(recovered.state.reservations).toHaveLength(6);
  });

  it('13. exporta CSV válidos (reservas, pasajeros, encuestas e indicadores) y realiza ciclo completo de exportación/importación JSON', () => {
    const state = createInitialSitSnapshot();

    const resCsv = exportReservationsToCsv(state);
    expect(resCsv.startsWith('\uFEFFcodigo,estado,origen')).toBe(true);
    expect(resCsv).toContain('R-001');
    expect(resCsv).toContain('R-006');

    const paxCsv = exportPassengersToCsv(state);
    expect(paxCsv).toContain('P-01');
    expect(paxCsv).toContain('P-12');

    const survCsv = exportSurveysToCsv(state);
    expect(survCsv).toContain('C-01');
    expect(survCsv).toContain('C-10');

    const indCsv = exportIndicatorsToCsv(state);
    expect(indCsv).toContain('62400000');
    expect(indCsv).toContain('45900000');
    expect(indCsv).toContain('16500000');

    // Ciclo JSON válido
    const exportedJson = exportStateToJson(state);
    const imported = importStateFromJson(exportedJson);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(getSitIndicators(imported.data).financial.revenueCop).toBe(
      62_400_000,
    );
  });

  it('14. rechaza importaciones JSON inválidas (sintaxis, versión, referencia rota o doble reserva de habitación)', () => {
    expect(importStateFromJson('no-es-json').ok).toBe(false);

    const state = createInitialSitSnapshot();

    // Versión incompatible
    const badVersion = { ...state, schemaVersion: 99 };
    expect(importStateFromJson(JSON.stringify(badVersion)).ok).toBe(false);

    // Referencia rota a paquete inexistente
    const brokenRef = createInitialSitSnapshot();
    brokenRef.reservations[0]!.packageId = 'PAQUETE-FANTASMA';
    expect(importStateFromJson(JSON.stringify(brokenRef)).ok).toBe(false);

    // Conflicto de doble asignación de habitación en mismo periodo
    const conflict = createInitialSitSnapshot();
    conflict.reservations[1]!.assignedRoomIds = ['HAB-MX-01'];
    const conflictResult = importStateFromJson(JSON.stringify(conflict));
    expect(conflictResult.ok).toBe(false);
    if (!conflictResult.ok) {
      expect(conflictResult.code).toBe('IMPORT_ERROR');
      expect(conflictResult.message).toContain('sobreventa');
    }
  });

  it('15. restablecer el SIT restaura la semilla exacta y NUNCA altera rutas_latam_prefs_v2 (experienceStore)', () => {
    const EXPERIENCE_KEY = 'rutas_latam_prefs_v2';
    const experiencePayload = JSON.stringify({
      quality: 'alto',
      visitedStations: ['ciudad-de-mexico', 'machu-picchu'],
      awardedStamps: ['stamp-cdmx'],
    });
    memoryStorage.setItem(EXPERIENCE_KEY, experiencePayload);

    // Mutar estado SIT mediante store
    const store = useSitStore.getState();
    const created = store.createReservation(
      { packageId: 'MX-MAGICO', passengerCount: 2, status: 'CONFIRMADA' },
      memoryStorage,
    );
    expect(created.ok).toBe(true);
    expect(useSitStore.getState().getIndicators().financial.revenueCop).toBe(
      72_000_000,
    );

    // Restablecer solo SIT
    resetSitState(memoryStorage);
    useSitStore.getState().resetSimulation(memoryStorage);

    // Verificar que el SIT volvió a la semilla oficial
    const indicators = useSitStore.getState().getIndicators();
    expect(indicators.financial.revenueCop).toBe(62_400_000);
    expect(indicators.financial.costCop).toBe(45_900_000);
    expect(indicators.financial.grossMarginCop).toBe(16_500_000);
    expect(indicators.occupancy.occupancyRatePercent).toBe(75);
    expect(indicators.surveys.averageSatisfaction).toBe(4.6);
    expect(indicators.surveys.satisfactionIndexPercent).toBe(92);
    expect(indicators.surveys.recommendationRatePercent).toBe(100);

    // Verificar que experienceStore quedó intacto
    expect(memoryStorage.getItem(EXPERIENCE_KEY)).toBe(experiencePayload);
  });

  it('16. neutraliza fórmulas peligrosas al exportar comentarios de usuario en CSV', () => {
    const state = createInitialSitSnapshot();
    const added = createSurvey(state, {
      overallSatisfaction: 5,
      wouldRecommend: 'SI',
      improvementComment: '=HYPERLINK("http://malicioso","click")',
      origin: 'VISITOR',
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const csv = exportSurveysToCsv(added.data.state);
    expect(csv).toContain("'=HYPERLINK");
  });

  it('17. registra opción "Tal vez" en encuestas sin contarla como recomendación afirmativa ("Sí")', () => {
    const state = createInitialSitSnapshot();
    const added = createSurvey(state, {
      overallSatisfaction: 4,
      wouldRecommend: 'TAL_VEZ',
      origin: 'VISITOR',
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const summary = getSurveySummary(added.data.state);
    expect(summary.totalResponses).toBe(11);
    expect(summary.recommendationCount).toBe(10);
    expect(summary.maybeRecommendationCount).toBe(1);
    expect(summary.noRecommendationCount).toBe(0);
    // 10 / 11 = 90.91 % (Tal vez no suma como Sí)
    expect(summary.recommendationRatePercent).toBe(90.91);
  });

  it('18. actualiza y persiste control operativo Anexo A y checklist previa al viaje Anexo B', () => {
    const store = useSitStore.getState();
    const updated = store.updateReservation(
      'R-001',
      {
        providerConfirmationStatus: 'CONFIRMADO',
        simulatedPayment: {
          amountCop: 2_880_000,
          dateLabel: '2026-04-10',
          status: 'ANTICIPO_SIMULADO',
          reference: 'SIM-PAG-R-001',
          notes: 'Anticipo de demostración académica',
        },
        preTripChecklist: {
          itineraryAccepted: true,
          providersConfirmed: true,
          accommodationVerified: false,
          logisticsConfirmed: false,
          entryRequirementsReviewed: false,
          emergencyContactsShared: false,
          cancellationPolicyInformed: false,
          personalDataProtected: true,
        },
      },
      memoryStorage,
    );
    expect(updated.ok).toBe(true);

    const reloaded = loadSitState(memoryStorage);
    const r001 = reloaded.state.reservations.find((r) => r.id === 'R-001');
    expect(r001?.providerConfirmationStatus).toBe('CONFIRMADO');
    expect(r001?.simulatedPayment?.status).toBe('ANTICIPO_SIMULADO');
    expect(r001?.preTripChecklist?.itineraryAccepted).toBe(true);
    expect(r001?.preTripChecklist?.personalDataProtected).toBe(true);
    expect(r001?.preTripChecklist?.accommodationVerified).toBe(false);
  });
});
