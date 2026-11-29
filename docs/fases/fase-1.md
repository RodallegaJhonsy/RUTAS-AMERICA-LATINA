# Informe de Fase 1 — Cimientos técnicos, sistema de diseño y estructura navegable

> Proyecto: **Rutas de América Latina — Immersive Experience**
> Fecha: 2026-11-28 · Commit previo (Fase 0): `4c11971`

## 1. Resumen de implementación

Se construyeron los cimientos técnicos de la plataforma con **Astro 7** (modo servidor con adaptador `@astrojs/node` standalone), **React 19**, **TypeScript 6 estricto** y **Tailwind CSS 4**, junto con una dirección artística cinematográfica propia, tipografías locales autoalojadas (`Cinzel Variable` e `Inter Variable`), identidad gráfica vectorial SVG provisional, sistema de diseño reutilizable, contenido estructurado y validado con **Zod** para los 2 destinos y las 10 estaciones, y el contenedor persistente `ExperienceApp` con carga diferida (`React.lazy`) para las 7 salas.

No se incluyeron dependencias de fases posteriores (Three.js, R3F, Photo Sphere Viewer, Prisma, SQLite, Recharts, GSAP ni Howler), ni operaciones ficticias engañosas. Todas las funcionalidades de fases futuras muestran estados explícitos de desarrollo.

## 2. Archivos creados y modificados

### Configuración y raíz
- `package.json`, `package-lock.json` — Dependencias exclusivas de Fase 1 y scripts de validación/ejecución.
- `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`.
- `README.md` — Actualizado con estado de Fase 1 e instrucciones de ejecución.

### Identidad gráfica y estilos
- `public/favicon.svg`, `public/brand/symbol.svg`, `public/brand/logo-horizontal.svg`, `public/brand/logo-compact.svg` — Identidad vectorial provisional (horizontal, compacta, símbolo y favicon).
- `src/styles/tokens.css`, `src/styles/global.css` — *Design tokens* de paleta (`#081522`, `#142C44`, `#D9B77D`, `#F5F0E6`, `#276749`), variantes cromáticas para México y Perú, tipografía, foco visible y soporte global a `prefers-reduced-motion`.

### Contenido y registro de recursos
- `src/content/schemas.ts`, `src/content/index.ts`, `src/content/destinations.json`.
- `src/content/stations/*.json` (10 archivos: `ciudad-de-mexico`, `teotihuacan`, `oaxaca`, `chichen-itza`, `cancun`, `lima`, `cusco`, `valle-sagrado`, `ollantaytambo`, `machu-picchu`).
- `src/lib/resource-registry.ts` — Lector tipado de `docs/recursos/registro-recursos.csv`.
- `docs/recursos/registro-recursos.csv` — Registrados como `VERIFICADO` la identidad SVG provisional, las fuentes locales Cinzel/Inter y la iconografía Lucide.

### Sistema de diseño, estado y navegación
- `src/stores/experienceStore.ts` — Estado persistente de accesibilidad, audio (silenciado por defecto), calidad gráfica y salas visitadas.
- `src/experience/routes.ts` y `src/experience/audioService.ts` — Tabla de las 7 salas, parser de rutas y base del servicio de audio.
- `src/components/ui/`: `BrandLogo.tsx`, `Button.tsx`, `SystemControls.tsx`, `FeedbackStates.tsx`, `Overlays.tsx`, `NavigationPrimitives.tsx`, `index.ts`.
- `src/components/experience/ExperienceApp.tsx` — Contenedor principal con enrutamiento por History API (sin recargas completas, compatible con URL directa, recarga y Atrás/Adelante).
- `src/components/rooms/`: `TerminalRoom.tsx`, `DestinationRoom.tsx`, `SitCenterRoom.tsx`, `DashboardRoom.tsx`, `SimulatorRoom.tsx`, `PassportRoom.tsx`.
- `src/layouts/BaseLayout.astro` y páginas `src/pages/[...ruta].astro`, `src/pages/creditos.astro`, `src/pages/sin-webgl.astro`, `src/pages/admin/index.astro`.

### Pruebas y evidencias
- `tests/unit/content.test.ts`, `tests/unit/routes.test.ts`.
- `tests/e2e/phase1.spec.ts`.
- `docs/fases/evidencias/fase-1/*.png` (11 capturas reales).

## 3. Dependencias y versiones realmente instaladas

Entorno verificado: **Node.js v24.21.0**, **npm 11.19.0**, **Git 2.55.0**. Instalación ejecutada sin `--force` ni `--legacy-peer-deps` (`0 vulnerabilities`).

