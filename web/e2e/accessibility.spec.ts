import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, paths, test } from './fixtures';

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, alvos: nodes.map(({ target }) => target.join(' ')) }))).toEqual([]);
}

for (const path of [...paths, '/404.html']) {
  test(`acessibilidade de ${path}`, async ({ page }) => {
    await page.goto(path);
    await expectAccessible(page);
  });
}

test('acessibilidade com foto ampliada', async ({ page }) => {
  await page.goto('/imoveis/galpao-1/');
  await page.getByRole('button', { name: /Ampliar foto/ }).click();
  await expectAccessible(page);
});

test('acessibilidade com erro no formulário', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Continuar no WhatsApp' }).click();
  await expect(page.locator('#mensagem-erro')).toBeVisible();
  await expectAccessible(page);
});

test('acessibilidade com menu do celular aberto', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Menu exclusivo do celular');
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expectAccessible(page);
});
