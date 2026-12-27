import { defineConfig } from '@playwright/test'

const external = process.env.TEST_URL
const url = external || 'http://127.0.0.1:5181/'
export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  expect: { timeout: 8000 },
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: url,
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: external
    ? undefined
    : {
        command: 'npm run dev -- --port 5181 --strictPort',
        url,
        reuseExistingServer: true,
        timeout: 60000,
      },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    {
      name: 'webkit',
      use: {
        browserName: 'webkit',
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 1,
        viewport: { width: 390, height: 844 },
        launchOptions: process.env.WEBKIT_PATH ? { executablePath: process.env.WEBKIT_PATH } : {},
      },
    },
  ],
})
