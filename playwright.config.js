import { defineConfig } from '@playwright/test';

// Browser tests run against the built site, in the Chrome that is already installed.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 3, // each review starts several engines of its own
  timeout: 45000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { channel: 'chrome', baseURL: 'http://localhost:4199', serviceWorkers: 'block' },
  webServer: { command: 'npm run build && npm run preview -- --port 4199 --strictPort', url: 'http://localhost:4199' },
});
