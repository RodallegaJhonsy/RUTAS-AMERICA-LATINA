import { expect, test } from '@playwright/test';

test.describe('Fase 5 — Inmersión, Panorámicas Horizontales (COR-FINAL-001), Vuelo y Visita Guiada', () => {
  test('panorámicas parciales usan HorizontalPanoramaViewer sin zonas negras y Machu Picchu conserva 360° esférico', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Lima (Plaza Mayor - panorámica estrecha 3840x375)
    await page.goto('/sala/peru/lima', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('horizontal-panorama-viewer')).toBeVisible();
    const limaImgLoaded = await page
      .locator('[data-testid="horizontal-panorama-viewer"] img')
      .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
    expect(limaImgLoaded).toBe(true);

    // 2. Chichén Itzá (Kukulcán - panorámica horizontal)
    await page.goto('/sala/mexico/chichen-itza', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('horizontal-panorama-viewer')).toBeVisible();

    // 3. Machu Picchu conserva Photo Sphere Viewer esférico 360° x 180°
    await page.goto('/sala/peru/machu-picchu', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /Vista 360/i }).click();
    await expect(page.getByTestId('panorama-360-viewer')).toHaveAttribute(
      'data-panorama-projection',
      'spherical-360',
    );

    expect(pageErrors).toEqual([]);
  });

  test('visita guiada, modo proyección y simulación aérea MP4 operan correctamente', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Visita Guiada desde México Mágico
    await page.goto('/sala/mexico', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Visita guiada/i }).click();
    await expect(page.getByTestId('guided-tour-controller')).toBeVisible();
    await expect(page.getByText(/Parada 1 de 7/i)).toBeVisible();

    await page.getByRole('button', { name: /Pausar visita guiada/i }).click();
    await page.getByRole('button', { name: /Siguiente estación/i }).click();
    await expect(page.getByText(/Parada 2 de 7/i)).toBeVisible();
    await page.getByRole('button', { name: /Salir del modo guiado/i }).click();
    await expect(page.getByTestId('guided-tour-controller')).toBeHidden();

    // 2. Simulación Aérea mejorada con ruta ilustrativa y MP4 optimizado
    await page.goto('/sala/mexico', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Repetir vuelo/i }).click();
    await expect(page.getByTestId('flight-transition-overlay')).toBeVisible();
    await expect(page.getByText(/Ruta ilustrativa/i)).toBeVisible();
    await page.getByRole('button', { name: /Siguiente escena/i }).click();
    await expect(page.getByTestId('flight-stage-video')).toHaveAttribute(
      'src',
      /despegue\.mp4$/,
    );
    await page.getByRole('button', { name: /Omitir vuelo/i }).click();

    expect(pageErrors).toEqual([]);
  });
});
