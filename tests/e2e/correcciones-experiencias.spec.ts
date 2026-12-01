import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EVIDENCE_DIR = resolve(
  process.cwd(),
  'docs/fases/evidencias/correcciones-experiencias',
);
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Sprint de Correcciones — Planeta Tierra y 10 Estaciones', () => {
  test('planeta gira automáticamente, sin botones redundantes y soporta 5 ciclos consecutivos por país + Atrás/Adelante', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (
        res.status() >= 400 &&
        res.url().startsWith('http://127.0.0.1:4321')
      ) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });

    // Verificar ausencia de botones redundantes eliminados en /
    await expect(page.getByRole('button', { name: /Salas/i })).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Pausar rotación/i }),
    ).toHaveCount(0);
    // Solo existen los 2 marcadores geográficos sobre el planeta (no botones duplicados)
    await expect(page.getByRole('button', { name: 'México' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Perú' })).toHaveCount(1);

    // Esperar a que las texturas carguen y el globo esté montado (marcador visible)
    await expect(page.getByTestId('globe-marker-mexico')).toHaveCSS(
      'opacity',
      '1',
      { timeout: 15_000 },
    );
    // Verificar rotación automática continua sin interacción del usuario
    const root = page.locator('#earth-stage-root');
    const rot1 = Number(await root.getAttribute('data-earth-rotation'));
    await page.waitForTimeout(1000);
    const rot2 = Number(await root.getAttribute('data-earth-rotation'));
    expect(rot2).toBeGreaterThan(rot1);

    // Captura de planeta simplificado
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '01-planeta-simplificado-1440px.png'),
    });

    // Probar rotación manual con arrastre y reanudación automática
    await page.mouse.move(720, 450);
    await page.mouse.down();
    await page.mouse.move(790, 450, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(1300);
    const rotAfterManual1 = Number(
      await root.getAttribute('data-earth-rotation'),
    );
    await page.waitForTimeout(700);
    const rotAfterManual2 = Number(
      await root.getAttribute('data-earth-rotation'),
    );
    expect(rotAfterManual2).toBeGreaterThan(rotAfterManual1);

    // 5 ciclos consecutivos Planeta -> México -> Planeta usando el marcador geográfico real
    for (let i = 1; i <= 5; i++) {
      const mxMarker = page.getByTestId('globe-marker-mexico');
      await expect(mxMarker).toHaveCSS('opacity', '1', { timeout: 15_000 });
      await mxMarker.click({ force: true });
      const skipBtn = page.getByRole('button', { name: /Omitir transición/i });
      if (await skipBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
        await skipBtn.click();
      }
      await expect(page).toHaveURL(/\/sala\/mexico$/, { timeout: 12_000 });
      await expect(
        page.getByRole('heading', { name: 'México Mágico', level: 1 }),
      ).toBeVisible({ timeout: 12_000 });

      // Regresar al planeta mediante el logo compacto
      await page.locator('header a[href="/"]').click();
      await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
      await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });
    }

    // 5 ciclos consecutivos Planeta -> Perú -> Planeta usando el marcador geográfico real
    for (let i = 1; i <= 5; i++) {
      const peMarker = page.getByTestId('globe-marker-peru');
      await expect(peMarker).toHaveCSS('opacity', '1', { timeout: 15_000 });
      await peMarker.click({ force: true });
      const skipBtn = page.getByRole('button', { name: /Omitir transición/i });
      if (await skipBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await skipBtn.click();
      }
      await expect(page).toHaveURL(/\/sala\/peru$/, { timeout: 12_000 });
      await expect(
        page.getByRole('heading', { name: 'Perú Ancestral', level: 1 }),
      ).toBeVisible({ timeout: 12_000 });

      await page.locator('header a[href="/"]').click();
      await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
      await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });
    }

    // Verificar Atrás y Adelante del navegador
    await page.goBack();
    await expect(page).toHaveURL(/\/sala\/peru$/, { timeout: 10_000 });
    await page.goForward();
    await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
    await expect(page.getByTestId('globe-marker-mexico')).toHaveCSS(
      'opacity',
      '1',
      { timeout: 15_000 },
    );

    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '02-planeta-tras-5-ciclos-1440px.png'),
    });

    // Captura móvil 390px del planeta simplificado
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '11-movil-planeta-390px.png'),
    });

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('estandarización de las 10 estaciones, hotspots visuales (Lima, Cusco, Oaxaca, Teotihuacán) y orden de modalidades', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (
        res.status() >= 400 &&
        res.url().startsWith('http://127.0.0.1:4321')
      ) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Lima: experiencia interactiva + Plaza Mayor (3 fotos) + Gastronomía peruana (5 platos)
    await page.goto('/sala/peru/lima');
    await expect(
      page.getByRole('heading', { name: 'Lima', level: 1 }),
    ).toBeVisible({ timeout: 15_000 });
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '03-lima-experiencia-1440px.png'),
      animations: 'disabled',
    });

    // Hotspot 1: Plaza Mayor y Centro Histórico
    await page.getByRole('button', { name: /Punto de interés 1/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const img1 = dialog.locator('img').first();
    await expect(img1).toBeVisible();
    expect(
      await img1.evaluate((el: HTMLImageElement) => el.naturalWidth),
    ).toBeGreaterThan(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '04-lima-hotspot-plaza-mayor.png'),
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');

    // Hotspot 2: Gastronomía peruana (Ceviche, Lomo saltado, Causa, Ají de gallina, Anticuchos)
    await page.getByRole('button', { name: /Punto de interés 2/i }).click();
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Ceviche peruano' }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Lomo saltado' }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Causa limeña' }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Ají de gallina' }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Anticuchos peruanos' }),
    ).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '05-lima-hotspot-gastronomia-ceviche.png'),
      animations: 'disabled',
    });

    await dialog.getByRole('button', { name: 'Lomo saltado' }).click();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '06-lima-hotspot-gastronomia-lomo-saltado.png'),
      animations: 'disabled',
    });

    // Captura móvil de Lima con hotspot de gastronomía
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '12-movil-lima-gastronomia-390px.png'),
      animations: 'disabled',
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.keyboard.press('Escape');

    // 2. Cusco: Experiencia interactiva + Hotspot Qorikancha con foto real y enlace a 3D + Vista 360° libre
    await page.goto('/sala/peru/cusco');
    await expect(
      page.getByRole('heading', { name: 'Cusco', level: 1 }),
    ).toBeVisible({ timeout: 15_000 });

    await page.getByRole('button', { name: /Punto de interés 2/i }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: /Ver en 3D/i })).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '08-cusco-hotspot-qorikancha.png'),
      animations: 'disabled',
    });

    await page.getByRole('tab', { name: 'Vista 360°' }).click();
    await expect(page.locator('.psv-container')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '07-cusco-experiencia-360.png'),
      animations: 'disabled',
    });

    // 3. Oaxaca hotspot artesanías y gastronomía
    await page.goto('/sala/mexico/oaxaca');
    await expect(
      page.getByRole('heading', { name: 'Oaxaca', level: 1 }),
    ).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /Punto de interés 2/i }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /Alebrijes/i }).click();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '09-oaxaca-hotspot-artesanias.png'),
      animations: 'disabled',
    });

    // 4. Teotihuacán hotspot Quetzalcóatl con enlace 3D
    await page.goto('/sala/mexico/teotihuacan');
    await expect(
      page.getByRole('heading', { name: 'Teotihuacán', level: 1 }),
    ).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /Punto de interés 2/i }).click();
    await expect(dialog).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '10-teotihuacan-hotspot-quetzalcoatl.png'),
      animations: 'disabled',
    });

    // 5. Verificar orden de modalidades en las 10 estaciones
    const allUrls = [
      '/sala/mexico/ciudad-de-mexico',
      '/sala/mexico/teotihuacan',
      '/sala/mexico/oaxaca',
      '/sala/mexico/chichen-itza',
      '/sala/mexico/cancun',
      '/sala/peru/lima',
      '/sala/peru/cusco',
      '/sala/peru/valle-sagrado',
      '/sala/peru/ollantaytambo',
      '/sala/peru/machu-picchu',
    ];
    for (const url of allUrls) {
      await page.goto(url, { waitUntil: 'load' });
      const tabLocator = page.locator('main [role="tab"]');
      await expect(tabLocator.first()).toBeVisible({
        timeout: 15_000,
      });
      const tabs = await tabLocator.allInnerTexts();
      expect(tabs[0]).toMatch(/Experiencia/i);
      expect(tabs[tabs.length - 1]).toMatch(/Galería/i);
    }

    // 6. Auditoría axe-core en inicio simplificado, Lima y Cusco
    for (const url of ['/', '/sala/peru/lima', '/sala/peru/cusco']) {
      await page.goto(url);
      if (url === '/') {
        await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });
      } else {
        await expect(page.locator('h1')).toBeVisible({ timeout: 15_000 });
      }
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(
        blocking,
        `Violaciones axe en ${url}: ${JSON.stringify(blocking, null, 2)}`,
      ).toEqual([]);
    }

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });
});
