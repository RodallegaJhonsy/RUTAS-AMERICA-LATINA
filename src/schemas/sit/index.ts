import { z } from 'zod';

export const SIT_SCHEMA_VERSION = 1 as const;
export const SIT_SEED_VERSION = '2026.1' as const;

export const OriginSchema = z.enum(['SEED', 'VISITOR', 'ADMIN']);
export const CountryCodeSchema = z.enum(['MX', 'PE']);
export const CurrencySchema = z.literal('COP');

export const CostCategorySchema = z.enum([
  'ALOJAMIENTO',
  'TRANSPORTE',
  'ALIMENTACION',
  'GUIA_ACTIVIDADES',
  'ENTRADAS_COORDINACION',
  'ASISTENCIA_OPERACION',
]);

export const ProviderCategorySchema = z.enum([
  'HOTEL',
  'TRANSPORTE',
  'GUIA',
  'ALIMENTACION',
  'ASISTENCIA',
]);

export const RoomTypeSchema = z.enum(['DOBLE']);
export const RoomStatusSchema = z.enum(['ACTIVA', 'MANTENIMIENTO']);
export const QuotationStatusSchema = z.enum(['VIGENTE', 'CONVERTIDA', 'ANULADA']);
export const ReservationStatusSchema = z.enum(['PENDIENTE', 'CONFIRMADA', 'CANCELADA']);
export const RecommendationChoiceSchema = z.enum(['SI', 'NO', 'TAL_VEZ']);
export const ProviderConfirmationStatusSchema = z.enum([
  'PENDIENTE',
  'CONFIRMADO',
  'NO_APLICA',
]);
export const SimulatedPaymentStatusSchema = z.enum([
  'NO_REGISTRADO',
  'ANTICIPO_SIMULADO',
  'PAGADO_SIMULADO',
]);

export const SimulatedPaymentSchema = z.object({
  amountCop: z.number().int().nonnegative(),
  dateLabel: z.string().min(1).max(40),
  status: SimulatedPaymentStatusSchema,
  reference: z.string().min(1).max(60),
  notes: z.string().max(300).nullable(),
});

export const PreTripChecklistSchema = z.object({
  itineraryAccepted: z.boolean(),
  providersConfirmed: z.boolean(),
  accommodationVerified: z.boolean(),
  logisticsConfirmed: z.boolean(),
  entryRequirementsReviewed: z.boolean(),
  emergencyContactsShared: z.boolean(),
  cancellationPolicyInformed: z.boolean(),
  personalDataProtected: z.boolean(),
});

const IsoDateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato YYYY-MM-DD');

export const AgencySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slogan: z.string().min(1),
  institution: z.string().min(1),
  program: z.string().min(1),
  course: z.string().min(1),
  city: z.string().min(1),
  year: z.number().int().min(2020),
  currency: CurrencySchema,
  academicSimulationDisclaimer: z.string().min(1),
  authors: z.array(z.string().min(1)).min(1),
  professor: z.string().min(1),
});

export const SitSettingsSchema = z.object({
  currency: CurrencySchema,
  singleSupplementApplied: z.boolean(),
  singleSupplementRuleDescription: z.string().min(1),
  roomBlockingPolicy: z.literal('CONFIRMADA_Y_PENDIENTE'),
  financialRecognitionPolicy: z.literal('SOLO_CONFIRMADA'),
  defaultPeriodLabel: z.string().min(1),
  academicDisclaimer: z.string().min(1),
});

export const SitDestinationSchema = z.object({
  id: z.string().min(1),
  code: CountryCodeSchema,
  slug: z.string().min(1),
  name: z.string().min(1),
  country: z.string().min(1),
  subtitle: z.string().min(1),
  summary: z.string().min(1),
  stations: z.array(z.string().min(1)).min(1),
  optionalExtension: z.string().min(1).nullable(),
});

export const OperationalCostItemSchema = z.object({
  id: z.string().min(1),
  packageId: z.string().min(1),
  category: CostCategorySchema,
  label: z.string().min(1),
  amountPerPassengerCop: z.number().int().nonnegative(),
  notes: z.string().optional(),
});

export const ItineraryDaySchema = z.object({
  id: z.string().min(1),
  packageId: z.string().min(1),
  dayNumber: z.number().int().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  activities: z.array(z.string().min(1)).min(1),
  mealsIncluded: z.array(z.string().min(1)),
  overnightLocation: z.string().min(1).nullable(),
});

