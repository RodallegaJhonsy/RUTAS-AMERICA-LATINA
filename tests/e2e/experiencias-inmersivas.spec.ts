import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EVIDENCE_DIR = resolve(
  process.cwd(),
  'docs/fases/evidencias/experiencias-inmersivas',
);
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Sprint Experiencias Inmersivas — México Mágico y Perú Ancestral', () => {
  test('flujo México Mágico: bienvenida, mapa, paquete, 5 estaciones y visor 360° real', async ({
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
      const url = res.url();
      if (res.status() >= 400 && url.startsWith('http://127.0.0.1:4321')) {
        failedRequests.push(`${res.status()} ${url}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Bienvenida México Mágico
    await page.goto('/sala/mexico');
    await expect(
      page.getByRole('heading', { name: 'México Mágico', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText(/Costo base estimado/i)).toHaveCount(0);
    await expect(page.getByText(/Módulo planificado/i)).toHaveCount(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '02-mexico-bienvenida-1440px.png'),
      animations: 'disabled',
    });

    // Mapa interactivo de ruta
    await page.getByRole('button', { name: /Explorar mapa/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '03-mexico-mapa-ruta-1440px.png'),
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');

    // Panel Detalles del paquete (sin costos internos)
    await page.getByRole('button', { name: /Ver paquete/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/COP \$4\.800\.000/)).toBeVisible();
    await expect(page.getByText(/3\.650\.000/)).toHaveCount(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '04-mexico-paquete-panel-1440px.png'),
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');

    // 5 estaciones mexicanas
    const mxStations = [
      ['ciudad-de-mexico', '05-mx-01-ciudad-de-mexico.png'],
      ['teotihuacan', '06-mx-02-teotihuacan.png'],
      ['oaxaca', '07-mx-03-oaxaca.png'],
      ['chichen-itza', '08-mx-04-chichen-itza.png'],
      ['cancun', '09-mx-05-cancun.png'],
    ] as const;

    for (const [slug, file] of mxStations) {
      await page.goto(`/sala/mexico/${slug}`);
      await expect(page.locator('h1')).toBeVisible({ timeout: 15_000 });
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, file),
        animations: 'disabled',
      });
    }

    // Visor 360° real en Teotihuacán
    await page.goto('/sala/mexico/teotihuacan');
    await page.getByRole('tab', { name: /Vista 360°/i }).click();
    await expect(page.locator('.psv-container')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '17-visor-360-teotihuacan.png'),
      animations: 'disabled',
    });

    // Móvil México
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/sala/mexico');
    await expect(
      page.getByRole('heading', { name: 'México Mágico', level: 1 }),
    ).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '20-movil-mexico-bienvenida-390px.png'),
      animations: 'disabled',
    });

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('flujo Perú Ancestral: bienvenida, mapa, 5 estaciones, hotspot, trivia/sello y visor 3D', async ({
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
      const url = res.url();
      if (res.status() >= 400 && url.startsWith('http://127.0.0.1:4321')) {
        failedRequests.push(`${res.status()} ${url}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Bienvenida Perú Ancestral
    await page.goto('/sala/peru');
    await expect(
      page.getByRole('heading', { name: 'Perú Ancestral', level: 1 }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Costo base estimado/i)).toHaveCount(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '10-peru-bienvenida-1440px.png'),
      animations: 'disabled',
    });

    // Mapa interactivo de Perú
    await page.getByRole('button', { name: /Explorar mapa/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '11-peru-mapa-ruta-1440px.png'),
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');

    // 5 estaciones peruanas
    const peStations = [
      ['lima', '12-pe-01-lima.png'],
      ['cusco', '13-pe-02-cusco.png'],
      ['valle-sagrado', '14-pe-03-valle-sagrado.png'],
      ['ollantaytambo', '15-pe-04-ollantaytambo.png'],
      ['machu-picchu', '16-pe-05-machu-picchu.png'],
    ] as const;

    for (const [slug, file] of peStations) {
      await page.goto(`/sala/peru/${slug}`);
      await expect(page.locator('h1')).toBeVisible();
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, file),
        animations: 'disabled',
      });
    }

    // Hotspot en Machu Picchu
    await page.goto('/sala/peru/machu-picchu');
    await page.getByRole('button', { name: /Punto de interés 1/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '19-hotspot-machu-picchu.png'),
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');

    // Trivia y sello en Machu Picchu
    await page.getByRole('button', { name: /Trivia y sello/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /Coordinación anticipada/i }).click();
    await expect(page.getByText(/Has desbloqueado/i)).toBeVisible();
    await page.keyboard.press('Escape');
    const keepExploring = page.getByRole('button', {
      name: /Seguir explorando/i,
    });
    if (await keepExploring.isVisible()) {
      await keepExploring.click();
    }

    // Visor 3D Sketchfab en Machu Picchu (carga bajo demanda)
    await page.getByRole('tab', { name: /Modelo 3D/i }).click();
    await expect(
      page.getByRole('button', { name: /Cargar modelo 3D interactivo/i }),
    ).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '18-visor-3d-machu-picchu.png'),
      animations: 'disabled',
    });

    // Móvil Machu Picchu
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/sala/peru/machu-picchu');
    await expect(
      page.getByRole('heading', { name: 'Machu Picchu', level: 1 }),
    ).toBeVisible();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, '21-movil-machu-picchu-390px.png'),
      animations: 'disabled',
    });

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('auditoría axe-core sin violaciones críticas ni serias en México y Perú', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const url of [
      '/sala/mexico',
      '/sala/mexico/teotihuacan',
      '/sala/mexico/cancun',
      '/sala/peru',
      '/sala/peru/cusco',
      '/sala/peru/machu-picchu',
    ]) {
      await page.goto(url);
      await expect(page.locator('h1')).toBeVisible({ timeout: 15_000 });
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(
        blocking,
        `Violaciones axe en ${url}: ${JSON.stringify(blocking, null, 2)}`,
      ).toEqual([]);
    }
  });
});
