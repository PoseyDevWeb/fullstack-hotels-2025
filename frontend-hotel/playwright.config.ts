import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'

// Charge les variables d'env locales
dotenv.config({ path: '.env.local' })

export default defineConfig({
  testDir: './tests-e2e',
  timeout: 30_000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  use: {
    baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    headless: true,
  },

  // 🚀 Démarre automatiquement le serveur Next.js avant les tests
  webServer: {
    command: 'npm run dev',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    reuseExistingServer: !process.env.CI, // évite de relancer en local
    timeout: 120_000, // 2 min max pour build Next
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
})
