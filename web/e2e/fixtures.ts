import { test as base, expect, type Page } from '@playwright/test';

export const paths = [
  '/',
  '/imoveis/',
  ...['galpao-1', 'galpao-2', 'galpao-3', 'banca-santa-fe', 'terreno-1', 'terreno-2', 'terreno-3', 'terreno-4'].map(
    (slug) => `/imoveis/${slug}/`,
  ),
  '/privacidade/',
];

/** Bloqueia acessos externos e falha se a página gerar erros. */
export const test = base.extend<{ externalRequests: string[] }>({
  externalRequests: [
    async ({ page, baseURL }, use) => {
      const external: string[] = [];
      const errors: string[] = [];
      await page.route(
        (url) => url.origin !== baseURL,
        (route) => {
          external.push(route.request().url());
          return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
        },
      );
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      await use(external);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

/** Eventos enviados ao Analytics, sem os comandos de configuração. */
export function trackedEvents(page: Page) {
  return page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((item) => Array.from(item as IArguments) as [string, string, Record<string, string>])
      .filter(([command]) => command === 'event')
      .map(([, event, params]) => ({ event, ...params })),
  );
}

export { expect };
