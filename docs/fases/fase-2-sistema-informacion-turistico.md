# Fase 2 — Sistema de Información Turístico (SIT), Lógica de Negocio y Persistencia Local

## 1. Resumen ejecutivo

Se implementó la infraestructura completa del **Sistema de Información Turístico (SIT)** como arquitectura 100 % estática compatible con **Vercel Hobby (gratuito)**, sin bases de datos externas ni servidor Node permanente. Toda la lógica de negocio, la semilla académica oficial, las validaciones, la persistencia local y el cálculo dinámico de indicadores operan en cliente con tipado estricto (TypeScript 6) y validación en tiempo de ejecución (Zod 4).

> **Aviso académico**: todos los precios, cupos, proveedores, clientes, pasajeros, reservas y encuestas son ficticios y corresponden exclusivamente a la simulación académica de la asignatura *Sistemas de Información Turísticos* (Universidad del Pacífico, 2026).

---

## 2. Arquitectura implementada

| Capa | Ubicación | Responsabilidad |
| --- | --- | --- |
| Esquemas Zod | `src/schemas/sit/index.ts` | Validación de entidades, estado completo (`schemaVersion: 1`) y entradas de mutación (`CreateQuotation`, `CreateReservation`, `UpdateReservation`, `CreateSurvey`). |
| Tipos TypeScript | `src/types/sit/index.ts` | Tipos inferidos desde Zod, `ServiceResult<T>` y contratos de indicadores (`SitIndicators`, `FinancialSummary`, `OccupancySummary`, `SurveySummary`, `PackageSummary`). |
| Semilla académica JSON | `src/data/sit/*.json` + `src/data/sit/index.ts` | 13 archivos JSON inmutables validados al cargar; `createInitialSitSnapshot()` retorna copia profunda independiente (`structuredClone`). |
| Servicios de dominio | `src/services/sit/*.ts` | 10 servicios puros y deterministas: `storageService`, `packageService`, `accommodationService`, `customerService`, `quotationService`, `reservationService`, `financialService`, `surveyService`, `indicatorsService`, `exportService`. |
| Tienda central Zustand | `src/stores/sitStore.ts` | Estado centralizado `useSitStore`, completamente independiente de `src/stores/experienceStore.ts`. |
| Pruebas unitarias | `tests/unit/sit.test.ts` | 15 escenarios de prueba que cubren semilla, reglas de negocio, finanzas, ocupación, encuestas, persistencia, exportación/importación y aislamiento de `localStorage`. |

---

## 3. Reglas de negocio y datos semilla verificados

### 3.1. Indicadores semilla calculados dinámicamente (sin hardcodear)

- **México Mágico (`MX-MAGICO`, 5 días / 4 noches)**: tarifa COP 4.800.000, costo operativo calculado desde 6 rubros = COP 3.650.000, margen unitario COP 1.150.000; 3 reservas semilla (`R-001`..`R-003`), 6 pasajeros, 3/4 habitaciones dobles (75 %), ingresos COP 28.800.000, costos COP 21.900.000, margen bruto COP 6.900.000.
- **Perú Ancestral (`PE-ANCESTRAL`, 5 días / 4 noches)**: tarifa COP 5.600.000, costo operativo calculado desde 6 rubros = COP 4.000.000, margen unitario COP 1.600.000; 3 reservas semilla (`R-004`..`R-006`), 6 pasajeros, 3/4 habitaciones dobles (75 %), ingresos COP 33.600.000, costos COP 24.000.000, margen bruto COP 9.600.000.
- **Consolidado semilla**:
  - Reservas confirmadas: **6** (`R-001`..`R-006`)
  - Pasajeros confirmados: **12** (`P-01`..`P-12`, ficticios, sin PII real)
  - Ocupación hotelera: **6 / 8 habitaciones (75 %)**
  - Ingresos confirmados: **COP 62.400.000**
  - Costos operativos confirmados: **COP 45.900.000**
  - Margen bruto confirmado: **COP 16.500.000 (26,44 %)**
  - Satisfacción general: **4,6 / 5 (92 %)** sobre 10 encuestas semilla (`C-01`..`C-10`), con `q1..q4` conservados como `null` sin fabricar datos faltantes.
  - Recomendación: **100 % (10 / 10)**.

### 3.2. Políticas operativas y de persistencia

- **Sin suplemento individual inicial**: supuesto documentado en `settings.json`; 1 pasajero ocupa 1 habitación doble a la tarifa unitaria respetando el inventario físico real.
- **Bloqueo de habitaciones (`CONFIRMADA_Y_PENDIENTE`)**: las reservas `PENDIENTE` y `CONFIRMADA` bloquean las habitaciones asignadas para impedir sobreventa; `CANCELADA` libera inmediatamente las habitaciones.
- **Reconocimiento financiero (`SOLO_CONFIRMADA`)**: ingresos, costos y margen efectivo se calculan exclusivamente sobre reservas `CONFIRMADA` utilizando sus instantáneas históricas (`unitPriceCop`, `unitCostCop`). Las reservas `PENDIENTE` y las cotizaciones `VIGENTE` se reportan por separado.
- **Persistencia aislada**: `storageService` utiliza exclusivamente la clave `rutas-america-latina:sit:v1`, es seguro en SSR/compilación estática (`typeof window !== 'undefined'`), recupera automáticamente JSON corrupto y **nunca** ejecuta `localStorage.clear()` ni altera `rutas_latam_prefs_v2` (`experienceStore`).
- **Exportación e importación**: generación en navegador de CSV con BOM UTF-8 y escape RFC 4180 (reservas, pasajeros, encuestas e indicadores) y respaldo/restauración JSON con validación de esquema, versión, unicidad de IDs, integridad referencial y detección de conflictos de sobreventa.

---

## 4. Validación ejecutada

- `npm run test:unit`: **4 archivos, 26/26 pruebas aprobadas** (`tests/unit/sit.test.ts`: 15/15).
- `npm run typecheck` (`tsc --noEmit`): **0 errores**.
- `npm run check` (`astro check`): **66 archivos, 0 errores, 0 advertencias, 0 sugerencias**.
- `npm run build` (`astro build`, `output: "static"`): **20 páginas estáticas compiladas correctamente**.

---

## 5. Pendientes aplazados registrados

Se registró formalmente en [pendientes-pulido-final.md](pendientes-pulido-final.md):

- **COR-FINAL-001** *(Aplazado para pulido visual final)*: Algunas panorámicas horizontales y parciales presentan áreas negras demasiado grandes y poco contenido visible. No se modificó ninguna experiencia pública durante la Fase 2.

---

## 6. Estado para continuar

La Fase 2 queda lista para revisión antes de iniciar la **Fase 3** (Centro SIT, Dashboard inteligente, Simulador de cotizaciones/reservas y Sala de cierre conectados a `useSitStore`).
