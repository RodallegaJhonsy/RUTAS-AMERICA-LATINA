# Pendientes de Pulido Final e Inmersión

Este registro organiza los pendientes posteriores a la **Fase 4 (Auditoría de Cumplimiento Académico)**, separados por categoría para facilitar la planificación del sprint final.

---

## 1. Correcciones funcionales

| Código | Módulo / Alcance | Descripción | Estado | Notas |
| --- | --- | --- | --- | --- |
| **COR-FUNC-001** | `SitMarketingModule.tsx` (`REQ-A06`) | Incorporar archivos originales de folletos comerciales de México y Perú si el equipo académico los entrega por separado. | **Opcional / dependiente de insumo** | Actualmente cubierto mediante fichas promocionales ampliables e imprimibles con datos oficiales y fotografías verificadas. |

---

## 2. Mejoras inmersivas (Siguiente sprint)

| Código | Módulo / Alcance | Descripción | Estado | Notas |
| --- | --- | --- | --- | --- |
| **COR-FINAL-001** | Visor panorámico (`PanoramaViewer` / `HorizontalPanoramaViewer`) | Algunas panorámicas horizontales y parciales presentan áreas negras demasiado grandes y poco contenido visible. | **RESUELTO (Fase 5)** | Las 6 panorámicas horizontales/parciales (`3840×375` a `3840×1237`) usan ahora `HorizontalPanoramaViewer` sin áreas negras ni deformación; las 10 esféricas `3840×1920` conservan Photo Sphere Viewer. |
| **INM-001** | Experiencias de México y Perú | Enriquecer transiciones atmosféricas ligeras (neblina andina, luz cálida al amanecer en Machu Picchu, oleaje sutil en Cancún) respetando `prefers-reduced-motion`. | **Pendiente (Sprint inmersión)** | Evaluar impacto en rendimiento y perfiles gráficos Bajo/Medio/Alto. |
| **INM-002** | Audio ambiental y regional | Ampliar paisajes sonoros verificados (libres de derechos) por estación y controlar volumen/silencio sin reproducción automática. | **Pendiente (Sprint inmersión)** | Registrar todo audio nuevo en `docs/recursos/registro-recursos.csv`. |
| **INM-003** | Guion de exposición oral y preguntas del docente | Elaborar guion de presentación académica y banco de preguntas para la sustentación (secciones 12–13 omitidas en el documento original). | **Pendiente (Cierre final)** | Aprobado en Fase 0 para elaborarse al finalizar la aplicación. |

---

## 3. Optimización de recursos

| Código | Módulo / Alcance | Descripción | Estado | Notas |
| --- | --- | --- | --- | --- |
| **OPT-001** | Code splitting de chunks Vite | Revisar advertencia de chunks > 500 kB mediante carga diferida. | **RESUELTO (Fase 6)** | Retirado `maplibre-gl`, carga diferida de `FlightSimulationOverlay` y los 13 módulos del Centro SIT; build sin advertencias > 500 kB. |
| **OPT-002** | Auditoría de pesos multimedia | Comprimir fotografías locales sobredimensionadas y optimizar videos WebM/MP4. | **RESUELTO (Fases 5–6)** | `public/media` reducido de 106,91 MB → 71,90 MB (-35,01 MB acumulados) conservando las 16 panorámicas intactas. |

---

## 4. Validaciones de despliegue (Vercel Hobby)

| Código | Módulo / Alcance | Descripción | Estado | Notas |
| --- | --- | --- | --- | --- |
| **DEP-001** | Verificación final de despliegue estático | Validar `astro build` (`output: 'static'`), rutas limpias, cabeceras básicas, pruebas en móvil/tableta/escritorio y ausencia de errores de consola antes de publicar. | **Pendiente (Autorización usuario)** | No publicar sin autorización expresa del usuario. |
