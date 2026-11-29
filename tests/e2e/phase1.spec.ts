import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EVIDENCE_DIR = resolve(process.cwd(), 'docs/fases/evidencias/fase-1');
mkdirSync(EVIDENCE_DIR, { recursive: true });

test.describe('Fase 1 — Navegación, accesibilidad y evidencias visuales', () => {
  test('navega por las 7 salas, conserva recarga y soporta atrás/adelante sin errores', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Experiencias que inspiran/i }),
    ).toBeVisible();

    // Ir a México Mágico sin recarga completa
    await page.getByRole('button', { name: /Explorar México Mágico/i }).click();
    await expect(page).toHaveURL(/\/sala\/mexico$/);
    await expect(
      page.getByRole('heading', { name: 'México Mágico', level: 1 }),
    ).toBeVisible();

    // Seleccionar Cancún (extensión opcional)
    await page.getByRole('link', { name: /Cancún/i }).click();
    await expect(page).toHaveURL(/\/sala\/mexico\/cancun$/);
    await expect(
      page.getByText(/Extensión opcional del paquete/i),
    ).toBeVisible();

    // Recarga directa en la URL de la estación
    await page.reload();
    await expect(page).toHaveURL(/\/sala\/mexico\/cancun$/);
    await expect(
      page.getByRole('heading', { name: 'Cancún', level: 2 }),
    ).toBeVisible();

    // Navegación atrás y adelante del navegador
    await page.goBack();
    await expect(page).toHaveURL(/\/sala\/mexico$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/sala\/mexico\/cancun$/);

    // Abrir menú de exploración y recorrer las salas restantes
    const roomPaths: { label: RegExp; url: RegExp; heading: RegExp }[] = [
      {
        label: /Perú Ancestral/i,
        url: /\/sala\/peru$/,
        heading: /Perú Ancestral/i,
      },
      {
        label: /Centro de Sistemas de Información Turísticos/i,
        url: /\/sala\/centro-sit$/,
        heading: /Arquitectura del Sistema de Información Turístico/i,
      },
      {
        label: /Dashboard Inteligente/i,
        url: /\/sala\/dashboard$/,
        heading: /Tablero Dinámico de Indicadores/i,
      },
      {
        label: /Simulador de Cotizaciones y Reservas/i,
        url: /\/sala\/simulador$/,
        heading: /Planea tu viaje/i,
      },
      {
        label: /Pasaporte Turístico/i,
        url: /\/sala\/pasaporte$/,
        heading: /Pasaporte del Explorador y Cierre/i,
      },
    ];

    for (const target of roomPaths) {
      await page.getByRole('button', { name: /Abrir menú de exploración/i }).click();
      await page
        .locator('#exploration-drawer')
        .getByRole('link', { name: target.label })
        .click();
      await expect(page).toHaveURL(target.url);
      await expect(
        page.getByRole('heading', { name: target.heading, level: 1 }),
      ).toBeVisible();
    }

    // Rutas utilitarias directas
    await page.goto('/creditos');
    await expect(
      page.getByRole('heading', { name: /Créditos, Fuentes y Licencias/i }),
    ).toBeVisible();

    await page.goto('/sin-webgl');
    await expect(
      page.getByRole('heading', { name: /Exploración alternativa sin WebGL/i }),
    ).toBeVisible();

    await page.goto('/admin');
    await expect(
      page.getByRole('heading', { name: /Panel Administrativo/i }),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('controles de accesibilidad, audio y modal funcionan por teclado', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Control de movimiento reducido
    const reducedBtn = page.getByRole('button', {
      name: /Reducir movimiento/i,
    });
    await reducedBtn.click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-reduced-motion',
      'true',
    );

    // Control de audio (inicia silenciado sin autoplay)
    const audioBtn = page.getByRole('button', {
      name: /Activar audio \(silenciado\)/i,
    });
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'false');
    await audioBtn.click();
    await expect(
      page.getByRole('button', { name: /Silenciar audio/i }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Modal de ayuda y cierre con Escape
    await page
      .getByRole('button', { name: /Información de navegación y accesibilidad/i })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('auditoría automatizada axe-core sin violaciones críticas ni serias', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const urls = [
      '/',
      '/sala/mexico',
      '/sala/mexico/cancun',
      '/sala/peru',
      '/sala/peru/machu-picchu',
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

  test('genera evidencias visuales reales en 390px, 768px, 1440px y 1920px', async ({
    page,
  }) => {
    const viewports = [
      { width: 390, height: 844, tag: '390px' },
      { width: 768, height: 1024, tag: '768px' },
      { width: 1440, height: 900, tag: '1440px' },
      { width: 1920, height: 1080, tag: '1920px' },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, `terminal-${vp.tag}.png`),
        fullPage: true,
      });
    }

    // Evidencias adicionales de salas clave en escritorio (1440px)
    await page.setViewportSize({ width: 1440, height: 900 });
    const extraViews: { url: string; file: string }[] = [
      { url: '/sala/mexico/cancun', file: 'sala-2-mexico-cancun-1440px.png' },
      {
        url: '/sala/peru/machu-picchu',
        file: 'sala-3-peru-machu-picchu-1440px.png',
      },
      { url: '/sala/centro-sit', file: 'sala-4-centro-sit-1440px.png' },
      { url: '/sala/dashboard', file: 'sala-5-dashboard-1440px.png' },
      { url: '/sala/simulador', file: 'sala-6-simulador-1440px.png' },
      { url: '/sala/pasaporte', file: 'sala-7-pasaporte-1440px.png' },
      { url: '/creditos', file: 'creditos-1440px.png' },
    ];

    for (const view of extraViews) {
      await page.goto(view.url);
      await page.waitForLoadState('networkidle');
      await page.screenshot({
        path: resolve(EVIDENCE_DIR, view.file),
        fullPage: true,
      });
    }
  });
});
