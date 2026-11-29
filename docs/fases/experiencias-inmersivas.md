# Informe de Sprint — Experiencias Turísticas Inmersivas de México y Perú

> Proyecto: **Rutas de América Latina — Immersive Experience**
> Fecha: 2026-11-29 · Commit previo: `5ea17cb`

## 1. Resumen de implementación

Se transformaron completamente las salas **México Mágico (Sala 2)** y **Perú Ancestral (Sala 3)** y sus **diez estaciones** desde fichas informativas estáticas hacia experiencias turísticas cinematográficas a pantalla completa (`80 % experiencia visual / 20 % interfaz contextual`), alineadas con la calidad visual del planeta Tierra tridimensional.

- Se conservó intacto el planeta Tierra 3D de la ruta principal y se enriqueció su transición de salida con un velo aéreo que muestra el nombre del destino y ofrece el botón **«Omitir transición»** (respetando `prefers-reduced-motion`).
- Se construyó un **motor reutilizable de estaciones** (`StationExperienceEngine`) dirigido por los 10 archivos JSON validados con Zod, con modalidades activas solo cuando existen recursos verificados (`Experiencia`, `Vista 360°`, `Modelo 3D`, `Galería`), modo de contemplación sin controles, hotspots interactivos, audioguía en español con transcripción, ambiente sonoro Web Audio API y gamificación básica (visitas, trivias y sellos digitales persistidos localmente).
- Toda la información comercial se reubicó en el panel lateral bajo demanda **«Detalles del paquete»** (`PackageDetailsDrawer`), ocultando los costos internos de operación en el área turística pública.
- Se actualizaron las reglas permanentes en `AGENTS.md` estableciendo la separación obligatoria entre experiencias públicas inmersivas e interfaces administrativas.

## 2. Archivos creados y modificados

### Motor de experiencias, visores y componentes de destino
- `src/components/station/StationExperienceEngine.tsx` — Motor reutilizable de las 10 estaciones (HUD común, hotspots, audioguía, transcripción, trivia/sello, modo contemplar, cierre en Machu Picchu).
- `src/components/station/PanoramaViewer.tsx` — Visor 360° diferido con `@photo-sphere-viewer/core` y `@photo-sphere-viewer/markers-plugin`, limpieza con `viewer.destroy()`.
- `src/components/station/SketchfabViewer.tsx` — Integración bajo demanda (click-to-load) de modelos Sketchfab verificados, con atribución y alternativa offline con póster local.
- `src/components/station/GalleryViewer.tsx` — Galería editorial a pantalla completa con miniaturas, navegación por teclado y créditos.
- `src/components/destination/DestinationWelcome.tsx` — Bienvenidas cinematográficas a pantalla completa para México Mágico y Perú Ancestral.
- `src/components/destination/InteractiveRouteMap.tsx` — Ruta visual y geográfica ilustrativa con miniaturas reales, progreso y retorno al planeta.
- `src/components/destination/PackageDetailsDrawer.tsx` — Panel bajo demanda «Detalles del paquete» sin costos internos.
- `src/components/rooms/DestinationRoom.tsx`, `src/components/rooms/TerminalRoom.tsx`, `src/components/experience/ExperienceApp.tsx`.
- `src/experience/audioService.ts` y `src/stores/experienceStore.ts` — Ambiente sonoro Web Audio API, audioguía Web Speech API (voz sintética sin solapamiento) y persistencia local de progreso/sellos.
- `src/styles/global.css` — Animaciones sutiles (`ken-burns-slow`, `mist-layer`) respetuosas de `prefers-reduced-motion` y marcador 360°.

### Contenido, registro y documentación
- `src/content/schemas.ts` y los 10 archivos `src/content/stations/*.json`.
- `public/media/mexico/**`, `public/media/peru/**`, `public/media/panoramas/**` — 29 fotografías reales verificadas y 5 panorámicas equirectangulares 2:1 auténticas almacenadas localmente.
- `docs/recursos/registro-recursos.csv` — Actualizado a **78 registros trazables** (autor, URL original, licencia, atribución y disponibilidad offline).
- `AGENTS.md` — Principio visual permanente para todo el proyecto.
- `tests/unit/content.test.ts`, `tests/e2e/phase1.spec.ts`, `tests/e2e/experiencias-inmersivas.spec.ts`.

