import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

test('real invite registration, authorized exact download, persistence, logout and login', async ({page, context}) => {
  const {invitation} = JSON.parse(await readFile(new URL('../../test-results/fixture.json', import.meta.url), 'utf8'));
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/account/');
  await expect(page.locator('#auth')).toBeVisible();
  await page.locator('#register-tab').click();
  await page.locator('#username').fill('browser_member');
  await page.locator('#password').fill('Browser-test-password-42');
  await page.locator('#invite').fill(`AURA-${'a'.repeat(43)}`);
  await page.locator('#submit').click();
  await expect(page.locator('#status')).toContainText('Приглашение недействительно');
  await page.locator('#invite').fill(invitation);
  await page.locator('#submit').click();
  await expect(page.locator('#cabinet')).toBeVisible();
  await expect(page.locator('#cabinet-title')).toHaveText('browser_member');
  const cookies = await context.cookies();
  const session = cookies.find(cookie => cookie.name === '__Host-aura_session');
  expect(session?.httpOnly).toBe(true);
  expect(session?.secure).toBe(true);
  expect(await page.evaluate(() => document.cookie.includes('aura_session'))).toBe(false);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('AuraDev.Loader.exe');
  const bytes = await readFile(await download.path());
  expect(createHash('sha256').update(bytes).digest('hex').toUpperCase()).toBe('C0704AC653945BABC6BCC380C795E8E1080BA4B91F81EDDEAB759F53A0D1AE45');
  await mkdir(new URL('../../previews/', import.meta.url), {recursive:true});
  await page.screenshot({path:fileURLToPath(new URL('../../previews/account-cabinet-1280.png',import.meta.url)),fullPage:true});
  expect((await page.request.get('/payload/AuraDev.Loader.exe')).status()).toBe(404);
  await page.reload();
  await expect(page.locator('#cabinet')).toBeVisible();
  await page.locator('#logout').click();
  await expect(page.locator('#auth')).toBeVisible();
  expect((await page.request.get('/api/download')).status()).toBe(401);
  await page.locator('#register-tab').click();
  await page.locator('#username').fill('reuse_member');
  await page.locator('#password').fill('Browser-test-password-42');
  await page.locator('#invite').fill(invitation);
  await page.locator('#submit').click();
  await expect(page.locator('#status')).toContainText('уже использовано');
  await page.locator('#login-tab').click();
  await page.locator('#username').fill('browser_member');
  await page.locator('#password').fill('Wrong-test-password-42');
  await page.locator('#submit').click();
  await expect(page.locator('#status')).toContainText('Неверный логин');
  await page.locator('#password').fill('Browser-test-password-42');
  await page.locator('#submit').click();
  await expect(page.locator('#cabinet')).toBeVisible();
  expect(errors).toEqual([]);
});

test('responsive RU/EN account forms, both palettes, focus and accessibility', async ({page}) => {
  await page.goto('/account/');
  await expect(page.locator('#auth')).toBeVisible();
  await page.locator('#register-tab').click();
  await page.locator('#reveal').click();
  await expect(page.locator('#password')).toHaveAttribute('type', 'text');
  await page.locator('#language').click();
  await expect(page.locator('#submit')).toHaveText('Create account');
  await expect(page.locator('#invite-hint')).toContainText('One code');
  const folder = new URL('../../previews/', import.meta.url);
  await mkdir(folder, {recursive:true});
  for (const theme of ['dark','light']) {
    if (theme === 'light') await page.locator('#theme').click();
    for (const width of [360,390,768,1280,1920]) {
      await page.setViewportSize({width, height:900});
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.setViewportSize({width:390, height:900});
    await page.screenshot({path:fileURLToPath(new URL(`account-${theme}-390.png`, folder)),fullPage:true});
    const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(results.violations.map(item => ({id:item.id,nodes:item.nodes.map(node=>node.target)}))).toEqual([]);
  }
  await page.locator('#language').click();
  await expect(page.locator('#submit')).toHaveText('Создать аккаунт');
  await page.setViewportSize({width:1280,height:900});
  await page.screenshot({path:fileURLToPath(new URL('account-light-1280.png',folder)),fullPage:true});
});
