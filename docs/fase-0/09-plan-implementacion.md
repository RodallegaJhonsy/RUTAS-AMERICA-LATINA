# 09 — Plan de implementación y criterios de aceptación por fase

> Fase 0 · Estado: **aprobado** (actualizado con las resoluciones de Fase 0)

## 1. Metodología obligatoria al cierre de cada fase

Antes de dar por finalizada cualquier fase (a partir de la Fase 1) se ejecutará el protocolo completo:

1. Ejecutar pruebas unitarias (`npm run test:unit`) y E2E pertinentes (`npm run test:e2e`).
2. Verificar ausencia de errores de compilación y tipado (`npm run check`, `npm run build`).
3. Inspeccionar la consola del navegador (cero errores no manejados ni advertencias críticas de WebGL/React).
4. Probar los flujos de navegación implementados (teclado, ratón y móvil).
5. Comprobar visualmente las interfaces en escritorio (1440 px), tableta (768 px) y móvil (390 px).
6. Documentar resultados, métricas y limitaciones en `docs/fases/fase-N.md`.
7. Crear un commit descriptivo en Git únicamente cuando la fase esté validada.

## 2. Cronograma de fases

### Fase 0 — Análisis, arquitectura y planificación *(actual)*
- **Objetivo**: analizar las fuentes originales, fijar alcance, requisitos, arquitectura, modelo de datos, inventario preliminar, estrategia 3D, riesgos y plan.
- **Entregables**: `docs/fase-0/01..09`, `docs/recursos/registro-recursos.csv`, `docs/README.md`, `AGENTS.md`, `README.md`.
- **Criterios de aceptación**:
  - Ambos documentos originales revisados íntegramente sin modificarlos.
  - Todas las cifras académicas verificadas aritméticamente y vacíos reportados sin inventar contenido.
  - Stack evaluado con versiones reales y sustituciones justificadas.
  - Aprobación explícita del equipo/usuario antes de pasar a la Fase 1.

### Fase 1 — Cimientos del proyecto, sistema de diseño y navegación base
- **Objetivo**: inicializar Astro 7 + React 19 + TypeScript 6 + Tailwind 4 + adaptador Node + Vitest + Playwright, definir *design tokens*, tipografía autoalojada, iconografía y esqueleto de las 7 salas con router persistente.
- **Entregables**: `package.json`, `astro.config.mjs`, `tsconfig.json`, sistema de diseño (`src/styles/`), shell `ExperienceApp`, barra de controles globales (volumen, calidad, reducir movimiento, navegación), página `/creditos` (conectada al registro de recursos) y `/sin-webgl`.
- **Criterios de aceptación**:
  - `npm run check`, `npm run build` y prueba smoke de Playwright pasan sin errores.
  - Solo existe una instancia de `three` en el árbol de dependencias (comprobado en `npm ls three`).
  - Navegación por teclado funcional entre las 7 salas con URLs directas y sin errores en consola.
  - Revisión visual de tipografía, contraste (≥ 4.5:1) y adaptación en 390 / 768 / 1440 px.

