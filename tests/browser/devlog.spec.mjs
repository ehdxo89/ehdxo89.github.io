import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const articlePath = '/studies/devlog-responsive-study-navigation/';
const articleLink = `a[href="${articlePath}"]`;
const screens = [['home', '/'], ['studies', '/studies/'], ['article', articlePath]];

test('home study action fits with its full label', async ({ page }) => {
  await page.goto('/');
  if (process.env.DEVLOG_BROWSER_MUTATION === 'clipped-action') {
    await page.addStyleTag({ content: '.home-primary { max-width: 24px; overflow: hidden; white-space: nowrap }' });
  }
  const action = page.getByRole('link', { name: '스터디 읽기' });
  await expect(action).toBeVisible();
  const fits = await action.evaluate(link => {
    const box = link.getBoundingClientRect();
    return box.left >= 0 && box.right <= innerWidth &&
      link.scrollWidth <= link.clientWidth && link.scrollHeight <= link.clientHeight;
  });
  expect(fits, 'Study action and its label must fit').toBe(true);
});

test('keyboard skips the menu and opens a study with visible focus', async ({ page, browserName }) => {
  const nextControl = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.goto('/');
  if (process.env.DEVLOG_BROWSER_MUTATION === 'hidden-focus') {
    await page.addStyleTag({ content: '.home-primary:focus-visible { outline: none !important }' });
  }
  await page.keyboard.press(nextControl);
  await expect(page.getByRole('link', { name: '본문으로 이동' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press(nextControl);
  const studyAction = page.getByRole('link', { name: '스터디 읽기' });
  await expect(studyAction).toBeFocused();
  await expect(studyAction, 'Study action must show a keyboard focus outline').toHaveCSS('outline-style', 'solid');
  await expect(studyAction).not.toHaveCSS('outline-width', '0px');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/studies\/$/);
  await page.getByRole('searchbox').focus();
  await page.keyboard.press(nextControl);
  await expect(page.getByLabel('주제')).toBeFocused();
  await page.keyboard.press(nextControl);
  const post = page.locator('.post-item').first();
  await expect(post).toBeFocused();
  const href = await post.getAttribute('href');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(url => url.pathname === href);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('link', { name: '← 스터디 목록', exact: true }).click();
  await expect(page).toHaveURL(/\/studies\/$/);
});

test('body search combines with topic and handles empty results', async ({ page }) => {
  await page.goto('/studies/');
  const search = page.getByRole('searchbox', { name: '글 검색' });
  const topic = page.getByLabel('주제');
  const count = page.locator('#study-count');
  const match = page.locator('a[href="/studies/nxnative-arm64-study/"]');
  await expect(match).toBeVisible();
  await expect(match).not.toContainText('Apple GPU');
  await search.fill('Apple GPU');
  await expect(count).toHaveText(/^\d+개의 글$/);
  await expect(match).toBeVisible();
  const tags = JSON.parse(await match.locator('..').getAttribute('data-tags'));
  const values = await topic.locator('option').evaluateAll(options => options.map(option => option.value));
  await topic.selectOption(values.find(value => value && !tags.includes(value)));
  await expect(count).toHaveText(/^\d+개의 글$/);
  await expect(match).toBeHidden();
  await topic.selectOption(tags[0]);
  await expect(count).toHaveText(/^\d+개의 글$/);
  await expect(match).toBeVisible();
  await search.fill('devlog-no-match-z7xyk932');
  await expect(count).toHaveText('0개의 글');
  await expect(page.getByText('검색 결과가 없습니다.', { exact: false })).toBeVisible();
  await search.fill('');
  await topic.selectOption('');
  await expect(match).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('study links remain available', async ({ page }) => {
    await page.goto('/studies/');
    await expect(page.getByRole('searchbox')).toBeHidden();
    await page.locator(articleLink).first().click();
    await expect(page).toHaveURL(new RegExp(articlePath + '$'));
  });
});

for (const colorScheme of ['light', 'dark']) {
  test(`core pages in ${colorScheme} theme`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const [screen, route] of screens) {
      await test.step(screen, async () => {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const background = await page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor);
        const [red, green, blue] = background.match(/\d+/g).map(Number);
        expect((red + green + blue) / 3 < 128, 'Body background must follow the theme')
          .toBe(colorScheme === 'dark');
        if (screen === 'studies') await expect(page.getByRole('searchbox')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), 'Page must fit viewport')
          .toBeLessThanOrEqual(page.viewportSize().width);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        expect.soft(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })))
          .toEqual([]);
        await testInfo.attach(`${screen}-${colorScheme}`, {
          body: await page.screenshot({ animations: 'disabled' }),
          contentType: 'image/png',
        });
      });
    }
  });
}
