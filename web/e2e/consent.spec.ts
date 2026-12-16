import { expect, test, trackedEvents } from './fixtures';

test('nada externo carrega antes do aceite nem depois da recusa', async ({ page, externalRequests }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Terrenos' }).click();
  await page.getByRole('button', { name: 'Recusar' }).click();
  await page.goto('/imoveis/galpao-1/');
  await expect(page.getByRole('region', { name: 'Aviso de cookies' })).toBeHidden();
  expect(externalRequests).toEqual([]);
  expect(await trackedEvents(page)).toEqual([]);
});

test('aceite carrega o Analytics e envia eventos sem o texto da mensagem', async ({ page, externalRequests }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect.poll(() => externalRequests).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-TESTE00']);

  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.getByLabel('Conte o que sua operação precisa').fill('mensagem privada');
  await page.getByRole('button', { name: 'Continuar no WhatsApp' }).click();
  await page.getByRole('button', { name: 'Carregar mapa do Google' }).click();
  await page.getByRole('link', { name: 'Galpão 2', exact: true }).click();
  await expect(page).toHaveURL(/galpao-2/);

  await expect.poll(() => trackedEvents(page)).toEqual([
    { event: 'whatsapp_click', position: 'formulario' },
    { event: 'map_open' },
    { event: 'property_view', property: 'galpao-2' },
  ]);
  expect(await page.evaluate(() => JSON.stringify(window.dataLayer?.map((item) => Array.from(item as IArguments))))).not.toContain('mensagem privada');
});

test('revogar apaga os cookies do Analytics e descarrega o script', async ({ page, context, baseURL }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await context.addCookies([{ name: '_ga', value: 'teste', url: baseURL! }]);
  await page.getByRole('button', { name: 'Preferências de cookies' }).click();
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Recusar' }).click()]);
  expect(await context.cookies()).toEqual([]);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
});