| Paquete | Versión instalada | Tipo |
|---|---|---|
| `astro` | `7.4.13` | producción |
| `@astrojs/node` | `11.1.14` | producción |
| `@astrojs/react` | `7.1.9` | producción |
| `react` / `react-dom` | `19.3.1` | producción |
| `tailwindcss` / `@tailwindcss/vite` | `4.3.5` | producción |
| `@fontsource-variable/cinzel` | `5.3.0` | producción |
| `@fontsource-variable/inter` | `5.3.0` | producción |
| `lucide-react` | `1.83.0` | producción |
| `zod` | `4.6.7` | producción |
| `zustand` | `5.1.0` | producción |
| `typescript` | `6.0.3` | desarrollo |
| `@astrojs/check` | `0.9.12` | desarrollo |
| `@types/node` | `24.19.4` | desarrollo |
| `@types/react` / `@types/react-dom` | `19.3.3` / `19.3.0` | desarrollo |
| `vitest` | `5.1.2` | desarrollo |
| `@playwright/test` | `1.65.1` | desarrollo |
| `@axe-core/playwright` | `4.14.1` | desarrollo |

## 4. Decisiones técnicas

- **Enrutamiento unificado**: Astro atiende las rutas utilitarias (`/creditos`, `/sin-webgl`, `/admin`) y delega `/` y `/sala/*` a `src/pages/[...ruta].astro`, que hidrata `ExperienceApp` con `initialPath`. Las transiciones internas usan `window.history.pushState` y escuchan `popstate`, evitando recargas completas y conflictos entre routers.
- **Carga diferida real**: las 6 vistas de sala dentro de `ExperienceApp` se importan con `React.lazy` y `<Suspense fallback={<LoadingScreen />}>`. Ningún módulo 3D se carga en páginas que no lo requieren.
- **Validación de contenido con Zod 4**: `ResourceSlotSchema` impide publicar recursos sin `verificationStatus: 'VERIFICADO'` o panorámicas sin `verifiedAs360: true`, mientras permite declarar ranuras `POR BUSCAR` / `CANDIDATO` sin bloquear el desarrollo.
- **Fijación de rangos para compatibilidad futura**: `react` acotado a `<19.4.0` (requerido por R3F 9.8 en Fase 3) y `typescript` fijado en `~6.0.3` (requerido por `@astrojs/check`).

## 5. Resultado de las pruebas

| Verificación | Comando | Resultado |
|---|---|---|
| Chequeo Astro | `npm run check` | **Aprobado** (29 archivos, 0 errores, 0 advertencias, 0 sugerencias) |
| Chequeo TypeScript | `npm run typecheck` | **Aprobado** (0 errores) |
| Pruebas unitarias | `npm run test:unit` | **Aprobado** (2 archivos, 9 pruebas) |
| Compilación de producción | `npm run build` | **Aprobado** (2,88 s, salida `dist/server/entry.mjs`) |
| Pruebas E2E de navegación, recarga, atrás/adelante, consola y red | `npm run test:e2e` | **Aprobado** (0 errores de consola, 0 respuestas HTTP ≥ 400) |
| Auditoría de accesibilidad (`@axe-core/playwright`) | `npm run test:e2e` | **Aprobado** (0 violaciones críticas o serias en las 12 rutas probadas) |

## 6. Evidencias visuales

Capturas reales generadas contra el servidor de producción en `docs/fases/evidencias/fase-1/`:

- `terminal-390px.png` (móvil 390 px)
- `terminal-768px.png` (tableta 768 px)
- `terminal-1440px.png` (escritorio 1440 px)
- `terminal-1920px.png` (escritorio panorámico 1920 px)
- `sala-2-mexico-cancun-1440px.png`
- `sala-3-peru-machu-picchu-1440px.png`
- `sala-4-centro-sit-1440px.png`
- `sala-5-dashboard-1440px.png`
- `sala-6-simulador-1440px.png`
- `sala-7-pasaporte-1440px.png`
- `creditos-1440px.png`

## 7. Problemas encontrados y solucionados

1. **`baseUrl` deprecado en TypeScript 6.0**: `tsc --noEmit` reportó `TS5101` por el uso de `baseUrl` en `tsconfig.json`. Se eliminó `baseUrl` y se actualizó el alias a `"@/*": ["./src/*"]`.
2. **`ZodIssueCode.custom` deprecado en Zod 4**: `astro check` marcó 2 avisos en `src/content/schemas.ts`. Se reemplazó por `code: 'custom'`.
3. **Dos hallazgos de accesibilidad detectados por `axe-core`**:
   - `aria-progressbar-name` en `ProgressIndicator`: se añadió `aria-label="Progreso de exploración de salas"` directamente al nodo con `role="progressbar"`.
   - `label-content-name-mismatch` en `ExplorationMenu`: se actualizó el `aria-label` del botón visible «Salas» a `"Salas — abrir/cerrar menú de exploración"` para que incluya el texto visible.

## 8. Limitaciones pendientes (por diseño de fases)

