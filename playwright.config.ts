import { defineConfig, devices } from '@playwright/test';
import { APP_PORT } from './e2e/fixtures.mjs';

const desktop = { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1280, height: 800 } };

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', maxDiffPixels: 50 } },
  use: { baseURL: `http://localhost:${APP_PORT}`, locale: 'fr-FR', timezoneId: 'Europe/Paris' },
  projects: [
    { name: 'desktop', use: desktop },
    {
      name: 'mobile',
      testMatch: /visual\.spec/,
      use: { ...desktop, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
  ],
  webServer: {
    command: 'node e2e/server.mjs',
    url: `http://localhost:${APP_PORT}/about`,
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
  },
});
