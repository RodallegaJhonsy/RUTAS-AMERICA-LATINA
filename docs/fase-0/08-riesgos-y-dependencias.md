# 08 — Dependencias, riesgos y limitaciones

> Fase 0 · Estado: borrador para revisión

## 1. Resumen de dependencias propuestas

Las versiones fueron verificadas contra el registro público de npm el 2026-11-28. **No se ha instalado ningún paquete en esta fase.**

### 1.1 Producción

| Paquete | Versión objetivo | Licencia | Rol |
|---|---|---|---|
| `astro` | `^7.4.0` | MIT | Framework principal, SSR y endpoints API |
| `@astrojs/node` | `^11.1.0` | MIT | Adaptador servidor Node standalone |
| `@astrojs/react` | `^7.1.0` | MIT | Integración de islas React |
| `react`, `react-dom` | `>=19.3.0 <19.4.0` | MIT | Interfaz interactiva y R3F |
| `tailwindcss`, `@tailwindcss/vite` | `^4.3.0` | MIT | Estilos y sistema de diseño |
| `three` | `~0.185.1` | MIT | Motor WebGL (alineado con PSV 5.15) |
| `@react-three/fiber` | `^9.8.0` | MIT | Integración declarativa de Three.js |
| `@react-three/drei` | `^10.7.0` | MIT | Controles, carga GLTF, monitor de rendimiento |
| `@photo-sphere-viewer/core` | `^5.15.0` | MIT | Visor de panorámicas 360° |
| `@photo-sphere-viewer/markers-plugin` | `^5.15.0` | MIT | Hotspots interactivos en panorámicas |
| `gsap` | `^3.15.0` | GSAP Standard (no-charge) | Animaciones cinematográficas de cámara y UI |
| `howler` | `^2.2.4` | MIT | Audio ambiental y narración (encapsulado) |
| `@prisma/client` | `7.10.x` | Apache-2.0 | Cliente ORM |
| `@prisma/adapter-better-sqlite3` | `7.10.x` | Apache-2.0 | Driver adapter obligatorio en Prisma 7 |
| `better-sqlite3` | `^12.6.0` | MIT | Motor SQLite embebido (versión exigida por el adapter) |
| `recharts` | `^3.11.0` | MIT | Gráficos del dashboard |
| `zustand` | `^5.1.0` | MIT | Estado compartido entre canvas y UI |
| `lucide-react` | `^1.83.0` | ISC | Iconografía vectorial |
| `@fontsource-variable/*` | `^5.3.0` | SIL OFL 1.1 | Tipografías autoalojadas para modo offline |

### 1.2 Desarrollo y pruebas

| Paquete | Versión objetivo | Rol |
|---|---|---|
| `typescript` | `~6.0.3` | Tipado estricto compatible con `@astrojs/check` |
| `@astrojs/check` | `^0.9.12` | Chequeo de tipos en `.astro` y `.ts` |
| `prisma` | `7.10.x` | CLI de migraciones y generación de cliente |
| `@types/react`, `@types/react-dom`, `@types/three`, `@types/howler`, `@types/better-sqlite3` | compatibles | Definiciones TypeScript |
| `vitest` | `^5.1.0` | Pruebas unitarias de lógica de negocio e indicadores |
| `@playwright/test` | `^1.65.0` | Pruebas E2E, consola y capturas visuales |
| `@axe-core/playwright` | última estable | Auditoría automática de accesibilidad |
| `@gltf-transform/cli` | `^4.5.0` | Optimización de modelos GLB autorizados |
| `eslint`, `prettier` | últimas estables | Linting y formato |

## 2. Riesgos técnicos, de contenido y legales

Probabilidad / Impacto: **A** = Alto, **M** = Medio, **B** = Bajo.

