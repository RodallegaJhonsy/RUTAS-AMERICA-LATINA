# 03 — Arquitectura técnica y evaluación del stack

> Fase 0 · Estado: borrador para revisión
> Versiones consultadas en el registro npm el 2026-11-28 (`npm view`, sin instalar nada). Se fijarán en la Fase 1.

## 1. Entorno detectado

| Herramienta | Versión local |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Git | 2.55.0 |
| Python (solo para análisis) | 3.14.7 |
| Sistema operativo | Windows |

## 2. Evaluación del stack propuesto

| Tecnología | Última versión | Decisión | Justificación |
|---|---|---|---|
| **Astro** | 7.4.x | ✅ Adoptar | Sirve el shell, las páginas estáticas (créditos, ayuda), el SSR del panel y los **endpoints API** con el adaptador Node. Sus *content collections* con Zod validan el contenido de las estaciones. |
| **@astrojs/node** | 11.1.x | ✅ Adoptar | Modo `standalone`. Hace falta un servidor para SQLite y Prisma. |
| **@astrojs/react** | 7.1.x | ✅ Adoptar | Islas React. Admite React 19. |
| **React** | 19.3.x | ✅ Adoptar, **fijar `<19.4`** | R3F 9.8 declara `react >=19 <19.4`. |
| **TypeScript** | 7.0.2 (latest) / 6.0.3 | ⚠️ **Fijar 6.0.x** | `@astrojs/check` admite `typescript ^5 \|\| ^6`. TypeScript 7 (compilador nativo) aún no es compatible con la cadena de chequeo de Astro. |
| **Tailwind CSS** | 4.3.x | ✅ Adoptar | Vía `@tailwindcss/vite`. Se usan *design tokens* en CSS (`@theme`). |
| **Three.js** | 0.187.0 | ⚠️ **Fijar 0.185.x** | `@photo-sphere-viewer/core` 5.15.1 depende de `three ^0.185.1`, que en semver 0.x equivale a `>=0.185.1 <0.186`. Fijar 0.185.x evita **dos copias de Three** en el bundle. R3F (`>=0.156`) y drei (`>=0.159`) lo aceptan. |
| **React Three Fiber** | 9.8.x | ✅ Adoptar | Renderizado declarativo del globo y de los modelos. Libera recursos automáticamente al desmontar. |
| **@react-three/drei** | 10.7.x | ✅ Adoptar | `useGLTF` (Draco/meshopt), `OrbitControls`, `PerformanceMonitor`, `AdaptiveDpr`, `Html` y `useProgress`. |
| **react-globe.gl** | 2.38.0 | ❌ **Sustituir** | Ver ADR-003. Crea su propio renderer y bucle, lo que impide compartir escena, cámara y control de calidad con R3F. Limita la coreografía cinematográfica con GSAP y añade una capa de abstracción innecesaria para solo 2 países y 10 puntos. Se reemplaza por un **globo propio en R3F** (esfera + shaders de atmósfera). |
| **Photo Sphere Viewer** | 5.15.x | ✅ Adoptar | Visor de panorámicas equirectangulares maduro, con plugins de *markers*, giroscopio y *virtual tour*. Se carga solo en estaciones con panorámica (chunk diferido). |
| **Sketchfab Viewer API** | script CDN (versión a verificar en la Fase 4) | ✅ Adoptar condicionado | Solo para modelos cuya **inserción** esté habilitada por el autor. Requiere internet y tiene alternativa sin conexión. No implica descargar modelos. |
| **GSAP** | 3.15.x | ✅ Adoptar | Línea de tiempo cinematográfica (cámara, títulos). Licencia «Standard no-charge» de GSAP: gratuita, incluso para uso comercial, aunque **no** es OSI. Queda registrada en el inventario. |
| **Howler.js** | 2.2.4 (sep. 2023) | ⚠️ Adoptar con encapsulamiento | Licencia MIT, estable y muy usado, pero con mantenimiento mínimo (sin versiones desde 2023). Se usa detrás de una interfaz `AudioService` para poder cambiarlo por Web Audio API nativa sin tocar la UI. Se reevalúa en la Fase 4. |
| **Prisma** | 7.10.1 estable (`latest` apunta a **8.0.0-rc.36**) | ⚠️ **Fijar 7.10.x** | No se usará una versión RC. Prisma 7 exige `prisma.config.ts`, el generador `prisma-client` con `output` explícito y un *driver adapter*. |
| **SQLite** | vía `better-sqlite3` 12.x | ✅ Adoptar | `@prisma/adapter-better-sqlite3` 7.10.1 depende de `better-sqlite3 ^12.6.0` (no de la 13). Es un módulo nativo; se verificará el binario precompilado para Node 24 en Windows en la Fase 2. |
| **Recharts** | 3.11.x | ✅ Adoptar | Gráficos del dashboard. Admite React 19. Las animaciones se desactivan con `prefers-reduced-motion`. |
| **Playwright** | 1.65.x | ✅ Adoptar | E2E en Chromium, Firefox y WebKit. Para WebGL sin interfaz gráfica se usa SwiftShader. |

