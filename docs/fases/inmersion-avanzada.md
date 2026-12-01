# Informe del Sprint de Inmersión Avanzada, Simulación de Viaje y Pulido Cinematográfico

**Proyecto**: Rutas de América Latina — *Experiencias que inspiran* (Simulación académica, Universidad del Pacífico, 2026)  
**Alcance**: Exploración 3D avanzada, recorridos panorámicos 360° conectados, simulación aérea y ferroviaria, motor de efectos ambientales, audio multicanal/espacial, hotspots ampliados, modo fotográfico, perfiles de calidad y compatibilidad gratuita con **Vercel Hobby**.  
**Restricciones respetadas**: Sin Fase 2, sin bases de datos (sin Prisma/SQLite/PostgreSQL/Supabase), sin nueva gamificación, sin servicios de pago y preservando las correcciones del planeta Tierra 3D y la separación de las 4 modalidades.

---

## 1. Resumen de implementación y decisiones técnicas

| Área | Solución implementada | Justificación técnica |
|---|---|---|
| **Piloto 3D caminable en primera persona** | [WalkableMonumentScene.tsx](../../src/components/station/WalkableMonumentScene.tsx) (Three.js `0.185.1` + R3F) | Evita dependencias innecesarias; implementa altura humana (1,68 m), movimiento independiente de FPS (`WASD`/flechas + táctil), PointerLock + arrastre, interpolación de altura por terrazas, colisiones AABB, tecla `E`, `Esc`, reinicio y audio espacial. |
| **Simulación solar didáctica (Kukulcán)** | [KukulcanLightLab.tsx](../../src/components/station/KukulcanLightLab.tsx) (Three.js + control orbital nativo) | Permite deslizar la hora solar equinoccial (15:30–17:45) sobre una pirámide escalonada con sombras en tiempo real; rotulada explícitamente como simulación didáctica ilustrativa (INAH/UNESCO). |
| **Visores 3D fotogramétricos** | [SketchfabViewer.tsx](../../src/components/station/SketchfabViewer.tsx) con **Sketchfab Viewer API** (`1.12.1`) | Respeta restricciones de descarga de Sketchfab (cero scraping/evasión) y habilita controles reales: *Observar modelo*, *Explorar libremente* (cámara libre `WASD`), *Restablecer cámara* y *Pantalla completa*. |
| **Recorridos 360° conectados** | [PanoramaViewer.tsx](../../src/components/station/PanoramaViewer.tsx) + `@photo-sphere-viewer/virtual-tour-plugin@5.15.1` | Conecta nodos espacialmente coherentes con flechas 3D en el suelo, transiciones suaves, historial (*Punto anterior*), precarga controlada, minimapa discreto y `viewer.destroy()` garantizado. |
| **Simulación de vuelo desde el planeta** | [TerminalRoom.tsx](../../src/components/rooms/TerminalRoom.tsx) | Conserva el planeta 3D intacto y añade vista de ventana aérea con nubes en movimiento, arco de ruta, señal sonora y opción de omitir; reduce duración en visitas repetidas vía `sessionStorage`. |
| **Transiciones entre estaciones** | [StationTransitionOverlay.tsx](../../src/components/station/StationTransitionOverlay.tsx) + [DestinationRoom.tsx](../../src/components/rooms/DestinationRoom.tsx) | Transiciones breves y omitibles según el tipo de desplazamiento (`urban`, `road`, `flight`, `coastal`, `walk`, `train` hacia Machu Picchu), rotuladas como ambientación académica. |
| **Motor de efectos ambientales** | [AmbientEffectsLayer.tsx](../../src/components/station/AmbientEffectsLayer.tsx) | Configurable vía JSON (`ambientEffect`) para las 10 estaciones, adaptado a perfiles de calidad (`bajo`, `medio`, `alto`) y `prefers-reduced-motion`. |
| **Sistema de sonido avanzado** | [audioService.ts](../../src/experience/audioService.ts) | Canales separados (entorno, pad musical diferenciado MX/PE, efectos de interacción/transición, audio espacial estéreo y audioguía con *ducking* automático), 100 % offline y sin reproducción automática. |
| **Hotspots y Modo Fotográfico** | [StationExperienceEngine.tsx](../../src/components/station/StationExperienceEngine.tsx) | Acercamiento suave al hotspot, lightbox a pantalla completa, *Volver al encuadre*, y captura de postal local en Canvas con atribución automática (deshabilitada en iframes externos de Sketchfab). |
| **Compatibilidad Vercel Hobby** | [astro.config.mjs](../../astro.config.mjs) (`output: 'static'`) + [vercel.json](../../vercel.json) | 20 rutas pre-renderizadas estáticamente sin servidor Node.js permanente, con caché inmutable para `/media/*` y ejecución local preservada (`npm run dev` / `npm run preview`). |

---

## 2. Evaluación honesta de modelos 3D (Sketchfab API v3)

