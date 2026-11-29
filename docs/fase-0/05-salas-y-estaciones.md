# 05 — Salas, estaciones y motor de experiencias

> Fase 0 · Estado: borrador para revisión
> Los textos narrativos entre comillas provienen del guion conceptual de Copilot (ver [01-analisis-fuentes.md](01-analisis-fuentes.md) §3) y son **borradores pendientes de revisión editorial y factual**.

## 1. Mapa del recorrido

```mermaid
flowchart LR
  S1["Sala 1<br/>Terminal y planeta"] -->|México| S2["Sala 2<br/>México Mágico"]
  S1 -->|Perú| S3["Sala 3<br/>Perú Ancestral"]
  S2 --> S4["Sala 4<br/>Centro SIT"]
  S3 --> S4
  S2 -.->|volver al planeta| S1
  S3 -.->|volver al planeta| S1
  S4 --> S5["Sala 5<br/>Dashboard"]
  S5 --> S6["Sala 6<br/>Cotizaciones y reservas"]
  S6 --> S7["Sala 7<br/>Pasaporte, encuesta, voto y cierre"]
```

El visitante puede elegir cualquier país y continuar libremente. El pasaporte invita a completar ambos países antes del cierre, pero no lo exige. Un menú global permite saltar a cualquier sala.

## 2. Salas

### Sala 1 — Terminal turística virtual y planeta interactivo
- **Propósito**: es la bienvenida cinematográfica y la selección del destino.
- **Escena**: espacio con estrellas procedimentales, la Tierra en WebGL con atmósfera y una iluminación solar que deja ver el terminador día/noche. El título «RUTAS DE AMÉRICA LATINA — Experiencias que inspiran» se superpone a la escena.
- **Interacción**: rotación automática configurable y rotación manual. Los marcadores de México y Perú (y opcionalmente las 10 estaciones como puntos secundarios) muestran una ficha breve del paquete con duración y precio simulado. «Explorar México» y «Explorar Perú» inician el vuelo de la cámara.
- **Narración** (borrador): «Bienvenido viajero. Hoy no recorrerás un museo. Recorrerás dos de los destinos más increíbles de América Latina: México y Perú.»
- **Controles**: Omitir introducción, volumen/silencio, reducir movimiento, calidad gráfica y ayuda de teclado.
- **Sin WebGL**: mapa estático de América Latina en SVG con los mismos botones.

### Sala 2 — México Mágico: Entre culturas y tradiciones
Tiene 5 estaciones; Cancún se presenta como «Extensión opcional del paquete». Encabeza la sala una ficha del paquete (5 días/4 noches, COP 4.800.000, simulación).

### Sala 3 — Perú Ancestral: Un viaje hacia la historia de los Incas
Tiene 5 estaciones; Machu Picchu es el clímax del recorrido. Encabeza la sala una ficha del paquete (5 días/4 noches, COP 5.600.000, simulación) y el aviso del documento: «La visita a Machu Picchu debe organizarse según circuitos, horarios, cupos y transporte autorizados».

### Sala 4 — Centro de sistemas de información turísticos
- Diagrama animado del flujo **Cliente → Página web → Reserva → Base de datos → Proveedor/Hotel → Confirmación → Viaje**, que se puede recorrer paso a paso con teclado.
- Proceso de reserva en 8 pasos (del estudio), con un ejemplo vivo: se sigue una reserva semilla (R-001) por sus estados.
- Módulos del SIT: destinos, paquetes, cupos, clientes, reservas, costos, encuestas e indicadores.
- Herramientas del estudio (hoja de cálculo, procesador de texto, mensajería, redes, formulario, tablero) y su equivalente en la plataforma.
- Protección de datos personales (sección 10 del estudio).
- Campaña «Dos destinos, miles de historias»: ficha, plan de 4 semanas y presupuesto de COP 470.000, con la nota «sin resultados reportados».
- Metáfora de enlace (del guion, opcional): «Así como los incas diseñaban sistemas para organizar sus ciudades, hoy los sistemas de información organizan datos turísticos.»

