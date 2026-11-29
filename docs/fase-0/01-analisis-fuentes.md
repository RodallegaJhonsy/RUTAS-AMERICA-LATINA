# 01 — Análisis de las fuentes originales

> Fase 0 · Rutas de América Latina — Immersive Experience
> Fecha de análisis: 2026-11-28 · Estado: borrador para revisión

## 1. Inventario del directorio de trabajo

| Ruta | Tipo | Tamaño | Observación |
|---|---|---|---|
| `.git/` | Repositorio Git | — | Rama `main`, sin commits previos. |
| `docs/fuentes-originales/Trabajo_Final_Sistemas_Informacion_Turisticos_lauri.docx` | Word | 140 520 B | Documento académico principal. Procesado correctamente. |
| `docs/fuentes-originales/IMAGENES-LAURIS-AYUDA.docx` | Word | 1 360 543 B | Contiene solo 21 imágenes (capturas de pantalla), sin texto. Procesado correctamente. |
| `docs/-/` | Carpeta vacía | — | Carpeta vacía verificada y eliminada según aprobación de Fase 0. |

Ambos `.docx` se leyeron extrayendo su XML interno (texto, tablas, imágenes, encabezados y pies). **Los originales no se modificaron**: las copias de trabajo se hicieron fuera del repositorio.

## 2. Documento principal: «Trabajo Final — Sistemas de Información Turísticos»

### 2.1 Metadatos

- Título: *Diseño, operación, promoción y análisis de una agencia turística — RUTAS DE AMÉRICA LATINA — "Experiencias que inspiran"*.
- Autoras: Lauri Yiceth Garcés Angulo, Rita Michel Sabanero Mina, Anyi Lusero Díaz, Nicol Fernanda Montaño Huertado.
- Programa: Gestión Hotelera y Turística. Asignatura: Sistema de Información Turístico. Docente: Engelberto Solís Caicedo.
- Universidad del Pacífico, Buenaventura, 2026.
- Nota de lectura explícita: **precios, reservas, clientes, cupos, costos y encuestas son datos ficticios** para una práctica académica.

### 2.2 Datos extraídos (fuente de verdad para la semilla de la base de datos)

**Identidad de la agencia**

| Elemento | Valor |
|---|---|
| Nombre comercial | Rutas de América Latina |
| Eslogan | Experiencias que inspiran |
| Tipo | Agencia operadora turística simulada |
| Mercado objetivo | Viajeros nacionales interesados en destinos culturales de América Latina |
| Destinos | México y Perú |
| Propuesta de valor | Paquetes organizados, acompañamiento, información clara y experiencias culturales |
| Canales | WhatsApp Business, correo electrónico, redes sociales, atención presencial |

**Paquetes**

| Campo | México Mágico: Entre culturas y tradiciones | Perú Ancestral: Un viaje hacia la historia de los Incas |
|---|---|---|
| Duración | 5 días / 4 noches | 5 días / 4 noches |
| Destino base | Ciudad de México y recorrido cultural con extensión hacia Oaxaca y la península de Yucatán, sujeto a logística | Lima y región de Cusco |
| Atractivos | Centro histórico de CDMX, Teotihuacán, Oaxaca, Chichén Itzá; Cancún como cierre recreativo **opcional** | Centro histórico de Lima, Cusco, Valle Sagrado, Ollantaytambo, Machu Picchu |
| Actividades | Recorridos guiados, interpretación cultural, degustación gastronómica, tiempo libre organizado | Recorrido cultural, visita guiada, observación de paisajes andinos, experiencia gastronómica |
| Incluye | 4 noches de alojamiento, desayunos, traslados internos programados, guía en actividades señaladas, asistencia | 4 noches de alojamiento, desayunos, traslados terrestres programados, coordinación de visita, asistencia |
| No incluye | Tiquetes internacionales, gastos personales, alimentación no indicada, propinas, actividades opcionales | Tiquetes internacionales, gastos personales, alimentación no indicada, propinas, servicios opcionales |
| Precio simulado | COP 4.800.000 por persona | COP 5.600.000 por persona |

**Presupuesto por persona (COP)**

| Concepto | México | Perú |
|---|---:|---:|
| Alojamiento (4 noches) | 1.200.000 | 1.300.000 |
| Transporte interno | 850.000 | 900.000 |
| Alimentación incluida | 400.000 | 450.000 |
| Guía y actividades | 550.000 | 650.000 |
| Entradas y coordinación | 350.000 | 400.000 |
| Asistencia y operación | 300.000 | 300.000 |
| **Costo estimado** | **3.650.000** | **4.000.000** |
| Precio de venta | 4.800.000 | 5.600.000 |
| Margen bruto por persona | 1.150.000 | 1.600.000 |

