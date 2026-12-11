// playwright.config.ts (example)
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Run every test in parallel; also balances shards at test level.
  fullyParallel: true,
  // Fail CI if someone commits a focused test.
  forbidOnly: !!process.env.CI,
  // Retries only in CI: locally a failure should fail fast and visibly.
  retries: process.env.CI ? 2 : 0,
  // One worker per CI job; scale out with shards, not overloaded runners.
  workers: process.env.CI ? 1 : undefined,
  // Hard ceiling so a hung run still produces a report.
  globalTimeout: process.env.CI ? 30 * 60 * 1000 : undefined,
  // Blob reports on CI so shards can be merged; HTML locally.
  reporter: process.env.CI ? 'blob' : 'html',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    // Record a trace only when a failed test is retried.
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