### Sala 5 — Dashboard inteligente
- Tarjetas KPI: reservas, pasajeros, ocupación, ingresos, costos, margen bruto, satisfacción (4,6 y 92 %) y recomendación.
- Gráficos (Recharts): ingresos y costos por paquete, ocupación por salida, distribución de calificaciones y votos México/Perú.
- Selector de ámbito: «Datos académicos originales» o «Con simulaciones de visitantes».
- Fórmulas visibles («¿Cómo se calcula?») e interpretación del estudio.
- Rótulo: «Simulación académica — datos ficticios».

### Sala 6 — Simulador de cotizaciones y reservas («Planea tu viaje»)
1. Elegir paquete (México o Perú) y número de pasajeros.
2. Ver el cálculo: habitaciones requeridas, precio por persona, total, incluye/no incluye y disponibilidad.
3. «Generar cotización» crea una cotización simulada con código, imprimible con marca de agua.
4. «Generar reserva simulada» la convierte en reserva si hay cupo y actualiza el dashboard (ámbito «con simulaciones»). Si no hay cupo, informa que la salida está completa.
5. Aviso permanente: «No se procesan pagos ni se emiten reservas reales».

### Sala 7 — Pasaporte turístico, encuesta, votación y cierre
- Pasaporte con 10 sellos (diseño vectorial propio) y el progreso por país.
- Encuesta con el formulario del estudio. La pregunta de calificación general queda pendiente de decisión (I-6).
- Votación «¿México o Perú? Vota tu destino favorito», con resultados en vivo.
- Pantalla final sobre fondo negro elegante: «Los sistemas de información no solo almacenan datos. Transforman información en experiencias. Bienvenido a Rutas de América Latina.»
- Créditos del equipo académico y enlace a la página de fuentes y licencias.

## 3. Estaciones

Las coordenadas son **aproximadas y deben verificarse** contra Wikidata u OpenStreetMap en la Fase 4. Los datos de patrimonio de la UNESCO se citarán con su ficha oficial (whc.unesco.org) una vez verificados.

| # | Slug | Sala | Estación | Lat. aprox. | Lon. aprox. | Opcional | Guion conceptual (Copilot, borrador) | Ideas de medios (por conseguir) |
|---|---|---|---|---|---|---|---|---|
| 1 | `ciudad-de-mexico` | 2 | Ciudad de México | 19.4326 | −99.1332 | No | «Estás en el corazón de México. Una ciudad donde la historia azteca y la modernidad conviven en cada calle.» | Palacio de Bellas Artes, Zócalo, sonido urbano, video corto |
| 2 | `teotihuacan` | 2 | Teotihuacán | 19.6925 | −98.8435 | No | «Caminas por una de las ciudades más impresionantes de América. Frente a ti se alza la majestuosa Pirámide del Sol.» Trivia: «¿Cuál es la pirámide más famosa de Teotihuacán?» | Pirámide del Sol, panorámica, posible modelo 3D, globos aerostáticos (decorativo) |
| 3 | `oaxaca` | 2 | Oaxaca | 17.0606 | −96.7253 | No | «Sientes el aroma del chocolate artesanal y las tradiciones ancestrales de Oaxaca.» | Calles coloridas, artesanías, gastronomía, música tradicional |
| 4 | `chichen-itza` | 2 | Chichén Itzá | 20.6829 | −88.5686 | No | «Frente a ti aparece una de las maravillas del mundo. El legado de la civilización maya sigue vivo.» (precisar «New 7 Wonders») | El Castillo/Kukulkán, galería, video 360° solo si es auténtico |
| 5 | `cancun` | 2 | Cancún | 21.1619 | −86.8515 | **Sí** | «Después del recorrido cultural, llegas al paraíso caribeño.» Botón «Reservar viaje» que lleva a la Sala 6 | Playa, mar turquesa, sonido de olas |
| 6 | `lima` | 3 | Lima | −12.0453 | −77.0311 | No | «Bienvenido a Lima, la puerta de entrada al Perú ancestral.» | Centro histórico, Miraflores, acantilados, mar, gastronomía |
| 7 | `cusco` | 3 | Cusco | −13.5167 | −71.9787 | No | «Te encuentras en la antigua capital del Imperio Inca.» | Plaza de Armas, muros incas, llamas (decorativo) |
| 8 | `valle-sagrado` | 3 | Valle Sagrado | −13.33 | −72.08 | No | «Un lugar donde la naturaleza y la historia se unen.» Efecto: neblina suave | Montañas, río Urubamba, terrazas |
| 9 | `ollantaytambo` | 3 | Ollantaytambo | −13.2580 | −72.2630 | No | «Una obra maestra de ingeniería creada hace siglos.» | Terrazas, sitio arqueológico, posible modelo 3D |
| 10 | `machu-picchu` | 3 | Machu Picchu | −13.1631 | −72.5450 | No | «No estamos viendo una imagen…» (**texto incompleto en la fuente**) | Vista completa, niebla, amanecer, viento, música andina; panorámica y modelo 3D si existen con licencia |

