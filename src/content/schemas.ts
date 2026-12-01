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

export const AmbientProfileSchema = z.enum([
  'urban',
  'wind',
  'waves',
  'nature',
  'andean',
]);
export type AmbientProfile = z.infer<typeof AmbientProfileSchema>;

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

export const GalleryCategorySchema = z.enum([
  'Paisajes',
  'Monumentos',
  'Arquitectura',
  'Gastronomía',
  'Cultura',
  'Historia',
  'Naturaleza',
  'Vistas aéreas',
  'Detalles',
]);
export type GalleryCategory = z.infer<typeof GalleryCategorySchema>;

export const VerifiedPhotoSchema = z.object({
  resourceId: z.string().min(1),
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().min(1),
  credit: z.string().min(1),
  license: z.string().min(1),
  category: GalleryCategorySchema.optional(),
  location: z.string().optional(),
  attraction: z.string().optional(),
});
export type VerifiedPhoto = z.infer<typeof VerifiedPhotoSchema>;

export const PanoramaLinkSchema = z.object({
  nodeId: z.string().min(1),
  yaw: z.number(),
  pitch: z.number().default(-0.08),
  label: z.string().min(1),
});
export type PanoramaLink = z.infer<typeof PanoramaLinkSchema>;

export const PanoramaProjectionSchema = z.enum([
  'spherical-360',
  'horizontal-360',
  'partial',
]);
export type PanoramaProjection = z.infer<typeof PanoramaProjectionSchema>;

export const VerifiedPanoramaSchema = z.object({
  resourceId: z.string().min(1),
  kind: z.literal('local-equirectangular').default('local-equirectangular'),
  projection: PanoramaProjectionSchema.default('spherical-360'),
  src: z.string().min(1),
  panoData: z
    .object({
      fullWidth: z.number().int().positive(),
      fullHeight: z.number().int().positive(),
      croppedWidth: z.number().int().positive(),
      croppedHeight: z.number().int().positive(),
      croppedX: z.number().int().min(0),
      croppedY: z.number().int().min(0),
    })
    .optional(),
  thumbnailSrc: z.string().optional(),
  attraction: z.string().optional(),
  title: z.string().min(1),
  credit: z.string().min(1),
  license: z.string().min(1),
  verifiedAs360: z.literal(true),
  defaultYaw: z.number().default(0),
  defaultPitch: z.number().default(0),
  links: z.array(PanoramaLinkSchema).optional(),
  minimapPos: z
    .object({
      x: z.number().min(5).max(95),
      y: z.number().min(5).max(95),
    })
    .optional(),
});
export type VerifiedPanorama = z.infer<typeof VerifiedPanoramaSchema>;

export const StationSceneSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  kind: z.enum([
    'principal',
    'atractivo',
    'aerea',
    'submarina',
    'gastronomia',
    'cultura',
    'arquitectura',
  ]),
  imageSrc: z.string().min(1),
  secondaryImageSrc: z.string().optional(),
  secondaryLabel: z.string().optional(),
  credit: z.string().min(1),
  license: z.string().min(1),
  description: z.string().min(1),
  source: z.string().min(1),
  videoSrc: z.string().optional(),
  videoPosterSrc: z.string().optional(),
  ambientProfile: AmbientProfileSchema.optional(),
  linkedPanoramaId: z.string().optional(),
  linkedMode: z.enum(['360', '3d', 'galeria']).optional(),
});
export type StationScene = z.infer<typeof StationSceneSchema>;

export const VerifiedModel3DSchema = z.object({
  resourceId: z.string().min(1),
  kind: z.enum(['sketchfab', 'glb']),
  uid: z.string().min(1),
  title: z.string().min(1),
  author: z.string().min(1),
  license: z.string().min(1),
  viewerUrl: z.url(),
  posterSrc: z.string().min(1),
  isScaleModel: z.boolean().default(false),
  note: z.string().optional(),
});
export type VerifiedModel3D = z.infer<typeof VerifiedModel3DSchema>;

export const HotspotImageSchema = z.object({
  src: z.string().min(1),
  title: z.string().min(1),
  caption: z.string().min(1),
  credit: z.string().min(1),
});
export type HotspotImage = z.infer<typeof HotspotImageSchema>;

export const HotspotSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  shortText: z.string().min(1),
  detailText: z.string().min(1),
  source: z.string().min(1),
  images: z.array(HotspotImageSchema).min(1),
  linkedMode: z.enum(['360', '3d', 'galeria']).optional(),
  /** Posición porcentual (0–100) sobre el escenario interactivo */
  xPercent: z.number().min(8).max(92),
  yPercent: z.number().min(14).max(82),
  /** Coordenadas esféricas opcionales (radianes) para Photo Sphere Viewer */
  yaw: z.number().optional(),
  pitch: z.number().optional(),
});
export type StationHotspot = z.infer<typeof HotspotSchema>;

export const CuriousFactSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  source: z.string().min(1),
});
export type CuriousFact = z.infer<typeof CuriousFactSchema>;

export const TriviaSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .min(2),
  correctOptionId: z.string().min(1),
  explanation: z.string().min(1),
  source: z.string().min(1),
});
export type StationTrivia = z.infer<typeof TriviaSchema>;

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

export const AmbientEffectPresetSchema = z.enum([
  'urban-dusk',
  'teotihuacan-balloons',
  'oaxaca-festive',
  'chichen-sunbeams',
  'cancun-coastal',
  'lima-ocean-mist',
  'cusco-andean-gold',
  'sacred-valley-clouds',
  'ollantaytambo-breeze',
  'machu-picchu-sunrise',
]);
export type AmbientEffectPreset = z.infer<typeof AmbientEffectPresetSchema>;

export const StationTransitionKindSchema = z.enum([
  'urban',
  'road',
  'flight',
  'coastal',
  'walk',
  'train',
]);
export type StationTransitionKind = z.infer<typeof StationTransitionKindSchema>;

export const StationSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  countryCode: CountryCodeSchema,
  destinationId: z.enum(['mexico', 'peru']),
  order: z.number().int().min(1).max(5),
  name: z.string().min(1),
  shortLabel: z.string().min(1),
  tagline: z.string().min(1),
  optionalExtension: z.boolean(),
  optionalNote: z.string().optional(),
  summary: z.string().min(1),
  atmosphere: z.enum(['none', 'mist', 'golden', 'coastal']).default('none'),
  ambientEffect: AmbientEffectPresetSchema.optional(),
  arrivalTransition: StationTransitionKindSchema.optional(),
  ambientProfile: AmbientProfileSchema,
  mapPos: z.object({
    x: z.number().min(5).max(95),
    y: z.number().min(10).max(90),
  }),
  coordinates: CoordinatesSchema,
  hero: VerifiedPhotoSchema,
  gallery: z.array(VerifiedPhotoSchema).min(1),
  panorama: VerifiedPanoramaSchema.nullable().default(null),
  panoramas: z.array(VerifiedPanoramaSchema).optional(),
  model3d: VerifiedModel3DSchema.nullable().default(null),
  hotspots: z.array(HotspotSchema).min(1),
  scenes: z.array(StationSceneSchema).optional(),
  facts: z.array(CuriousFactSchema).min(1),
  narration: z.object({
    status: z.enum(['PENDIENTE', 'BORRADOR', 'VERIFICADO']),
    transcript: z.string().min(1),
    voiceOrigin: z.enum(['PENDIENTE', 'EQUIPO', 'SINTETICA']),
  }),
  trivia: TriviaSchema,
  mediaPlan: z.array(ResourceSlotSchema).min(1),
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