### Fase 1B — Corrección de dirección visual y Planeta Tierra 3D a pantalla completa *(adelantada desde Fase 3)*
- **Objetivo**: sustituir la pantalla inicial provisional por el planeta Tierra tridimensional en WebGL + React Three Fiber como experiencia principal a pantalla completa (70–85 % de la altura en escritorio, sin encabezado institucional, sin cuadrícula, sin scroll vertical y sin referencias visibles a fases), con texturas reales verificadas (día NASA Blue Marble, luces nocturnas NASA Black Marble y capa de nubes), atmósfera azul Fresnel, iluminación solar, rotación automática/manual, zoom controlado, marcadores geográficos interactivos de México y Perú y transición cinematográfica de cámara con GSAP.
- **Entregables**: `src/lib/geo.ts`, `src/components/globe/{EarthShaders.ts,Starfield.tsx,EarthScene.tsx}`, `public/media/tierra/{earth-day.jpg,earth-night.jpg,earth-clouds.jpg}`, registro de licencias actualizado en `docs/recursos/registro-recursos.csv`, rediseño completo de `TerminalRoom.tsx` y soporte full-viewport en `ExperienceApp.tsx`.
- **Criterios de aceptación**:
  - El planeta Tierra WebGL ocupa toda la ventana sin scroll vertical ni elementos institucionales.
  - Texturas equirectangulares verificadas y registradas como `VERIFICADO` en `registro-recursos.csv`.
  - Marcadores de México y Perú ubicados geográficamente con precisión y vuelo cinematográfico GSAP hacia `/sala/mexico` y `/sala/peru`.
  - Inspección visual aprobada en 390 px, 768 px, 1440 px y 1920 px, cero errores de consola/red y cero violaciones críticas/serias en `axe-core`.

### Fase 2 — Base de datos, semilla académica y API del SIT
- **Objetivo**: implementar Prisma 7 + SQLite (`@prisma/adapter-better-sqlite3`), migraciones, semilla con los datos originales del estudio y servicios de dominio + endpoints REST validados con Zod.
- **Entregables**: `prisma.config.ts`, `prisma/schema.prisma`, `prisma/seed.ts`, servicios (`indicators`, `quotes`, `availability`, `reservations`, `surveys`, `votes`, `visitors`), endpoints `/api/*`, comando `npm run db:reset`.
- **Criterios de aceptación**:
  - La semilla carga sin errores y `GET /api/indicators?scope=seed` devuelve exactamente: 6 reservas, 12 pasajeros, 6/8 habitaciones (75 %), ingresos COP 62.400.000, costos COP 45.900.000, margen COP 16.500.000, satisfacción 4,6/5 (92 %) y recomendación 100 %.
  - Pruebas unitarias en Vitest validan el cálculo dinámico de indicadores, cotizaciones, control de cupos y rechazo cuando no hay disponibilidad.
  - Todas las respuestas comerciales incluyen `"simulation": true`.
  - Ninguna tabla ni endpoint solicita o guarda datos personales reales.

### Fase 3 — Pulido de rendimiento WebGL, perfiles adaptativos y experiencia orbital *(ajustada tras Fase 1B)*
- **Objetivo**: dado que el planeta Tierra 3D base y las texturas verificadas se adelantaron e implementaron en la Fase 1B, la Fase 3 se enfocará en la optimización fina de rendimiento (medición real de ≥ 30 FPS en hardware con GPU integrada identificada, `PerformanceMonitor` adaptativo, variantes de textura por perfil Bajo/Medio/Alto, opción «Omitir introducción» persistente y pruebas de memoria al entrar y salir repetidamente de la Sala 1).
- **Entregables**: texturas terrestres verificadas en `registro-recursos.csv`, componentes `GlobeScene`, `Earth`, `Atmosphere`, `Starfield`, `CountryMarker`, `webgl-detect`, perfiles de calidad (Bajo/Medio/Alto), opción «Omitir introducción» desde el primer segundo.
- **Criterios de aceptación**:
  - El planeta es un objeto 3D WebGL real (verificado en DOM y consola), con rotación automática configurable y control manual con ratón, táctil y teclado.
  - Marcadores de México y Perú navegables con `Tab`/`Enter` y animan el acercamiento hacia la Sala 2 o Sala 3.
  - «Omitir introducción» y `prefers-reduced-motion` funcionan de inmediato.
  - Al simular ausencia de WebGL se muestra la alternativa funcional sin errores en consola.
  - Meta de ≥ 30 FPS en perfil Medio comprobada en hardware identificado (no solo en pruebas automatizadas) y sin fugas de memoria al entrar y salir de la Sala 1.