- No existe base de datos ni API operativa (corresponde a la **Fase 2**).
- La Sala 1 muestra un espacio reservado para el planeta Tierra 3D WebGL (corresponde a la **Fase 3**).
- Las 10 estaciones tienen estructura validada y plan de recursos, sin fotografías, panorámicas, modelos 3D ni coordenadas verificadas todavía (corresponde a las **Fases 4 y 5**).
- Las Salas 4, 5, 6, 7 y `/admin` están en estado estructural sin persistencia ni gráficos dinámicos (corresponde a las **Fases 6, 7 y 8**).
- La identidad gráfica SVG es **provisional** hasta revisión visual del equipo.
- Las pruebas E2E se ejecutaron en Chromium; la cobertura multi-navegador (Firefox y WebKit) y la medición real de 30 FPS en hardware identificado se ejecutarán en las fases 3 y 9.

## 9. Instrucciones para ejecutar el proyecto

```bash
npm install
npm run dev          # Servidor de desarrollo en http://localhost:4321
```

Para compilación de producción y ejecución del servidor Node standalone:

```bash
npm run build
npm run start        # Ejecuta node ./dist/server/entry.mjs en http://127.0.0.1:4321
```

Para ejecutar todas las validaciones (check, typecheck, unitarias, build y E2E):

```bash
npm test
```

## 10. Estado actualizado de los criterios de aceptación

| Criterio de aceptación (Fase 1) | Estado |
|---|---|
| El proyecto se instala y ejecuta correctamente | ✅ Cumplido |
| Dependencias compatibles sin `--force` ni `--legacy-peer-deps` | ✅ Cumplido |
| Build de producción termina sin errores | ✅ Cumplido |
| Navegación directa, recarga y Atrás/Adelante funcionales | ✅ Cumplido |
| Las 7 salas (y `/creditos`, `/sin-webgl`, `/admin`) son navegables | ✅ Cumplido |
| Identidad gráfica SVG consistente y provisional | ✅ Cumplido |
| Sistema de diseño reutilizable y centralizado con tokens | ✅ Cumplido |
| Datos de los 2 destinos y las 10 estaciones estructurados con Zod | ✅ Cumplido |
| Cero funcionalidades falsamente declaradas como terminadas | ✅ Cumplido |
| Pruebas unitarias, E2E y accesibilidad aprobadas | ✅ Cumplido |
| Evidencias visuales generadas en `docs/fases/evidencias/fase-1/` | ✅ Cumplido |

---

## 11. Actualización posterior a la revisión visual (Rediseño principal — Planeta Tierra 3D a pantalla completa)

Tras la revisión visual de la Fase 1 se ejecutó una corrección integral de la dirección visual de la ruta principal (`/`), adelantando el planeta Tierra tridimensional en WebGL antes de iniciar la base de datos:

- **Principio aplicado**: el planeta Tierra **es** la página principal (`h-dvh w-screen overflow-hidden`), ocupando ~78–82 % de la altura del viewport en escritorio, sin cuadrícula, sin encabezado institucional, sin pie de página, sin scroll vertical y sin referencias visibles a fases de desarrollo.
- **Dependencias 3D incorporadas (compatibles sin `--force`, 0 vulnerabilidades)**: `three@0.185.1` (fijado `~0.185.1`), `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, `gsap@3.15.1` y `@types/three@0.185.4`.
- **Texturas verificadas descargadas localmente en `public/media/tierra/` y registradas como `VERIFICADO` en `docs/recursos/registro-recursos.csv`**:
  - `earth-day.jpg` (3600×1800, NASA Earth Observatory — Blue Marble Next Generation + topografía y batimetría, Dominio público).
  - `earth-night.jpg` (3840×1920, NASA Earth Observatory — Black Marble 2016 / Suomi NPP VIIRS, Dominio público).
  - `earth-clouds.jpg` (2048×1024, Solar System Scope basada en NASA Visible Earth, CC BY 4.0).
- **Motor visual (`src/components/globe/`)**: shaders GLSL personalizados para mezcla día/noche con terminador solar, brillo especular oceánico, luces urbanas cálidas en el hemisferio nocturno, capa de nubes independiente, halo atmosférico azul Rayleigh (Fresnel), campo estelar procedimental, marcadores interactivos en coordenadas geográficas exactas de México y Perú, rotación automática pausable, rotación manual y zoom controlado (`OrbitControls`), y secuencia cinematográfica de cámara con GSAP al seleccionar un país.
- **Iteración visual**: tras inspeccionar las primeras capturas se ajustó la luminosidad solar del lado diurno, la nitidez del halo atmosférico, el encuadre en 390 px y la proporción de las etiquetas flotantes sobre el globo.
- **Evidencias actualizadas**: `terminal-390px.png`, `terminal-768px.png`, `terminal-1440px.png` y `terminal-1920px.png` en `docs/fases/evidencias/fase-1/`.
