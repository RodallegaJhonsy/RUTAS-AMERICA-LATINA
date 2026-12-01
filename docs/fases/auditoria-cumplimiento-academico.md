# Auditoría Integral de Cumplimiento Académico (Fase 4)

> **Proyecto:** Rutas de América Latina — Immersive Experience  
> **Institución:** Universidad del Pacífico · Gestión Hotelera y Turística · Sistemas de Información Turísticos (Buenaventura, 2026)  
> **Autoras del estudio base:** Lauri Yiceth Garcés Angulo, Rita Michel Sabanero Mina, Anyi Lusero Díaz y Nicol Fernanda Montaño Huertado  
> **Docente:** Engelberto Solís Caicedo

---

## 1. Fuentes efectivamente consultadas

| Fuente | Ubicación | Estado de disponibilidad |
| --- | --- | --- |
| Documento académico principal (21 págs.) | `docs/fuentes-originales/Trabajo_Final_Sistemas_Informacion_Turisticos_lauri.docx` | Disponible y auditado (contiene texto, tablas y 2 PNG de mapas esquemáticos; no incluye las secciones 12–13 del índice ni folletos independientes). |
| Documento complementario de ideas inmersivas | `docs/fuentes-originales/IMAGENES-LAURIS-AYUDA.docx` | Disponible y auditado (21 capturas conceptuales de Copilot; referencia creativa complementaria). |
| Análisis de fuentes de Fase 0 | `docs/fase-0/01-analisis-fuentes.md`, `02-alcance-y-requisitos.md`, `04-modelo-datos.md` | Disponible y contrastado. |
| Registro de recursos multimedia | `docs/recursos/registro-recursos.csv` | Disponible y expuesto dinámicamente en `/creditos`. |
| Folletos comerciales independientes originales | No presentes en `docs/fuentes-originales/` | **No disponibles como archivos externos**; limitación documentada con honestidad. Se generaron fichas promocionales en `SitMarketingModule` usando datos oficiales y fotografías locales verificadas. |

---

## 2. Matriz de trazabilidad de requisitos académicos (26 requisitos evaluados)