### Fase 4 — Motor de experiencias, audio y curaduría de recursos multimedia
- **Objetivo**: construir el motor reutilizable de estaciones (esquema Zod, galería, visor Photo Sphere Viewer, visor GLB, embebido Sketchfab con click-to-load y fallback offline, audio ambiental/narración con `AudioService`, hotspots, datos curiosos, trivias y sellos) y completar la búsqueda y verificación de recursos legales (objetivo: 10 estaciones visualmente desarrolladas, ≥ 4 panorámicas 360° auténticas —preferiblemente 1 por estación—, ≥ 4 modelos 3D patrimoniales priorizando Teotihuacán, Chichén Itzá, Ollantaytambo y Machu Picchu, fotografías reales, narraciones originales y sonidos ambientales).
- **Entregables**: `src/experience/*`, componentes de estación (`StationView`, `PhotoGallery`, `PanoramaViewer`, `ModelViewer`, `SketchfabEmbed`, `AudioController`, `TriviaModal`), `registro-recursos.csv` actualizado con recursos `VERIFICADO` y validadores de build.
- **Criterios de aceptación**:
  - El validador de contenido valida los recursos publicados (`VERIFICADO` y `verifiedAs360: true` para panorámicas) permitiendo registrar candidatos (`CANDIDATO` / `POR BUSCAR`) pendientes de investigación sin bloquear el desarrollo.
  - Carga diferida comprobada en red: al abrir una estación no se descargan medios de las otras 9.
  - `dispose()` verificado al cambiar de estación (PSV destruido, contextos WebGL independientes liberados, iframes desmontados, audio detenido).
  - En modo `PUBLIC_OFFLINE_MODE=true`, los embebidos muestran su alternativa local sin errores de red bloqueantes.

### Fase 5 — Salas 2 y 3: Las 10 estaciones de México Mágico y Perú Ancestral
- **Objetivo**: poblar y pulir las 5 estaciones de México (Cancún marcado como extensión opcional) y las 5 estaciones de Perú con textos revisados, medios verificados, trivias con fuente, narración con transcripción y navegación fluida.
- **Entregables**: los 10 archivos `src/content/stations/*.json`, fichas introductorias de Sala 2 y Sala 3, verificación de coordenadas y datos culturales.
- **Criterios de aceptación**:
  - Las 10 estaciones cargan y navegan de principio a fin (anterior, siguiente, índice y retorno al planeta).
  - Al menos las 4 estaciones prioritarias (Teotihuacán, Chichén Itzá, Cusco, Machu Picchu) cuentan con panorámica 360° auténtica verificada.
  - Cero emojis sustituyendo iconos, cero recursos sin crédito en `/creditos`, y toda recreación o ilustración debidamente rotulada.
  - Recorrido completo por las 10 estaciones en Playwright sin errores de consola ni crecimiento sostenido de memoria.

### Fase 6 — Salas 4 y 5: Centro de SIT y Dashboard inteligente
- **Objetivo**: implementar la sala explicativa del sistema de información turístico (flujo animado, proceso de reserva en 8 pasos, herramientas, protección de datos y campaña sin resultados inventados) y el dashboard dinámico con Recharts.
- **Entregables**: `SitCenterView`, `ReservationFlowDiagram`, `DashboardView`, gráficos de ingresos/costos, ocupación, satisfacción y votos, selector `Datos académicos originales` vs `Con simulaciones`.
- **Criterios de aceptación**:
  - El dashboard muestra los valores exactos de la semilla en modo «Datos académicos originales» y se actualiza en tiempo real al crear nuevas reservas, encuestas o votos en modo «Con simulaciones».
  - Fórmulas e interpretación visibles; leyenda de margen bruto y simulación académica presente.
  - Gráficos legibles y accesibles en móvil y escritorio, respetando `prefers-reduced-motion`.