Verificación aritmética realizada: los conceptos suman exactamente 3.650.000 y 4.000.000. El costo por persona puede **calcularse** a partir del desglose, no guardarse como constante.

**Reservas ficticias**: R-001 a R-006, cada una con 2 pasajeros y 1 habitación doble, estado «Confirmada en la simulación». R-001 a R-003 son de México y R-004 a R-006 de Perú.

**Habitaciones y cupos**: 4 habitaciones dobles disponibles por paquete (8 en total); 3 ocupadas por paquete (6 en total). Ocupación = habitaciones ocupadas ÷ habitaciones disponibles × 100 = 75 %. *Se cuentan habitaciones, no personas.*

**Encuesta de satisfacción (formulario propuesto)**

1. Información recibida antes del viaje (1–5).
2. Atención del personal (1–5).
3. Claridad sobre precio e inclusiones (1–5).
4. Organización del itinerario (1–5).
5. ¿Recomendaría la agencia? (Sí / No / Tal vez).
6. ¿Qué aspecto debemos mejorar? (abierta).

**Clientes de prueba**: C-01…C-10 con calificación general 5, 4, 5, 4, 5, 4, 5, 5, 4, 5 (suma 46) y recomendación «Sí» en los 10 casos.

**Indicadores (verificados aritméticamente)**

| Indicador | Fórmula | Resultado |
|---|---|---|
| Reservas | conteo de reservas confirmadas | 6 |
| Pasajeros | Σ pasajeros | 12 |
| Habitaciones ocupadas / disponibles | Σ asignaciones / Σ inventario | 6 / 8 |
| Ocupación | 6 ÷ 8 × 100 | 75 % |
| Ingresos | Σ (pasajeros × precio) = 6×4,8 M + 6×5,6 M | COP 62.400.000 |
| Costos | Σ (pasajeros × costo) = 6×3,65 M + 6×4,0 M | COP 45.900.000 |
| Margen bruto | ingresos − costos | COP 16.500.000 |
| Satisfacción promedio | 46 ÷ 10 | 4,6 / 5 |
| Satisfacción porcentual | 4,6 ÷ 5 × 100 | 92 % |
| Recomendación | 10 ÷ 10 × 100 | 100 % |

El documento aclara que el margen bruto **no** es utilidad neta.

**Marketing**: campaña «Dos destinos, miles de historias»; canales Instagram, Facebook, TikTok y WhatsApp Business; plan de 4 semanas; presupuesto simulado de COP 470.000 (diseño 120.000, video 150.000, pauta 200.000); indicadores de campaña: alcance, interacciones, consultas, cotizaciones enviadas y reservas generadas. **No se reportan resultados de campaña** (el documento indica que solo se reportarán tras ejecutarla). La plataforma no debe inventarlos.

**Proceso de reserva (8 pasos)**: solicitud → identificación de destino, fechas y pasajeros → verificación de disponibilidad con proveedores → cotización → aceptación y registro de pago o anticipo → confirmación con proveedores y asignación de habitación y cupo → envío de comprobante e itinerario → seguimiento.

**Anexo A — Formato de reserva**: código, fecha de solicitud, destino y paquete, fechas de salida y regreso, número de pasajeros, servicios, estado (*Consulta / Cotización enviada / Pendiente / Confirmada / Cancelada*), pago, proveedor, observaciones.

**Anexo B**: lista de verificación previa al viaje (8 ítems). **Anexo C**: registro resumido de indicadores.

**Protección de datos**: minimización, finalidad, acceso restringido, contraseñas, copias de seguridad, no publicar identificaciones, teléfonos, direcciones ni datos financieros.

**Fuentes citadas**: peru.travel (portal, Machu Picchu, Cusco) y visitmexico.com.

**Mapas esquemáticos** (2 imágenes PNG generadas para el documento): secuencias Ciudad de México → Teotihuacán → Oaxaca → Chichén Itzá → Cancún, y Lima → Cusco → Valle Sagrado → Ollantaytambo → Machu Picchu. Ambos indican que **no están a escala** y que el orden es ilustrativo.

### 2.3 Inconsistencias y vacíos detectados (no se completaron por suposición)

