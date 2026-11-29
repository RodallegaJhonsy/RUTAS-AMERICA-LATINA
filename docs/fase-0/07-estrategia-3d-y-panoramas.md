# 07 — Estrategia de integración 3D, panoramas y rendimiento

> Fase 0 · Estado: borrador para revisión

## 1. Principios rectores

1. **Veracidad visual**: una fotografía plana nunca se presenta como panorámica 360°; una recreación 3D o ilustración procedimental siempre se rotula como tal y nunca como registro fotográfico del lugar.
2. **Una sola escena pesada activa a la vez**: nunca se cargan simultáneamente los recursos multimedia de las 10 estaciones. Al salir de una sala o estación, se liberan explícitamente geometrías, materiales, texturas, visores y buffers de audio.
3. **Degradación progresiva**: toda experiencia 3D o panorámica debe tener una alternativa visual funcional si WebGL falla, el dispositivo tiene poca memoria o no hay conexión a internet.
4. **Respeto a la accesibilidad**: soporte nativo a `prefers-reduced-motion`, controles de cámara operables con teclado y ausencia de giros bruscos o paralaje agresivo.

## 2. Planeta Tierra tridimensional (Sala 1)

### 2.1 Arquitectura en React Three Fiber (ADR-003)

El globo se construye directamente sobre Three.js + React Three Fiber (`Canvas` montado con `frameloop="always"` solo mientras la Sala 1 está visible y activa; se pausa cuando la pestaña pierde foco o al entrar a otra sala):

- **Esfera base**: `SphereGeometry(radius, segW, segH)` con resolución dependiente del perfil de calidad (Bajo: 32×32, Medio: 48×48, Alto: 64×64).
- **Texturas terrestres**:
  - Mapa diurno (obligatorio, variantes 1K / 2K / 4K en WebP).
  - Mapa especular / relieve y mapa nocturno (opcionales en perfiles Medio y Alto).
  - Capa de nubes en una esfera concéntrica ligeramente mayor con rotación diferencial (solo perfiles Medio y Alto).
- **Atmósfera**: esfera externa con `ShaderMaterial` personalizado (efecto Fresnel aditivo en `BackSide`), ligero en GPU y sin texturas adicionales.
- **Iluminación y espacio**: `DirectionalLight` representando el sol + `AmbientLight` tenue + campo estelar procedimental (`Points` con `BufferGeometry` sin textura externa).
- **Marcadores geográficos**: conversión geodésica `(lat, lon) -> (x, y, z)` sobre la esfera. Cada marcador principal (México y Perú) se renderiza con un indicador 3D sutil y un botón HTML accesible proyectado (`@react-three/drei` `<Html>` o proyección manual a DOM) para garantizar navegación por teclado (`Tab`, `Enter`) y lectura por lectores de pantalla.
- **Animación de vuelo**: línea de tiempo GSAP interpolando la posición de la cámara y el `target` de `OrbitControls` desde la vista orbital hacia las coordenadas del país elegido, seguida de un fundido limpio hacia la Sala 2 o Sala 3. Si `prefers-reduced-motion` está activo o el usuario pulsa «Omitir introducción», la transición es un fundido directo sin vuelo de cámara.

### 2.2 Alternativa sin WebGL

Antes de montar el `Canvas`, `webgl-detect.ts` comprueba la disponibilidad de WebGL2 (o WebGL1) y escucha el evento `webglcontextlost`. Si WebGL no está disponible o el contexto se pierde sin recuperación:

- Se renderiza una vista alternativa cinematográfica basada en SVG / mapa estilizado de América Latina con los mismos marcadores interactivos, ficha de paquetes y acceso directo a todas las salas.
- La misma vista es accesible directamente en `/sin-webgl`.

## 3. Panorámicas 360° (Photo Sphere Viewer)

### 3.1 Validación de autenticidad

Solo se habilita el visor 360° en una estación si el recurso cumple **todas** estas condiciones:

1. Está registrado en `registro-recursos.csv` con `tipo = panorama-360` y `estado_verificacion = VERIFICADO`.
2. Su proyección es equirectangular real (relación de aspecto 2:1, p. ej. 4096×2048 o 2048×1024) o cubemap verificado.
3. En el JSON de la estación tiene `verifiedAs360: true`.

### 3.2 Carga diferida y optimización

- `@photo-sphere-viewer/core` y el plugin `@photo-sphere-viewer/markers-plugin` se importan de forma dinámica (`import()`) únicamente cuando el usuario entra a una estación con panorámica y abre el modo 360°.
- **Variantes por perfil**: 2048×1024 (Bajo), 4096×2048 (Medio) y hasta 6144×3072 o *tiles* progresivos (Alto), en formato WebP.
- **Hotspots**: definidos en el JSON de la estación (`yaw`, `pitch`, `title`, `body`, `sourceIds`) y renderizados mediante `MarkersPlugin`, con soporte de teclado y panel accesible.
- **Limpieza**: al salir de la estación o cerrar el visor se invoca `viewer.destroy()` para liberar el contexto WebGL interno de PSV.

