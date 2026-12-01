import { expect, test } from '@playwright/test';

test.describe('Fase 3 — Centro SIT, Dashboard, Simulador y Sala de Cierre', () => {
  test('flujo integral del SIT: KPIs iniciales, flujo, cotización, reserva, persistencia, cancelación, encuesta, cierre y restablecimiento', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // 1. Acceso desde el planeta Tierra al Centro SIT
    await page.goto('/');
    const sitLink = page.getByRole('link', { name: /Abrir Centro de Operaciones SIT/i });
    await expect(sitLink).toBeVisible();
    await sitLink.click();

    // 2. Centro SIT — Flujo animado
    await expect(page).toHaveURL(/\/sala\/centro-sit/);
    await expect(
      page.getByRole('heading', { name: /Funcionamiento del SIT/i }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: /Simular funcionamiento del SIT/i })
      .click();
    await expect(page.getByText(/Demostración visual · Paso 1 de 8/i)).toBeVisible();
    await page.getByRole('button', { name: /Reiniciar/i }).click();

    // 3. Dashboard inteligente — KPIs semilla exactos
    await page.getByRole('button', { name: 'Resumen', exact: true }).click();
    await expect(page.getByText(/62\.400\.000/)).toBeVisible();
    await expect(page.getByText(/45\.900\.000/)).toBeVisible();
    await expect(page.getByText(/16\.500\.000/)).toBeVisible();
    await expect(page.getByText(/75 %/).first()).toBeVisible();
    await expect(page.getByText('4,6 / 5', { exact: true })).toBeVisible();
    await expect(page.getByText(/100 %/).first()).toBeVisible();

    // 3b. Paquetes — Ambos itinerarios visibles simultáneamente e independientes
    await page.getByRole('button', { name: 'Paquetes', exact: true }).click();
    const mxCard = page.locator('[data-package-card="MX-MAGICO"]');
    const peCard = page.locator('[data-package-card="PE-ANCESTRAL"]');
    await expect(mxCard.getByText(/Día 1:/)).toBeVisible();
    await expect(peCard.getByText(/Día 1:/)).toBeVisible();
    // Colapsar México no debe cerrar Perú
    await mxCard.getByRole('button', { name: /Itinerario oficial/i }).click();
    await expect(mxCard.getByText(/Día 1:/)).toBeHidden();
    await expect(peCard.getByText(/Día 1:/)).toBeVisible();
    // Volver a abrir México deja ambos abiertos simultáneamente
    await mxCard.getByRole('button', { name: /Itinerario oficial/i }).click();
    await expect(mxCard.getByText(/Día 1:/)).toBeVisible();
    await expect(peCard.getByText(/Día 1:/)).toBeVisible();

    // 4. Simulador de cotizaciones -> crear reserva confirmada (MX, 2 pax, ocupa HAB-MX-04)
    await page.getByRole('button', { name: 'Cotizaciones', exact: true }).click();
    await page
      .getByRole('button', { name: /Generar cotización simulada/i })
      .click();
    await expect(page.getByText(/Cotización COT-001 generada/i)).toBeVisible();

    await page
      .getByRole('button', { name: /Confirmar reserva simulada/i })
      .click();

    // 5. En Reservas debe aparecer R-007 y persistir al recargar
    await expect(page.getByText('R-007')).toBeVisible();
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Resumen', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Resumen', level: 1 })).toBeVisible();
    // 62.400.000 + 9.600.000 = 72.000.000
    await expect(page.getByText(/72\.000\.000/)).toBeVisible();

    // 6. Control operativo Anexo B (Checklist) y cancelación de R-007
    await page.getByRole('button', { name: 'Reservas', exact: true }).click();
    const r007Row = page.locator('tr', { hasText: 'R-007' });
    await r007Row.getByRole('button', { name: 'Checklist' }).click();
    await expect(
      page.getByText(/Lista de verificación previa al viaje \(Anexo B\)/i),
    ).toBeVisible();
    await page.getByLabel(/1\. Itinerario enviado y aceptado/i).check();
    await expect(page.getByText(/1\/8 \(13 %\)/)).toBeVisible();
    await page.getByRole('button', { name: /Cerrar control operativo/i }).click();

    await r007Row.getByRole('button', { name: 'Cancelar' }).click();
    await page
      .getByRole('button', { name: /Sí, cancelar y liberar cupo/i })
      .click();
    await expect(page.getByText(/Reserva R-007 cancelada/i)).toBeVisible();

    // 6b. Módulo de Promoción y Marketing
    await page.getByRole('button', { name: 'Promoción y Marketing', exact: true }).click();
    await expect(page.getByText(/Dos destinos, miles de historias/i).first()).toBeVisible();
    await expect(page.getByText(/470\.000/).first()).toBeVisible();
    await expect(page.getByText('Sin datos').first()).toBeVisible();

    // 7. Registrar nueva encuesta con opción «Tal vez» y verificar incremento
    await page.getByRole('button', { name: 'Encuestas', exact: true }).click();
    await page.getByRole('button', { name: 'Tal vez', exact: true }).click();
    await page
      .getByRole('button', { name: /Registrar encuesta en el SIT/i })
      .click();
    await expect(page.getByText(/Encuesta C-11 registrada/i)).toBeVisible();

    // 8. Configuración -> Restablecer simulación SIT
    await page.getByRole('button', { name: 'Configuración', exact: true }).click();
    await page
      .getByRole('button', { name: /Restablecer simulación SIT/i })
      .click();
    await page
      .getByRole('button', { name: /Sí, restablecer SIT/i })
      .click();
    await expect(
      page.getByText(/Simulación SIT restablecida a la semilla académica oficial/i),
    ).toBeVisible();

    // Verificar retorno a KPIs semilla exactos
    await page.getByRole('button', { name: 'Resumen', exact: true }).click();
    await expect(page.getByText(/62\.400\.000/)).toBeVisible();

    // 9. Sala de cierre y votación local
    await page.goto('/sala/pasaporte');
    await expect(
      page.getByText(/Dos destinos, miles de historias/i),
    ).toBeVisible();
    await page.getByRole('button', { name: /Perú Ancestral/i }).click();
    await expect(
      page.getByText(/Voto registrado localmente para Perú Ancestral/i),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});
