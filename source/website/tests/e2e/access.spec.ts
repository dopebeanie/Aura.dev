import { expect, test } from '@playwright/test';

test('unconfigured account service has a clear state and no public EXE link', async ({ page }) => {
  await page.goto('./#access');
  await expect(page.locator('#access')).toContainText('Кабинет ещё не подключён');
  await expect(page.locator('a[href$=".exe"]')).toHaveCount(0);
});

test('published account endpoint connects header and registration without rebuilding', async ({ page }) => {
  await page.route('**/account-config.json', route => route.fulfill({json:{accountUrl:'https://account.example.test/account/'}}));
  await page.goto('./#access');
  await expect(page.locator('#access .button-primary')).toHaveAttribute('href', 'https://account.example.test/account/?lang=ru');
  await expect(page.locator('.header-cta')).toHaveAttribute('href', 'https://account.example.test/account/');
});

test('unsafe account destinations cannot become navigation links', async ({ page }) => {
  await page.route('**/account-config.json', route => route.fulfill({json:{accountUrl:'javascript:alert(1)'}}));
  await page.goto('./#access');
  await expect(page.locator('#access .button-primary')).toHaveCount(0);
});

test('built asset URLs and canonical URL use the actual GitHub Pages project base', async ({ page }) => {
  const failed:string[] = [];
  page.on('requestfailed', request => failed.push(request.url()));
  page.on('response', response => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
  await page.goto('./');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://dopebeanie.github.io/Aura.dev/');
  await expect(page.locator('script[type="module"]')).toHaveAttribute('src', /^\/Aura\.dev\/assets\//);
  await expect(page.locator('.hero-image-frame img')).not.toHaveJSProperty('naturalWidth', 0);
  expect(failed).toEqual([]);
});