| Estación | Recurso evaluado | Autoría y licencia | Descarga directa autorizada | Apto para caminata con colisiones | Decisión implementada |
|---|---|---|---|---|---|
| **Ollantaytambo** | `02b92670f153425293e0c250164a46e2` + **Piloto Three.js** | Sketchfab Embed + Recreación didáctica propia | Embed externo (requiere OAuth para descarga) / Local nativo | **Sí (Piloto didáctico nativo)**; el embed externo es orbital/cámara libre | Se ofrece **Piloto caminable en primera persona** (terrazas, colisiones AABB, audio espacial) + visor Sketchfab orbital/cámara libre. |
| **Chichén Itzá** | `2953a54583f540e39e90944663532639` + **Laboratorio solar 3D** | Sketchfab Embed + Recreación didáctica propia | Embed externo / Local nativo | No como caminata fotogramétrica | Visor Sketchfab (orbital y cámara libre) + **Simulación didáctica de luz y sombra equinoccial**. |
| **Teotihuacán** | `1191545483b04a82bbe63475c666b0e8` (Pirámide de Quetzalcóatl) | CyArk (`isDownloadable: false`, 1,5 M caras) | **No** (descarga deshabilitada) | No (sin descarga autorizada y geometría muy pesada para WebGL integrado) | Visor Sketchfab con *Observar modelo*, *Explorar libremente* y *Restablecer cámara*. |
| **Cusco** | `8168587e5f454700bf9937805a41cff8` (Maqueta Qorikancha) | Ministerio de Cultura Perú (CC-BY, 2 741 caras) | Maqueta a escala (descarga requiere OAuth Sketchfab) | No (es una maqueta a escala, no transitable a escala humana) | Visor Sketchfab rotulado explícitamente como **Maqueta patrimonial 3D — observación orbital**. |
| **Machu Picchu** | `2f171333b5b94c76b33c9874446b394e` | Ministerio de Cultura Perú / Sketchfab Embed | Embed externo | No (geometría orbital externa; no se construye ciudadela artificial falsa) | Visor Sketchfab con *Observar modelo* y *Explorar libremente*. |

---

## 3. Recorridos panorámicos 360° conectados y recursos nuevos

Se incorporaron **4 nuevas panorámicas equirectangulares 2:1 auténticas (4096×2048)** verificadas en Wikimedia Commons y registradas como `VERIFICADO` en [registro-recursos.csv](../recursos/registro-recursos.csv):

1. **Ciudad de México (recorrido conectado de 3 nodos)**:
   - `Plaza de la Constitución (Zócalo)` ⇄ `Calle Madero y Motolinía` (`cdmx-madero-360.jpg`, 1,85 MB, ProtoplasmaKid, CC BY 4.0) ⇄ `Alameda Central (junto a Bellas Artes)` (`cdmx-alameda-360.jpg`, 2,04 MB, ProtoplasmaKid, CC BY-SA 4.0).
2. **Cusco (recorrido conectado de 3 nodos)**:
   - `Catedral del Cusco (Plaza de Armas)` ⇄ `Centro de la Plaza de Armas` (`cusco-plaza-centro-360.jpg`, 1,13 MB, Johnattan Rupire, CC BY-SA 4.0) ⇄ `Templo de la Sagrada Familia` (`cusco-sagrada-familia-360.jpg`, 1,17 MB, Johnattan Rupire, CC BY-SA 4.0).
3. **Teotihuacán, Oaxaca y Valle Sagrado**: conservan su panorámica equirectangular 360° auténtica individual (sin simular recorridos conectados donde no existen pares espaciales verificados).
4. **Chichén Itzá, Cancún, Lima, Ollantaytambo y Machu Picchu**: sin panorámica 2:1 libre verificada todavía; se omite la pestaña *Vista 360°* para no deformar fotografías planas.

---

## 4. Auditoría de peso, rendimiento y Vercel Hobby

- **Tamaño total de `public/media/`**: ~40,5 MB (54 archivos locales optimizados; 4 panorámicas nuevas entre 1,13 y 2,04 MB cada una).
- **Build estático**: `astro build` (`output: 'static'`) genera **20 páginas HTML** en ~5,1 s sin adaptador Node.js permanente.
- **Despliegue gratuito en Vercel Hobby**: compatible 100 % (límite de despliegue y ancho de banda respetados; carga diferida de Three.js, Photo Sphere Viewer, VirtualTourPlugin y modelos 3D bajo demanda).
- **Optimización detectada y aplicada durante pruebas**:
  - Movimiento cinematográfico de cámara en `StationExperienceEngine` migrado a mutación directa vía `stageLayerRef` (0 re-renderizados React por fotograma).
  - `WalkableMonumentScene` actualiza coordenadas solo durante movimiento activo.
  - `KukulcanLightLab` reemplaza `OrbitControls` de `@react-three/drei` por un control orbital nativo de 8 líneas.
  - `experienceStore.hydrateFromEnvironment` fusiona estaciones visitadas en lugar de sobrescribir el estado hidratado.