| # | Hallazgo | Impacto | Tratamiento propuesto |
|---|---|---|---|
| I-1 | La tabla de contenido lista «12. Guion para la exposición oral» y «13. Preguntas que puede realizar la docente», pero **esas secciones no existen** en el cuerpo. El cuerpo salta de «11. Conclusiones» a «12. Anexos» y a «15. Fuentes». | No hay guion oral para reutilizar en la narración. | **Resuelto**: trabajar con los documentos disponibles sin inventar el contenido faltante; elaborar el guion de exposición y posibles preguntas del docente al finalizar la aplicación. |
| I-2 | Una captura de pantalla menciona `Trabajo_Final_Sistemas_Informacion_Turisticos_COMPLETO.docx`, que **no está** en el repositorio (el entregado es `_lauri.docx`). | Puede existir una versión más completa. | **Resuelto**: se trabaja con los documentos disponibles actualmente. |
| I-3 | La sección 8 («Formulario de satisfacción») empieza con contenido de campaña duplicado de la sección 7. | Solo afecta la edición del documento. | Sin impacto técnico. |
| I-4 | No hay **fechas de salida** ni de reservas. | El modelo de cupos necesita salidas. | Las salidas semilla tendrán fechas nulas, marcadas como «Fecha por definir». No se inventan fechas. |
| I-5 | No se define cómo se cobra a **un pasajero solo** en habitación doble (suplemento individual). | El simulador ofrece 1 persona (según las capturas). | **Resuelto**: no aplicar suplemento individual inicialmente; registrar esta decisión como supuesto de la simulación académica y respetar siempre la capacidad real del inventario de habitaciones. |
| I-6 | Las 10 respuestas de encuesta solo tienen «calificación general» y «recomienda». **No hay** valores por pregunta (P1–P4) ni respuestas abiertas, y el formulario no incluye una pregunta de «calificación general». | La satisfacción debe calcularse con el mismo criterio para la semilla y para los visitantes. | **Resuelto**: agregar al formulario una pregunta explícita de satisfacción general (1–5) y mantener las encuestas semilla originales sin inventar P1–P4. |
| I-7 | No se relacionan los clientes C-01…C-10 con las reservas R-001…R-006 (10 encuestados frente a 12 pasajeros). | Sin relación verificable. | La encuesta semilla queda sin reserva asociada (campo opcional). |
| I-8 | Los proveedores no tienen nombres. | El módulo de proveedores necesita registros. | Se crean proveedores **genéricos y rotulados como ficticios** («Hotel simulado — CDMX», etc.), marcados como datos de demostración, sin usar marcas reales. |

## 3. Documento de imágenes: «IMAGENES-LAURIS-AYUDA»

### 3.1 Naturaleza del contenido

Contiene 21 capturas JPEG de 720 × 1600 px tomadas en un teléfono (hora visible entre 7:07 y 7:10) de una **conversación con Microsoft Copilot**. Copilot propone un «museo digital» por salas. **No son fotografías de destinos ni recursos multimedia utilizables**: son una referencia conceptual generada por IA.

> [!IMPORTANT]
> Este material se trata como **inspiración de guion**, no como fuente factual. Toda afirmación histórica o cultural que se derive de él debe verificarse antes de publicarse.

Las capturas están desordenadas dentro del documento. A continuación se reconstruye el orden lógico:

