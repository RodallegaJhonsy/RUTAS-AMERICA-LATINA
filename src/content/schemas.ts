import { z } from 'zod';

export const CountryCodeSchema = z.enum(['MX', 'PE']);
export type CountryCode = z.infer<typeof CountryCodeSchema>;

export const RoomIdSchema = z.enum([
  'terminal',
  'mexico',
  'peru',
  'centro-sit',
  'dashboard',
  'simulador',
  'pasaporte',
]);
export type RoomId = z.infer<typeof RoomIdSchema>;

export const VerificationStatusSchema = z.enum([
  'POR BUSCAR',
  'CANDIDATO',
  'VERIFICADO',
  'RECHAZADO',
]);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const ResourceSlotSchema = z
  .object({
    resourceId: z.string().min(1),
    kind: z.enum([
      'foto',
      'panorama-360',
      'video',
      'video-360',
      'modelo-glb',
      'modelo-sketchfab',
      'audio-ambiente',
      'audio-narracion',
      'musica',
      'ilustracion',
    ]),
    label: z.string().min(1),
    priority: z.enum(['OBLIGATORIO', 'DESEABLE', 'OPCIONAL']),
    verificationStatus: VerificationStatusSchema,
    published: z.boolean().default(false),
    verifiedAs360: z.boolean().optional(),
    isReconstruction: z.boolean().optional(),
    alt: z.string().optional(),
    notes: z.string().optional(),
  })
  .superRefine((slot, ctx) => {
    if (slot.published && slot.verificationStatus !== 'VERIFICADO') {
      ctx.addIssue({
        code: 'custom',
        message: `El recurso "${slot.resourceId}" no puede publicarse sin estado VERIFICADO.`,
      });
    }
    if (
      slot.published &&
      (slot.kind === 'panorama-360' || slot.kind === 'video-360') &&
      slot.verifiedAs360 !== true
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `La panorámica "${slot.resourceId}" requiere verifiedAs360: true para publicarse.`,
      });
    }
  });

export type ResourceSlot = z.infer<typeof ResourceSlotSchema>;

export const CoordinatesSchema = z.object({
  status: z.enum(['PENDIENTE', 'VERIFICADO']),
  lat: z.number().min(-90).max(90).nullable(),
  lon: z.number().min(-180).max(180).nullable(),
  sourceNote: z.string().optional(),
});

export const DestinationSchema = z.object({
  id: z.enum(['mexico', 'peru']),
  countryCode: CountryCodeSchema,
  packageCode: z.enum(['MX-MAGICO', 'PE-ANCESTRAL']),
  name: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  durationDays: z.number().int().positive(),
  durationNights: z.number().int().positive(),
  simulatedPriceCop: z.number().int().positive(),
  simulatedCostCop: z.number().int().positive(),
  commercialDescription: z.string().min(1),
  baseRouteNote: z.string().min(1),
  includes: z.array(z.string().min(1)).min(1),
  excludes: z.array(z.string().min(1)).min(1),
  operationalNote: z.string().optional(),
  stationSlugs: z.array(z.string().min(1)).length(5),
});
export type Destination = z.infer<typeof DestinationSchema>;

export const StationSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  countryCode: CountryCodeSchema,
  destinationId: z.enum(['mexico', 'peru']),
  order: z.number().int().min(1).max(5),
  name: z.string().min(1),
  shortLabel: z.string().min(1),
  optionalExtension: z.boolean(),
  optionalNote: z.string().optional(),
  summary: z.string().min(1),
  coordinates: CoordinatesSchema,
  narration: z.object({
    status: z.enum(['PENDIENTE', 'BORRADOR', 'VERIFICADO']),
    transcript: z.string().nullable(),
    voiceOrigin: z.enum(['PENDIENTE', 'EQUIPO', 'SINTETICA']),
  }),
  mediaPlan: z.array(ResourceSlotSchema).min(1),
  hotspotsStatus: z.enum(['PENDIENTE', 'VERIFICADO']),
  factsStatus: z.enum(['PENDIENTE', 'VERIFICADO']),
  triviaStatus: z.enum(['PENDIENTE', 'VERIFICADO']),
  stamp: z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    status: z.enum(['PENDIENTE', 'DISPONIBLE']),
  }),
  navigation: z.object({
    prevSlug: z.string().nullable(),
    nextSlug: z.string().nullable(),
  }),
  contentStatus: z.enum(['ESTRUCTURA_INICIAL', 'EN_CURADURIA', 'VERIFICADO']),
});
export type Station = z.infer<typeof StationSchema>;

export const ResourceRegistryEntrySchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  tipo: z.string().min(1),
  estacion: z.string().min(1),
  autor: z.string(),
  url_original: z.string(),
  licencia: z.string(),
  metodo_integracion: z.string(),
  condiciones_atribucion: z.string(),
  estado_verificacion: VerificationStatusSchema,
  disponible_offline: z.enum(['SI', 'NO']),
  notas: z.string(),
});
export type ResourceRegistryEntry = z.infer<typeof ResourceRegistryEntrySchema>;
