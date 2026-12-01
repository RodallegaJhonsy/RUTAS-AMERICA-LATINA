import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const EVIDENCE_DIR = resolve(
  process.cwd(),
  'docs/fases/evidencias/inmersion-avanzada',
);
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Sprint de Inmersión Avanzada — Validación integral y evidencias', () => {
  test('1. Planeta Tierra 3D, transiciones aéreas y viaje ferroviario a Machu Picchu', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('canvas')).toBeVisible({ timeout: 20_000 });
    const mxMarker = page.getByTestId('globe-marker-mexico');
    await expect
      .poll(
        async () =>
          mxMarker.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
        { timeout: 20_000 },
      )
      .toBeGreaterThan(0.8);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '01-planeta-tierra.png'),
      animations: 'disabled',
    });

    await mxMarker.click({ force: true });
    await expect(page.getByTestId('flight-transition-overlay')).toContainText(
      'Vuelo panorámico',
    );
    await page.waitForTimeout(950);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '02-transicion-vuelo-mexico.png'),
      animations: 'disabled',
    });
    await page.waitForURL(/\/sala\/mexico/, { timeout: 15_000 });

    await page.goto('/', { waitUntil: 'load' });
    const peMarker = page.getByTestId('globe-marker-peru');
    await expect
      .poll(
        async () =>
          peMarker.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
        { timeout: 20_000 },
      )
      .toBeGreaterThan(0.8);
    await peMarker.click({ force: true });
    await expect(page.getByTestId('flight-transition-overlay')).toContainText(
      'Perú Ancestral',
    );
    await page.waitForTimeout(950);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '03-transicion-vuelo-peru.png'),
      animations: 'disabled',
    });
    await page.waitForURL(/\/sala\/peru/, { timeout: 15_000 });

    // Transición ferroviaria Ollantaytambo -> Machu Picchu
    await page.goto('/sala/peru/ollantaytambo', { waitUntil: 'load' });
    await expect(page.getByTestId('exploration-progress')).toContainText('1/', {
      timeout: 15_000,
    });
    await page.getByRole('button', { name: 'Siguiente' }).click();
    const trainOverlay = page.getByTestId('station-transition-overlay');
    await expect(trainOverlay).toHaveAttribute('data-transition-kind', 'train');
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '18-transicion-tren-machu-picchu.png'),
      animations: 'disabled',
    });
    await page.waitForURL(/\/sala\/peru\/machu-picchu/, { timeout: 10_000 });

    expect(consoleErrors).toEqual([]);
  });

  test('2. Las 10 estaciones, efectos ambientales, lightbox, modo fotográfico, calidad y móvil', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const stations = [
      { dest: 'mexico', slug: 'ciudad-de-mexico', file: '04-exp-cdmx.png', preset: 'urban-dusk' },
      { dest: 'mexico', slug: 'teotihuacan', file: '05-exp-teotihuacan-globos.png', preset: 'teotihuacan-balloons' },
      { dest: 'mexico', slug: 'oaxaca', file: '06-exp-oaxaca-festivo.png', preset: 'oaxaca-festive' },
      { dest: 'mexico', slug: 'chichen-itza', file: '07-exp-chichen.png', preset: 'chichen-sunbeams' },
      { dest: 'mexico', slug: 'cancun', file: '08-exp-cancun.png', preset: 'cancun-coastal' },
      { dest: 'peru', slug: 'lima', file: '09-exp-lima.png', preset: 'lima-ocean-mist' },
      { dest: 'peru', slug: 'cusco', file: '10-exp-cusco.png', preset: 'cusco-andean-gold' },
      { dest: 'peru', slug: 'valle-sagrado', file: '11-exp-valle-sagrado.png', preset: 'sacred-valley-clouds' },
      { dest: 'peru', slug: 'ollantaytambo', file: '12-exp-ollantaytambo.png', preset: 'ollantaytambo-breeze' },
      { dest: 'peru', slug: 'machu-picchu', file: '13-exp-machu-picchu-amanecer.png', preset: 'machu-picchu-sunrise' },
    ];

    for (const st of stations) {
      await page.goto(`/sala/${st.dest}/${st.slug}`, { waitUntil: 'load' });
      await expect(page.getByTestId('experience-stage')).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('ambient-effects-layer')).toHaveAttribute(
        'data-ambient-preset',
        st.preset,
      );
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, st.file),
        animations: 'disabled',
      });
    }

    // Hotspot + Lightbox + Calidad + Modo Fotográfico en Lima
    await page.goto('/sala/peru/lima', { waitUntil: 'load' });
    const qualityBtn = page.getByTestId('quality-profile-btn');
    await expect(qualityBtn).toBeVisible();
    await qualityBtn.click();

    await page.locator('[data-testid^="hotspot-"]').nth(1).click();
    await expect(page.getByTestId('hotspot-panel')).toBeVisible();
    await page
      .getByRole('button', { name: 'Ampliar fotografía del punto de interés' })
      .click();
    await expect(page.getByTestId('hotspot-lightbox')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '19-hotspot-lightbox.png'),
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Cerrar vista ampliada' }).click();

    await page
      .getByRole('button', { name: 'Ocultar controles para contemplar' })
      .click();
    await expect(page.getByTestId('contemplation-photo-bar')).toBeVisible();
    await expect(page.getByTestId('capture-photo-btn')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '20-modo-fotografico.png'),
      animations: 'disabled',
    });

    // Móvil 390px + auditoría axe-core
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/sala/mexico/teotihuacan', { waitUntil: 'load' });
    await expect(page.getByTestId('experience-stage')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '21-movil-390px.png'),
      animations: 'disabled',
    });

    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('3. Recorridos 360° conectados (CDMX y Cusco), piloto 3D primera persona (Ollantaytambo) y luz Kukulcán', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // Recorrido 360° conectado en Ciudad de México (3 nodos)
    await page.goto('/sala/mexico/ciudad-de-mexico', { waitUntil: 'load' });
    await page.getByRole('tab', { name: 'Vista 360°' }).click();
    const panoViewer = page.getByTestId('panorama-360-viewer');
    await expect(panoViewer).toHaveAttribute('data-tour-connected', 'true', {
      timeout: 15_000,
    });
    await expect(page.getByTestId('virtual-tour-controls')).toBeVisible({
      timeout: 20_000,
    });
    await page.getByTestId('tour-node-1').click();
    await expect(panoViewer).toHaveAttribute(
      'data-active-node',
      'pano-cdmx-madero-360',
      { timeout: 15_000 },
    );
    await page.waitForTimeout(500);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '14-tour-360-cdmx.png'),
      animations: 'disabled',
    });

    // Recorrido 360° conectado en Cusco (3 nodos)
    await page.goto('/sala/peru/cusco', { waitUntil: 'load' });
    await page.getByRole('tab', { name: 'Vista 360°' }).click();
    await expect(page.getByTestId('virtual-tour-controls')).toBeVisible({
      timeout: 20_000,
    });
    await page.getByTestId('tour-node-1').click();
    await expect(page.getByTestId('panorama-360-viewer')).toHaveAttribute(
      'data-active-node',
      'pano-cusco-plaza-centro-360',
      { timeout: 15_000 },
    );
    await page.waitForTimeout(500);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '15-tour-360-cusco.png'),
      animations: 'disabled',
    });

    expect(consoleErrors).toEqual([]);
  });

  test('4. Piloto 3D primera persona (Ollantaytambo), luz Kukulcán y transición ferroviaria', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // Piloto 3D caminable en primera persona (Ollantaytambo) + WASD
    await page.goto('/sala/peru/ollantaytambo', { waitUntil: 'load' });
    await page.getByRole('tab', { name: 'Modelo 3D' }).click();
    await page.getByTestId('launch-first-person-3d').click();
    const pilot = page.getByTestId('walkable-3d-pilot');
    await expect(pilot).toBeVisible({ timeout: 15_000 });
    await expect(pilot.locator('canvas')).toBeVisible({ timeout: 15_000 });
    const posBefore = await pilot.getAttribute('data-player-pos');
    await page.keyboard.down('KeyW');
    await expect
      .poll(async () => pilot.getAttribute('data-player-pos'), { timeout: 12_000 })
      .not.toBe(posBefore);
    await page.keyboard.up('KeyW');
    await page.screenshot({
      path: resolve(
        EVIDENCE_DIR,
        '16-piloto-3d-primera-persona-ollantaytambo.png',
      ),
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Volver a modelo' }).click();

    // Simulación didáctica de luz y sombra (Kukulcán, Chichén Itzá)
    await page.goto('/sala/mexico/chichen-itza', { waitUntil: 'load' });
    await expect(page.getByTestId('exploration-progress')).toContainText('1/', {
      timeout: 20_000,
    });
    await page.getByRole('tab', { name: 'Modelo 3D' }).click();
    await page.getByTestId('launch-kukulcan-light').click();
    await expect(page.getByTestId('kukulcan-light-lab')).toBeVisible({
      timeout: 20_000,
    });
    await page.waitForTimeout(400);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '17-simulacion-luz-kukulcan.png'),
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Volver al modelo 3D' }).click();

    // Transición ferroviaria Ollantaytambo -> Machu Picchu
    await page.goto('/sala/peru/ollantaytambo', { waitUntil: 'load' });
    await expect(page.getByTestId('exploration-progress')).toContainText('1/', {
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Siguiente' }).click();
    const trainOverlay = page.getByTestId('station-transition-overlay');
    await expect(trainOverlay).toHaveAttribute('data-transition-kind', 'train');
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '18-transicion-tren-machu-picchu.png'),
      animations: 'disabled',
    });
    await page.waitForURL(/\/sala\/peru\/machu-picchu/, { timeout: 10_000 });

    expect(consoleErrors).toEqual([]);
  });
});