### 2.1 Dependencias adicionales propuestas (justificadas)

| Paquete | Versión | Motivo |
|---|---|---|
| `vitest` | 5.x | Pruebas unitarias del cálculo de indicadores, cotizaciones y disponibilidad. Playwright no sirve para pruebas unitarias. |
| `zustand` | 5.1.x | Estado compartido entre el canvas R3F y la UI DOM (sala actual, ajustes, progreso). Tamaño ~1 KB. |
| `lucide-react` | 1.x | Iconografía vectorial profesional con licencia ISC, en lugar de emojis. |
| `@fontsource-variable/*` | 5.x | Tipografías autoalojadas con licencia OFL para el modo sin conexión. Propuesta: una serif de display elegante y una sans-serif legible para la UI. Se definen en la Fase 1. |
| `zod` | (incluida en `astro/zod`) | Validación de contenido y de la entrada de la API. No requiere instalar nada adicional. |
| `@gltf-transform/cli` | 4.5.x (dev) | Compresión de GLB (Draco/meshopt, texturas WebP/KTX2), **solo** para modelos cuya descarga y modificación estén autorizadas. |
| `@axe-core/playwright` | (dev) | Auditoría automática de accesibilidad en E2E. |
| `eslint` + `prettier` | (dev) | Calidad de código. |

**Descartadas**: `react-globe.gl` y `three-globe` (ADR-003); `detect-gpu`, que descarga datos de benchmark desde una CDN e impide el uso sin conexión (se usan heurísticas propias y `PerformanceMonitor`); librerías de router SPA (el router interno es mínimo, ver ADR-002); y TypeScript 7.

## 3. Decisiones arquitectónicas (ADR resumidos)

### ADR-001 — Astro como servidor y shell, React como motor de la experiencia
- **Contexto**: se necesitan páginas estáticas, API con base de datos local y una experiencia 3D continua.
- **Decisión**: Astro 7 en `output: 'server'` con adaptador Node. Las páginas de contenido estático usan `prerender = true`.
- **Consecuencia**: hace falta un proceso Node para ejecutar la app; no se puede publicar en un hosting puramente estático (ver riesgos).

### ADR-002 — Recorrido del visitante en una sola isla persistente
- **Contexto**: si cada sala fuera una página Astro distinta, se recrearía el contexto WebGL y se cortaría el audio en cada navegación.
- **Decisión**: el recorrido del visitante (Salas 1 a 7) vive en una isla React `client:only="react"` (`ExperienceApp`), montada por una ruta comodín `src/pages/[...ruta].astro`. Así, cada sala y estación tiene una URL propia (`/sala/mexico/teotihuacan`) que admite enlaces directos. La navegación interna usa un router mínimo sobre la History API y un estado en Zustand. Las salas pesadas (3D, PSV, Recharts) se cargan con `React.lazy`.
- **Fuera de la isla**: `/admin` (SSR con PIN), `/creditos` (estático, generado del registro de recursos) y `/sin-webgl` (alternativa).

### ADR-003 — Globo propio en R3F en lugar de react-globe.gl
- **Decisión**: el componente `Earth` incluye una esfera con textura diurna, mapa de relieve o especular opcional, capa de nubes opcional, luces nocturnas opcionales, un shader de atmósfera (Fresnel) y un campo de estrellas **procedimental**, que no necesita licencia. Los marcadores se calculan de lat/lon a vector 3D y se acompañan de botones HTML accesibles superpuestos. La cámara se anima con GSAP.
- **Ventajas**: un solo renderer, control total de la calidad y de la liberación de memoria, coreografía libre y menos dependencias.

### ADR-004 — Contenido como datos versionados y SIT en base de datos
- El **contenido editorial y multimedia** de las estaciones (narración, medios, trivias, licencias) vive en `src/content/` (JSON validado con Zod). Se versiona en Git y se revisa como código.
- Los **datos operativos** (paquetes, salidas, cupos, reservas, encuestas, votos, progreso) viven en SQLite mediante Prisma.
- El vínculo entre ambos es el `slug` de la estación, que también existe como tabla `Station` en la base de datos para relacionar progreso y sellos.

### ADR-005 — Indicadores siempre calculados
- No se guardan KPIs como constantes. Un servicio de dominio (`indicators.service.ts`) los calcula a partir de reservas, asignaciones de habitación, inventario, desglose de costos y encuestas.
- Las reservas guardan **instantáneas** (*snapshots*) del precio y del costo unitario al momento de confirmarse, para que un cambio posterior de tarifas no altere la historia.
- Las pruebas unitarias verifican que la semilla produce exactamente los valores del estudio.

### ADR-006 — Separación de datos semilla y simulaciones de visitantes
- Cada registro operativo tiene `origin: SEED | VISITOR | ADMIN`.
- El dashboard ofrece dos ámbitos: «Datos académicos originales» (solo `SEED`, que reproduce los indicadores del estudio) y «Con simulaciones».
- El comando `db:reset` y el botón del panel restablecen la semilla.