> [!NOTE]
> El Valle Sagrado es una región, no un punto. Su coordenada representa un punto central aproximado, que se ajustará al recurso visual elegido (por ejemplo, Pisac o Urubamba).

## 4. Motor de experiencias: esquema de estación

Cada estación es un archivo `src/content/stations/<slug>.json` validado con Zod. Esquema preliminar (TypeScript):

```ts
type LicenseStatus = 'VERIFICADO' | 'PENDIENTE' | 'RECHAZADO';
type Integration = 'LOCAL' | 'EMBED' | 'CDN';

interface MediaRef {            // referencia a una entrada del registro de recursos
  resourceId: string;           // p. ej. "mx-teo-pano-01" → media-registry.json
  alt: string;                  // texto alternativo obligatorio
  caption?: string;
  isReconstruction?: boolean;   // true ⇒ se rotula «Recreación/ilustración»
}

interface Hotspot {
  id: string;
  target: 'panorama' | 'model';
  position: { yaw: number; pitch: number } | { x: number; y: number; z: number };
  title: string;
  body: string;
  sourceIds?: string[];
}

interface Trivia {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
  sourceIds: string[];          // obligatoria: no hay trivia sin fuente
}

interface Station {
  id: string;                   // slug único
  country: 'MX' | 'PE';
  room: 'mexico' | 'peru';
  order: number;
  optional: boolean;
  name: string;
  subtitle?: string;
  coordinates: { lat: number; lon: number; verified: boolean; sourceId?: string };
  description: string;
  narration: { text: string; audio?: MediaRef; voice: 'EQUIPO' | 'SINTETICA' | 'NINGUNA' };
  hero: MediaRef;               // imagen principal (obligatoria, con alternativa)
  photos: MediaRef[];
  videos: MediaRef[];
  panoramas: (MediaRef & { projection: 'equirectangular' | 'cubemap'; verifiedAs360: true })[];
  models: (MediaRef & { kind: 'glb' | 'sketchfab'; poster: MediaRef })[];
  ambientSound?: MediaRef;
  hotspots: Hotspot[];
  facts: { text: string; sourceIds: string[] }[];
  trivia: Trivia[];
  stamp: { id: string; label: string; artwork: MediaRef; rule: 'VISIT' | 'VISIT_AND_TRIVIA' };
  navigation: { prev?: string; next?: string };
  sources: string[];            // fuentes documentales (resourceId de tipo 'documento')
  contentStatus: 'BORRADOR' | 'REVISADO' | 'PUBLICADO';
}
```

**Reglas del motor**

1. `panoramas[].verifiedAs360` debe ser `true` y la entrada del registro, de tipo `panorama-360`. El build falla si una foto plana se declara como panorámica.
2. Un recurso con `licenseStatus ≠ VERIFICADO` **no se muestra** en producción. En desarrollo se muestra rotulado «PENDIENTE DE LICENCIA».
3. Las estaciones se cargan con `import()` dinámico y solo una a la vez. Al salir se ejecuta `dispose()` sobre la escena, el visor y el audio.
4. Cada módulo de medios (galería, panorámica, modelo, video, audio) es un componente independiente que se renderiza solo si la estación tiene datos para él.
5. La navegación anterior/siguiente se deriva de `order`. Cancún se puede omitir sin romper la secuencia.
