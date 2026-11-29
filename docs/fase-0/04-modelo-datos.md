# 04 — Modelo preliminar de datos

> Fase 0 · Estado: borrador para revisión. El esquema Prisma definitivo se escribe en la Fase 2.

## 1. Principios

1. **Fuente de verdad académica**: la semilla reproduce exactamente los datos del documento original (ver [01-analisis-fuentes.md](01-analisis-fuentes.md)).
2. **Indicadores derivados, nunca almacenados** (ADR-005).
3. **Instantáneas de precio y costo** en reservas y cotizaciones.
4. **Origen del dato** (`SEED`, `VISITOR`, `ADMIN`) en las tablas operativas (ADR-006).
5. **Sin datos personales reales**: clientes y pasajeros se identifican con código y alias ficticio.
6. Montos en **COP como enteros** (sin decimales) para evitar errores de coma flotante.
7. SQLite no tiene enums nativos en Prisma. Se usan `String` validados con Zod y constantes TypeScript.

## 2. Diagrama entidad–relación

```mermaid
erDiagram
  Country ||--o{ Destination : tiene
  Country ||--o{ TourPackage : ofrece
  TourPackage ||--o{ PackageCostItem : desglosa
  TourPackage ||--o{ PackageInclusion : detalla
  TourPackage ||--o{ PackageDestination : recorre
  Destination ||--o{ PackageDestination : incluido_en
  Destination ||--o{ Station : representa
  TourPackage ||--o{ Departure : programa
  Departure ||--o{ RoomBlock : dispone
  Supplier ||--o{ RoomBlock : provee
  Supplier ||--o{ PackageSupplier : participa
  TourPackage ||--o{ PackageSupplier : usa
  Customer ||--o{ Quote : solicita
  Departure ||--o{ Quote : cotiza
  Quote ||--o| Reservation : convierte
  Customer ||--o{ Reservation : titular
  Departure ||--o{ Reservation : reserva
  Reservation ||--o{ Passenger : incluye
  Reservation ||--o{ RoomAssignment : ocupa
  RoomBlock ||--o{ RoomAssignment : asigna
  Reservation ||--o{ ReservationStatusLog : historial
  Customer ||--o{ SurveyResponse : responde
  Visitor ||--o{ SurveyResponse : responde
  Visitor ||--o| Vote : emite
  Visitor ||--o{ StationVisit : visita
  Visitor ||--o{ StampAward : obtiene
  Visitor ||--o{ TriviaAttempt : intenta
  Visitor ||--o{ Quote : simula
  Station ||--o{ StationVisit : registra
  Station ||--o{ StampAward : otorga
  Station ||--o{ TriviaAttempt : evalua
  Campaign ||--o{ CampaignBudgetItem : presupuesta

  TourPackage {
    string id PK
    string code "MX-MAGICO o PE-ANCESTRAL"
    string name
    int durationDays
    int durationNights
    int pricePerPersonCop
    string origin
  }
  PackageCostItem {
    string id PK
    string concept
    int amountPerPersonCop
    int sortOrder
  }
  Departure {
    string id PK
    date startDate "nullable"
    date endDate "nullable"
    string status
  }
  RoomBlock {
    string id PK
    string roomType "DOBLE"
    int quantity
    int capacityPerRoom
  }
  Reservation {
    string id PK
    string code "R-001"
    int paxCount
    string status
    int unitPriceCop "snapshot"
    int unitCostCop "snapshot"
    datetime requestedAt
    string origin
  }
  RoomAssignment {
    string id PK
    int quantity
  }
  Quote {
    string id PK
    string code
    int paxCount
    int roomsRequired
    int unitPriceCop
    int totalCop
    string status
  }
  SurveyResponse {
    string id PK
    string code "C-01"
    int overallScore "1 a 5"
    int q1Information "nullable"
    int q2Attention "nullable"
    int q3PriceClarity "nullable"
    int q4Itinerary "nullable"
    string recommend "SI NO TAL_VEZ"
    string improvement "nullable"
    string origin
  }
  Station {
    string id PK
    string slug
    string room
    int sortOrder
    boolean optional
  }
```

