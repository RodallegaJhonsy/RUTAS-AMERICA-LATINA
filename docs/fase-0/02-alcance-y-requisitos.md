# 02 — Alcance funcional y requisitos

> Fase 0 · Estado: borrador para revisión

## 1. Propósito

Construir una plataforma web inmersiva que simule la operación de la agencia académica **Rutas de América Latina**. La plataforma combina:

- un **recorrido virtual cinematográfico** por México y Perú: planeta 3D, estaciones con fotografía real, panorámicas 360° auténticas, modelos 3D, narración y sonido;
- un **sistema de información turístico (SIT) funcional y simulado**: paquetes, cupos, cotizaciones, reservas, encuestas, votaciones e indicadores calculados dinámicamente.

Toda operación comercial se presenta como **simulación académica**. No hay pagos reales ni reservas reales.

## 2. Alcance

### 2.1 Dentro del alcance

| Área | Incluye |
|---|---|
| Experiencia inicial (Sala 1) | Escenario espacial, planeta WebGL con texturas reales, atmósfera, rotación automática configurable y manual, marcadores de México y Perú, acercamiento animado, opción de omitir la introducción, alternativa sin WebGL. |
| Recorrido (Salas 2 y 3) | 10 estaciones: 5 en México (Cancún opcional) y 5 en Perú, sobre un **motor de estaciones reutilizable**. |
| SIT (Salas 4, 5 y 6) | Centro explicativo del SIT, dashboard dinámico, simulador de cotizaciones y reservas con control de cupos. |
| Cierre (Sala 7) | Pasaporte con sellos, encuesta de satisfacción, votación México/Perú y mensaje final. |
| Administración | Panel local de demostración: consultar y gestionar reservas, cupos, encuestas y votos, y restablecer los datos semilla. |
| Créditos y licencias | Página pública con la atribución de todos los recursos, generada desde el registro de recursos. |
| Configuración | Volumen y silencio, reducción de movimiento, calidad gráfica, subtítulos y transcripciones. |
| Modo demostración local | Ejecución local sin internet con los recursos que puedan almacenarse legalmente. |

### 2.2 Fuera del alcance

- Pagos reales, pasarelas de pago, facturación o emisión de documentos de viaje.
- Integración con proveedores reales (GDS, hoteles, aerolíneas).
- Cuentas de usuario con datos personales reales. Los visitantes son anónimos.
- Autenticación de nivel productivo para el panel administrativo. Se usa un PIN de demostración, documentado como **no seguro**.
- Publicación de resultados de la campaña de marketing, porque no existen datos reales.
- Aplicaciones móviles nativas, realidad virtual con visor (WebXR) y multilenguaje. Estos se dejan como posibles ampliaciones.

## 3. Actores

| Actor | Descripción |
|---|---|
| Visitante | Persona que recorre la experiencia (docente, compañeros, público). Es anónima y se identifica con un ID aleatorio local. |
| Presentador | Integrante del equipo que conduce la exposición. Puede usar atajos de navegación entre salas. |
| Administrador de demostración | Gestiona los datos simulados desde el panel con PIN. |

## 4. Requisitos funcionales

Prioridad: **M** = obligatorio, **S** = deseable, **C** = opcional.

### 4.1 Experiencia y navegación

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | Mostrar una introducción cinematográfica con un escenario espacial y el planeta Tierra renderizado en WebGL (no video ni imagen plana). | M |
| RF-02 | Aplicar una textura terrestre realista, iluminación solar, atmósfera y, opcionalmente, nubes y luces nocturnas. | M |
| RF-03 | Rotar el planeta automáticamente, con velocidad configurable y opción de pausa. | M |
| RF-04 | Permitir la rotación manual con ratón, táctil y teclado, y el zoom dentro de límites. | M |
| RF-05 | Mostrar marcadores interactivos de México y Perú que sean accesibles por teclado y lector de pantalla. | M |
| RF-06 | Animar el acercamiento de la cámara al país seleccionado y la transición a su sala. | M |
| RF-07 | Ofrecer la opción «Omitir introducción» visible desde el primer segundo y recordar la preferencia. | M |
| RF-08 | Ofrecer navegación global entre las 7 salas (menú discreto, mapa de recorrido y enlaces directos con URL). | M |
| RF-09 | Navegar entre estaciones (anterior/siguiente, índice de estaciones y volver al planeta). | M |
| RF-10 | Mostrar una alternativa visual y funcional cuando WebGL no está disponible o falla. | M |
| RF-11 | Ofrecer un modo presentador con atajos de teclado para saltar entre salas. | S |