| ID | Categoría | Riesgo | Prob. | Imp. | Mitigación |
|---|---|---|---|---|---|
| R-01 | Dependencias | `better-sqlite3` es un módulo nativo C++; en Windows + Node 24 puede fallar la descarga del prebuild o requerir Visual Studio Build Tools. | M | A | Verificar la instalación en la Fase 1/2. Alternativa si falla compilación nativa: `@prisma/adapter-libsql` con `@libsql/client` en archivo local `file:./data/rutas.db`. |
| R-02 | Dependencias | Duplicación de `three` en el bundle si R3F y Photo Sphere Viewer resuelven versiones distintas (`0.187` vs `0.185`). | M | M | Fijar `three` en `~0.185.1` y usar `overrides` en `package.json` si hace falta; comprobar en el build que solo se empaquete una copia. |
| R-03 | Dependencias | Prisma `latest` apunta a `8.0.0-rc.36` (inestable) y TypeScript `latest` a `7.0.2` (incompatible con `@astrojs/check`). | A | M | Fijar explícitamente `prisma@7.10.1` y `typescript@~6.0.3` en `package.json`. |
| R-04 | Contenido / Legal | Dificultad para encontrar panorámicas 360° auténticas y modelos 3D con licencia libre para las 10 estaciones. | A | A | Definir solo 4 panorámicas obligatorias (Teotihuacán, Chichén Itzá, Cusco, Machu Picchu) y permitir que las demás estaciones brillen con fotografía verificada, audio y hotspots. No forzar 3D donde no exista recurso legal. |
| R-05 | Contenido | Vacíos e inconsistencias en los documentos originales (guion de Machu Picchu cortado, falta de fechas de salida, suplemento individual no definido, P1–P4 ausentes en la semilla). | A | M | Documentados en [01-analisis-fuentes.md](01-analisis-fuentes.md) §2.3 y §3.2. Se consultan al equipo antes de cerrar la Fase 2 y la Fase 4. Nunca se inventan datos. |
| R-06 | Rendimiento | Caída de FPS o agotamiento de memoria en laptops con GPU integrada y 4–8 GB de RAM al navegar varias estaciones. | M | A | Tres perfiles de calidad, `PerformanceMonitor`, carga diferida por estación, presupuestos de tamaño (texturas y GLB) y protocolo estricto de `dispose()`. |
| R-07 | Conectividad | Durante la exposición presencial en la universidad puede fallar o no haber internet. | A | A | Modo `PUBLIC_OFFLINE_MODE=true`: todos los recursos almacenables legalmente se sirven localmente; tipografías autoalojadas; los embebidos (Sketchfab/YouTube) muestran póster local sin romper la UI. |
| R-08 | WebGL | Equipos con drivers desactualizados o políticas que bloquean WebGL o pierden el contexto gráfico. | B | A | Detección previa de WebGL, manejo de `webglcontextlost` y alternativa funcional en `/sin-webgl`. |
| R-09 | Mantenimiento | `howler` 2.2.4 lleva desde 2023 sin nuevas versiones y podría tener incompatibilidades futuras con políticas de AudioContext. | B | M | Encapsulado tras `AudioService`; sustituible por Web Audio API nativa sin tocar componentes. |
| R-10 | Despliegue | Al requerir Node + SQLite, no puede desplegarse en hosting estático (GitHub Pages / Netlify estático). | M | M | La demostración principal es local (`npm run build && node ./dist/server/entry.mjs`). Si más adelante se requiere despliegue en la nube, se documentará despliegue en VPS/contenedor o migración a LibSQL/Turso. |
| R-11 | Legal | Licencia de GSAP («Standard no-charge») no es licencia OSI estándar. | B | B | Permitida para proyectos académicos y web gratuitos sin cobro a múltiples usuarios finales por acceso al producto; registrar en página de créditos y revisar antes de cualquier uso comercial. |
| R-12 | Calidad | Pruebas WebGL en Playwright headless pueden comportarse distinto por renderizado por software (SwiftShader). | M | B | Configurar flags de Chromium con SwiftShader para pruebas funcionales y complementar con revisión manual en GPU real antes de cerrar cada fase. |

## 3. Limitaciones conocidas del proyecto

1. **Simulación académica**: ningún precio, cupo, proveedor, reserva o encuesta corresponde a operaciones reales.
2. **Sin resultados de campaña**: la sección de marketing muestra la estrategia y el presupuesto simulado (COP 470.000), pero no métricas de desempeño porque no se ha ejecutado una campaña real.
3. **Panel administrativo local**: protegido únicamente con un PIN de demostración para evitar cambios accidentales durante la exposición; no es un sistema de autenticación para producción.
4. **Recursos externos dependientes de red**: cualquier modelo embebido de Sketchfab o video de YouTube requiere conexión a internet; sin conexión se muestra su alternativa local.
5. **Carpeta vacía anómala `docs/-/`**: presente en el repositorio inicial; no se tocó en Fase 0 y queda pendiente de confirmación para eliminarla.