## 3. Diccionario de entidades

| Entidad | Propósito | Campos clave (además de `id`, `createdAt` y `updatedAt`) |
|---|---|---|
| `Country` | País | `isoCode` (MX, PE), `name` |
| `Destination` | Destino o atractivo | `countryId`, `name`, `latitude`, `longitude`, `summary` |
| `TourPackage` | Paquete | `code`, `name`, `subtitle`, `countryId`, `durationDays`, `durationNights`, `baseDescription`, `pricePerPersonCop`, `currency='COP'`, `active`, `origin` |
| `PackageCostItem` | Desglose de costo por persona | `packageId`, `concept`, `amountPerPersonCop`, `sortOrder`. **Costo por persona = Σ conceptos.** |
| `PackageInclusion` | Incluye / No incluye | `packageId`, `kind` (`INCLUYE`, `NO_INCLUYE`, `ACTIVIDAD`), `text` |
| `PackageDestination` | Atractivos del paquete | `packageId`, `destinationId`, `sortOrder`, `optional` (Cancún = true) |
| `Supplier` | Proveedor simulado | `name`, `type` (`HOTEL`, `TRANSPORTE`, `GUIA`, `OPERADOR_LOCAL`, `ENTRADAS`), `countryId`, `isFictitious=true` |
| `PackageSupplier` | Proveedores por paquete | `packageId`, `supplierId`, `serviceDescription` |
| `Departure` | Salida o cohorte del paquete | `packageId`, `startDate?`, `endDate?`, `label` («Salida de la simulación académica»), `status` |
| `RoomBlock` | Inventario de habitaciones (cupos) | `departureId`, `supplierId?`, `roomType`, `quantity`, `capacityPerRoom` |
| `Customer` | Cliente ficticio | `code`, `alias`, `isFictitious=true`, `origin`. **Sin** nombre real, documento, teléfono ni correo. |
| `Passenger` | Pasajero ficticio | `reservationId`, `code`, `isFictitious=true` |
| `Quote` | Cotización simulada | `code`, `visitorId?`, `customerId?`, `packageId`, `departureId?`, `paxCount`, `roomsRequired`, `unitPriceCop`, `unitCostCop`, `totalCop`, `status` (`BORRADOR`, `ENVIADA`, `ACEPTADA`, `VENCIDA`), `expiresAt?`, `origin` |
| `Reservation` | Reserva simulada | `code`, `quoteId?`, `customerId?`, `departureId`, `paxCount`, `status` (`CONSULTA`, `COTIZACION_ENVIADA`, `PENDIENTE`, `CONFIRMADA`, `CANCELADA`), `unitPriceCop`, `unitCostCop`, `requestedAt`, `notes`, `origin` |
| `RoomAssignment` | Habitaciones asignadas | `reservationId`, `roomBlockId`, `quantity` |
| `ReservationStatusLog` | Historial de estados | `reservationId`, `fromStatus`, `toStatus`, `changedAt`, `note` |
| `SurveyResponse` | Encuesta | ver diagrama. Incluye `customerId?`, `visitorId?` y `reservationId?` |
| `Vote` | Votación | `visitorId` (único), `choice` (`MX`, `PE`) |
| `Visitor` | Visitante anónimo | `id` (UUID generado en el cliente), `firstSeenAt`, `lastSeenAt` |
| `Station` | Referencia a una estación del contenido | `slug`, `room` (`MEXICO`, `PERU`), `destinationId`, `sortOrder`, `optional` |
| `StationVisit` | Progreso | `visitorId`, `stationId`, `visitedAt`, `completedAt?` |
| `TriviaAttempt` | Trivia | `visitorId`, `stationId`, `triviaId`, `answerId`, `correct` |
| `StampAward` | Sello | `visitorId`, `stationId`, `awardedAt` (único por visitante y estación) |
| `Campaign` | Campaña de marketing | `name`, `objective`, `channels`, `durationWeeks`. **Sin resultados** (no existen datos). |
| `CampaignBudgetItem` | Presupuesto de campaña | `campaignId`, `concept`, `amountCop` |

