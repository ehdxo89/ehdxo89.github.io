import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('analytics requires consent and stops after withdrawal', async ({ page }) => {
  const html = readFileSync('dist/index.html', 'utf8');
  test.skip(!html.includes('data-measurement="G-'), 'Build with PUBLIC_GA_ID to enable metrics');
  let requests = 0;
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('https://www.googletagmanager.com/')) requests++;
    return route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: html })
      : route.abort();
  });
  await page.goto('https://ehdxo89.github.io/?private=test');
  const choose = async value => {
    await Promise.all([page.waitForEvent('load'), page.locator('[data-choice="'+value+'"]').click()]);
  };
  expect(requests).toBe(0);
  await choose('no');
  expect(requests).toBe(0);
  await page.locator('[data-settings]').click();
  await choose('yes');
  expect(requests).toBe(1);
  await page.locator('[data-settings]').click();
  await choose('no');
  expect(requests).toBe(1);
});
