# 06 — Inventario preliminar de recursos multimedia

> Fase 0 · Estado: borrador para revisión
> Registro tabular: [../recursos/registro-recursos.csv](../recursos/registro-recursos.csv)

> [!IMPORTANT]
> En esta fase **no se ha descargado ni seleccionado ningún recurso multimedia**. Las fuentes originales no aportan fotografías, panorámicas, modelos ni audio utilizables (ver [01-analisis-fuentes.md](01-analisis-fuentes.md)). Todo lo que aparece abajo con estado `POR BUSCAR` es una **necesidad**, no un recurso identificado. No se registran URLs específicas hasta haberlas verificado individualmente.

## 1. Campos obligatorios del registro

| Campo | Descripción |
|---|---|
| `id` | Identificador estable (`mx-teo-foto-01`). |
| `nombre` | Título del recurso. |
| `tipo` | `foto`, `panorama-360`, `video`, `video-360`, `modelo-glb`, `modelo-sketchfab`, `audio-ambiente`, `audio-narracion`, `musica`, `textura`, `ilustracion`, `icono`, `fuente-tipografica`, `documento`, `software`. |
| `estacion` | Slug de la estación, o `global`. |
| `autor` | Autor o titular de derechos, tal como figura en el origen. |
| `url_original` | Página de origen del recurso (no la del archivo derivado). |
| `licencia` | Identificador exacto (`CC BY-SA 4.0`, `CC0 1.0`, `Dominio público (NASA)`, `Unsplash License`…). |
| `metodo_integracion` | `LOCAL` (archivo en `public/media`), `EMBED` (iframe o API del proveedor), `CDN` o `REFERENCIA` (fuente textual citada; no se integra contenido). |
| `condiciones_atribucion` | Texto exacto de la atribución requerida y la indicación de cambios. |
| `estado_verificacion` | `POR BUSCAR` → `CANDIDATO` → `VERIFICADO` / `RECHAZADO`. |
| `disponible_offline` | `SI` / `NO` (los embebidos son siempre `NO`). |
| `notas` | Fecha de verificación, quién verificó, restricciones (por ejemplo, NC o ND). |

**Criterios para marcar `VERIFICADO`**: se revisó la página de origen; la licencia permite el uso previsto (para `LOCAL`, permite redistribuir); el autor está identificado; la atribución está redactada; y, en panorámicas, se confirmó que la proyección es equirectangular 2:1 o cubemap auténtica.

**Licencias aceptables** (en orden de preferencia): Dominio público / CC0 → CC BY → CC BY-SA → licencias de plataforma que permiten este uso (Unsplash License, Pexels License) → inserción oficial (Sketchfab, YouTube) cuando el autor la habilita. **Se evitan** NC y ND salvo decisión explícita del equipo, ya que el uso es académico y no comercial. **Prohibido**: recursos sin licencia clara, imágenes de portales oficiales de turismo sin permiso expreso, y descargas de modelos con la descarga deshabilitada.

## 2. Plataformas candidatas (para buscar recursos, no recursos concretos)

| Plataforma | Tipo de recurso | Licencias habituales | Método | Observaciones |
|---|---|---|---|---|
| Wikimedia Commons (commons.wikimedia.org) | Fotos, panorámicas 360° equirectangulares, mapas, banderas | Dominio público, CC0, CC BY, CC BY-SA | LOCAL | Revisar archivo por archivo. Hay categorías específicas de panorámicas esféricas. |
| NASA Visible Earth / Blue Marble (visibleearth.nasa.gov) | Texturas terrestres diurnas, nocturnas y de nubes | Imágenes NASA generalmente sin copyright | LOCAL | Verificar las directrices de uso de medios de NASA y el crédito sugerido. |
| Sketchfab (sketchfab.com) | Modelos 3D | Variable por modelo | EMBED o LOCAL (solo si es descargable con CC) | La inserción requiere internet. No descargar modelos sin la opción de descarga habilitada. |
| Smithsonian Open Access / otros repositorios culturales | Modelos o fotos | CC0 en piezas marcadas | LOCAL | Puede no haber piezas de estos sitios. |
| Poly Haven (polyhaven.com) | HDRI, texturas | CC0 | LOCAL | Solo es útil para cielos genéricos o iluminación, **no** para representar los sitios. |
| Unsplash / Pexels | Fotografía | Licencias propias de la plataforma | LOCAL | Se permite el uso. Se registra el autor aunque no sea obligatorio. |
| Freesound (freesound.org) | Sonido ambiente | CC0, CC BY, CC BY-NC | LOCAL | Preferir CC0 o CC BY. |
| Pixabay / Free Music Archive / bibliotecas con CC BY | Música | Variable | LOCAL | Atención a los derechos de grabaciones de música tradicional. |
| YouTube (inserción) | Video, video 360° | Licencia estándar de YouTube (solo inserción) | EMBED | Solo si el autor permite la inserción. Requiere internet. |
| Google Maps Embed API (Street View) | Panorámicas 360° | Términos de Google Maps Platform | EMBED | Requiere clave de API y prohíbe almacenar imágenes. Opcional. |
| UNESCO WHC, peru.travel, visitmexico.com | Información factual | Derechos reservados | Solo como **referencia textual** citada | No reutilizar sus imágenes sin permiso. |
| Fontsource / Google Fonts | Tipografías | SIL OFL 1.1 | LOCAL | Autoalojadas. |
| Lucide | Iconos | ISC | LOCAL (paquete npm) | — |
| Producción propia del equipo | Narración grabada, sellos, ilustraciones UI | Titularidad del equipo | LOCAL | Requiere declarar la autoría en el registro. |

