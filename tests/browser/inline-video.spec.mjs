import { test, expect } from '@playwright/test';

for (const slug of ['reading-route-video', 'pxpad', 'cases']) {
  test(slug + ' starts inline once and respects reduced motion', async ({ page }) => {
    // Exercise a blocked play request without depending on an installed H.264 codec.
    await page.addInitScript(() => {
      HTMLVideoElement.prototype.play = function () {
        this.dataset.attempts = String(Number(this.dataset.attempts || 0) + 1);
        return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
      };
    });
    for (const reducedMotion of ['no-preference', 'reduce']) {
      await page.emulateMedia({ reducedMotion });
      await page.goto(slug === 'cases' ? '/cases/' : '/studies/' + slug + '/');
      const video = page.locator('article video');
      await video.evaluate(v => v.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(video).toBeInViewport({ ratio: 0.5 });
      await expect(video).toHaveJSProperty('controls', true);
      await expect(video).toHaveJSProperty('playsInline', true);
      await expect(video).toHaveJSProperty('muted', true);
      if (reducedMotion === 'reduce') {
        await expect(video).not.toHaveAttribute('data-attempts');
      } else {
        await expect(video).toHaveAttribute('data-attempts', '1');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
