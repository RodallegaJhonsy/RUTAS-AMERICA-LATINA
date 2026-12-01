import { create } from 'zustand';
import { createInitialSitSnapshot } from '@/data/sit';
import {
  cancelQuotation as cancelQuotationService,
  cancelReservation as cancelReservationService,
  confirmReservation as confirmReservationService,
  convertQuotationToReservation as convertQuotationToReservationService,
  createQuotation as createQuotationService,
  createReservation as createReservationService,
  createSurvey as createSurveyService,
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
  updateReservation as updateReservationService,
  type PackageFilter,
  type ReservationFilter,
  type StorageLike,
} from '@/services/sit';
import type {
  CreateQuotationInput,
  CreateReservationInput,
  CreateSurveyInput,
  FinancialSummary,
  OccupancySummary,
  PackageSummary,
  Quotation,
  Reservation,
  ServiceResult,
  SitIndicators,
  SitStateSnapshot,
  SurveyResponse,
  SurveySummary,
  UpdateReservationInput,
} from '@/types/sit';

export interface SitStoreState {
  snapshot: SitStateSnapshot;
  hydrated: boolean;
  storageWarning: string | null;

  hydrate: (storage?: StorageLike | null) => void;
  resetSimulation: (storage?: StorageLike | null) => void;

  // Quotations
  createQuotation: (
    input: CreateQuotationInput,
    storage?: StorageLike | null,
  ) => ServiceResult<Quotation>;
  cancelQuotation: (
    quotationId: string,
    storage?: StorageLike | null,
  ) => ServiceResult<Quotation>;

  // Reservations
  createReservation: (
    input: CreateReservationInput,
    storage?: StorageLike | null,
  ) => ServiceResult<Reservation>;
  convertQuotationToReservation: (
    quotationId: string,
    options?: {
      status?: 'PENDIENTE' | 'CONFIRMADA';
      customerLabel?: string;
      notes?: string | null;
    },
    storage?: StorageLike | null,
  ) => ServiceResult<Reservation>;
  confirmReservation: (
    reservationId: string,
    storage?: StorageLike | null,
  ) => ServiceResult<Reservation>;
  cancelReservation: (
    reservationId: string,
    storage?: StorageLike | null,
  ) => ServiceResult<Reservation>;
  updateReservation: (
    reservationId: string,
    input: UpdateReservationInput,
    storage?: StorageLike | null,
  ) => ServiceResult<Reservation>;

  // Surveys
  createSurvey: (
    input: CreateSurveyInput,
    storage?: StorageLike | null,
  ) => ServiceResult<SurveyResponse>;

  // Export / Import
  exportJson: () => string;
  importJson: (
    rawJson: string,
    storage?: StorageLike | null,
  ) => ServiceResult<SitStateSnapshot>;
  exportReservationsCsv: () => string;
  exportPassengersCsv: () => string;
  exportSurveysCsv: () => string;
  exportIndicatorsCsv: () => string;

  // Dynamic computed selectors
  getIndicators: () => SitIndicators;
  getFinancialSummary: () => FinancialSummary;
  getOccupancySummary: () => OccupancySummary;
  getSurveySummary: () => SurveySummary;
  getPackages: (filter?: PackageFilter) => PackageSummary[];
  getPackageById: (packageId: string) => PackageSummary | null;
  getReservations: (filter?: ReservationFilter) => Reservation[];
}

export const useSitStore = create<SitStoreState>((set, get) => {
  const commitSnapshot = (
    nextSnapshot: SitStateSnapshot,
    storage?: StorageLike | null,
  ) => {
    const saved = saveSitState(nextSnapshot, storage);
    set({
      snapshot: nextSnapshot,
      storageWarning: saved.ok ? null : saved.message,
    });
  };

  return {
    snapshot: createInitialSitSnapshot(),
    hydrated: false,
    storageWarning: null,

    hydrate: (storage) => {
      const loaded = loadSitState(storage);
      set({
        snapshot: loaded.state,
        hydrated: true,
        storageWarning: loaded.warning,
      });
    },

    resetSimulation: (storage) => {
      const fresh = resetSitState(storage);
      set({
        snapshot: fresh,
        hydrated: true,
        storageWarning: null,
      });
    },

    createQuotation: (input, storage) => {
      const result = createQuotationService(get().snapshot, input);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.quotation };
    },

    cancelQuotation: (quotationId, storage) => {
      const result = cancelQuotationService(get().snapshot, quotationId);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.quotation };
    },

    createReservation: (input, storage) => {
      const result = createReservationService(get().snapshot, input);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.reservation };
    },

    convertQuotationToReservation: (quotationId, options, storage) => {
      const result = convertQuotationToReservationService(
        get().snapshot,
        quotationId,
        options,
      );
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.reservation };
    },

    confirmReservation: (reservationId, storage) => {
      const result = confirmReservationService(get().snapshot, reservationId);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.reservation };
    },

    cancelReservation: (reservationId, storage) => {
      const result = cancelReservationService(get().snapshot, reservationId);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.reservation };
    },

    updateReservation: (reservationId, input, storage) => {
      const result = updateReservationService(
        get().snapshot,
        reservationId,
        input,
      );
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.reservation };
    },

    createSurvey: (input, storage) => {
      const result = createSurveyService(get().snapshot, input);
      if (!result.ok) return result;
      commitSnapshot(result.data.state, storage);
      return { ok: true, data: result.data.survey };
    },

    exportJson: () => exportStateToJson(get().snapshot),

    importJson: (rawJson, storage) => {
      const result = importStateFromJson(rawJson);
      if (!result.ok) return result;
      commitSnapshot(result.data, storage);
      return { ok: true, data: result.data };
    },

    exportReservationsCsv: () => exportReservationsToCsv(get().snapshot),
    exportPassengersCsv: () => exportPassengersToCsv(get().snapshot),
    exportSurveysCsv: () => exportSurveysToCsv(get().snapshot),
    exportIndicatorsCsv: () => exportIndicatorsToCsv(get().snapshot),

    getIndicators: () => getSitIndicators(get().snapshot),
    getFinancialSummary: () => getFinancialSummary(get().snapshot),
    getOccupancySummary: () => getOccupancySummary(get().snapshot),
    getSurveySummary: () => getSurveySummary(get().snapshot),
    getPackages: (filter) => listPackages(get().snapshot, filter),
    getPackageById: (packageId) => getPackageSummary(get().snapshot, packageId),
    getReservations: (filter) => listReservations(get().snapshot, filter),
  };
});