| Sala / Estación (según Copilot) | Fondo sugerido | Efectos y elementos | Texto o narración propuesta | Imagen |
|---|---|---|---|---|
| Sala 1 — Lobby principal | Avión volando sobre Latinoamérica, nubes en movimiento, luces | Música andina suave mezclada con mariachis | «Bienvenido viajero. Hoy no recorrerás un museo. Recorrerás dos de los destinos más increíbles de América Latina: México y Perú.» Botones «Explorar México» y «Explorar Perú» | 3, 1, 2 |
| Sala 2 · E1 Ciudad de México | Palacio de Bellas Artes, Zócalo iluminado | Sonido de ciudad; video corto, bandera animada, datos curiosos, botón Explorar | «Estás en el corazón de México. Una ciudad donde la historia azteca y la modernidad conviven en cada calle.» | 5, 4 |
| Sala 2 · E2 Teotihuacán | Pirámide del Sol, cielo azul, globo aerostático | Nubes, globos flotando; mini trivia «¿Cuál es la pirámide más famosa de Teotihuacán?» | «Caminas por una de las ciudades más impresionantes de América. Frente a ti se alza la majestuosa Pirámide del Sol.» | 4, 7 |
| Sala 2 · E3 Oaxaca | Calles coloridas, flores, artesanías | Música tradicional; gastronomía, cultura, artesanías | «Sientes el aroma del chocolate artesanal y las tradiciones ancestrales de Oaxaca.» | 6, 14 |
| Sala 2 · E4 Chichén Itzá | Pirámide de Kukulkán, luz dorada | Resplandor; video 360°, galería interactiva | «Frente a ti aparece una de las maravillas del mundo. El legado de la civilización maya sigue vivo.» | 14, 8 |
| Sala 2 · E5 Cancún | Mar turquesa, palmeras, sol | Sonido de olas; botón «Reservar viaje» | «Después del recorrido cultural, llegas al paraíso caribeño.» | 9, 10 |
| Sala 3 · E1 Lima | Costa del Pacífico, Miraflores, acantilados | Sonido de mar; gastronomía peruana, paisajes urbanos | «Bienvenido a Lima, la puerta de entrada al Perú ancestral.» | 10, 11 |
| Sala 3 · E2 Cusco | Plaza de Armas, arquitectura inca | Llamas animadas, montañas | «Te encuentras en la antigua capital del Imperio Inca.» | 12 |
| Sala 3 · E3 Valle Sagrado | Montañas verdes, río | Neblina suave | «Un lugar donde la naturaleza y la historia se unen.» | 13 |
| Sala 3 · E4 Ollantaytambo | Terrazas incas, ruinas | — | «Una obra maestra de ingeniería creada hace siglos.» y «Así como los incas diseñaban sistemas para organizar sus ciudades, hoy los sistemas de información organizan datos turísticos.» | 21 |
| Sala 3 · E5 Machu Picchu («la joya del museo») | Machu Picchu completo, niebla, llamas, amanecer | Viento suave, música andina | «No estamos viendo una imagen…» (**texto cortado en la captura**) | 15 |
| Sala 4 — Centro de SIT | — | Animación Cliente → Página web → Reserva → Base de datos → Hotel → Confirmación → Viaje; reservas, habitaciones, clientes, costos, indicadores | — | 16 |
| Sala 5 — Dashboard inteligente | — | Ingresos 62,4 M; costos 45,9 M; margen 16,5 M; ocupación 75 %; satisfacción 92 %; «todo con gráficos animados» | — | 17, 18 |
| Sala 6 — Experiencia interactiva | — | Mini simulador «Planea tu viaje»: México/Perú; 1, 2 o 4 personas; resultado automático por persona; botón «Generar reserva» | — | 18, 19 |
| Sala final | Pantalla negra elegante | Votación «¿México o Perú? Vota tu destino favorito» | «Los sistemas de información no solo almacenan datos. Transforman información en experiencias. Bienvenido a Rutas de América Latina.» | 20 |

### 3.2 Partes ilegibles o incompletas

- **Imagen 15**: el «texto gigante» de Machu Picchu está cortado después de «No estamos viendo una imagen.». El resto no se conoce y **no se completará por suposición**.
- **Imagen 3**: el inicio del mensaje de Copilot está cortado (solo se lee «…ormacion_Turisticos_COMPLETO.docx»).
- No hay capturas de la parte de la conversación anterior a la Sala 1.

### 3.3 Observaciones de rigor sobre el guion de Copilot

| Frase o idea | Observación |
|---|---|
| «Una de las maravillas del mundo» (Chichén Itzá) | Se refiere a la votación privada «New 7 Wonders» (2007), no a una designación oficial. Hay que redactarlo con precisión o atribuirlo. |
| «Historia azteca» (CDMX) | Conviene usar «mexica» o explicar el término. Debe verificarse. |
| «Video 360°» (Chichén Itzá) | Solo se usará si existe un video 360° auténtico con licencia o inserción permitida. No se simulará con una foto plana. |
| Globos aerostáticos (Teotihuacán), llamas animadas, bandera animada | Elementos decorativos. Si se recrean en 3D, se rotularán como ilustración o recreación, no como registro del lugar. |
| Emojis como iconos | Están prohibidos por los estándares de diseño. Se reemplazarán con iconografía vectorial profesional. |
| «Aquí impresionan a los ingenieros» | Es tono informal de Copilot y no forma parte del contenido. |

## 4. Conclusiones del análisis

1. Los datos académicos (paquetes, costos, reservas, habitaciones, encuestas e indicadores) están completos y son **aritméticamente coherentes**. Permiten calcular todos los indicadores dinámicamente.
2. La estructura de 7 salas solicitada en el enunciado coincide con la propuesta conceptual de las capturas. Las capturas aportan un guion narrativo preliminar por estación.
3. **No existen recursos multimedia reutilizables** en las fuentes, salvo los dos mapas esquemáticos del propio trabajo. Todo el material fotográfico, panorámico, 3D y sonoro está por conseguir y verificar (ver [06-inventario-recursos.md](06-inventario-recursos.md)).
4. Quedan preguntas abiertas (I-1, I-2, I-5, I-6) que requieren decisión del equipo.
