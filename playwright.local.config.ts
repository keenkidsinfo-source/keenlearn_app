import { defineConfig, devices } from '@playwright/test'

// Local, isolated E2E: the real app (next dev or next start) against a local
// Postgres seeded with synthetic students by tests/e2e/local/seed-local.ts.
// Never point this at production — global setup refuses non-local databases.
//   DATABASE_URL=postgres://…@127.0.0.1:…/db  (app must use the same DB)
//   BASE_URL=http://localhost:3000 npx playwright test -c playwright.local.config.ts
export default defineConfig({
  testDir: './tests/e2e/local',
  globalSetup: './tests/e2e/local/global-setup.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1366, height: 768 },
    launchOptions: {
      // TurboWarp's stage needs WebGL; SwiftShader provides it in headless Chromium.
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } }],
})
