import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4177/unison-kids/',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'iphone-390', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'ipad', use: { browserName: 'chromium', viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'desktop-1280', use: { browserName: 'chromium', viewport: { width: 1280, height: 720 }, hasTouch: false } },
  ],
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4177 --strictPort',
    url: 'http://127.0.0.1:4177/unison-kids/',
    reuseExistingServer: true,
    timeout: 20000,
  },
})
