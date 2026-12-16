/* =========================================================================
   playwright.config.ts — testes de responsividade e navegação
   -------------------------------------------------------------------------
   `npm test` faz o build, sobe o preview e roda os testes em 8 tamanhos
   (360 → 1920), incluindo notebooks com zoom do sistema (1180 e 1366). Ver tests/site.spec.ts.
   ========================================================================= */
import { defineConfig, devices } from '@playwright/test';

const BASE = '/portofolio-developer-automation-cientista/';

export default defineConfig({
  testDir: './tests',
  // A home é pesada (cena 3D renderizada por software no teste). Com vários
  // navegadores em paralelo, testes levavam 25–36 s e estouravam os limites
  // antigos (45 s / 5 s) por falta de CPU, não por bug: folga maior aqui.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:4322${BASE}`,
    colorScheme: 'dark',
    launchOptions: { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  webServer: {
    command: 'npm run build && npx astro preview --port 4322 --ignore-lock',
    url: `http://localhost:4322${BASE}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'celular-360', use: { ...devices['Galaxy S9+'], viewport: { width: 360, height: 740 } } },
    { name: 'iphone-390', use: { ...devices['iPhone 14'], browserName: 'chromium' } },
    { name: 'celular-deitado', use: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } },
    { name: 'tablet-768', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'notebook-1180', use: { viewport: { width: 1180, height: 820 } } },
    { name: 'notebook-1366', use: { viewport: { width: 1366, height: 768 } } },
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-1920', use: { viewport: { width: 1920, height: 1080 } } },
  ],
});