## 4. Modelos 3D (GLB/glTF locales y Sketchfab)

### 4.1 Modelos locales (`.glb` / `.gltf`)

Solo se almacenan localmente modelos cuya licencia y fuente autoricen explícitamente la descarga y redistribución (p. ej. CC0, CC BY, CC BY-SA).

- **Pipeline de optimización** (en desarrollo, usando `@gltf-transform/cli`):
  - Compresión de geometría con Draco o Meshopt.
  - Redimensionamiento de texturas a ≤ 1024 px (Bajo/Medio) o ≤ 2048 px (Alto) en WebP/KTX2.
  - Presupuesto objetivo por modelo: **≤ 5 MB** comprimido y **≤ 100 000 triángulos** (ideal ≤ 50 000).
- **Decodificadores locales**: los archivos WASM/JS de Draco y KTX2 se sirven desde `public/draco/` y `public/basis/` para garantizar funcionamiento sin internet.
- **Visor**: componente `ModelViewer` reutilizable en R3F con `OrbitControls`, encuadre automático (`Bounds`/`Center`), iluminación neutra (`Environment` procedimental o luces de estudio, sin HDRI externo) y liberación explícita (`useGLTF.clear(url)` + `dispose()` al desmontar).

### 4.2 Modelos Sketchfab embebidos

Cuando un modelo de patrimonio relevante en Sketchfab no permite descarga pero sí inserción (*embed*):

- Se integra mediante `<iframe>` controlado con el **Sketchfab Viewer API**, respetando la atribución y el enlace al autor.
- **Carga bajo demanda (click-to-load)**: inicialmente se muestra una tarjeta con póster local, título, autor y botón «Cargar modelo 3D interactivo». El `iframe` solo se monta tras la acción del usuario.
- **Modo sin conexión o fallo de red**: si `PUBLIC_OFFLINE_MODE=true` o el API no responde tras un timeout (8 s), se muestra el póster local con la ficha descriptiva y un aviso claro de que el visor interactivo requiere conexión a internet.
- **Limpieza**: al cambiar de estación, el `iframe` se desmonta completamente del DOM.

## 5. Perfiles de calidad gráfica y gestión de memoria

| Parámetro | Bajo | Medio (predeterminado) | Alto |
|---|---|---|---|
| DPR (`devicePixelRatio`) | `1` | `min(dpr, 1.5)` | `min(dpr, 2)` |
| Segmentos esfera Tierra | 32 × 32 | 48 × 48 | 64 × 64 |
| Textura Tierra | 1K diurna | 2K diurna + nubes | 4K diurna + nocturna + nubes |
| Atmósfera Fresnel | Desactivada (halo CSS) | Activada | Activada |
| Antialiasing WebGL | `false` | `true` | `true` |
| Panorámica 360° | 2048 × 1024 | 4096 × 2048 | 6144 × 3072 |
| Estrellas | 800 puntos | 1 500 puntos | 2 500 puntos |
| Efectos ambientales (partículas/niebla) | Desactivados | Suaves | Completos |

### 5.1 Detección inicial y ajuste dinámico

1. **Heurística local** (sin llamadas a CDNs externos): inspecciona `navigator.deviceMemory`, `navigator.hardwareConcurrency`, ancho de pantalla, `prefers-reduced-motion` y el nombre del *renderer* WebGL (`WEBGL_debug_renderer_info` si está disponible) para sugerir Bajo, Medio o Alto.
2. **Monitorización en vivo**: `<PerformanceMonitor>` de drei reduce automáticamente el DPR o degrada un escalón si los FPS caen sostenidamente por debajo de 24 FPS durante 3 segundos.
3. **Control manual**: el usuario puede cambiar de perfil en cualquier momento desde la barra de configuración; su elección se guarda en `localStorage`.

### 5.2 Protocolo de liberación de memoria

Al transicionar entre salas o estaciones, `SceneManager` garantiza:

1. Cancelar animaciones GSAP activas (`timeline.kill()`).
2. Destruir instancias de Photo Sphere Viewer (`viewer.destroy()`).
3. Desmontar iframes de Sketchfab y YouTube.
4. Recorrer la escena Three.js del visor saliente y ejecutar `geometry.dispose()`, `material.dispose()` y `texture.dispose()`, además de `useGLTF.clear(url)` cuando no se requiera caché.
5. Hacer *fade-out* y `unload()` del audio ambiental de la estación saliente en `AudioService`.

## 6. Audio y narración

- **Política de autoplay**: ningún audio se reproduce automáticamente al abrir la página. Se activa solo tras un gesto explícito del usuario (botón «Iniciar experiencia» o control de sonido).
- **Canales separados**: canal de ambiente/música (bucle con fundido cruzado suave de 800 ms) y canal de narración (con atenuación automática —*ducking*— del ambiente al 25 % mientras suena la narración).
- **Formatos**: MP3/OGG o WebM Opus comprimidos localmente (96–128 kbps para ambiente, 64–96 kbps mono para narración).
- **Accesibilidad**: botón global de silencio, deslizador de volumen persistente y transcripción textual siempre disponible para toda narración.
