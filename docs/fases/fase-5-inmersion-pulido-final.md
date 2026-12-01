# Fase 5 — Inmersión Turística Avanzada, Experiencia Cinematográfica y Pulido Visual Final

## 1. Resumen de mejoras implementadas

Se ejecutó el sprint de inmersión turística y pulido visual final sobre la arquitectura 100 % estática (`Astro output: 'static'`, React 19, TypeScript 6, Zustand, Zod 4), conservando intacto el Centro SIT TravelTech aprobado y las reglas de negocio académicas:

1. **Resolución definitiva de `COR-FINAL-001` (panorámicas parciales y horizontales)**: auditoría con `ffprobe 9.1` de las 16 panorámicas locales y creación de `HorizontalPanoramaViewer.tsx`, eliminando por completo las zonas negras sin deformar fotografías.
2. **Optimización de videos reales con FFmpeg 9.1**: recorte y transcodificación a H.264 MP4 (`-movflags +faststart`) de los 3 videos reales de vuelo (`despegue.mp4`, `vuelo-nubes.mp4`, `aterrizaje.mp4`), reduciendo el peso multimedia en **12,08 MB** (-59 % en videos de vuelo).
3. **Motor multi-escena listo para video nativo (`CinematicExperience.tsx`)**: soporte nativo de `<video>` con póster, reproducción/pausa, sincronización de silencio, liberación al cambiar de escena y fallback fotográfico automático, junto a controles cinematográficos modernizados.
4. **Simulación aérea mejorada (`FlightSimulationOverlay.tsx`)**: pantalla de ruta ilustrativa animada (sin datos operacionales comerciales inventados), anuncios diferenciados de embarque y llegada para México y Perú con subtítulos/narración local y botón «Repetir vuelo».
5. **Modo de Visita Guiada Cinematográfica y Modo de Proyección (`guided-tours.json`, `guidedTourStore.ts`, `GuidedTourController.tsx`)**: recorrido semiautomático configurable por JSON para México y Perú (estaciones → Centro SIT → Sala de Cierre) con controles de pausa, avance/retroceso, narración, subtítulos, pantalla completa (Fullscreen API) y minimización de controles para exposición en proyectores.

---

## 2. Corrección de panorámicas (`COR-FINAL-001` — RESUELTO)

La inspección con `ffprobe` reveló la causa exacta de las franjas negras:

- **10 panorámicas esféricas auténticas (`3840 × 1920`, relación 2:1)**: conservan **Photo Sphere Viewer WebGL** con rotación 360° × 180°, zoom, restablecimiento y pantalla completa (`cdmx-alameda-360`, `cdmx-madero-360`, `ciudad-de-mexico-360`, `cusco-360`, `cusco-plaza-centro-360`, `cusco-sagrada-familia-360`, `machu-picchu-360`, `oaxaca-360`, `teotihuacan-360`, `valle-sagrado-360`).
- **6 panorámicas horizontales amplias/estrechas (relación 3,1:1 a 10,2:1)**: delegadas automáticamente a **`HorizontalPanoramaViewer.tsx`** (arrastre horizontal fluido con ratón/tacto, zoom controlado, límites exactos que impiden zonas negras, barra de progreso horizontal y pantalla completa):
  - `lima-plaza-mayor-pano.jpg` (`3840 × 375`)
  - `cdmx-bellas-artes-pano.jpg` (`3840 × 439`)
  - `ollantaytambo-ruinas-pano.jpg` (`3840 × 609`)
  - `chichen-kukulcan-pano.jpg` (`3840 × 844`)
  - `chichen-juego-pelota-pano.jpg` (`3840 × 1020`)
  - `cancun-playa-delfines-pano.jpg` (`3840 × 1237`)

---

## 3. Videos incorporados, optimización FFmpeg y lista de descarga manual

### Videos locales optimizados con FFmpeg 9.1 (`public/media/viaje/videos/`)

| Archivo | Antes (WebM VP8) | Después (MP4 H.264 `+faststart`) | Reducción |
| --- | ---: | ---: | ---: |
| `despegue.mp4` | 7.713 KB | 2.594 KB | -66 % |
| `vuelo-nubes.mp4` | 4.221 KB | 963 KB | -77 % |
| `aterrizaje.mp4` | 8.919 KB | 4.926 KB | -45 % |

### Videos externos con restricción HTTP 429 / 403 (descarga manual opcional)

Durante la ejecución automatizada, Wikimedia Commons devolvió `HTTP 429 Too many requests` (y Pexels mantiene `HTTP 403` en descargas automatizadas). Respetando estrictamente la prohibición de evadir restricciones, `CinematicExperience.tsx` quedó preparado para reproducir cualquier clip local (`videoSrc`), y se entrega la lista curada de descarga manual opcional en `public/media/videos/`:

