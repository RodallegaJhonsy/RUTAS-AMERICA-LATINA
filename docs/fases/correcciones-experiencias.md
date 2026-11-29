# Informe — Sprint de Correcciones (Planeta Tierra y Experiencias Turísticas)

> Proyecto: **Rutas de América Latina — Immersive Experience**
> Fecha: 2026-11-29 · Commit previo: `1b82048`

## 1. Problemas detectados en la revisión manual

1. **Rotación automática del planeta Tierra**: la velocidad anterior (`0,032 rad/s`) resultaba casi imperceptible y no reanudaba de forma consistente tras la interacción manual.
2. **Error crítico de marcadores al regresar al planeta**: al entrar a México o Perú y volver a `/`, los marcadores desaparecían o dejaban de responder a los clics.
3. **Controles redundantes en la página principal**: coexistían los marcadores geográficos sobre el planeta con botones duplicados («Salas», «México», «Perú» y pausa de rotación).
4. **Inconsistencia entre estaciones**: la modalidad `Experiencia` mostraba fotografías estáticas en varias estaciones (como Lima) y los hotspots presentaban únicamente texto sin fotografías propias del atractivo.
5. **Cobertura de panorámicas 360°**: cinco estaciones contaban con panorámica equirectangular 2:1 verificada y cinco requerían investigación adicional.

## 2. Causa raíz del error de los marcadores

Al auditar `TerminalRoom.tsx`, `EarthScene.tsx` y `ExperienceApp.tsx` se identificaron **cuatro causas concurrentes**:

1. **Portales `<Html>` de `@react-three/drei` al desmontar/remontar `<Canvas>`**: los marcadores dependían de portales DOM internos de Drei que podían quedar desincronizados o con `opacity: 0` cuando el contexto WebGL se recreaba al regresar a `/` antes de actualizar `matrixWorld`.
2. **`OrbitControls.enabled = false` sin restauración garantizada**: al iniciar el vuelo GSAP se deshabilitaba `OrbitControls`, y las transiciones rápidas o el uso de Atrás/Adelante podían dejar la cámara o los controles bloqueados.
3. **Temporizadores `setTimeout` y velo `fadingOut` sin limpieza en unmount**: el `setTimeout` que activaba `fadingOut` (`pointer-events-auto fixed inset-0 z-40`) no se cancelaba al desmontar o al pulsar «Omitir transición», pudiendo interceptar eventos de puntero al regresar.
4. **Mallas 3D sin manejador de raycasting**: las esferas luminosas sobre el planeta no tenían `onClick`, obligando a acertar únicamente sobre el portal HTML en movimiento.

## 3. Correcciones implementadas

- **Planeta Tierra (`EarthScene.tsx`, `TerminalRoom.tsx`)**:
  - Rotación continua de 360° desde la carga (`0,085 rad/s`, independiente de FPS vía `delta`), con pausa suave al arrastrar manualmente o al situar el cursor/foco sobre un marcador, y reanudación automática tras finalizar la interacción (`900 ms`). Respeta `prefers-reduced-motion`.
  - Sustitución de los portales `<Html>` por **proyección directa 3D→2D (`vector.project(camera)`)** sobre refs DOM tras `group.updateMatrixWorld(true)`, combinada con **raycasting directo (`onClick`) en las balizas 3D**.
  - Cancelación estricta de todos los `setTimeout` y líneas de tiempo GSAP en el desmontaje, y reinicio explícito de cámara, `OrbitControls.enabled = true`, `flyingTo = null` y `fadingOut = false` al volver a `/`.
  - Eliminación en `/` de los botones redundantes («Salas», «México», «Perú» independientes y pausa de rotación), conservando únicamente logotipo compacto, sonido, pantalla completa, accesibilidad (movimiento reducido), texto introductorio breve y los marcadores geográficos directamente sobre el planeta.
- **Motor de estaciones (`StationExperienceEngine.tsx`, `PanoramaViewer.tsx`)**:
  - Orden estandarizado en las 10 estaciones: **`Experiencia | Vista 360° | Modelo 3D | Galería`** (omitiendo únicamente las modalidades sin recurso verificado).
  - En las 5 estaciones con panorámica 360° auténtica, `Experiencia` ofrece exploración esférica interactiva con hotspots y narrativa, mientras `Vista 360°` ofrece exploración libre sin distracciones y controles de zoom.
  - En las 5 estaciones sin panorámica equirectangular 2:1 disponible, `Experiencia` ofrece un **lienzo fotográfico de alta resolución arrastrable con mouse/táctil y zoom (`1.0×–1.6×`)** sin deformar imágenes planas.
  - Panel de **hotspots visuales enriquecido**: cada punto de interés de las 10 estaciones muestra su propia fotografía real verificada, selector de imágenes/platos cuando tiene múltiples vistas (p. ej. Lima: Plaza Mayor/Catedral/Palacio de Gobierno y 5 platos peruanos), audioguía, enlace directo a **«Ver en 3D»** cuando existe modelo vinculado (Teotihuacán, Chichén Itzá, Cusco/Qorikancha, Ollantaytambo, Machu Picchu) y fuente.

