import { defineConfig, devices } from '@playwright/test';

/** E2E_PORT lets two checkouts run their suites side by side. */
const port = process.env.E2E_PORT ?? 4180;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}/`, trace: 'off' },
  webServer: { command: `PORT=${port} node scripts/serve.mjs`, url: `http://localhost:${port}/`, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /\.desktop\.spec\.js$/ },
    { name: 'tablet', use: { ...devices['Galaxy Tab S4'] }, testIgnore: /\.desktop\.spec\.js$/ },
    { name: 'tablet-landscape', use: { ...devices['Galaxy Tab S4 landscape'] }, testIgnore: /\.desktop\.spec\.js$/ },
  ],
});
