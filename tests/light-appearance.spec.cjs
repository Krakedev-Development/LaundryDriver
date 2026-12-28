const { test, expect } = require('./support/fixtures.cjs');
test('chofer conserva la apariencia clara y la navegación con el sistema oscuro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('laundry.map-theme-mode.v1', 'tactical'));
  await page.goto('/');
  await expect(page.getByRole('tab', { name: 'Mi ruta', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('laundry.map-theme-mode.v1'))).toBeNull();
  await page.getByRole('tab', { name: 'Servicios', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Activos', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Cambiar a modo|Modo Táctico/ })).toHaveCount(0);
  await page.screenshot({ path: 'test-results/light-driver-services.png' });
});