| ID | Requisito | Fuente | Sección | Clasificación | Ruta | Componente / Servicio | Evidencia de implementación | Estado | Corrección necesaria |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **REQ-A01** | Identidad institucional: *Rutas de América Latina*, eslogan *«Experiencias que inspiran»*, agencia simulada, autoras y docente exactos | `Trabajo_Final...docx` | Portada y Sec. 1 | Requisito académico | `/`, `/sala/centro-sit`, `/sala/pasaporte`, `/creditos` | `agency.json`, `SitCenterApp`, `PassportRoom`, `creditos.astro` | Datos exactos en `src/data/sit/agency.json` y bloque de créditos en `/creditos`. | **Cumple** | Ninguna (verificado). |
| **REQ-A02** | Propuesta de valor, público objetivo y canales de atención | `Trabajo_Final...docx` | Sec. 1–2 | Requisito académico | `/sala/centro-sit` (Marketing) | `SitMarketingModule.tsx` | Sección de propuesta de valor, público objetivo y 4 canales sin cuentas reales. | **Cumple** | Implementado en Fase 4. |
| **REQ-A03** | Paquete *México Mágico: Entre culturas y tradiciones* (5d/4n, COP 4.800.000, CDMX, Teotihuacán, Oaxaca, Chichén Itzá, Cancún opcional) | `Trabajo_Final...docx` | Sec. 2 | Requisito académico | `/sala/centro-sit` (Paquetes) | `packages.json`, `itineraries.json`, `SitPackagesModule.tsx` | Datos exactos y despliegue simultáneo con Perú sin espacios vacíos. | **Cumple** | Ninguna. |
| **REQ-A04** | Paquete *Perú Ancestral: Un viaje hacia la historia de los Incas* (5d/4n, COP 5.600.000, Lima, Cusco, Valle Sagrado, Ollantaytambo, Machu Picchu) | `Trabajo_Final...docx` | Sec. 2 | Requisito académico | `/sala/centro-sit` (Paquetes) | `packages.json`, `itineraries.json`, `SitPackagesModule.tsx` | Datos exactos, exclusiones propias y despliegue simultáneo. | **Cumple** | Ninguna. |
| **REQ-A05** | Inclusiones, exclusiones y condiciones académicas diferenciadas por paquete (vuelos internacionales excluidos) | `Trabajo_Final...docx` | Sec. 2 | Requisito académico | `/sala/centro-sit` (Paquetes / Cotizaciones) | `packages.json`, `SitPackagesModule.tsx`, `SitQuotationsModule.tsx` | Listas diferenciadas y advertencias académicas explícitas. | **Cumple** | Ninguna. |
| **REQ-A06** | Folletos comerciales descargables/ampliables | `Trabajo_Final...docx` | Material promocional | Requisito académico | `/sala/centro-sit` (Marketing) | `SitMarketingModule.tsx` | Visor, modal ampliable e impresión/PDF con datos oficiales; los folletos originales externos no estaban en el repositorio. | **Cumple parcialmente** | Adjuntar archivos originales si el equipo académico los entrega. |
| **REQ-A07** | Mapas interactivos y carácter ilustrativo | `Trabajo_Final...docx` | Sec. 2 (Mapas) | Requisito académico | `/sala/mexico`, `/sala/peru` | `MapLibre` en `DestinationRoom` | Mapas interactivos por destino con notas de logística ilustrativa. | **Cumple** | Ninguna. |
| **REQ-B01** | Gestión de clientes y pasajeros ficticios (12 iniciales `P-01`..`P-12`, sin PII) | `Trabajo_Final...docx` | Sec. 4–5 | Requisito académico | `/sala/centro-sit` (Pasajeros) | `customers.json`, `passengers.json`, `customerService.ts`, `SitPassengersModule.tsx` | 6 clientes y 12 pasajeros semilla vinculados a reservas, búsqueda y filtro. | **Cumple** | Ninguna. |
| **REQ-B02** | Simulador de cotizaciones (tarifa × pax, habitaciones = techo(pax/2), sin suplemento individual inicial) | `Trabajo_Final...docx` + Decisión Fase 0 | Sec. 4 | Requisito académico | `/sala/simulador`, `/sala/centro-sit` (Cotizaciones) | `quotationService.ts`, `SitQuotationsModule.tsx` | Cálculo dinámico en COP, salida base y salida demostrativa separada. | **Cumple** | Ninguna. |
| **REQ-B03** | Gestión de reservas (`R-001`..`R-006` semilla), estados, confirmación idempotente y cancelación con liberación de cupo | `Trabajo_Final...docx` | Sec. 4–5, Anexo A | Requisito académico | `/sala/centro-sit` (Reservas) | `reservationService.ts`, `SitReservationsModule.tsx` | CRUD completo validado con pruebas unitarias y E2E. | **Cumple** | Ninguna. |
| **REQ-B04** | Inventario y control de alojamiento (4 habitaciones dobles por destino, 6/8 ocupadas = 75 %, anti-sobreventa) | `Trabajo_Final...docx` | Sec. 5 | Requisito académico | `/sala/centro-sit` (Alojamiento) | `rooms.json`, `accommodationService.ts`, `SitAccommodationModule.tsx` | Estado calculado dinámicamente e inspector por habitación. | **Cumple** | Ninguna. |
| **REQ-B05** | Directorio de proveedores ficticios sin marcas reales | `Trabajo_Final...docx` + Decisión Fase 0 | Sec. 4 | Requisito académico | `/sala/centro-sit` (Proveedores) | `providers.json`, `SitProvidersModule.tsx` | 6 proveedores ficticios filtrables por país y categoría. | **Cumple** | Ninguna. |
| **REQ-B06** | Control operativo Anexo A (confirmación de proveedor y anticipo/pago simulado opcional sin pasarela) | `Trabajo_Final...docx` | Anexo A | Requisito académico | `/sala/centro-sit` (Reservas → Checklist) | `ReservationSchema`, `reservationService.ts`, `SitReservationsModule.tsx` | Selector de confirmación proveedor y registro opcional de anticipo simulado sin fabricar pagos en semilla. | **Cumple** | Implementado en Fase 4. |
| **REQ-B07** | Lista de verificación previa al viaje de 8 ítems (Anexo B) con progreso y persistencia local | `Trabajo_Final...docx` | Anexo B | Requisito académico | `/sala/centro-sit` (Reservas → Checklist) | `PreTripChecklistSchema`, `reservationService.ts`, `SitReservationsModule.tsx` | 8 ítems independientes con barra de progreso persistidos en `localStorage`. | **Cumple** | Implementado en Fase 4. |
| **REQ-B08** | Presupuesto y desglose exacto de 6 rubros de costo operativo por destino (COP 3.650.000 MX / COP 4.000.000 PE) | `Trabajo_Final...docx` | Sec. 3 | Requisito académico | `/sala/centro-sit` (Finanzas) | `operational-costs.json`, `packageService.ts`, `SitFinanceModule.tsx` | Sumas verificadas dinámicamente sin doble contabilización. | **Cumple** | Ninguna. |
| **REQ-B09** | Comprobantes imprimibles y reportes CSV/JSON (Anexos A y C) | `Trabajo_Final...docx` | Anexos A y C | Requisito académico | `/sala/centro-sit` (Reportes / Reservas) | `exportService.ts`, `SitReportsModule.tsx` | CSV UTF-8 BOM anti-fórmulas, respaldo JSON e impresión de comprobantes. | **Cumple** | Ninguna. |
| **REQ-C01** | Campaña oficial *«Dos destinos, miles de historias»*, objetivos y público objetivo | `Trabajo_Final...docx` | Sec. 7 | Requisito académico | `/sala/centro-sit` (Promoción y Marketing), `/sala/pasaporte` | `SitMarketingModule.tsx`, `PassportRoom.tsx` | Módulo dedicado con campaña completa y campaña en Sala de Cierre. | **Cumple** | Implementado en Fase 4. |
| **REQ-C02** | Canales (Instagram, Facebook, TikTok, WhatsApp Business) y calendario de 4 semanas (3 posts + 3 historias/sem.) | `Trabajo_Final...docx` | Sec. 7 | Requisito académico | `/sala/centro-sit` (Promoción y Marketing) | `SitMarketingModule.tsx` | 4 canales sin perfiles inventados y calendario detallado por semana. | **Cumple** | Implementado en Fase 4. |
| **REQ-C03** | Presupuesto promocional COP 470.000 (120k + 150k + 200k) separado del margen bruto de paquetes | `Trabajo_Final...docx` | Sec. 7 | Requisito académico | `/sala/centro-sit` (Promoción y Marketing) | `SitMarketingModule.tsx` | Gráfica y tabla de desglose; escenario informativo separado sin alterar margen bruto. | **Cumple** | Implementado en Fase 4. |
| **REQ-C04** | Indicadores de marketing sin inventar métricas de redes sociales ni atribuir reservas semilla | `Trabajo_Final...docx` | Sec. 7 | Requisito académico | `/sala/centro-sit` (Promoción y Marketing) | `SitMarketingModule.tsx` | Distingue «Sin datos» (redes) frente a operaciones nuevas del simulador (`origin !== 'SEED'`). | **Cumple** | Implementado en Fase 4. |
| **REQ-D01** | Formulario de satisfacción con las 6 preguntas exactas del estudio, escala 1–5 y opción **Sí / No / Tal vez** | `Trabajo_Final...docx` | Sec. 8 | Requisito académico | `/sala/centro-sit` (Encuestas), `/sala/pasaporte` | `RecommendationChoiceSchema`, `surveyService.ts`, `SitSurveysModule.tsx` | 6 preguntas fieles + valoración general; «Tal vez» no cuenta como «Sí». | **Cumple** | Corregido en Fase 4. |
| **REQ-D02** | 10 encuestas semilla exactas (`C-01`..`C-10`: 4,6/5 = 92 %, 100 % recomendación, sin inventar Q1–Q4) | `Trabajo_Final...docx` | Sec. 9 | Requisito académico | `/sala/centro-sit` (Encuestas / Resumen) | `surveys.json`, `surveyService.ts` | Cifras exactas calculadas dinámicamente; Q1–Q4 en `null` para semilla. | **Cumple** | Ninguna. |
| **REQ-D03** | Indicadores financieros y operativos semilla exactos (COP 62.4M / 45.9M / 16.5M / 26,44 % / 6 res. / 12 pax / 75 %) | `Trabajo_Final...docx` | Sec. 9 | Requisito académico | `/sala/dashboard`, `/sala/centro-sit` (Resumen / Finanzas) | `financialService.ts`, `indicatorsService.ts`, `SitDashboardModule.tsx` | Calculados dinámicamente; margen bruto diferenciado de utilidad neta. | **Cumple** | Ninguna. |
| **REQ-D04** | Interpretación de indicadores y propuestas de mejora / toma de decisiones | `Trabajo_Final...docx` | Sec. 9–11 | Requisito académico | `/sala/dashboard`, `/sala/centro-sit` (Resumen) | `SitDashboardModule.tsx` | Panel determinista de análisis operativo (disponibilidad, rentabilidad, calidad y comentarios). | **Cumple** | Implementado en Fase 4. |
| **REQ-D05** | Protección de datos, minimización, almacenamiento local y transparencia de `/admin` | `Trabajo_Final...docx` | Sec. 10 | Requisito académico | `/sala/centro-sit` (Configuración), `/admin` | `SitSettingsModule.tsx`, `storageService.ts` | Sección explícita de privacidad, datos ficticios y aviso de demostración sin autenticación real. | **Cumple** | Implementado en Fase 4. |
| **REQ-D06** | Fuentes turísticas originales (`peru.travel`, `visitmexico.com`) y registro de créditos/licencias | `Trabajo_Final...docx` | Sec. 15 | Requisito académico | `/creditos` | `src/pages/creditos.astro`, `docs/recursos/registro-recursos.csv` | Créditos académicos, fuentes oficiales y tabla viva de recursos verificados. | **Cumple** | Ampliado en Fase 4. |

