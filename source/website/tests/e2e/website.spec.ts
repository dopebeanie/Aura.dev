import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('serves a server-rendered Russian home page, data-backed hero and project links', async ({ page }) => {
  await expect(page).toHaveTitle(/Aura\.dev/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('#catalog .feature-card')).toHaveCount(69);
  await expect(page.locator('.hero-image-frame img')).toHaveAttribute('src', /menu-night-ru\.png$/);
  await expect(page.locator('.hero-product')).toContainText('1280 × 720');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /GTA/);
  await expect(page.getByRole('link', { name: 'Открыть GitHub' }).first()).toHaveAttribute('href', 'https://github.com/dopebeanie/Aura.dev');
  await expect(page.getByRole('link', { name: 'Скачать ASI' })).toHaveCount(0);
});

test('searches Russian keywords, English menu names and combined categories', async ({ page }) => {
  const search = page.getByRole('searchbox');
  await search.fill('патроны');
  await expect(page.locator('#catalog .feature-card')).toHaveCount(1);
  await expect(page.locator('#feature-esp-equipment')).toContainText('Оружие и патроны');
  await search.fill('smooth');
  await expect(page.locator('#feature-smooth')).toContainText('Плавное наведение');
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click();
  await page.getByRole('button', { name: /Player ESP/ }).first().click();
  await expect(page.locator('#feature-esp-identity')).toContainText('Имя, ID, дистанция и состояние', { timeout: 4000 });
  await expect(page.getByText(/Найдено/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click();
  await expect(search).toHaveValue('');
});

test('shows a real empty state and restores the complete feature set', async ({ page }) => {
  const search = page.getByRole('searchbox');
  await search.fill('unfindable-config-name-904');
  await expect(page.getByText('Такой настройки не нашлось.')).toBeVisible();
  await page.getByRole('button', { name: 'Сбросить фильтры' }).last().click();
  await expect(page.locator('#catalog .feature-card')).toHaveCount(69);
});

test('switches locale routes, updates content and retains a deep link', async ({ page, isMobile }) => {
  await page.goto('./#installation');
  await page.getByRole('link', { name: /EN.*English/ }).click();
  await expect(page).toHaveURL(/\/en\/#installation$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toContainText('Your San Andreas.');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.hero-image-frame img')).toHaveAttribute('src', /menu-day\.png$/);
  if (isMobile) await expect(page.locator('body')).toHaveCSS('background-color', /rgb/);
});

test('opens and closes the accessible screenshot lightbox with keyboard', async ({ page }) => {
  await page.getByRole('link', { name: /Увеличить: Твой ESP/ }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Просмотр оригинальных снимков' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading')).toContainText('Твой ESP');
  await expect(dialog.locator('img')).toHaveAttribute('width', '1280');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('status').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('link', { name: /Увеличить: Твой ESP/ }).first()).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('opens the responsive gallery and keeps original captures available', async ({ page }) => {
  await page.goto('./#gallery');
  await expect(page.locator('#gallery')).toBeVisible();
  await expect(page.locator('.gallery-toolbar [role="status"]')).toHaveText('27 / 27');
  const first = page.locator('#gallery .gallery-card img').first();
  await first.scrollIntoViewIfNeeded();
  await expect(first).not.toHaveJSProperty('naturalWidth', 0);
  await expect(first).toHaveAttribute('width', '1280');
  await expect(page.locator('#gallery .gallery-card .media-trigger').first()).toHaveAttribute('href', /\.png$/);
  await page.getByRole('button', { name: 'Скрипты', exact: true }).click();
  await expect(page.locator('.gallery-toolbar [role="status"]')).toHaveText('1 / 27');
  await expect(page.locator('#gallery .section-description')).toContainText('без игровой сессии');
});

test('supports the mobile menu, Escape and focus restoration', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The desktop navigation does not use a modal.');
  const opener = page.getByRole('button', { name: 'Открыть навигацию' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Открыть навигацию' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('never renders a horizontally overflowing website at every briefed viewport', async ({ page }) => {
  for (const width of [360, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 940 });
    const dimensions = await page.evaluate(() => {
      const rightEdge = document.documentElement.clientWidth;
      const overflowing = [...document.querySelectorAll('body *')]
        .map(element => ({ element, rectangle: element.getBoundingClientRect() }))
        .filter(({ element, rectangle }) => rectangle.width > 0 && !element.closest('dialog') &&
          (rectangle.right > rightEdge + 1 || rectangle.left < -1))
        .slice(0, 10)
        .map(({ element, rectangle }) => ({ tag: element.tagName, className: String(element.className).slice(0, 80), text: element.textContent?.trim().slice(0, 55), left: Math.round(rectangle.left), right: Math.round(rectangle.right), width: Math.round(rectangle.width) }));
      return { viewport: innerWidth, client: rightEdge, scroll: document.documentElement.scrollWidth, overflowing };
    });
    expect(dimensions.scroll, `Unexpected horizontal overflow at ${width}px: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(width);
  }
});

test('returns the localized static not-found page instead of an app-router fallback', async ({ request }) => {
  const russian = await request.get('./missing-page-948');
  expect(russian.status()).toBe(404);
  expect(await russian.text()).toMatch(/Кажется, ты вышел за карту/);
  const english = await request.get('./en/missing-page-948');
  expect(english.status()).toBe(404);
  expect(await english.text()).toMatch(/Looks like you left the map/);
});

test('serves every current manifest image and every local direct-linkable project document', async ({ page }) => {
  const missing = await page.evaluate(async () => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
      .map(anchor => new URL(anchor.href, location.href))
      .filter(url => url.origin === location.origin && url.pathname !== location.pathname);
    const unique = [...new Map(links.map(url => [url.pathname, url])).values()];
    const statuses = await Promise.all(unique.map(async url => {
      const response = await fetch(url.href, { method: 'HEAD', redirect: 'manual' });
      return { path: url.pathname, status: response.status };
    }));
    const anchors = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
      .map(anchor => ({ href: anchor.getAttribute('href'), exists: document.getElementById(decodeURIComponent(anchor.hash.slice(1))) !== null }))
      .filter(item => !item.exists);
    return { files: statuses.filter(item => item.status !== 200), anchors };
  });
  expect(missing.files).toEqual([]);
  expect(missing.anchors).toEqual([]);
});

test('has no major automated accessibility violations on both locale views', async ({ page, isMobile }) => {
  if (isMobile) {
    await page.getByRole('link', { name: /EN.*English/ }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  if (results.violations.length > 0) console.error(JSON.stringify(results.violations.map(violation => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.map(node => ({ html: node.html, failureSummary: node.failureSummary })) })), null, 2));
  expect(results.violations.map(violation => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length }))).toEqual([]);
});

test('captures genuine mobile and desktop previews of the production website', async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === 'mobile';
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  await page.goto('./');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const folder = resolve(dirname(fileURLToPath(import.meta.url)), '../../previews');
  await mkdir(folder, { recursive: true });
  const name = isMobile ? 'website-mobile.png' : 'website-desktop.png';
  await page.screenshot({ path: resolve(folder, name), fullPage: true, animations: 'disabled' });
  await expect(page.locator('h1')).toBeVisible();
});
