# Renovación Audiovisual, Inmersión Turística y Pulido Visual

**Proyecto**: Rutas de América Latina — *Experiencias que inspiran* (Simulación académica, Universidad del Pacífico, 2026)  
**Estado**: Completado y listo para revisión manual antes de Fase 2.

---

## 1. Resumen de las mejoras implementadas

1. **Rediseño de la modalidad Experiencia ([CinematicExperience.tsx](../../src/components/station/CinematicExperience.tsx))**: se sustituyó la vista única desplazable con 2 hotspots por un sistema multi-escena audiovisual (4 a 5 escenas independientes por estación = **46 escenas** en total). Al elegir un atractivo cambia el escenario completo (fotografía real propia, descripción, audio ambiental, alternancia día/noche o vista submarina, lightbox ampliado y acceso directo a la panorámica 360° o modelo 3D correspondiente).
2. **Simulación completa dentro del avión ([FlightSimulationOverlay.tsx](../../src/components/travel/FlightSimulationOverlay.tsx))**: 5 etapas perceptibles (*Embarque* dentro de la cabina panorámica real de un Boeing 787 con arrastre interactivo, *Despegue*, *Vuelo sobre nubes*, *Descenso* y *Llegada*), siempre reproducible (sin ocultamiento por `sessionStorage`), con pausa, omitir y botón *Repetir vuelo* en la bienvenida de cada país.
3. **Simulación ferroviaria hacia Machu Picchu ([StationTransitionOverlay.tsx](../../src/components/station/StationTransitionOverlay.tsx))**: actualizada con fotografía real del interior del tren panorámico Vistadome (`Jorge Láscar`, CC BY 2.0) y opción de omitir.
4. **Nuevo mapa geográfico interactivo ([InteractiveRouteMap.tsx](../../src/components/destination/InteractiveRouteMap.tsx))**: implementado con **MapLibre GL JS + OpenFreeMap** (gratuito, sin API key), límites y geografía real, marcadores fotográficos, ruta ilustrativa GeoJSON, vuelo animado (*Visualizar recorrido*), acceso directo a estaciones y alternativa local offline.
5. **Vista 360° libre multi-perspectiva ([PanoramaViewer.tsx](../../src/components/station/PanoramaViewer.tsx))**: exclusivamente arrastre con mouse/táctil, zoom, restablecer y pantalla completa. Integra **24 perspectivas 360°** (9 equirectangulares locales offline + 15 embeds oficiales de 360Cities verificados HTTP 200) cubriendo las 10 estaciones.
6. **Galerías editoriales ampliadas ([GalleryViewer.tsx](../../src/components/station/GalleryViewer.tsx))**: mosaico fotográfico con filtros por categoría (*Monumentos*, *Arquitectura*, *Paisajes*, *Gastronomía*, *Cultura*, *Naturaleza*, *Vistas aéreas*, *Historia*, *Detalles*), carga diferida y carrusel a pantalla completa con metadatos individuales y créditos.

---

## 2. Correcciones del usuario resueltas

- Eliminados globalmente los modos caminables, controles `WASD`, `PointerLock`, `D-Pad`, colisiones, flechas de desplazamiento en el suelo (`@photo-sphere-viewer/virtual-tour-plugin` desinstalado), `WalkableMonumentScene.tsx` y `KukulcanLightLab.tsx`.
- Eliminado «Explorar libremente» de [SketchfabViewer.tsx](../../src/components/station/SketchfabViewer.tsx) (solo observación orbital, *Restablecer cámara* y *Pantalla completa*).
- Eliminados los modelos 3D rechazados en **Cusco** y **Ollantaytambo** (`model3d: null`).
- Eliminado el botón **«Ver paquete»** de las pantallas de bienvenida de México y Perú y de las estaciones (conservando intactos los datos del paquete para fases posteriores).
- Preservado el planeta Tierra 3D intacto (rotación automática, manual, marcadores de México y Perú y cero botones redundantes).

---

## 3. Recursos nuevos y modelos 3D

- **Fotografías nuevas**: 115 fotografías reales descargadas en lote desde Wikimedia Commons (1280 px, optimizadas en `public/media/galeria/<estacion>/`) + 4 fotografías reales de viaje en `public/media/viaje/` (cabina Boeing 787, ala comercial, nubes en altura e interior del tren Vistadome).
- **Panorámicas 360° oficiales**: 15 embeds oficiales gratuitos de 360Cities verificados (`HTTP 200`, sin `X-Frame-Options`).
- Todos los recursos nuevos quedaron registrados como `VERIFICADO` en [registro-recursos.csv](../recursos/registro-recursos.csv).
- **Modelos 3D conservados/actualizados**:
  - **Teotihuacán**: CyArk — Pirámide de Quetzalcóatl (`1191545483b04a82bbe63475c666b0e8`, orbital).
  - **Chichén Itzá**: CyArk — El Castillo (`1624b224a7514762baf9025e6fe7dc4f`, orbital).
  - **Machu Picchu**: Théo Derory — Machu Picchu fotogrametría HD (`eb2e2c36ba8a4d8197dc30dd947984d2`, orbital).
  - **Cusco y Ollantaytambo**: eliminados.