### 4.2 Motor de estaciones

| ID | Requisito | Prioridad |
|---|---|---|
| RF-20 | Definir cada estación como un registro de contenido validado por esquema: ID, país, coordenadas, nombre, descripción, narración, medios, puntos interactivos, datos curiosos, trivias, sello, navegación y fuentes. | M |
| RF-21 | Mostrar fotografías reales en galería con pie de foto y crédito. | M |
| RF-22 | Mostrar panorámicas 360° **solo** si el recurso es una panorámica auténtica (equirectangular o cubemap verificada). | M |
| RF-23 | Mostrar modelos GLB/glTF locales con controles de órbita, carga diferida y alternativa visual. | S |
| RF-24 | Insertar modelos Sketchfab mediante el Viewer API cuando la inserción esté permitida, con alternativa sin conexión. | S |
| RF-25 | Insertar videos, locales o de plataformas que permitan la inserción, con subtítulos cuando estén disponibles. | S |
| RF-26 | Reproducir sonido ambiental por estación con fundido de entrada y salida. | S |
| RF-27 | Reproducir la narración turística con transcripción visible. | M |
| RF-28 | Mostrar puntos interactivos (hotspots) sobre la panorámica o el modelo, con información. | S |
| RF-29 | Mostrar datos curiosos verificados, cada uno con su fuente. | M |
| RF-30 | Ofrecer trivias por estación con retroalimentación inmediata. | M |
| RF-31 | Otorgar un sello digital al completar la estación según una regla configurable (por ejemplo, visitarla y responder la trivia). | M |
| RF-32 | Mostrar la ficha de fuentes y licencias de cada recurso de la estación. | M |
| RF-33 | Rotular explícitamente cualquier recreación o ilustración como tal. | M |

### 4.3 Sistema de información turístico

| ID | Requisito | Prioridad |
|---|---|---|
| RF-40 | Gestionar destinos y países. | M |
| RF-41 | Gestionar paquetes: duración, inclusiones, exclusiones, precio por persona y desglose de costos por concepto. | M |
| RF-42 | Gestionar salidas y su inventario de habitaciones (cupos) por paquete. | M |
| RF-43 | Gestionar proveedores simulados por tipo (hotel, transporte, guía, operador), rotulados como ficticios. | S |
| RF-44 | Gestionar clientes y pasajeros ficticios identificados por código, sin datos personales reales. | M |
| RF-45 | Generar cotizaciones simuladas: paquete, pasajeros, habitaciones requeridas, desglose y total. | M |
| RF-46 | Validar la disponibilidad de habitaciones antes de convertir una cotización en reserva. | M |
| RF-47 | Registrar reservas simuladas con los estados del Anexo A: Consulta, Cotización enviada, Pendiente, Confirmada y Cancelada. | M |
| RF-48 | Calcular dinámicamente desde los datos: reservas, pasajeros, habitaciones ocupadas y disponibles, ocupación, ingresos, costos, margen bruto, satisfacción promedio y porcentual, y recomendación. | M |
| RF-49 | Mostrar indicadores por paquete y totales, con gráficos animados respetuosos de la reducción de movimiento. | M |
| RF-50 | Permitir alternar el dashboard entre «Datos académicos originales» y «Datos originales + simulaciones de visitantes». | S |
| RF-51 | Registrar encuestas de satisfacción con el formulario del estudio. | M |
| RF-52 | Registrar votaciones México/Perú (un voto por visitante) y mostrar resultados. | M |
| RF-53 | Registrar el progreso del visitante: estaciones visitadas, trivias y sellos. | M |
| RF-54 | Restablecer la base de datos a la semilla académica desde el panel o por comando. | M |
| RF-55 | Exportar o imprimir la cotización simulada con la marca de agua «SIMULACIÓN ACADÉMICA». | S |
| RF-56 | Explicar en la Sala 4 el flujo del SIT: cliente → web → reserva → base de datos → proveedor → confirmación → viaje, además del proceso de reserva en 8 pasos y la protección de datos. | M |