### Resumen de cumplimiento académico (excluyendo propuestas visuales opcionales)

- **Total de requisitos académicos evaluados:** **26**
- **Cumple:** **25 / 26 (96,15 %)**
- **Cumple parcialmente:** **1 / 26 (3,85 %)** — `REQ-A06` (folletos comerciales originales no disponibles como archivos adjuntos en `docs/fuentes-originales/`; resuelto con fichas promocionales oficiales ampliables e imprimibles).
- **No cumple:** **0 / 26 (0 %)**

---

## 3. Matriz de propuestas inmersivas (`IMAGENES-LAURIS-AYUDA.docx`)

Estas propuestas pertenecen al documento creativo complementario y **no** son incumplimientos académicos; se documentan para planificar el siguiente sprint de inmersión y pulido final:

| Propuesta creativa | Estado actual | Observación para sprint de inmersión |
| --- | --- | --- |
| Planeta / Lobby principal + simulación de vuelo | **Sustituido por alternativa aprobada** | Planeta 3D WebGL interactivo + vuelo comercial B787 con videos WebM reales aprobados. |
| Video/audio ambiental y música regional por estación | **Cumple parcialmente** | Existe motor de audio; se puede enriquecer con pistas regionales verificadas. |
| Panorámicas 360° en las 10 estaciones | **Cumple parcialmente** | 16 panorámicas locales funcionales; pendiente **`COR-FINAL-001`** (áreas negras en panorámicas parciales). |
| Viaje ferroviario en Perú | **Cumple** | Simulación de tren panorámico Vistadome implementada. |
| Animaciones del SIT y gráficas interactivas | **Cumple** | Flujo interactivo de 7 nodos + simulación de 8 pasos + gráficas TravelTech. |
| Votación final México vs. Perú | **Cumple** | Implementada localmente en `/sala/pasaporte` sin votos iniciales fabricados. |
| Nubes, neblina, amanecer Machu Picchu, olas/playa | **Aplazado por decisión del usuario** | Evaluar mejoras atmosféricas ligeras en el sprint de inmersión. |
| Globo aerostático, banderas animadas, llamas animadas | **Aplazado por decisión del usuario** | Elementos decorativos opcionales (no prioritarios). |
| Mini trivia de Teotihuacán | **No aplica al alcance académico** | Propuesta creativa de gamificación no autorizada en esta fase. |
| Video 360° de Chichén Itzá | **Sustituido por alternativa aprobada** | Sustituido por panorámicas locales Photo Sphere Viewer verificadas y galería curada. |

---

## 4. Validación ejecutada en Fase 4

- `npm run test:unit`: **29/29 pruebas aprobadas** (incluyendo nuevas pruebas para recomendación `TAL_VEZ` y persistencia de Anexo A/B).
- `npm run typecheck` (`tsc --noEmit`): **0 errores**.
- `npm run check` (`astro check`): **0 errores, 0 advertencias**.
- `npm run build` (`output: "static"`): **20 páginas estáticas compiladas**.
- `npx playwright test tests/e2e/sit-center.spec.ts`: **1/1 prueba E2E aprobada** (incluyendo Promoción y Marketing, encuesta con «Tal vez» y Checklist Anexo B).
