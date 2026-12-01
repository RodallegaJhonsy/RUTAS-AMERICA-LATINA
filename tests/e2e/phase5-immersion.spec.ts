import { expect, test } from '@playwright/test';

test.describe('Fase 6 — Estabilidad, Panorámicas (COR-FINAL-001), Vuelo MP4 y Ausencia de Funciones Retiradas', () => {
  test('panorámicas parciales usan HorizontalPanoramaViewer sin zonas negras y Machu Picchu conserva 360° esférico', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Lima (Plaza Mayor - panorámica estrecha 3840x375)
    await page.goto('/sala/peru/lima', { waitUntil: 'load' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('horizontal-panorama-viewer')).toBeVisible();
    const limaImgLoaded = await page
      .locator('[data-testid="horizontal-panorama-viewer"] img')
      .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
    expect(limaImgLoaded).toBe(true);

    // 2. Chichén Itzá (Kukulcán - panorámica horizontal)
    await page.goto('/sala/mexico/chichen-itza', { waitUntil: 'load' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('horizontal-panorama-viewer')).toBeVisible();

    // 3. Machu Picchu conserva Photo Sphere Viewer esférico 360° x 180°
    await page.goto('/sala/peru/machu-picchu', { waitUntil: 'load' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('panorama-360-viewer')).toHaveAttribute(
      'data-panorama-projection',
      'spherical-360',
    );

    expect(pageErrors).toEqual([]);
  });

  test('funciones retiradas no aparecen, vuelo MP4 opera y navegación repetida es estable', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Bienvenida México: confirmar ausencia de Visita guiada, Proyección y Explorar mapa
    await page.goto('/sala/mexico', { waitUntil: 'load' });
    await expect(page.getByRole('button', { name: /Visita guiada/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Proyección/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Explorar mapa/i })).toHaveCount(0);

    // 2. Simulación aérea MP4
    await page.getByRole('button', { name: /Repetir vuelo/i }).click();
    await expect(page.getByTestId('flight-transition-overlay')).toBeVisible();
    await page.getByRole('button', { name: /Siguiente escena/i }).click();
    await expect(page.getByTestId('flight-stage-video')).toHaveAttribute(
      'src',
      /despegue\.mp4$/,
    );
    await page.getByRole('button', { name: /Omitir vuelo/i }).click();

    // 3. Recorrido de estabilidad: Estación MX -> Galería -> Planeta -> Machu Picchu -> Centro SIT -> Planeta
    await page.goto('/sala/mexico/ciudad-de-mexico', { waitUntil: 'load' });
    await expect(page.getByRole('button', { name: /^Mapa$/i })).toHaveCount(0);
    await page.getByRole('tab', { name: /Galería/i }).click();
    await page.goto('/', { waitUntil: 'load' });
    await page.goto('/sala/peru/machu-picchu', { waitUntil: 'load' });
    await page.goto('/sala/dashboard', { waitUntil: 'load' });
    await expect(page.getByText(/62\.400\.000/)).toBeVisible();
    await page.goto('/', { waitUntil: 'load' });

    expect(pageErrors).toEqual([]);
  });
});