### 4.4 Cierre y gamificación

| ID | Requisito | Prioridad |
|---|---|---|
| RF-60 | Pasaporte turístico con 10 espacios de sello, de los cuales Cancún es opcional. | M |
| RF-61 | Certificado o resumen final del recorrido, imprimible. | C |
| RF-62 | Mensaje de cierre y créditos del equipo académico. | M |

## 5. Requisitos no funcionales

| ID | Categoría | Requisito | Métrica o criterio |
|---|---|---|---|
| RNF-01 | Rendimiento | Funcionar en equipos con gráficos integrados y 4–8 GB de RAM. | ≥ 30 FPS en Sala 1 con calidad «Media» en GPU integrada de referencia (Intel UHD 620 o similar). |
| RNF-02 | Rendimiento | Carga inicial ligera. | JS inicial ≤ 350 KB gzip (sin el chunk 3D diferido). Sala 1 interactiva ≤ 5 s en conexión 4G simulada. |
| RNF-03 | Rendimiento | Carga diferida por estación. | Solo se cargan los medios de la estación activa (y, opcionalmente, la miniatura de la siguiente). |
| RNF-04 | Memoria | Liberar recursos al cambiar de estación. | Geometrías, texturas, visores PSV, iframes y audio liberados. El heap no crece de forma sostenida tras recorrer las 10 estaciones. |
| RNF-05 | Calidad gráfica | Tres niveles: Bajo, Medio y Alto, con detección automática y selección manual. | Sin errores en ninguno de los tres niveles. |
| RNF-06 | Compatibilidad | Navegadores: últimas 2 versiones de Chrome, Edge, Firefox y Safari. | Pruebas E2E en Chromium, Firefox y WebKit. |
| RNF-07 | Adaptabilidad | De 360 px a 2560 px de ancho, en orientación vertical y horizontal. | Capturas de verificación en 3 tamaños por sala. |
| RNF-08 | Accesibilidad | Objetivo WCAG 2.2 AA. | Navegación completa por teclado, foco visible, contraste ≥ 4.5:1, `prefers-reduced-motion`, textos alternativos, transcripciones, axe sin violaciones críticas. |
| RNF-09 | Audio | No reproducir audio sin interacción previa del usuario. | Control global de volumen y silencio persistente. |
| RNF-10 | Legalidad | Cada recurso con registro de licencia verificado. | 0 recursos sin entrada en el registro. La página de créditos se genera automáticamente. |
| RNF-11 | Veracidad | Rotular las simulaciones y no presentar recreaciones como registros auténticos. | Banda o etiqueta «Simulación académica» en Salas 4–7 y en cotizaciones. |
| RNF-12 | Privacidad | No recolectar datos personales reales. | Visitante anónimo (UUID). Sin campos de nombre, documento ni teléfono. |
| RNF-13 | Sin conexión | Modo demostración local sin internet. | Con `OFFLINE_MODE` activo, la app funciona completa salvo los embebidos externos, que muestran su alternativa. |
| RNF-14 | Mantenibilidad | TypeScript estricto, linting, estructura por capas, contenido separado del código. | `astro check` y lint sin errores. |
| RNF-15 | Calidad | Pruebas automatizadas. | Unitarias del cálculo de indicadores con los valores originales y E2E de los flujos principales. |
| RNF-16 | Observabilidad | Errores controlados. | Sin errores no manejados en la consola en los flujos probados. |
| RNF-17 | Trazabilidad | Control de versiones por fases. | Un commit descriptivo por fase validada. |
| RNF-18 | Idioma | Interfaz en español (es-CO). | Formato de moneda `COP 4.800.000` y separador decimal coma (`4,6`). |
