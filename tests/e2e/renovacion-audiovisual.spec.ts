import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const EVIDENCE_DIR = resolve(
  process.cwd(),
  'docs/fases/evidencias/renovacion-audiovisual',
);
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Renovación Audiovisual — Validación compacta esencial', () => {
  test('1. Planeta -> vuelo interior Boeing 787 -> México -> Planeta -> Perú (sin Ver paquete)', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/', { waitUntil: 'load' });
    const mxMarker = page.getByTestId('globe-marker-mexico');
    await expect
      .poll(
        async () =>
          mxMarker.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
        { timeout: 20_000 },
      )
      .toBeGreaterThan(0.8);
    await mxMarker.click({ force: true });

    const flightOverlay = page.getByTestId('flight-transition-overlay');
    await expect(flightOverlay).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'Pausar secuencia de vuelo' }).click();
    await expect(flightOverlay).toHaveAttribute('data-flight-stage', 'boarding');
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '01-simulacion-avion-b787.png'),
      animations: 'disabled',
    });

    await page.getByRole('button', { name: 'Omitir vuelo' }).click();
    await page.waitForURL(/\/sala\/mexico/, { timeout: 15_000 });
    await expect(page.getByRole('button', { name: /Ver paquete/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Repetir vuelo/i })).toBeVisible({
      timeout: 15_000,
    });

    // Regresar al planeta y verificar marcador de Perú
    await page.goto('/', { waitUntil: 'load' });
    const peMarker = page.getByTestId('globe-marker-peru');
    await expect
      .poll(
        async () =>
          peMarker.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
        { timeout: 35_000 },
      )
      .toBeGreaterThan(0.8);
    await peMarker.click({ force: true });
    await expect(page.getByTestId('flight-transition-overlay')).toBeVisible({
      timeout: 10_000,
    });
    await page.getByRole('button', { name: 'Omitir vuelo' }).click();
    await page.waitForURL(/\/sala\/peru/, { timeout: 15_000 });
    await expect(page.getByRole('button', { name: /Ver paquete/i })).toHaveCount(0);
  });

  test('2. Mapa MapLibre, 10 estaciones multi-escena, Vista 360° sin caminable, galerías ampliadas y móvil', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });

    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // Mapa geográfico MapLibre GL JS + acceso directo a estación
    await page.goto('/sala/mexico', { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Explorar mapa' }).click();
    await expect(page.getByTestId('interactive-route-map')).toBeVisible();
    await expect(page.getByTestId('map-station-card')).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '02-mapa-geografico-maplibre.png'),
      animations: 'disabled',
    });
    await page.getByTestId('map-go-to-station').click();
    await page.waitForURL(/\/sala\/mexico\/ciudad-de-mexico/, { timeout: 15_000 });

    const stations = [
      { dest: 'mexico', slug: 'ciudad-de-mexico', has3d: false },
      { dest: 'mexico', slug: 'teotihuacan', has3d: true },
      { dest: 'mexico', slug: 'oaxaca', has3d: false },
      { dest: 'mexico', slug: 'chichen-itza', has3d: true },
      { dest: 'mexico', slug: 'cancun', has3d: false },
      { dest: 'peru', slug: 'lima', has3d: false },
      { dest: 'peru', slug: 'cusco', has3d: false },
      { dest: 'peru', slug: 'valle-sagrado', has3d: false },
      { dest: 'peru', slug: 'ollantaytambo', has3d: false },
      { dest: 'peru', slug: 'machu-picchu', has3d: true },
    ];

    for (const st of stations) {
      await page.goto(`/sala/${st.dest}/${st.slug}`, { waitUntil: 'load' });
      await expect(page.getByTestId('experience-stage')).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByTestId('exploration-progress')).not.toContainText(
        '0/5',
        { timeout: 15_000 },
      );
      await expect(page.getByTestId('scene-selector-strip')).toBeVisible();
      await expect(page.getByRole('button', { name: /Ver paquete/i })).toHaveCount(0);

      // Cambio real de escenario audiovisual
      const beforeScene = await page
        .getByTestId('experience-stage')
        .getAttribute('data-active-scene');
      await page.getByTestId('scene-btn-1').click();
      await expect(page.getByTestId('experience-stage')).not.toHaveAttribute(
        'data-active-scene',
        beforeScene ?? '',
      );
      await expect(page.getByTestId('scene-detail-card')).toBeVisible();

      if (st.slug === 'teotihuacan') {
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '03-experiencia-teotihuacan-globo.png'),
          animations: 'disabled',
        });
      }
      if (st.slug === 'machu-picchu') {
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '04-experiencia-machu-picchu.png'),
          animations: 'disabled',
        });
      }

      // Modelos 3D aprobados (Cusco y Ollantaytambo eliminados)
      const tab3d = page.getByRole('tab', { name: 'Modelo 3D' });
      if (st.has3d) {
        await expect(tab3d).toBeVisible();
      } else {
        await expect(tab3d).toHaveCount(0);
      }

      // Vista 360° separada (sin HUD narrativo, sin WASD ni caminable)
      await page.getByRole('tab', { name: 'Vista 360°' }).click();
      await expect(page.getByTestId('panorama-360-viewer')).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByTestId('experience-narrative-hud')).toHaveCount(0);
      await expect(page.getByTestId('walkable-3d-pilot')).toHaveCount(0);

      if (st.slug === 'ciudad-de-mexico') {
        await expect(
          page.getByTestId('panorama-perspective-selector'),
        ).toBeVisible();
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '05-vista-360-cdmx.png'),
          animations: 'disabled',
        });
      }

      // Galería ampliada (>=11 fotos)
      await page.getByRole('tab', { name: 'Galería' }).click();
      await expect(page.getByTestId('gallery-viewer')).toBeVisible();
      const countText = await page.getByTestId('gallery-photo-count').innerText();
      expect(parseInt(countText, 10)).toBeGreaterThanOrEqual(11);

      if (st.slug === 'cusco') {
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '06-galeria-ampliada-cusco.png'),
          animations: 'disabled',
        });
      }
    }

    // Navegación móvil básica (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/sala/peru/lima', { waitUntil: 'load' });
    await expect(page.getByTestId('experience-stage')).toBeVisible();

    expect(pageErrors, `Errores de página: ${pageErrors.join('; ')}`).toEqual([]);
  });
});
