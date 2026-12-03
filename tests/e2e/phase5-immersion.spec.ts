import { expect, test } from '@playwright/test';

test.describe('Fase 6 + Vuelo 3D — Estabilidad, Panorámicas (COR-FINAL-001) y Vuelo 3D en Tiempo Real', () => {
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
      { timeout: 15_000 },
    );

    expect(pageErrors).toEqual([]);
  });

  test('vuelo 3D en tiempo real opera sin videos ni errores y la navegación repetida es estable', async ({
    page,
  }) => {
    test.setTimeout(process.env.CAPTURE_FLIGHT3D_DIR ? 120_000 : 75_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Bienvenida México: confirmar ausencia de Visita guiada, Proyección y Explorar mapa
    await page.goto('/sala/mexico', { waitUntil: 'load' });
    await expect(page.getByRole('button', { name: /Visita guiada/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Proyección/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Explorar mapa/i })).toHaveCount(0);

    // 2. Experiencia de vuelo 3D en tiempo real (WebGL Canvas, sin <video>)
    await page.getByRole('button', { name: /Repetir vuelo/i }).click();
    await expect(page.getByTestId('flight-transition-overlay')).toBeVisible();
    await expect(page.getByTestId('flight-3d-canvas').locator('canvas')).toBeVisible();
    await expect(page.getByTestId('flight-stage-video')).toHaveCount(0);

    // Saltar a fases clave del vuelo 3D (Ingreso cabina, Crucero, Aterrizaje)
    const captureDir = process.env.CAPTURE_FLIGHT3D_DIR;
    const capturePhase = async (phase: string, filename: string) => {
      await page.locator(`[data-phase-jump="${phase}"]`).click();
      await expect(page.getByTestId('flight-transition-overlay')).toHaveAttribute(
        'data-flight-stage',
        phase,
      );
      if (captureDir) {
        await page.waitForTimeout(800);
        const cdp = await page.context().newCDPSession(page);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const fs = await import('node:fs');
        const path = await import('node:path');
        fs.writeFileSync(path.join(captureDir, filename), Buffer.from(data, 'base64'));
        await cdp.detach();
      }
    };

    if (captureDir) {
      await page.getByRole('button', { name: /Pausar vuelo 3D/i }).click();
      await capturePhase('BOARDING', 'flight3d-1-airport-aircraft.png');
    }
    await capturePhase('CABIN_ENTRY', 'flight3d-2-cabin-entry.png');
    if (captureDir) {
      await capturePhase('SEATED', 'flight3d-3-window-seat.png');
    }
    await capturePhase('CRUISE', 'flight3d-4-cruise-clouds.png');
    await capturePhase('LANDING', 'flight3d-5-landing.png');
    await page.getByRole('button', { name: /Omitir vuelo/i }).click();
    await expect(page.getByTestId('flight-transition-overlay')).toHaveCount(0);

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
