import { defineConfig, devices } from '@playwright/test';
const production = process.env.READER_TEST_PRODUCTION === '1';
const baseURL =
  process.env.READER_TEST_BASE_URL ||
  (production ? 'http://127.0.0.1:4173' : 'http://127.0.0.1:5173');
export default defineConfig({
  testDir: './e2e',
  outputDir: '../workspace/quran-reader-artifacts/test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Discovery is not an execution result: do not overwrite the last run's
  // JSON/HTML evidence when a maintainer uses `playwright test --list`.
  reporter: process.argv.includes('--list') ? 'list' : [
    ['json', { outputFile: '../workspace/quran-reader-artifacts/reports/playwright-results.json' }],
    ['list'],
    ['html', { open: 'never', outputFolder: '../workspace/quran-reader-artifacts/playwright-report' }],
  ],
  use: {
    permissions: ['clipboard-read', 'clipboard-write'],
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.READER_TEST_BASE_URL
    ? undefined
    : {
        command: production
          ? 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort'
          : 'npm run dev -- --host 127.0.0.1 --strictPort',
        url: baseURL,
        reuseExistingServer: !production && !process.env.CI,
      },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile',
      use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' },
    },
  ],
});
