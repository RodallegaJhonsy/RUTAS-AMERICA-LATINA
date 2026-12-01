import type { z } from 'zod';
import type {
  AgencySchema,
  CostCategorySchema,
  CountryCodeSchema,
  CreateQuotationInputSchema,
  CreateReservationInputSchema,
  CreateSurveyInputSchema,
  CustomerSchema,
  HotelSchema,
  ItineraryDaySchema,
  OperationalCostItemSchema,
  OriginSchema,
  PassengerSchema,
  PreTripChecklistSchema,
  ProviderCategorySchema,
  ProviderConfirmationStatusSchema,
  ProviderSchema,
  QuotationSchema,
  QuotationStatusSchema,
  RecommendationChoiceSchema,
  ReservationSchema,
  ReservationStatusSchema,
  RoomSchema,
  RoomStatusSchema,
  RoomTypeSchema,
  SimulatedPaymentSchema,
  SimulatedPaymentStatusSchema,
  SitDestinationSchema,
  SitSettingsSchema,
  SitStateSnapshotSchema,
  SurveyResponseSchema,
  TourPackageSchema,
  UpdateReservationInputSchema,
} from '@/schemas/sit';

export type Origin = z.infer<typeof OriginSchema>;
export type CountryCode = z.infer<typeof CountryCodeSchema>;
export type CostCategory = z.infer<typeof CostCategorySchema>;
export type ProviderCategory = z.infer<typeof ProviderCategorySchema>;
export type RoomType = z.infer<typeof RoomTypeSchema>;
export type RoomStatus = z.infer<typeof RoomStatusSchema>;
export type QuotationStatus = z.infer<typeof QuotationStatusSchema>;
export type ReservationStatus = z.infer<typeof ReservationStatusSchema>;
export type RecommendationChoice = z.infer<typeof RecommendationChoiceSchema>;
export type ProviderConfirmationStatus = z.infer<
  typeof ProviderConfirmationStatusSchema
>;
export type SimulatedPaymentStatus = z.infer<typeof SimulatedPaymentStatusSchema>;
export type SimulatedPayment = z.infer<typeof SimulatedPaymentSchema>;
export type PreTripChecklist = z.infer<typeof PreTripChecklistSchema>;

export type Agency = z.infer<typeof AgencySchema>;
export type SitSettings = z.infer<typeof SitSettingsSchema>;
export type SitDestination = z.infer<typeof SitDestinationSchema>;
export type OperationalCostItem = z.infer<typeof OperationalCostItemSchema>;
export type ItineraryDay = z.infer<typeof ItineraryDaySchema>;
export type TourPackage = z.infer<typeof TourPackageSchema>;
export type Provider = z.infer<typeof ProviderSchema>;
export type Hotel = z.infer<typeof HotelSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type Customer = z.infer<typeof CustomerSchema>;
export type Passenger = z.infer<typeof PassengerSchema>;
export type Quotation = z.infer<typeof QuotationSchema>;
export type Reservation = z.infer<typeof ReservationSchema>;
export type SurveyResponse = z.infer<typeof SurveyResponseSchema>;
export type SitStateSnapshot = z.infer<typeof SitStateSnapshotSchema>;

export type CreateQuotationInput = z.infer<typeof CreateQuotationInputSchema>;
export type CreateReservationInput = z.infer<typeof CreateReservationInputSchema>;
export type UpdateReservationInput = z.infer<typeof UpdateReservationInputSchema>;
export type CreateSurveyInput = z.infer<typeof CreateSurveyInputSchema>;

export interface ServiceSuccess<T> {
  ok: true;
  data: T;
}

export interface ServiceFailure {
  ok: false;
  code:
    | 'VALIDATION_ERROR'
    | 'NOT_FOUND'
    | 'DUPLICATE_ID'
    | 'OVERBOOKING'
    | 'INVALID_STATE'
    | 'STORAGE_ERROR'
    | 'IMPORT_ERROR';
  message: string;
}

export type ServiceResult<T> = ServiceSuccess<T> | ServiceFailure;

export interface PackageSummary extends TourPackage {
  unitCostCop: number;
  unitGrossMarginCop: number;
  unitMarginPercent: number;
  costBreakdown: OperationalCostItem[];
  itinerary: ItineraryDay[];
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  physicalCapacityPassengers: number;
  occupiedPassengers: number;
  availablePassengers: number;
}

export interface DestinationOccupancySummary {
  destinationId: string;
  countryCode: CountryCode;
  destinationName: string;
  packageId: string;
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRatePercent: number;
  totalPhysicalPassengerCapacity: number;
  confirmedPassengers: number;
  pendingPassengers: number;
}

export interface OccupancySummary {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRatePercent: number;
  byDestination: DestinationOccupancySummary[];
}

export interface DestinationFinancialSummary {
  destinationId: string;
  countryCode: CountryCode;
  destinationName: string;
  packageId: string;
  packageName: string;
  confirmedReservations: number;
  pendingReservations: number;
  cancelledReservations: number;
  confirmedPassengers: number;
  pendingPassengers: number;
  revenueCop: number;
  costCop: number;
  grossMarginCop: number;
  grossMarginPercent: number;
  pendingProjectedRevenueCop: number;
  pendingProjectedCostCop: number;
  pendingProjectedGrossMarginCop: number;
}

export interface FinancialSummary {
  currency: 'COP';
  confirmedReservations: number;
  pendingReservations: number;
  cancelledReservations: number;
  totalReservations: number;
  confirmedPassengers: number;
  pendingPassengers: number;
  revenueCop: number;
  costCop: number;
  grossMarginCop: number;
  grossMarginPercent: number;
  pendingProjectedRevenueCop: number;
  pendingProjectedCostCop: number;
  pendingProjectedGrossMarginCop: number;
  quotationsActiveCount: number;
  quotationsActiveTotalCop: number;
  byDestination: DestinationFinancialSummary[];
}

export interface DestinationSurveySummary {
  destinationId: string;
  countryCode: CountryCode;
  destinationName: string;
  responseCount: number;
  averageSatisfaction: number | null;
  satisfactionIndexPercent: number | null;
  recommendationCount: number;
  recommendationRatePercent: number | null;
}

export interface SurveySummary {
  totalResponses: number;
  seedResponses: number;
  visitorResponses: number;
  averageSatisfaction: number;
  satisfactionIndexPercent: number;
  recommendationCount: number;
  maybeRecommendationCount: number;
  noRecommendationCount: number;
  recommendationRatePercent: number;
  detailedAverages: {
    q1Information: number | null;
    q2BookingProcess: number | null;
    q3CustomerService: number | null;
    q4Itinerary: number | null;
  };
  byDestination: DestinationSurveySummary[];
}

export interface SitIndicators {
  generatedAt: string;
  isAcademicSimulation: true;
  financial: FinancialSummary;
  occupancy: OccupancySummary;
  surveys: SurveySummary;
  counts: {
    destinations: number;
    packages: number;
    providers: number;
    hotels: number;
    rooms: number;
    customers: number;
    passengers: number;
    quotations: number;
    reservations: number;
    surveys: number;
  };
}