## 3. Dependencias instaladas

- `@photo-sphere-viewer/core@5.15.1` (MIT)
- `@photo-sphere-viewer/markers-plugin@5.15.1` (MIT)
- Compatible directamente con `three@0.185.1` ya fijado (0 vulnerabilidades, sin `--force` ni `--legacy-peer-deps`).

## 4. Recursos multimedia verificados

- **Fotografías reales (29 locales, offline-ready)**: descargadas desde Wikimedia Commons con licencias CC BY, CC BY-SA y CC0 (2–3 vistas reales por cada una de las 10 estaciones).
- **Panorámicas 360° auténticas (5 locales, relación 2:1 verificada, offline-ready)**:
  1. Ciudad de México — Plaza de la Constitución (`12000×6000`, CC BY-SA 4.0).
  2. Teotihuacán — Zona Arqueológica (`6528×3264`, CC0).
  3. Oaxaca — Panorama esférico (`12000×6000`, CC BY-SA 4.0).
  4. Cusco — Plaza de Armas (`5660×2830`, CC BY-SA 4.0).
  5. Valle Sagrado / Camino Inca Antisuyu (`5660×2830`, CC BY-SA 4.0).
- **Modelos 3D patrimoniales en Sketchfab (5 verificados vía API v3)**:
  1. **Teotihuacán**: *Teotihuacán - Pyramid of Quetzalcoatl, Mexico* — CyArk (`1191545483b04a82bbe63475c666b0e8`, embed autorizado).
  2. **Chichén Itzá**: *El Castillo at Chichén Itzá* — CyArk (`1624b224a7514762baf9025e6fe7dc4f`, embed autorizado).
  3. **Cusco**: *Maqueta Qorikancha* — Ministerio de Cultura Perú (`8168587e5f454700bf9937805a41cff8`, CC Attribution, rotulada explícitamente como maqueta).
  4. **Ollantaytambo**: *Ollantaytambo Archaeological Site* — Dr Carlos Bartesaghi Koc (`4ee80525dda842e88a8315c660bee1f3`, CC BY-NC-SA).
  5. **Machu Picchu**: *Machupicchu* — Ministerio de Cultura Perú (`d59370ac4a444628b95081f5bb7bbd02`, CC Attribution — UID corregido tras detectar 404 en el UID truncado del borrador inicial).

## 5. Estado de las diez estaciones

| País | Estación | Fotos | 360° real | Modelo 3D | Hotspots | Audioguía | Trivia y sello | Notas |
|---|---|---:|:---:|:---:|---:|:---:|:---:|---|
| MX | 1. Ciudad de México | 2 | ✅ | — | 2 | ✅ | ✅ | Palacio de Bellas Artes + Zócalo 360° |
| MX | 2. Teotihuacán | 3 | ✅ | ✅ | 2 | ✅ | ✅ | Pirámide del Sol + 360° + Quetzalcóatl 3D (CyArk) |
| MX | 3. Oaxaca | 3 | ✅ | — | 2 | ✅ | ✅ | Santo Domingo + gastronomía/artesanías + 360° |
| MX | 4. Chichén Itzá | 3 | — | ✅ | 2 | ✅ | ✅ | El Castillo 3D (CyArk) + galería + trivia |
| MX | 5. Cancún | 3 | — | — | 2 | ✅ | ✅ | Identificada como extensión opcional |
| PE | 1. Lima | 3 | — | — | 2 | ✅ | ✅ | Plaza Mayor + costa + gastronomía |
| PE | 2. Cusco | 3 | ✅ | ✅ | 2 | ✅ | ✅ | Plaza de Armas 360° + Maqueta Qorikancha 3D |
| PE | 3. Valle Sagrado | 3 | ✅ | — | 2 | ✅ | ✅ | Pisac + neblina ambiental + 360° |
| PE | 4. Ollantaytambo | 3 | — | ✅ | 2 | ✅ | ✅ | Terrazas + modelo 3D fotogramétrico |
| PE | 5. Machu Picchu | 3 | — | ✅ | 3 | ✅ | ✅ | Cierre culminante + modelo 3D MinCul + sello |

