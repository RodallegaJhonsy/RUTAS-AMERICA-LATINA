# Fase 6 — Optimización Avanzada, Estabilización y Preparación para Vercel Hobby

## 1. Resumen de cambios realizados

Se ejecutó la fase de optimización y estabilización previa al despliegue gratuito en **Vercel Hobby** (`output: 'static'`), eliminando las cuatro funcionalidades defectuosas autorizadas por el usuario, optimizando recursos multimedia y división de código JavaScript, y reforzando la prevención de pantallas blancas.

---

## 2. Funcionalidades y dependencias eliminadas

### Funcionalidades retiradas (autorizadas por el usuario)
1. **Visita guiada** (`GuidedTourController.tsx`, `guidedTourStore.ts`, `guided-tours.json`, botón en `DestinationWelcome.tsx`).
2. **Modo de proyección** (botón «Proyección» y controles exclusivos; se conserva la pantalla completa nativa en panorámicas, videos, galerías y modelos 3D).
3. **Explorar mapa** y **Visualizar recorrido** (`InteractiveRouteMap.tsx`, botón «Explorar mapa» en `DestinationWelcome.tsx` y botón «Mapa» en `StationExperienceEngine.tsx`).
- **Preservación académica (Sec. 4.4):** se incorporó un **esquema ilustrativo ligero de atractivos** (sin MapLibre ni mapas externos) dentro de `SitPackagesModule.tsx`, rotulado como no a escala y sujeto a logística.

### Dependencias retiradas (`package.json` y `package-lock.json`)
- **`maplibre-gl`** (-22 paquetes): sin consumidores tras retirar el mapa interactivo.
- **`@astrojs/node`** (-20 paquetes): innecesario al compilar 100 % estático (`output: 'static'`) para Vercel Hobby.
- **Total:** **42 paquetes eliminados**, `npm audit`: **0 vulnerabilidades**.

---

## 3. Optimizaciones implementadas

1. **Optimización de imágenes con FFmpeg 9.1:** 136 fotografías JPEG sobredimensionadas en `public/media/galeria/`, `mexico/`, `peru/`, `hotspots/` y `viaje/` optimizadas manteniendo nitidez (1400–1600 px máx.) y **conservando intactas las 16 panorámicas** (-22,92 MB adicionales).
2. **División de código (Code Splitting) y carga diferida:**
   - `TerminalRoom.tsx` y `DestinationRoom.tsx` cargan `FlightSimulationOverlay` mediante `React.lazy` (nunca descargado al abrir el Planeta Tierra).
   - `SitCenterApp.tsx` carga los 13 módulos del Centro SIT bajo demanda con `React.lazy` + `Suspense`.
   - Desapareció la advertencia de Vite sobre chunks > 500 kB en `astro build`.
3. **Optimización GPU del Planeta Tierra (`EarthScene.tsx`):** límite de `dpr` a `[1, 1.0 / 1.25 / 1.5]` según perfil gráfico y pausa automática del bucle WebGL (`frameloop="demand"`) cuando la pestaña está oculta (Page Visibility API).
4. **Prevención de pantallas blancas:**
   - Nuevo `AppErrorBoundary.tsx` envolviendo experiencias inmersivas y Centro SIT con recuperación y botón de inicio sin exponer stack traces.
   - Nueva página estática `src/pages/404.astro` (`/404.html`).

---

## 4. Comparativa medible de rendimiento (Producción `astro preview`, ruta `/`)

| Métrica | Antes | Después | Variación |
| --- | --- | --- | --- |
| `public/media` | 94,83 MB | 71,90 MB | **-22,93 MB (-24,2 %)** |
| `public` | 94,83 MB | 71,91 MB | **-22,92 MB (-24,2 %)** |
| `dist` | 98,74 MB | 74,67 MB | **-24,07 MB (-24,4 %)** |
| JavaScript inicial (`/`) | 1.472 KB | 848 KB | **-624 KB (-42,4 %)** |
| Transferencia inicial (`/`) | 5.201 KB | 1.026 KB | **-4.175 KB (-80,3 %)** |
| Solicitudes iniciales (`/`) | 23 | 20 | **-3 (-13,0 %)** |
| LCP (`/`) | 168 ms | 184 ms | +16 ms (≤ 2,5 s) |
| CLS (`/`) | 0 | 0 | 0 (≤ 0,1) |
| TBT (`/`) | 1.224 ms | 515 ms | **-709 ms (-57,9 %)** |

Otras rutas verificadas en `astro preview`:
- `/sala/dashboard`: JS **684 KB → 571 KB** (-16,5 %), Transferencia **943 KB → 759 KB** (-19,5 %), LCP **568 ms**, CLS **0,0198**.
- `/sala/peru/machu-picchu`: Transferencia **1.913 KB → 1.551 KB** (-18,9 %), TBT **814 ms → 67 ms** (-91,8 %).

---

## 5. Resultados de validación técnica

- `npm run test:unit`: **29/29 pruebas aprobadas**.
- `npm run typecheck` (`tsc --noEmit`): **0 errores**.
- `npm run check` (`astro check`): **86 archivos, 0 errores, 0 advertencias, 0 sugerencias**.
- `npm run build` (`output: "static"`): **21 páginas estáticas compiladas** (incluyendo `/404.html`, sin advertencias de chunks > 500 kB).
- `npx playwright test tests/e2e/phase5-immersion.spec.ts tests/e2e/sit-center.spec.ts`: **3/3 pruebas E2E aprobadas** (ausencia de funciones retiradas, panorámicas `COR-FINAL-001`, vuelo MP4, recorrido de estabilidad repetido y regresión completa del Centro SIT, 0 errores de consola).

---

## 6. Estado de preparación para Vercel Hobby

- **Listo para desplegar** siguiendo [docs/despliegue/vercel-hobby.md](../despliegue/vercel-hobby.md).
- Sin bases de datos externas, sin adaptadores SSR, sin dependencia de FFmpeg en build, sin secretos ni archivos privados en `public/`.
- **Pendiente de autorización del usuario** para ejecutar `git push` e importar en Vercel Hobby.