## 3. Necesidades por sala y estación

Cantidades **mínimas** para una experiencia completa. Las entradas con `*` son deseables, no obligatorias.

| Ámbito | Fotos | Panorámica 360° | Modelo 3D | Video | Ambiente | Narración | Otros |
|---|---:|---:|---:|---:|---:|---:|---|
| Global / Sala 1 | — | — | Tierra (procedimental + texturas) | — | 1 tema musical de bienvenida | 1 | Textura diurna (1K/2K/4K), nocturna*, nubes*, mapa especular o relieve* |
| Ciudad de México | 4 | 1* | — | 1* | ciudad | 1 | — |
| Teotihuacán | 4 | 1 | 1* (Pirámide del Sol) | — | viento/exterior | 1 | — |
| Oaxaca | 4 | 1* | — | — | música tradicional | 1 | — |
| Chichén Itzá | 4 | 1 | 1* (El Castillo) | 1* (360° auténtico) | exterior/aves | 1 | — |
| Cancún (opcional) | 3 | 1* | — | — | olas | 1 | — |
| Lima | 4 | 1* | — | — | mar | 1 | — |
| Cusco | 4 | 1 | — | — | plaza/ciudad | 1 | — |
| Valle Sagrado | 4 | 1* | — | — | río | 1 | — |
| Ollantaytambo | 4 | 1* | 1* | — | viento | 1 | — |
| Machu Picchu | 5 | 1 | 1* | — | viento + música andina | 1 | — |
| Sala 4 | — | — | — | — | — | 1* | Diagramas de flujo (producción propia, SVG) |
| Sala 7 | — | — | — | — | — | 1* | 10 sellos (producción propia, SVG); pasaporte (producción propia) |
| Créditos | — | — | — | — | — | — | Logotipo de la agencia (pendiente: ¿existe uno oficial?) |

**Totales mínimos**: unas 40 fotografías, 4 panorámicas obligatorias (Teotihuacán, Chichén Itzá, Cusco y Machu Picchu) más 6 deseables, 0–4 modelos 3D, 10 narraciones, 10–11 sonidos ambiente, 1–2 piezas musicales y 3–4 texturas terrestres.

## 4. Recursos ya existentes en las fuentes

| id | Recurso | Origen | Estado | Uso posible |
|---|---|---|---|---|
| `doc-mapa-mx` | Mapa esquemático «Ruta turística – México» (PNG) | Documento académico, imagen 1 | Autoría por confirmar (equipo académico) | Sala 2 o Sala 4 (referencia del estudio) |
| `doc-mapa-pe` | Mapa esquemático «Ruta turística – Perú» (PNG) | Documento académico, imagen 2 | Autoría por confirmar (equipo académico) | Sala 3 o Sala 4 |
| `doc-trabajo-final` | Documento académico | `docs/fuentes-originales/` | Fuente de datos | Semilla, textos y créditos |
| `doc-guion-copilot` | Capturas del guion conceptual (Copilot) | `docs/fuentes-originales/` | Referencia conceptual (texto generado por IA) | Borradores de narración, pendientes de revisión |

## 5. Software y licencias (se registran también en los créditos)

| Componente | Licencia |
|---|---|
| Astro, React, Three.js, React Three Fiber, drei, Photo Sphere Viewer, Recharts, Tailwind CSS, Zustand, Howler.js, Vitest | MIT |
| Prisma, Playwright | Apache-2.0 |
| GSAP | GSAP Standard «no-charge» License |
| Lucide | ISC |
| better-sqlite3 | MIT |
| Tipografías Fontsource (por definir) | SIL OFL 1.1 |

Las licencias de software se confirmarán leyendo el `LICENSE` de cada paquete al instalarlo, en la Fase 1.

## 6. Política de narración y voces

- **Preferida**: narración grabada por integrantes del equipo (titularidad propia), con transcripción.
- **Alternativa**: la Web Speech API del navegador, que no genera archivos y depende de las voces del sistema operativo. En ese caso se rotula «Voz sintética».
- Si se usa una voz generada por IA en archivo, se rotula explícitamente como tal en el registro y en la interfaz.
