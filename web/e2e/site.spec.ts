import { expect, paths, test } from './fixtures';

test('páginas abrem com conteúdo, sem rolagem lateral e sem links quebrados', async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of paths) {
    expect((await page.goto(path))?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''));
    hrefs.forEach((href) => links.add(href.split('#')[0] || '/'));
  }
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test('endereço inexistente mostra a página 404', async ({ request }) => {
  const response = await request.get('/nao-existe/');
  expect(response.status()).toBe(404);
  expect(await response.text()).toContain('Página não encontrada');
});

test('filtro atualiza a lista e o endereço', async ({ page }) => {
  await page.goto('/imoveis/?tipo=terreno');
  await expect(page.getByRole('article')).toHaveCount(4);
  await page.getByRole('button', { name: 'Galpões' }).click();
  await expect(page).toHaveURL(/\?tipo=galpao$/);
  await expect(page.getByRole('status')).toHaveText('4 imóveis');
  await page.getByRole('button', { name: 'Todos' }).click();
  await expect(page.getByRole('article')).toHaveCount(8);
});

test('FAQ abre uma resposta por vez', async ({ page }) => {
  await page.goto('/');
  const open = page.locator('details[open]');
  await page.getByText('Que tipo de licença os terrenos possuem?').click();
  await expect(open).toHaveCount(1);
  await page.getByText('Por que instalar minha empresa na Tecla?').click();
  await expect(open).toHaveCount(1);
  await expect(open).toContainText('grandes centros');
});

test('formulário exige mensagem e preserva caracteres especiais', async ({ page }) => {
  await page.goto('/');
  const submit = page.getByRole('button', { name: 'Continuar no WhatsApp' });
  await submit.click();
  await expect(page.getByText('Escreva uma mensagem antes de continuar.')).toBeVisible();

  const message = 'Galpão & terreno #1 100%';
  await page.evaluate(() => {
    window.open = (url) => {
      document.body.dataset.opened = String(url);
      return null;
    };
  });
  await page.getByLabel('Conte o que sua operação precisa').fill(message);
  await submit.click();
  const opened = new URL((await page.locator('body').getAttribute('data-opened')) ?? '');
  expect(opened.pathname).toBe('/5511999518465');
  expect(opened.searchParams.get('text')).toBe(message);
});

test('foto amplia e fecha pelo teclado', async ({ page }) => {
  await page.goto('/imoveis/galpao-1/');
  const trigger = page.getByRole('button', { name: /Ampliar foto/ });
  await trigger.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('Galpão 3 mostra também a foto aérea', async ({ page }) => {
  await page.goto('/imoveis/galpao-3/');
  await page.getByRole('button', { name: /Vista aérea do Galpão 3/ }).click();
  const photo = page.getByRole('dialog').getByRole('img');
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('contato rápido do celular cita o imóvel aberto', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Barra exclusiva do celular');
  await page.goto('/imoveis/galpao-3/');
  const link = page.getByRole('complementary', { name: 'Contato rápido' }).getByRole('link', { name: /WhatsApp/ });
  await expect(link).toBeVisible();
  expect(decodeURIComponent((await link.getAttribute('href')) ?? '')).toContain('Galpão 3');
});

test('menu do celular abre, navega e fecha', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Menu exclusivo do celular');
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'Contato' }).click();
  await expect(page.getByRole('navigation', { name: 'Menu' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Fale com a equipe da Tecla' })).toBeInViewport();
});
