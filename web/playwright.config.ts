import { defineConfig, devices } from '@playwright/test';

const port = 4173;

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'computador', use: { ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL } },
    { name: 'celular', use: { ...devices['Pixel 7'], channel: process.env.PLAYWRIGHT_CHANNEL } },
  ],
  webServer: {
    // Versão separada, com um ID fictício do Analytics, para testar o consentimento sem alterar `out/`.
    command: `npm run build && node scripts/serve.ts out-e2e ${port}`,
    env: { BUILD_DIR: 'out-e2e', NEXT_PUBLIC_GA_ID: 'G-TESTE00' },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