export const TourPackageSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  destinationId: z.string().min(1),
  countryCode: CountryCodeSchema,
  name: z.string().min(1),
  tagline: z.string().min(1),
  durationDays: z.number().int().min(1),
  durationNights: z.number().int().nonnegative(),
  pricePerPassengerCop: z.number().int().positive(),
  maxPassengersPerDeparture: z.number().int().positive(),
  singleSupplementApplied: z.boolean(),
  singleSupplementNote: z.string().min(1),
  includes: z.array(z.string().min(1)).min(1),
  excludes: z.array(z.string().min(1)).min(1),
  optionalExtensions: z.array(z.string().min(1)),
  active: z.boolean(),
});

export const ProviderSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  category: ProviderCategorySchema,
  destinationId: z.string().min(1),
  countryCode: CountryCodeSchema,
  city: z.string().min(1),
  isFictitious: z.literal(true),
  academicNote: z.string().min(1),
  active: z.boolean(),
});

export const HotelSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  destinationId: z.string().min(1),
  countryCode: CountryCodeSchema,
  city: z.string().min(1),
  providerId: z.string().min(1),
  categoryLabel: z.string().min(1),
  isFictitious: z.literal(true),
  academicNote: z.string().min(1),
});

export const RoomSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  hotelId: z.string().min(1),
  destinationId: z.string().min(1),
  packageId: z.string().min(1),
  roomType: RoomTypeSchema,
  capacity: z.number().int().min(1),
  status: RoomStatusSchema,
  notes: z.string().optional(),
});

export const CustomerSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  displayLabel: z.string().min(1),
  countryOrigin: z.string().min(1),
  origin: OriginSchema,
  isFictitious: z.literal(true),
  createdAt: z.string().min(1),
});

export const PassengerSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  reservationId: z.string().min(1),
  customerId: z.string().min(1),
  displayLabel: z.string().min(1),
  origin: OriginSchema,
  isFictitious: z.literal(true),
});

export const QuotationSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  packageId: z.string().min(1),
  destinationId: z.string().min(1),
  customerId: z.string().min(1).nullable(),
  passengerCount: z.number().int().min(1),
  roomsRequired: z.number().int().min(1),
  unitPriceCop: z.number().int().positive(),
  unitCostCop: z.number().int().nonnegative(),
  totalPriceCop: z.number().int().positive(),
  estimatedTotalCostCop: z.number().int().nonnegative(),
  estimatedGrossMarginCop: z.number().int(),
  startDate: IsoDateOnlySchema.nullable(),
  endDate: IsoDateOnlySchema.nullable(),
  periodLabel: z.string().min(1),
  status: QuotationStatusSchema,
  convertedReservationId: z.string().min(1).nullable(),
  origin: OriginSchema,
  notes: z.string().nullable(),
  isAcademicSimulation: z.literal(true),
  createdAt: z.string().min(1),
});

export const ReservationSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  packageId: z.string().min(1),
  destinationId: z.string().min(1),
  customerId: z.string().min(1),
  quotationId: z.string().min(1).nullable(),
  passengerCount: z.number().int().min(1),
  passengerIds: z.array(z.string().min(1)),
  assignedRoomIds: z.array(z.string().min(1)),
  unitPriceCop: z.number().int().positive(),
  unitCostCop: z.number().int().nonnegative(),
  totalPriceCop: z.number().int().positive(),
  totalCostCop: z.number().int().nonnegative(),
  grossMarginCop: z.number().int(),
  startDate: IsoDateOnlySchema.nullable(),
  endDate: IsoDateOnlySchema.nullable(),
  periodLabel: z.string().min(1),
  status: ReservationStatusSchema,
  origin: OriginSchema,
  notes: z.string().nullable(),
  providerConfirmationStatus: ProviderConfirmationStatusSchema.optional(),
  simulatedPayment: SimulatedPaymentSchema.nullable().optional(),
  preTripChecklist: PreTripChecklistSchema.optional(),
  isAcademicSimulation: z.literal(true),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

const RatingOneToFiveSchema = z.number().int().min(1).max(5);