## 4. Reglas de negocio derivadas del estudio

| Regla | Definición |
|---|---|
| RN-01 Costo por persona | `Σ PackageCostItem.amountPerPersonCop` del paquete. |
| RN-02 Habitaciones requeridas | `ceil(pax / capacityPerRoom)`. Con habitaciones dobles, 1–2 pax = 1 habitación, 3–4 pax = 2. |
| RN-03 Disponibilidad | `Σ RoomBlock.quantity − Σ RoomAssignment.quantity` (solo reservas `CONFIRMADA` o `PENDIENTE`) por salida. |
| RN-04 Reserva válida | Solo se confirma si hay disponibilidad. La validación y la asignación ocurren **en la misma transacción**. |
| RN-05 Ingresos | `Σ paxCount × unitPriceCop` de reservas `CONFIRMADA`. |
| RN-06 Costos | `Σ paxCount × unitCostCop` de reservas `CONFIRMADA`. |
| RN-07 Margen bruto | Ingresos − Costos. Se rotula «no equivale a utilidad neta». |
| RN-08 Ocupación | `Σ habitaciones asignadas (confirmadas) ÷ Σ habitaciones en inventario × 100`. |
| RN-09 Satisfacción promedio | `promedio(overallScore)`, con 1 decimal y coma decimal. |
| RN-10 Satisfacción % | `promedio ÷ 5 × 100`. |
| RN-11 Recomendación % | `count(recommend = SI) ÷ count(*) × 100`. |
| RN-12 Pax por cotización | 1 a 8 en el simulador (las capturas proponen 1, 2 y 4). El máximo real queda limitado por la disponibilidad. |
| RN-13 Pasajero individual | **Decisión aprobada**: no se aplica suplemento individual inicialmente; se documenta como supuesto de la simulación académica y se asigna 1 habitación doble respetando la capacidad real del inventario simulado. |

## 5. Semilla académica (resumen)

| Tabla | Registros |
|---|---|
| Country | MX, PE |
| TourPackage | MX-MAGICO (4.800.000), PE-ANCESTRAL (5.600.000) |
| PackageCostItem | 6 conceptos por paquete (tabla del estudio) |
| Destination / PackageDestination / Station | 10 estaciones (ver [05-salas-y-estaciones.md](05-salas-y-estaciones.md)) |
| Departure | 1 por paquete, con fechas nulas («Fecha por definir») |
| RoomBlock | 4 habitaciones dobles por salida |
| Supplier | Proveedores genéricos rotulados «simulado» (hotel, transporte, guía, entradas) por país |
| Reservation | R-001…R-006 (`CONFIRMADA`, 2 pax, `origin=SEED`), con instantánea de precio y costo |
| RoomAssignment | 1 habitación por reserva |
| Passenger | 12 (P-01…P-12), ficticios |
| Customer | C-01…C-10 (encuestados ficticios) |
| SurveyResponse | 10 respuestas: 5,4,5,4,5,4,5,5,4,5; todas con recomendación SI; P1–P4 nulas |
| Campaign | «Dos destinos, miles de historias», con presupuesto de 120.000 + 150.000 + 200.000 |

**Prueba de aceptación de la semilla** (con `scope=seed`): reservas = 6, pasajeros = 12, habitaciones ocupadas = 6, habitaciones totales = 8, ocupación = 75 %, ingresos = 62.400.000, costos = 45.900.000, margen = 16.500.000, satisfacción = 4,6, satisfacción % = 92, recomendación = 100 %.

## 6. Datos que **no** se guardan

- Datos personales reales de cualquier tipo.
- Datos de pago. Como mucho se registra `paymentNote = "Pago simulado — no se procesan pagos reales"`.
- Resultados de la campaña de marketing.
