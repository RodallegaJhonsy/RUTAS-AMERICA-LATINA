import { expect, test } from '@playwright/test';

const ALL_STATIONS = [
  { dest: 'mexico', slug: 'ciudad-de-mexico', has360: true, has3d: false },
  { dest: 'mexico', slug: 'teotihuacan', has360: true, has3d: true },
  { dest: 'mexico', slug: 'oaxaca', has360: true, has3d: false },
  { dest: 'mexico', slug: 'chichen-itza', has360: false, has3d: true },
  { dest: 'mexico', slug: 'cancun', has360: false, has3d: false },
  { dest: 'peru', slug: 'lima', has360: false, has3d: false },
  { dest: 'peru', slug: 'cusco', has360: true, has3d: true },
  { dest: 'peru', slug: 'valle-sagrado', has360: true, has3d: false },
  { dest: 'peru', slug: 'ollantaytambo', has360: false, has3d: true },
  { dest: 'peru', slug: 'machu-picchu', has360: false, has3d: true },
] as const;

const ARTIFACT_DIR =
  'C:/Users/jhons/.gemini/antigravity/brain/501ee83d-bbd4-4880-a81b-961ed6e51458';

test.describe('Separación funcional entre Experiencia y Vista 360°', () => {
  test('valida Experiencia narrativa vs Vista 360° libre en las 10 estaciones sin errores', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    for (const st of ALL_STATIONS) {
      await page.goto(`/sala/${st.dest}/${st.slug}`, {
        waitUntil: 'load',
      });

      // 1. Verificar modalidad Experiencia por defecto
      const root = page.locator('main [data-station-mode="experiencia"]');
      await expect(root).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('experience-stage')).toBeVisible();
      await expect(page.getByTestId('experience-narrative-hud')).toBeVisible();
      await expect(page.locator('.psv-container')).toHaveCount(0);

      // Controles narrativos visibles en Experiencia
      await expect(
        page.getByRole('button', { name: 'Audioguía' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Texto' })).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Datos curiosos' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: /Trivia y sello|Sello obtenido/ }),
      ).toBeVisible();

      // Abrir Datos curiosos
      await page.getByRole('button', { name: 'Datos curiosos' }).click();
      await expect(page.getByTestId('facts-panel')).toBeVisible();
      await page.getByRole('button', { name: 'Siguiente dato' }).click();
      await expect(page.getByTestId('facts-panel')).toContainText('Dato curioso 2/');

      // Abrir primer hotspot interactivo y verificar fotografía real + progreso
      const firstHotspot = page.locator('[data-testid^="hotspot-"]').first();
      await expect(firstHotspot).toBeVisible();
      await firstHotspot.click();

      const panel = page.getByTestId('hotspot-panel');
      await expect(panel).toBeVisible();
      const panelImg = panel.locator('img').first();
      await expect(panelImg).toBeVisible();
      await expect
        .poll(
          async () =>
            panelImg.evaluate((el: HTMLImageElement) => el.naturalWidth),
          { timeout: 15_000 },
        )
        .toBeGreaterThan(0);

      // Captura visual de Experiencia para Teotihuacán y Cusco
      if (st.slug === 'teotihuacan' || st.slug === 'cusco') {
        await page.screenshot({
          path: `${ARTIFACT_DIR}/verify-${st.slug}-experiencia.png`,
          animations: 'disabled',
        });
      }

      // 2. Si tiene Vista 360°, validar separación estricta y transición limpia
      const tab360 = page.getByRole('tab', { name: 'Vista 360°' });
      if (st.has360) {
        await expect(tab360).toBeVisible();
        await tab360.click();

        // Debe cambiar a modo 360° libre sin elementos narrativos ni hotspots
        await expect(page.locator('[data-station-mode="360"]')).toBeVisible();
        await expect(page.getByTestId('panorama-360-viewer')).toBeVisible({
          timeout: 15_000,
        });
        await expect(page.locator('.psv-container')).toHaveCount(1, {
          timeout: 15_000,
        });

        // Nada de Experiencia debe permanecer activo en Vista 360°
        await expect(page.getByTestId('experience-stage')).toHaveCount(0);
        await expect(page.getByTestId('experience-narrative-hud')).toHaveCount(0);
        await expect(page.getByTestId('hotspot-panel')).toHaveCount(0);
        await expect(page.getByTestId('transcript-panel')).toHaveCount(0);
        await expect(page.getByTestId('facts-panel')).toHaveCount(0);
        await expect(page.locator('[data-testid^="hotspot-"]')).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Audioguía' })).toHaveCount(0);
        await expect(
          page.getByRole('button', { name: 'Datos curiosos' }),
        ).toHaveCount(0);
        await expect(
          page.getByRole('button', { name: /Trivia y sello|Sello obtenido/ }),
        ).toHaveCount(0);

        // Controles minimalistas de Vista 360° libre presentes
        await expect(page.getByText('Vista 360° libre')).toBeVisible();
        await expect(
          page.getByRole('button', { name: 'Acercar vista panorámica' }),
        ).toBeVisible({ timeout: 15_000 });
        await expect(
          page.getByRole('button', { name: 'Restablecer vista 360°' }),
        ).toBeVisible();

        if (st.slug === 'teotihuacan' || st.slug === 'cusco') {
          await page.screenshot({
            path: `${ARTIFACT_DIR}/verify-${st.slug}-vista360.png`,
            animations: 'disabled',
          });
        }

        // 3. Regresar a Experiencia y verificar destrucción de PSV + restauración de progreso
        await page.getByRole('tab', { name: 'Experiencia' }).click();
        await expect(
          page.locator('[data-station-mode="experiencia"]'),
        ).toBeVisible();
        await expect(page.locator('.psv-container')).toHaveCount(0);
        await expect(page.getByTestId('experience-stage')).toBeVisible();
        await expect(page.getByTestId('experience-narrative-hud')).toBeVisible();
        await expect(page.locator('[data-testid^="hotspot-"]').first()).toBeVisible();
        await expect(page.getByTestId('exploration-progress')).toContainText(
          '1/',
        );
      } else {
        await expect(tab360).toHaveCount(0);
      }

      // 4. Verificar que Modelo 3D y Galería sigan funcionando intactos
      if (st.has3d) {
        const tab3d = page.getByRole('tab', { name: 'Modelo 3D' });
        await expect(tab3d).toBeVisible();
        await tab3d.click();
        await expect(page.locator('[data-station-mode="3d"]')).toBeVisible();
        await expect(page.getByTestId('experience-narrative-hud')).toHaveCount(0);
      }

      await page.getByRole('tab', { name: 'Galería' }).click();
      await expect(page.locator('[data-station-mode="galeria"]')).toBeVisible();
      await expect(page.getByTestId('experience-narrative-hud')).toHaveCount(0);
    }

    expect(consoleErrors, `Errores de consola: ${consoleErrors.join('; ')}`).toEqual([]);
  });
});