### Fase 7 — Sala 6: Simulador de cotizaciones y reservas + Panel administrativo
- **Objetivo**: construir el simulador interactivo «Planea tu viaje» conectado a la API transaccional de cupos, la cotización imprimible con marca de agua y el panel `/admin` con PIN de demostración y restablecimiento de semilla.
- **Entregables**: `SimulatorView`, `PrintableQuote`, `/admin` (gestión de reservas, cupos, encuestas, votos y botón de reset).
- **Criterios de aceptación**:
  - Crear una cotización calcula habitaciones y totales correctamente y permite imprimir con marca de agua «SIMULACIÓN ACADÉMICA».
  - Confirmar una reserva descuenta cupos en base de datos, impide sobreventa cuando no hay habitaciones disponibles y actualiza los indicadores del Dashboard.
  - El restablecimiento desde `/admin` devuelve exactamente los 6 registros de reserva y 10 encuestas originales.
  - Pruebas E2E cubren cotización, reserva exitosa, rechazo por falta de cupo y reset.

### Fase 8 — Sala 7: Pasaporte turístico, encuesta, votación y cierre
- **Objetivo**: implementar el pasaporte con 10 sellos vectoriales propios, el formulario de satisfacción del estudio, la votación México vs. Perú con resultados en vivo y la pantalla final elegante.
- **Entregables**: `PassportView`, 10 sellos SVG originales, `SurveyForm`, `DestinationVote`, `ClosingScreen`.
- **Criterios de aceptación**:
  - Completar estaciones otorga sellos persistidos en base de datos y visibles en el pasaporte.
  - Enviar una encuesta valida los campos, guarda el registro y recalcula satisfacción y recomendación en el dashboard.
  - Un visitante puede votar una sola vez (México o Perú) y ver los porcentajes actualizados.
  - Pantalla de cierre incluye mensaje final, créditos del equipo académico y enlace a fuentes y licencias.

### Fase 9 — QA integral, rendimiento, accesibilidad y paquete de demostración offline
- **Objetivo**: auditoría completa antes de la presentación académica: rendimiento en GPU integrada, accesibilidad WCAG 2.2 AA con axe, pruebas multi-navegador (Chromium, Firefox, WebKit), validación de modo sin conexión y guía de exposición.
- **Entregables**: suite E2E completa, informe final en `docs/fases/fase-9.md`, script de verificación de modo offline y guía rápida de ejecución local en `README.md`.
- **Criterios de aceptación**:
  - 0 errores en `npm run check`, `npm run build`, `npm run test:unit` y `npm run test:e2e`.
  - 0 violaciones críticas o serias en auditoría `@axe-core/playwright` en las 7 salas.
  - Verificación completa sin conexión a internet (`PUBLIC_OFFLINE_MODE=true`) ejecutando la app construida localmente.
  - Presupuestos de rendimiento (RNF-01 a RNF-04) validados y documentados junto con cualquier limitación residual.

## 3. Resoluciones aprobadas al cierre de la Fase 0

1. **Documentos originales (I-1 / I-2)**: se trabaja con los documentos disponibles sin inventar las secciones faltantes; el guion de exposición oral y las posibles preguntas del docente se elaborarán al finalizar la aplicación.
2. **Suplemento individual (I-5)**: no se aplica suplemento individual inicialmente; se registra como supuesto de la simulación académica y la asignación de habitaciones respeta siempre la capacidad real del inventario simulado.
3. **Calificación general en la encuesta (I-6)**: se agrega una pregunta explícita de satisfacción general (escala 1–5) al formulario de la Sala 7 y se mantienen las 10 encuestas semilla originales sin inventar P1–P4.
4. **Limpieza e identidad visual**: se verificó y eliminó `docs/-/`; se creará una identidad visual original (Cinzel + Inter, paleta espacial/patrimonial y logotipo SVG propio) respetando el nombre comercial y eslogan, conservando intactos los documentos y piezas originales.
5. **Estrategia multimedia**: se anticipa la búsqueda de texturas terrestres a la Fase 3 y se priorizan modelos 3D patrimoniales para Teotihuacán, Chichén Itzá, Ollantaytambo y Machu Picchu (sujetos a licencias verificadas).