## 6. Resultados de pruebas y rendimiento

- `npm run check`: **0 errores, 0 advertencias, 0 sugerencias** (42 archivos).
- `npm run typecheck`: **0 errores**.
- `npm run test:unit`: **11/11 pruebas aprobadas** (esquemas Zod, rutas, conversión geodésica y verificación de activos).
- `npm run build`: **compilación exitosa** (`3,74 s`).
- `npx playwright test tests/e2e/experiencias-inmersivas.spec.ts`: **3/3 suites aprobadas** — flujo completo México Mágico y Perú Ancestral, 10 estaciones, mapa interactivo, panel de paquete sin costos internos, hotspots, trivia + sello digital, visor 360° real (`.psv-container`), visor 3D bajo demanda, **0 errores de consola**, **0 errores de red locales** y **0 violaciones críticas o serias en `@axe-core/playwright`**.
- **Rendimiento y memoria**: carga diferida de `PanoramaViewer` (`React.lazy`), destrucción explícita con `viewer.destroy()` al cambiar de estación, carga bajo demanda de Sketchfab sin montar iframes simultáneos y eliminación de `will-change: transform` en imágenes de gran formato.

## 7. Evidencias visuales (`docs/fases/evidencias/experiencias-inmersivas/`)

Se generaron **21 capturas reales** de la aplicación ejecutándose:
- `01-planeta-principal-1440px.png`
- `02-mexico-bienvenida-1440px.png`, `03-mexico-mapa-ruta-1440px.png`, `04-mexico-paquete-panel-1440px.png`
- `05-mx-01-ciudad-de-mexico.png` a `09-mx-05-cancun.png`
- `10-peru-bienvenida-1440px.png`, `11-peru-mapa-ruta-1440px.png`
- `12-pe-01-lima.png` a `16-pe-05-machu-picchu.png`
- `17-visor-360-teotihuacan.png`, `18-visor-3d-machu-picchu.png`, `19-hotspot-machu-picchu.png`
- `20-movil-mexico-bienvenida-390px.png`, `21-movil-machu-picchu-390px.png`

## 8. Problemas encontrados y solucionados

1. **UID truncado en candidato de Machu Picchu**: `d59370ac4a444628b95081f5bb7d02` devolvió 404 en la API de Sketchfab; se localizó y verificó el UID oficial correcto del Ministerio de Cultura Perú (`d59370ac4a444628b95081f5bb7bbd02`).
2. **Homónimo fotográfico en Ciudad de México**: durante la inspección visual de capturas se detectó que el primer resultado de búsqueda (`Palace of Fine Arts`) correspondía a San Francisco; se sustituyó inmediatamente por el Palacio de Bellas Artes real en Ciudad de México y se eliminó el registro erróneo.
3. **Encuadre de Teotihuacán**: se promovió la fotografía completa de la Pirámide del Sol como portada de la estación.
4. **Solapamiento del navbar de Photo Sphere Viewer**: se desactivó la barra inferior redundante de PSV (`navbar: false`) para mantener el HUD inferior limpio y sin choques visuales.
5. **Accesibilidad**: se corrigió el `label-content-name-mismatch` detectado por `axe-core` en el botón «Ir a Perú».

## 9. Limitaciones pendientes

- **Panorámicas 360° por estación**: se superó el objetivo mínimo (5 panorámicas equirectangulares 2:1 auténticas verificadas). No se localizaron panorámicas 2:1 con licencia libre verificada en Wikimedia Commons para Chichén Itzá, Cancún, Lima, Ollantaytambo ni Machu Picchu; por regla de veracidad no se simularon con fotografías planas.
- **Audio**: el ambiente sonoro utiliza síntesis suave mediante Web Audio API y las audioguías usan `speechSynthesis` (rotuladas como voz sintética con transcripción visible), a la espera de grabaciones opcionales del equipo académico.
- **Persistencia**: el progreso de estaciones y sellos se almacena en `localStorage` hasta implementar la base de datos SQLite/Prisma en la **Fase 2**.
