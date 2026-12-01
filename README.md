# Rutas de América Latina — Immersive Experience

> *«Experiencias que inspiran»*

Plataforma turística web inmersiva y sistema de información turístico (SIT) funcional desarrollado como simulación académica de una agencia operadora turística para la asignatura **Sistemas de Información Turísticos** del programa **Gestión Hotelera y Turística** de la **Universidad del Pacífico** (Buenaventura, 2026).

> [!NOTE]
> **Aviso académico**: todos los precios, paquetes, cupos, reservas, proveedores, clientes y encuestas incluidos en este proyecto son ficticios y corresponden exclusivamente a una práctica académica. La plataforma no procesa pagos reales ni emite reservas turísticas reales.

## Estado actual

- **Fase 0 — Análisis, arquitectura y planificación**: completada y aprobada (`4c11971`).
- **Fase 1 — Experiencias públicas inmersivas (Planeta 3D, México Mágico, Perú Ancestral y 10 estaciones)**: completada y aprobada provisionalmente (`c9d3e45`).
- **Fase 2 — Sistema de Información Turístico (SIT), lógica de negocio y persistencia local**: completada (`6b1f21e`, ver [docs/fases/fase-2-sistema-informacion-turistico.md](docs/fases/fase-2-sistema-informacion-turistico.md)).
- **Fase 3 — Centro SIT, Dashboard inteligente, cotizaciones, reservas y Sala de Cierre**: completada y validada (ver [docs/fases/fase-3-centro-sit.md](docs/fases/fase-3-centro-sit.md)). Pendiente de revisión manual antes de la etapa final de pulido.

## Ejecución local

```bash
npm install
npm run dev       # Desarrollo en http://localhost:4321
npm run build     # Compilación estática de producción (Astro output: 'static', compatible con Vercel Hobby)
npm run preview   # Vista previa local de la compilación estática
npm run test:unit # Pruebas unitarias (Vitest)
npm test          # astro check + tsc + vitest + build + playwright
```

## Experiencia y módulos

La plataforma se organiza en **7 salas** y **10 estaciones**:

1. **Sala 1 — Terminal turística virtual y planeta interactivo**: escenario espacial y Tierra 3D en WebGL con marcadores de México y Perú, vuelos de cámara y alternativa sin WebGL.
2. **Sala 2 — México Mágico: Entre culturas y tradiciones**: Ciudad de México, Teotihuacán, Oaxaca, Chichén Itzá y Cancún (extensión opcional).
3. **Sala 3 — Perú Ancestral: Un viaje hacia la historia de los Incas**: Lima, Cusco, Valle Sagrado, Ollantaytambo y Machu Picchu.
4. **Sala 4 — Centro de sistemas de información turísticos**: flujo interactivo del SIT, proceso de reserva, protección de datos y estrategia promocional.
5. **Sala 5 — Dashboard inteligente**: indicadores calculados dinámicamente desde la base de datos (ingresos, costos, margen bruto, ocupación, satisfacción y recomendación).
6. **Sala 6 — Simulador de cotizaciones y reservas**: cálculo automático de habitaciones y tarifas simuladas, control de cupos y cotización imprimible.
7. **Sala 7 — Pasaporte turístico, encuesta, votación y cierre**: sellos digitales por estación, formulario de satisfacción, votación México vs. Perú y cierre institucional.

## Stack tecnológico actual

- **Frontend y generación estática**: Astro 7 (`output: 'static'`, compatible con Vercel Hobby gratuito), React 19, TypeScript 6, Tailwind CSS 4, Zustand, Lucide.
- **3D, mapas, panoramas y multimedia**: Three.js (`~0.185.1`), React Three Fiber, `@react-three/drei`, MapLibre GL JS, Photo Sphere Viewer 5, GSAP, Web Audio API.
- **Sistema de Información Turístico (SIT)**: modelos TypeScript + validación Zod 4, semilla académica inmutable en JSON (`src/data/sit/`), servicios de dominio en cliente (`src/services/sit/`), persistencia local en `localStorage` (`rutas-america-latina:sit:v1`) y exportación/importación CSV y JSON.
- **Calidad y pruebas**: Vitest, Playwright, `@axe-core/playwright`.

## Documentación

Toda la especificación de la Fase 0 se encuentra en [`docs/`](docs/README.md):

- [Análisis de fuentes originales](docs/fase-0/01-analisis-fuentes.md)
- [Alcance funcional y requisitos](docs/fase-0/02-alcance-y-requisitos.md)
- [Arquitectura técnica y evaluación del stack](docs/fase-0/03-arquitectura.md)
- [Modelo preliminar de datos](docs/fase-0/04-modelo-datos.md)
- [Salas, estaciones y motor de experiencias](docs/fase-0/05-salas-y-estaciones.md)
- [Inventario preliminar de recursos multimedia](docs/fase-0/06-inventario-recursos.md) y [registro CSV](docs/recursos/registro-recursos.csv)
- [Estrategia de integración 3D, panoramas y rendimiento](docs/fase-0/07-estrategia-3d-y-panoramas.md)
- [Dependencias, riesgos y limitaciones](docs/fase-0/08-riesgos-y-dependencias.md)
- [Plan de implementación y criterios de aceptación](docs/fase-0/09-plan-implementacion.md)
- [Reglas persistentes del proyecto (`AGENTS.md`)](AGENTS.md)

## Crédito académico

- **Autoras del estudio base**: Lauri Yiceth Garcés Angulo, Rita Michel Sabanero Mina, Anyi Lusero Díaz y Nicol Fernanda Montaño Huertado.
- **Docente**: Engelberto Solís Caicedo.
- **Institución**: Universidad del Pacífico — Buenaventura, 2026.
