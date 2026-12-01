# AGENTS.md — Reglas persistentes del proyecto

Este documento define las reglas obligatorias para cualquier agente o desarrollador que trabaje en **Rutas de América Latina — Immersive Experience**.

## 1. Integridad de fuentes y veracidad

- **Nunca modificar** los archivos dentro de `docs/fuentes-originales/`. Son la referencia académica inmutable.
- **No inventar contenido ni datos**: si un documento está incompleto o un dato falta, reportarlo y documentarlo; nunca fabricar enlaces, licencias, cifras, resultados de campaña ni textos atribuidos al estudio original.
- **Simulación académica explícita**: toda cotización, reserva, tarifa, proveedor, encuesta y tablero debe identificarse como simulación académica. Nunca procesar pagos reales ni emitir reservas reales.
- **Protección de datos**: no solicitar, almacenar ni publicar datos personales reales (nombres reales, documentos de identidad, teléfonos, direcciones, correos o datos financieros). Los visitantes son anónimos (UUID local) y los registros de ejemplo usan códigos ficticios.

## 2. Reglas de contenido multimedia y licencias

- **Cero recursos de procedencia desconocida**: todo recurso (imagen, panorámica, modelo 3D, video, audio, textura, tipografía o documento citado) debe figurar en `docs/recursos/registro-recursos.csv` con autor, URL original, licencia, método de integración, condiciones de atribución, estado de verificación y disponibilidad offline.
- **Verificación obligatoria**: en producción solo se muestran recursos con estado `VERIFICADO`.
- **No descargar sin autorización**: nunca descargar modelos 3D (p. ej. de Sketchfab) cuya descarga no esté explícitamente habilitada con licencia compatible.
- **Autenticidad visual**:
  - Nunca presentar fotografías convencionales como si fueran panorámicas 360° reales. Toda panorámica debe tener proyección equirectangular/cubemap verificada y `verifiedAs360: true`.
  - Nunca presentar reconstrucciones generadas artificialmente o ilustraciones como registros fotográficos auténticos de los lugares; siempre rotularlas explícitamente.

## 3. Reglas de arquitectura y datos

- **Datos académicos semilla exactos**: la semilla inicial debe producir dinámicamente:
  - México (5 días / 4 noches): precio COP 4.800.000, costo COP 3.650.000, 6 viajeros (3 reservas de 2 pax, 3 habitaciones dobles de 4).
  - Perú (5 días / 4 noches): precio COP 5.600.000, costo COP 4.000.000, 6 viajeros (3 reservas de 2 pax, 3 habitaciones dobles de 4).
  - Indicadores semilla: 6 reservas, 12 pasajeros, 6/8 habitaciones (75 %), ingresos COP 62.400.000, costos COP 45.900.000, margen bruto COP 16.500.000, satisfacción 4,6/5 (92 %), recomendación 100 %.
- **Indicadores siempre calculados**: nunca hardcodear KPIs; calcularlos dinámicamente desde el estado del SIT (semilla JSON + persistencia local) a través de los servicios de dominio.
- **Separación de origen**: etiquetar los registros operativos con `origin` (`SEED`, `VISITOR`, `ADMIN`) para preservar la vista original del estudio.
- **Arquitectura estática (Vercel Hobby)**: la aplicación compila como sitio estático (`output: 'static'`) sin base de datos externa ni servidor Node permanente. El SIT utiliza archivos JSON semilla inmutables (`src/data/sit/`), validación con Zod, servicios de dominio en cliente (`src/services/sit/`), tienda Zustand (`src/stores/sitStore.ts`) y persistencia en `localStorage` bajo el espacio de nombres exclusivo `rutas-america-latina:sit:v1`.
- **Versiones fijadas**: respetar las restricciones de compatibilidad documentadas en `docs/fase-0/03-arquitectura.md` (en especial `three ~0.185.1`, `typescript ~6.0.3`, `react <19.4`, `zod 4.x`) y evitar duplicar `three`. No instalar Prisma, SQLite ni bases de datos externas.

## 4. Diseño, accesibilidad y rendimiento

- **Principio visual obligatorio (experiencias públicas vs. administrativas)**:
  - Las experiencias públicas (planeta Tierra, México Mágico, Perú Ancestral, sus diez estaciones y el recorrido del visitante) deben priorizar inmersión, interacción, narrativa visual, exploración, animaciones con propósito, información progresiva, escenarios a pantalla completa y calidad artística (orientación 80 % experiencia visual / 20 % interfaz contextual).
  - Las interfaces administrativas pueden emplear tablas, formularios, tarjetas, gráficos e indicadores. **Nunca aplicar estética administrativa a las experiencias turísticas.**
  - Mantener esta coherencia en el futuro Centro SIT, dashboard, simulador y sala de cierre, adaptándola a la naturaleza de cada módulo.
- **Estándar cinematográfico y sobrio**: priorizar escenarios a pantalla completa, tipografía legible autoalojada, interfaces discretas durante la exploración e iconografía vectorial profesional (`lucide-react`). **Nunca usar emojis como sustitutos de iconos de interfaz.**
- **Información comercial bajo demanda**: los costos internos de operación son exclusivos de los módulos administrativos; los detalles del paquete turístico se presentan en paneles secundarios bajo demanda sin contaminar el escenario.
- **Accesibilidad**: navegación completa por teclado, foco visible, contraste ≥ 4.5:1, control global de volumen/silencio sin reproducción automática, transcripciones para narraciones y soporte a `prefers-reduced-motion`.
- **Rendimiento y memoria**:
  - Nunca cargar simultáneamente los recursos multimedia de las 10 estaciones.
  - Al cambiar de sala o estación, liberar siempre recursos WebGL (`dispose()`), instancias de Photo Sphere Viewer (`destroy()`), iframes y audio.
  - Mantener 3 perfiles de calidad gráfica (Bajo, Medio, Alto), detección de WebGL con alternativa funcional (`/sin-webgl`) y soporte al modo demostración local sin internet (`PUBLIC_OFFLINE_MODE=true`).

## 5. Metodología de trabajo por fases

- Trabajar estrictamente fase por fase según `docs/fase-0/09-plan-implementacion.md`.
- **No declarar funcional** ninguna característica que no haya sido implementada y probada.
- Antes de cerrar cada fase (desde la Fase 1):
  1. Ejecutar pruebas unitarias y E2E pertinentes.
  2. Comprobar que no haya errores de compilación ni tipado (`check` y `build`).
  3. Inspeccionar la consola del navegador (sin errores no manejados).
  4. Probar los flujos de navegación (ratón, teclado y móvil).
  5. Comprobar visualmente la interfaz en móvil, tableta y escritorio.
  6. Documentar resultados y limitaciones en `docs/fases/fase-N.md`.
  7. Crear un commit descriptivo en Git una vez validada la fase.