## 4. Archivos modificados

- `src/components/globe/EarthScene.tsx`
- `src/components/rooms/TerminalRoom.tsx`
- `src/components/experience/ExperienceApp.tsx`
- `src/components/station/PanoramaViewer.tsx`
- `src/components/station/StationExperienceEngine.tsx`
- `src/content/schemas.ts`
- `src/content/stations/*.json` (los 10 archivos actualizados con `images` específicas por hotspot y `linkedMode`)
- `docs/recursos/registro-recursos.csv` (actualizado a 90 registros)
- `public/media/hotspots/*.jpg` (12 fotografías reales verificadas)
- `tests/unit/content.test.ts`, `tests/e2e/phase1.spec.ts`, `tests/e2e/correcciones-experiencias.spec.ts`

## 5. Nuevas panorámicas 360° (investigación y estado honesto)

Se investigaron sistemáticamente en Wikimedia Commons panorámicas equirectangulares 2:1 con licencia libre para las 5 estaciones faltantes (Lima, Chichén Itzá, Cancún, Ollantaytambo y Machu Picchu). Los pocos resultados 2:1 encontrados correspondían a ubicaciones distintas (p. ej. Valladolid o frontera México-Belice), por lo que fueron **descartados** por rigor geográfico y no se deformaron fotografías planas.

- **Conservadas y verificadas (5 locales, 2:1 auténticas)**: Ciudad de México, Teotihuacán, Oaxaca, Cusco y Valle Sagrado.
- **Pendientes explícitamente reportadas (5)**: Chichén Itzá, Cancún, Lima, Ollantaytambo y Machu Picchu (requieren captura propia o licencia específica de un proveedor 360°).

## 6. Modelos tridimensionales

Se conservaron y verificaron los **5 modelos patrimoniales en Sketchfab** (Teotihuacán — CyArk, Chichén Itzá — CyArk, Cusco — Maqueta Qorikancha del Ministerio de Cultura Perú explícitamente rotulada como maqueta, Ollantaytambo — Dr Carlos Bartesaghi Koc, y Machu Picchu — Ministerio de Cultura Perú), ahora enlazados directamente desde sus hotspots correspondientes («Ver en 3D»). No se añadieron modelos artificiales para el resto de ciudades.

## 7. Nuevos recursos fotográficos (12 archivos locales en `public/media/hotspots/`)

- **Lima — Plaza Mayor y Centro Histórico**: `lima-catedral.jpg` (Plaza Mayor y Catedral de Lima, CC BY-SA 4.0) y `lima-palacio-gobierno.jpg` (Palacio de Gobierno del Perú, Diego Delso, CC BY-SA 4.0).
- **Lima — Gastronomía peruana (5 platos reales)**: `lima-ceviche.jpg` (*Cebiche de corvina*, CC BY-SA 4.0), `lima-lomo-saltado.jpg` (CC BY-SA 4.0), `lima-causa.jpg` (CC BY 2.0), `lima-aji-gallina.jpg` (CC BY 2.0) y `lima-anticuchos.jpg` (CC BY-SA 4.0).
- **Cusco — Qorikancha**: `cusco-qorikancha.jpg` (Diego Delso, CC BY-SA 4.0).
- **Teotihuacán — Quetzalcóatl**: `teo-quetzalcoatl.jpg` (Dominio público, DPLA).
- **Oaxaca — Gastronomía y artesanías**: `oaxaca-gastronomia.jpg` (CC BY 4.0) y `oaxaca-artesanias.jpg` (Alebrijes en Oaxaca, CC BY-SA 4.0).
- **Machu Picchu — Huayna Picchu**: `mpi-huayna.jpg` (Diego Delso, CC BY-SA 4.0).

## 8. Fuentes y licencias

Todos los activos se encuentran trazados en `docs/recursos/registro-recursos.csv` (90 entradas totales) con autor, URL original, licencia, atribución y disponibilidad offline, y son visibles en `/creditos`.

## 9. Resultados de pruebas

