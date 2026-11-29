import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EVIDENCE_DIR = resolve(process.cwd(), 'docs/fases/evidencias/fase-1');
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Planeta Tierra 3D y navegación de salas', () => {
  test('la ruta principal renderiza el planeta WebGL a pantalla completa sin scroll ni elementos institucionales', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Canvas WebGL presente a pantalla completa
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15_000 });
    await expect
      .poll(async () => (await canvas.boundingBox())?.width ?? 0, {
        timeout: 10_000,
      })
      .toBeGreaterThanOrEqual(1400);
    await expect
      .poll(async () => (await canvas.boundingBox())?.height ?? 0, {
        timeout: 10_000,
      })
      .toBeGreaterThanOrEqual(880);

    // Sin desplazamiento vertical
    const scrollInfo = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
    }));
    expect(scrollInfo.scrollHeight).toBeLessThanOrEqual(scrollInfo.innerHeight);

    // Sin textos institucionales ni badges de fase en la ruta principal
    await expect(page.getByText(/FASE 1/i)).toHaveCount(0);
    await expect(page.getByText(/UNIVERSIDAD DEL PACÍFICO/i)).toHaveCount(0);
    await expect(page.getByText(/Sala 1 \/ 7/i)).toHaveCount(0);

    // Seleccionar México directamente desde el marcador geográfico del planeta
    const mxMarker = page.getByTestId('globe-marker-mexico');
    await expect(mxMarker).toHaveCSS('opacity', '1', { timeout: 15_000 });
    await mxMarker.click();
    await expect(page).toHaveURL(/\/sala\/mexico$/, { timeout: 12_000 });
    await expect(
      page.getByRole('heading', { name: 'México Mágico', level: 1 }),
    ).toBeVisible();

    // Seleccionar Cancún y verificar recarga + atrás/adelante
    await page.getByRole('link', { name: /Cancún/i }).click();
    await expect(page).toHaveURL(/\/sala\/mexico\/cancun$/);
    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Cancún', level: 1 }),
    ).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/sala\/mexico$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/sala\/mexico\/cancun$/);

    // Verificar rutas utilitarias
    await page.goto('/creditos');
    await expect(
      page.getByRole('heading', { name: /Créditos, Fuentes y Licencias/i }),
    ).toBeVisible();
    await expect(page.getByText('glb-tierra-dia')).toBeVisible();
    await expect(page.getByText('glb-tierra-noche')).toBeVisible();
    await expect(page.getByText('glb-tierra-nubes')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('auditoría axe-core sin violaciones críticas ni serias en inicio y salas', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const urls = [
      '/',
      '/sala/mexico',
      '/sala/peru',
      '/sala/centro-sit',
      '/sala/dashboard',
      '/sala/simulador',
      '/sala/pasaporte',
      '/creditos',
      '/sin-webgl',
      '/admin',
    ];

    for (const url of urls) {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      if (url === '/') {
        await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });
      }
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(
        blocking,
        `Violaciones axe críticas/serias en ${url}: ${JSON.stringify(blocking, null, 2)}`,
      ).toEqual([]);
    }
  });

  test('genera capturas reales del planeta Tierra 3D en 390px, 768px, 1440px y 1920px', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const viewports = [
      { width: 390, height: 844, tag: '390px' },
      { width: 768, height: 1024, tag: '768px' },
      { width: 1440, height: 900, tag: '1440px' },
      { width: 1920, height: 1080, tag: '1920px' },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.locator('canvas')).toBeVisible({ timeout: 15_000 });
      await page.waitForLoadState('networkidle');
      // Esperar carga de texturas y renderizado WebGL estable
      await page.waitForTimeout(1800);
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, `terminal-${vp.tag}.png`),
      });
    }
  });
});
