# Guía de Despliegue Gratuito en Vercel Hobby (Astro Estático)

Esta guía documenta los pasos exactos para desplegar **Rutas de América Latina — Immersive Experience** en **Vercel Hobby (plan gratuito)** una vez autorizado por el usuario.

---

## 1. Requisitos previos verificados en el proyecto

- **Framework:** Astro 7 (`output: 'static'` en `astro.config.mjs`).
- **Sin servidor Node permanente ni bases de datos externas:** el Centro SIT persiste localmente en el navegador (`localStorage`, clave `rutas-america-latina:sit:v1`).
- **Sin dependencia de FFmpeg en producción:** todos los videos y fotografías ya fueron optimizados localmente y están versionados en `public/media/`.
- **Instalación reproducible:** `package.json` y `package-lock.json` sincronizados sin dependencias de pago.

---

## 2. Pasos para desplegar en Vercel

### Paso 1 — Subir los cambios a GitHub
Desde el repositorio local (`C:\dev\RUTAS-AMERICA-LATINA`), cuando el usuario autorice el `push`:

```powershell
git status
git push origin main
```

### Paso 2 — Importar el repositorio en Vercel
1. Iniciar sesión en [vercel.com](https://vercel.com/) con la cuenta vinculada a GitHub.
2. Hacer clic en **Add New… → Project**.
3. Seleccionar el repositorio existente del proyecto e importarlo.
4. Confirmar que el plan seleccionado sea **Hobby (Free)**.

### Paso 3 — Configuración del build (valores exactos)
Vercel detecta Astro automáticamente. Verificar que los campos queden así:

- **Framework Preset:** `Astro`
- **Root Directory:** `./`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm ci` (o `npm install`)
- **Variables de entorno obligatorias:** Ninguna (el proyecto funciona 100 % estático sin secretos ni claves API).

### Paso 4 — Ejecutar el despliegue y obtener enlace público
1. Pulsar **Deploy** y esperar la compilación estática (~30–60 segundos).
2. Al finalizar, Vercel entregará la URL pública HTTPS (`https://<proyecto>.vercel.app`) para compartirla con las integrantes del equipo académico.

---

## 3. Verificación posterior al despliegue

Comprobar directamente en la URL pública:

1. `/` — Planeta Tierra 3D giratorio, marcadores de México y Perú, y acceso discreto `Centro SIT`.
2. `/sala/mexico` y `/sala/peru` — Bienvenidas cinematográficas, botón «Repetir vuelo» y acceso a las 5 estaciones de cada destino.
3. `/sala/peru/lima` y `/sala/mexico/chichen-itza` — Pestaña «Vista 360°» con visor horizontal sin áreas negras (`COR-FINAL-001`).
4. `/sala/peru/machu-picchu` — Experiencia final y panorámica esférica 360°.
5. `/sala/dashboard`, `/sala/centro-sit` y `/sala/simulador` — Centro SIT TravelTech con KPIs iniciales exactos (COP 62.400.000, 75 % ocupación, 4,6/5).
6. `/sala/pasaporte` — Sala de cierre, encuesta y votación local.
7. `/creditos` y `/ruta-inexistente` (página 404 limpia).

---

## 4. Actualización tras observaciones del equipo

Cada `git push origin main` posterior disparará automáticamente un nuevo despliegue estático en Vercel Hobby sin configuración adicional.