- `npm run check`: **0 errores, 0 advertencias, 0 sugerencias** (43 archivos).
- `npm run typecheck`: **0 errores**.
- `npm run test:unit`: **11/11 pruebas aprobadas** (incluye validación de imágenes reales en todos los hotspots de las 10 estaciones).
- `npm run build`: **compilación exitosa**.
- `npx playwright test tests/e2e/correcciones-experiencias.spec.ts`: **2/2 suites aprobadas** — rotación automática sin interacción, rotación manual + reanudación automática, ausencia de botones redundantes en `/`, **5 ciclos consecutivos Planeta → México → Planeta** y **5 ciclos consecutivos Planeta → Perú → Planeta**, navegación Atrás/Adelante, verificación de las 10 estaciones, hotspots visuales de Lima (Plaza Mayor y 5 platos), Cusco (Qorikancha + enlace 3D), Oaxaca y Teotihuacán, **0 errores de consola**, **0 errores de red locales** y **0 violaciones críticas/serias en `axe-core`**.

## 10. Limitaciones pendientes

- **5 panorámicas 360° pendientes**: Chichén Itzá, Cancún, Lima, Ollantaytambo y Machu Picchu no cuentan todavía con panorámica equirectangular 2:1 con licencia libre verificada; mientras tanto operan con exploración interactiva arrastrable con zoom y galería real.
- **Audio**: ambiente sonoro generado por Web Audio API y audioguías mediante Web Speech API (voz sintética con transcripción visible).
- **Persistencia**: local (`localStorage`) hasta recibir autorización para iniciar la Fase 2 (Prisma + SQLite).

## 11. Evidencias visuales (`docs/fases/evidencias/correcciones-experiencias/`)

- `01-planeta-simplificado-1440px.png`, `02-planeta-tras-5-ciclos-1440px.png`, `11-movil-planeta-390px.png`
- `03-lima-experiencia-1440px.png`, `04-lima-hotspot-plaza-mayor.png`, `05-lima-hotspot-gastronomia-ceviche.png`, `06-lima-hotspot-gastronomia-lomo-saltado.png`, `12-movil-lima-gastronomia-390px.png`
- `07-cusco-experiencia-360.png`, `08-cusco-hotspot-qorikancha.png`
- `09-oaxaca-hotspot-artesanias.png`, `10-teotihuacan-hotspot-quetzalcoatl.png`

## 12. Matriz de cumplimiento de las diez estaciones

| País | Estación | Experiencia interactiva | Vista 360° | Modelo 3D | Galería | Hotspots con imágenes | Audioguía | Estado de validación |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| MX | 1. Ciudad de México | ✅ (360° interactiva) | ✅ | — (no requerido) | ✅ | ✅ (2) | ✅ | ✅ Validada |
| MX | 2. Teotihuacán | ✅ (360° interactiva) | ✅ | ✅ (CyArk) | ✅ | ✅ (2 + enlace 3D) | ✅ | ✅ Validada |
| MX | 3. Oaxaca | ✅ (360° interactiva) | ✅ | — (no requerido) | ✅ | ✅ (2, incl. gastronomía/alebrijes) | ✅ | ✅ Validada |
| MX | 4. Chichén Itzá | ✅ (arrastre + zoom) | ⏳ Pendiente 360° libre | ✅ (CyArk) | ✅ | ✅ (2 + enlace 3D) | ✅ | ⚠️ Parcial (sin 360° libre) |
| MX | 5. Cancún *(Opcional)* | ✅ (arrastre + zoom) | ⏳ Pendiente 360° libre | — (no requerido) | ✅ | ✅ (2) | ✅ | ⚠️ Parcial (sin 360° libre) |
| PE | 1. Lima | ✅ (arrastre + zoom) | ⏳ Pendiente 360° libre | — (no requerido) | ✅ | ✅ (Plaza Mayor ×3 + 5 platos) | ✅ | ⚠️ Parcial (sin 360° libre) |
| PE | 2. Cusco | ✅ (360° interactiva) | ✅ | ✅ (Maqueta Qorikancha) | ✅ | ✅ (Plaza ×3 + Qorikancha + 3D) | ✅ | ✅ Validada |
| PE | 3. Valle Sagrado | ✅ (360° interactiva) | ✅ | — (no requerido) | ✅ | ✅ (2) | ✅ | ✅ Validada |
| PE | 4. Ollantaytambo | ✅ (arrastre + zoom) | ⏳ Pendiente 360° libre | ✅ (Fotogrametría) | ✅ | ✅ (2 + enlace 3D) | ✅ | ⚠️ Parcial (sin 360° libre) |
| PE | 5. Machu Picchu | ✅ (arrastre + zoom) | ⏳ Pendiente 360° libre | ✅ (MinCul Perú) | ✅ | ✅ (3 + enlace 3D + Huayna) | ✅ | ⚠️ Parcial (sin 360° libre) |