- **Entorno de prueba**: Windows 11, Node.js `v24.21.0`, Chromium headless con ANGLE/SwiftShader (WebGL por software).

---

## 5. Matriz individual de cumplimiento de las 10 estaciones

| Estación | Experiencia narrativa + cámara | Ambientación configurada (`ambientEffect`) | Transición de llegada | Vista 360° | Modelo 3D / Exploración avanzada | Galería, Hotspots + Lightbox y Modo Fotográfico |
|---|---|---|---|---|---|---|
| **1. Ciudad de México** | Sí (hotspots, audioguía, datos, trivia) | `urban-dusk` | `urban` | **Recorrido conectado (3 nodos)** | — | Sí |
| **2. Teotihuacán** | Sí | `teotihuacan-balloons` (globos animados rotulados) | `road` | Panorámica 360° auténtica | Sketchfab orbital + cámara libre | Sí |
| **3. Oaxaca** | Sí | `oaxaca-festive` (calidez + papel picado sutil) | `road` | Panorámica 360° auténtica | — | Sí |
| **4. Chichén Itzá** | Sí | `chichen-sunbeams` (rayos + nubes) | `flight` | Pendiente (sin 2:1 libre) | Sketchfab + **Simulación solar Kukulcán** | Sí |
| **5. Cancún (Opcional)** | Sí (rotulada extensión opcional) | `cancun-coastal` (brisa y destellos) | `coastal` | Pendiente (sin 2:1 libre) | — | Sí |
| **6. Lima** | Sí (5 platos peruanos + centro histórico) | `lima-ocean-mist` (bruma del Pacífico) | `coastal` | Pendiente (sin 2:1 libre) | — | Sí |
| **7. Cusco** | Sí | `cusco-andean-gold` (luz andina + motas) | `flight` | **Recorrido conectado (3 nodos)** | Maqueta Qorikancha (orbital) | Sí |
| **8. Valle Sagrado** | Sí | `sacred-valley-clouds` (neblina de profundidad) | `road` | Panorámica 360° auténtica | — | Sí |
| **9. Ollantaytambo** | Sí | `ollantaytambo-breeze` (brisa andina) | `walk` | Pendiente (sin 2:1 libre) | **Piloto 3D primera persona caminable + audio espacial** + Sketchfab | Sí |
| **10. Machu Picchu** | Sí (cierre de expedición) | `machu-picchu-sunrise` (amanecer + bosque nuboso) | **`train` (ferroviaria andina)** | Pendiente (sin 2:1 libre) | Sketchfab orbital + cámara libre | Sí |

---

## 6. Pruebas ejecutadas y evidencias visuales

- `npm run check` (`astro check`): **0 errores, 0 advertencias, 0 sugerencias** (48 archivos).
- `npm run typecheck` (`tsc --noEmit`): **0 errores**.
- `npm run test:unit` (`vitest run`): **11/11 pruebas aprobadas**.
- `npm run build`: **20 páginas estáticas compiladas sin errores**.
- **Playwright E2E** ([inmersion-avanzada.spec.ts](../../tests/e2e/inmersion-avanzada.spec.ts)):
  - Planeta Tierra 3D + transiciones aéreas a México y Perú.
  - 10 estaciones con verificación de presets ambientales, perfiles de calidad, lightbox de hotspot, modo fotográfico, móvil 390px y auditoría `axe-core` (**0 violaciones críticas/serias**, **0 errores de consola**).
  - Recorridos 360° conectados en CDMX y Cusco verificando cambio real de nodo (`data-active-node`).
  - Piloto 3D en primera persona de Ollantaytambo verificando desplazamiento real con `KeyW` (`data-player-pos`), laboratorio solar de Kukulcán y transición ferroviaria hacia Machu Picchu (`data-transition-kind="train"`).
- **Evidencias reales capturadas**: 21 capturas en `docs/fases/evidencias/inmersion-avanzada/` (`01-planeta-tierra.png` a `21-movil-390px.png`).

---

## 7. Limitaciones documentadas

1. **Panorámicas 360° en 5 estaciones** (`chichen-itza`, `cancun`, `lima`, `ollantaytambo`, `machu-picchu`): no se encontraron panorámicas equirectangulares 2:1 adicionales con licencia libre verificada en Wikimedia Commons; se priorizó la autenticidad visual antes que distorsionar fotografías convencionales.
2. **Modelos 3D fotogramétricos locales en GLB**: los escaneos patrimoniales de CyArk y el Ministerio de Cultura del Perú en Sketchfab no permiten descarga anónima directa sin autenticación OAuth o tienen la descarga deshabilitada; se integraron legalmente vía Sketchfab Viewer API y se complementaron con un piloto caminable didáctico nativo en Three.js para Ollantaytambo.
3. **Captura fotográfica en Sketchfab**: por políticas de seguridad cross-origin de iframes externos, la descarga de captura se habilita exclusivamente en las vistas locales propias (`Experiencia`) y se oculta en visores Sketchfab.