### ADR-007 — Calidad adaptativa y presupuesto de recursos
- Hay tres perfiles (Bajo, Medio y Alto) que afectan la resolución de texturas del globo, el DPR máximo, la atmósfera y las nubes, las sombras y las variantes de panorámica.
- El perfil inicial se elige por heurística (`deviceMemory`, `hardwareConcurrency`, *renderer* WebGL, tamaño de pantalla) y se ajusta en caliente con `PerformanceMonitor`. El usuario puede elegirlo manualmente.

### ADR-008 — Modo sin conexión por configuración
- `PUBLIC_OFFLINE_MODE=true` desactiva los embebidos externos (Sketchfab, YouTube, Street View) y muestra una **alternativa con póster local y créditos**.
- Todos los recursos almacenables legalmente se sirven desde `public/media/`.

## 4. Vista lógica por capas

```mermaid
flowchart TD
  subgraph Cliente["Navegador"]
    UI["Islas React · UI DOM (Tailwind)"]
    EXP["Motor de experiencias<br/>StationRegistry · MediaLoader · SceneManager"]
    R3F["R3F / Three.js<br/>Globo · Modelos GLB"]
    PSV["Photo Sphere Viewer"]
    SKF["Sketchfab Viewer API (iframe)"]
    AUD["AudioService (Howler)"]
    ST["Estado Zustand<br/>ajustes · progreso · sala"]
  end
  subgraph Servidor["Astro (Node standalone)"]
    PAGES["Páginas Astro<br/>/[...ruta] · /admin · /creditos"]
    API["Endpoints /api/*<br/>validación Zod"]
    SRV["Servicios de dominio<br/>indicadores · cotizaciones · disponibilidad · reservas"]
    PRISMA["Prisma Client 7 + adapter better-sqlite3"]
  end
  DB[("SQLite<br/>data/rutas.db")]
  CONTENT["src/content<br/>estaciones · registro de recursos"]
  MEDIA["public/media<br/>fotos · panorámicas · GLB · audio"]

  UI --> ST
  UI --> EXP
  EXP --> R3F
  EXP --> PSV
  EXP --> SKF
  EXP --> AUD
  EXP --> MEDIA
  PAGES --> CONTENT
  UI -->|fetch JSON| API
  API --> SRV --> PRISMA --> DB
```

## 5. Estructura de carpetas propuesta (se crea en la Fase 1)

```text
RUTAS-AMERICA-LATINA/
├─ AGENTS.md · README.md · package.json · astro.config.mjs · prisma.config.ts
├─ docs/
│  ├─ fuentes-originales/        # SOLO LECTURA
│  ├─ fase-0/                    # análisis, requisitos, arquitectura, plan
│  ├─ recursos/                  # registro de recursos y licencias (CSV)
│  └─ fases/                     # informes de validación por fase (Fase 1+)
├─ prisma/
│  ├─ schema.prisma · migrations/ · seed.ts
├─ data/                         # rutas.db (ignorado por Git)
├─ public/
│  ├─ media/{tierra,mexico,peru,audio,modelos,posters}/
│  └─ draco/ · basis/            # decodificadores locales para uso sin conexión
├─ src/
│  ├─ pages/  [...ruta].astro · admin/ · creditos.astro · sin-webgl.astro · api/
│  ├─ layouts/
│  ├─ content/  stations/*.json · rooms.json · media-registry.json · content.config.ts
│  ├─ experience/                # motor: registry, loaders, scene, audio, quality, router
│  ├─ components/{globe,station,panorama,model,ui,dashboard,simulator,passport}/
│  ├─ server/{db.ts,services/,repositories/,validation/}
│  ├─ stores/                    # zustand
│  ├─ lib/                       # formato COP, geo (lat/lon→xyz), utilidades
│  └─ styles/                    # tokens y globales
└─ tests/{unit,e2e}/
```

## 6. API preliminar

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/packages` | Paquetes con costo calculado y precio. |
| GET | `/api/packages/:code/availability` | Habitaciones libres por salida. |
| POST | `/api/quotes` | Crea una cotización simulada `{packageCode, pax, departureId?}` y devuelve el desglose. |
| GET | `/api/quotes/:code` | Consulta una cotización. |
| POST | `/api/reservations` | Convierte una cotización en reserva simulada tras validar los cupos dentro de una transacción. |
| GET | `/api/indicators?scope=seed\|all` | Indicadores calculados, totales y por paquete. |
| POST | `/api/surveys` | Registra una encuesta. |
| POST | `/api/votes` · GET `/api/votes/results` | Votación y resultados. |
| POST | `/api/visitors` · PUT `/api/visitors/:id/progress` | Visitante anónimo y progreso. |
| POST | `/api/admin/reset` | Restablece la semilla (requiere el PIN de demostración). |

Todas las respuestas de operaciones comerciales incluyen `"simulation": true` y la leyenda «Simulación académica».