---

## 4. Matriz resumida de las diez estaciones

| Estación | Escenas audiovisuales | Panorámicas 360° | Fotos en galería | Modelo 3D |
|---|---:|---:|---:|---|
| **1. Ciudad de México** | 5 (Presentación, Bellas Artes, Zócalo, Templo Mayor, Xochimilco) | 5 (2 360Cities Bellas Artes + 3 locales Zócalo/Madero/Alameda) | 17 | — |
| **2. Teotihuacán** | 5 (Amanecer, **Vuelo en globo**, Sol, Luna, Calzada) | 1 (local 360°) | 18 | CyArk (orbital) |
| **3. Oaxaca** | 5 (Centro, Santo Domingo, Monte Albán, Gastronomía, Alebrijes) | 1 (local 360°) | 14 | — |
| **4. Chichén Itzá** | 5 (Ciudad Maya, Kukulcán, Juego de Pelota, Guerreros, Caracol) | 2 (360Cities Kukulcán y Juego de Pelota) | 12 | CyArk (orbital) |
| **5. Cancún (Opcional)** | 4 (Caribe, Playa Delfines, El Rey, **Submarina Arrecife**) | 3 (360Cities Playa Delfines, El Rey, Muelle) | 13 | — |
| **6. Lima** | 5 (Histórica/Costera, Plaza Mayor, Miraflores, Gastronomía, Barranco) | 2 (360Cities Plaza Mayor y Miraflores) | 16 | — |
| **7. Cusco** | 5 (Capital, Plaza Día/Noche, Qorikancha, Sacsayhuamán, San Blas) | 4 (360Cities HD + 3 locales) | 15 | Eliminado |
| **8. Valle Sagrado** | 4 (Urubamba, Písac, Moray, Salineras de Maras) | 3 (360Cities Písac y Moray + 1 local) | 12 | — |
| **9. Ollantaytambo** | 4 (Fortaleza, Terrazas, Templo del Sol, Pueblo inca) | 2 (360Cities Ruinas y Terrazas) | 11 | Eliminado |
| **10. Machu Picchu** | 4 (Amanecer, Templo del Sol, Intihuatana, Terrazas/Huayna) | 1 (360Cities Machu Picchu) | 16 | Fotogrametría HD (orbital) |

---

## 5. Compatibilidad con Vercel Hobby y comprobaciones esenciales

- **Build estático**: `output: 'static'` en [astro.config.mjs](../../astro.config.mjs) + [vercel.json](../../vercel.json); genera **20 páginas estáticas** en `dist/` sin servidor Node.js permanente.
- **Comprobaciones ejecutadas**:
  - `npm run check` (`astro check`): **0 errores, 0 advertencias** (49 archivos).
  - `npm run typecheck`: **0 errores**.
  - `npm run test:unit`: **11/11 pruebas aprobadas**.
  - `npm run build`: **20 páginas compiladas limpiamente**.
  - Validación visual y funcional en navegador (capturas en `docs/fases/evidencias/renovacion-audiovisual/`): cabina Boeing 787 (`01-simulacion-avion-b787.png`), mapa MapLibre (`02-mapa-geografico-maplibre.png`), Teotihuacán vuelo en globo (`03-experiencia-teotihuacan-globo.png`) y Vista 360° CDMX multi-perspectiva (`05-vista-360-cdmx.png`).

---

## 6. Limitaciones pendientes

1. **Videos MP4 locales**: Pexels restringe la descarga automatizada sin clave API; se priorizaron secuencias fotográficas reales en alta resolución y panorámicas 360° verificadas para mantener el proyecto ligero y 100 % compatible con la cuota gratuita de Vercel Hobby.
2. **Grabaciones de audio de campo**: el servicio de audio mantiene ambientación multicanal offline (sin archivos protegidos ni dependencias externas); se podrán sustituir pistas puntuales por grabaciones CC0 de Freesound cuando el usuario disponga de los archivos descargados.
3. **Recorridos 360Cities**: requieren conexión a internet al ser embeds externos oficiales; en modo sin conexión las estaciones muestran aviso claro y conservan las 9 panorámicas equirectangulares locales.
