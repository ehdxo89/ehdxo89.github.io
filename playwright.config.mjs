import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:49383';
export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 49383 --ignore-lock',
    url: baseURL,
  },
  projects: ['chromium', 'webkit'].flatMap(browserName => [
    { name: `${browserName}-narrow`, use: { browserName, viewport: { width: 320, height: 800 } } },
    { name: `${browserName}-desktop`, use: { browserName, viewport: { width: 1440, height: 900 } } },
  ]),
});