| Destino / Estación | Enlace original | Archivo sugerido | Resolución | Mejora |
| --- | --- | --- | --- | --- |
| Teotihuacán (globo) | `https://www.pexels.com/video/hot-air-balloons-flying-near-the-pyramids-in-teotihuacan-12269769/` | `public/media/videos/teotihuacan-globo.mp4` | 720p | Vuelo en globo aerostático |
| Oaxaca (chocolate) | `https://commons.wikimedia.org/wiki/File:Making_Chocolate_in_Oaxaca.ogv` | `public/media/videos/oaxaca-chocolate.mp4` | 720p | Gastronomía tradicional |
| Cancún (submarino) | `https://commons.wikimedia.org/wiki/File:Tibur%C3%B3n_Ballena,_Isla_Blanca,_M%C3%A9xico.ogv` | `public/media/videos/cancun-submarino.mp4` | 720p | Inmersión marina regional |
| Lima (gastronomía) | `https://commons.wikimedia.org/wiki/File:El_famoso_PAN_CON_CHICHARR%C3%93N_DE_LIMA-PERU.webm` | `public/media/videos/lima-gastronomia.mp4` | 720p | Gastronomía limeña |
| Valle Sagrado | `https://commons.wikimedia.org/wiki/File:Salineras_de_Maras_vido_en_2011.ogg` | `public/media/videos/valle-maras.mp4` | 720p | Salineras de Maras |
| Machu Picchu | `https://commons.wikimedia.org/wiki/File:Machu-Pichu_(video_2011).webm` | `public/media/videos/machu-picchu.mp4` | 720p | Cierre audiovisual andino |

---

## 4. Sonidos, simulaciones y modos de presentación

- **Sonidos**: se conserva y sincroniza `audioService.ts` (Web Audio API multicanal con entorno, música diferenciada MX/PE, efectos, audio espacial y atenuación automática *ducking* durante narraciones `speechSynthesis`, sin atribuir sonidos sintetizados como grabaciones de campo).
- **Simulaciones**: vuelo comercial mejorado (cabina B787 + 3 MP4 `+faststart` + ruta ilustrativa + narraciones diferenciadas MX/PE + repetir/pausar/omitir); tren Vistadome hacia Machu Picchu conservado; escenas diferenciadas para globo en Teotihuacán e inmersión marina en Cancún (extensión opcional).
- **Modo de Visita Guiada y Proyección**: operativo desde la bienvenida de México Mágico y Perú Ancestral (`Visita guiada` y `Proyección`), sin añadir botones sobre el Planeta Tierra.

---

## 5. Auditoría de peso multimedia y fotografías

- **Tamaño anterior de `public/media/`:** **106,91 MB**
- **Tamaño posterior de `public/media/`:** **94,83 MB** (**-12,08 MB** netos gracias a FFmpeg)
- **Fotografías en galerías locales (`public/media/galeria/`):** **115 archivos locales** (sumadas a héroes, escenas y hotspots verificados).
- **Estado de `REQ-A06` (folletos originales):** sin archivos originales adicionales en el repositorio; se conservan las fichas promocionales ampliables e imprimibles en `SitMarketingModule.tsx`.

---

## 6. Resultados de validación técnica

- `npm run test:unit`: **29/29 pruebas aprobadas**.
- `npm run typecheck` (`tsc --noEmit`): **0 errores**.
- `npm run check` (`astro check`): **87 archivos, 0 errores, 0 advertencias, 0 sugerencias**.
- `npm run build` (`output: "static"`): **20 páginas estáticas compiladas**.
- `npx playwright test tests/e2e/phase5-immersion.spec.ts`: **2/2 pruebas aprobadas** (`COR-FINAL-001`, Machu Picchu 360°, Visita Guiada y Vuelo MP4, 0 errores de consola).
- `npx playwright test tests/e2e/sit-center.spec.ts`: **1/1 prueba de regresión del Centro SIT aprobada**.

---

## 7. Limitaciones pendientes

- Las descargas automatizadas de videos nuevos de Wikimedia/Pexels fueron limitadas por `HTTP 429`/`403`; el motor `CinematicExperience.tsx` está listo para reproducirlos inmediatamente si el usuario los descarga manualmente a `public/media/videos/`.
- No se integraron videos panorámicos 360° esféricos (`EquirectangularVideoAdapter`) al no disponerse de clips 360° verificados descargables sin restricciones.