export const SurveyResponseSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  destinationId: z.string().min(1).nullable(),
  packageId: z.string().min(1).nullable(),
  reservationId: z.string().min(1).nullable(),
  respondentLabel: z.string().min(1),
  q1Information: RatingOneToFiveSchema.nullable(),
  q2BookingProcess: RatingOneToFiveSchema.nullable(),
  q3CustomerService: RatingOneToFiveSchema.nullable(),
  q4Itinerary: RatingOneToFiveSchema.nullable(),
  overallSatisfaction: RatingOneToFiveSchema,
  wouldRecommend: RecommendationChoiceSchema,
  improvementComment: z.string().max(600).nullable(),
  origin: OriginSchema,
  isAcademicSimulation: z.literal(true),
  createdAt: z.string().min(1),
});

export const SitStateSnapshotSchema = z.object({
  schemaVersion: z.number().int().min(1),
  seedVersion: z.string().min(1),
  updatedAt: z.string().min(1),
  agency: AgencySchema,
  settings: SitSettingsSchema,
  destinations: z.array(SitDestinationSchema).min(1),
  packages: z.array(TourPackageSchema).min(1),
  operationalCosts: z.array(OperationalCostItemSchema).min(1),
  itineraries: z.array(ItineraryDaySchema).min(1),
  providers: z.array(ProviderSchema).min(1),
  hotels: z.array(HotelSchema).min(1),
  rooms: z.array(RoomSchema).min(1),
  customers: z.array(CustomerSchema),
  passengers: z.array(PassengerSchema),
  quotations: z.array(QuotationSchema),
  reservations: z.array(ReservationSchema),
  surveys: z.array(SurveyResponseSchema),
});

// Input validation schemas for domain operations
export const CreateQuotationInputSchema = z
  .object({
    packageId: z.string().min(1, 'Debe seleccionar un paquete turístico'),
    passengerCount: z
      .number()
      .int('La cantidad de pasajeros debe ser un número entero')
      .min(1, 'Debe ingresar al menos 1 pasajero'),
    customerId: z.string().min(1).nullable().optional(),
    startDate: IsoDateOnlySchema.nullable().optional(),
    endDate: IsoDateOnlySchema.nullable().optional(),
    periodLabel: z.string().min(1).optional(),
    origin: OriginSchema.optional(),
    notes: z.string().max(500).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha de regreso no puede ser anterior a la fecha de salida',
        path: ['endDate'],
      });
    }
  });

export const CreateReservationInputSchema = z
  .object({
    id: z.string().min(1).optional(),
    code: z.string().min(1).optional(),
    packageId: z.string().min(1, 'Debe seleccionar un paquete turístico'),
    passengerCount: z
      .number()
      .int('La cantidad de pasajeros debe ser un número entero')
      .min(1, 'Debe ingresar al menos 1 pasajero'),
    customerId: z.string().min(1).optional(),
    customerLabel: z.string().min(1).max(120).optional(),
    quotationId: z.string().min(1).nullable().optional(),
    startDate: IsoDateOnlySchema.nullable().optional(),
    endDate: IsoDateOnlySchema.nullable().optional(),
    periodLabel: z.string().min(1).optional(),
    status: z.enum(['PENDIENTE', 'CONFIRMADA']).optional(),
    origin: OriginSchema.optional(),
    notes: z.string().max(500).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha de regreso no puede ser anterior a la fecha de salida',
        path: ['endDate'],
      });
    }
  });

export const UpdateReservationInputSchema = z.object({
  notes: z.string().max(500).nullable().optional(),
  periodLabel: z.string().min(1).max(160).optional(),
  providerConfirmationStatus: ProviderConfirmationStatusSchema.optional(),
  simulatedPayment: SimulatedPaymentSchema.nullable().optional(),
  preTripChecklist: PreTripChecklistSchema.optional(),
});

export const CreateSurveyInputSchema = z.object({
  destinationId: z.string().min(1).nullable().optional(),
  packageId: z.string().min(1).nullable().optional(),
  reservationId: z.string().min(1).nullable().optional(),
  respondentLabel: z.string().min(1).max(120).optional(),
  q1Information: RatingOneToFiveSchema.nullable().optional(),
  q2BookingProcess: RatingOneToFiveSchema.nullable().optional(),
  q3CustomerService: RatingOneToFiveSchema.nullable().optional(),
  q4Itinerary: RatingOneToFiveSchema.nullable().optional(),
  overallSatisfaction: RatingOneToFiveSchema,
  wouldRecommend: RecommendationChoiceSchema,
  improvementComment: z.string().max(600).nullable().optional(),
  origin: OriginSchema.optional(),
});
