import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4180/', trace: 'off' },
  webServer: { command: 'PORT=4180 node scripts/serve.mjs', url: 'http://localhost:4180/', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /\.desktop\.spec\.js$/ },
    { name: 'tablet', use: { ...devices['Galaxy Tab S4'] }, testIgnore: /\.desktop\.spec\.js$/ },
    { name: 'tablet-landscape', use: { ...devices['Galaxy Tab S4 landscape'] }, testIgnore: /\.desktop\.spec\.js$/ },
  ],
});
