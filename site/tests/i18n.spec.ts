import { test, expect } from '@playwright/test';

/**
 * i18n architecture (issue #22): /ga/ URL scheme, locale plumbing,
 * hreflang, and the EN ⇄ GA switcher.
 */

test('/ga/ renders with lang="ga", GA strings, and the smoke shelf', async ({ page }) => {
  await page.goto('/ga/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page.locator('.header-search input')).toHaveAttribute(
    'placeholder',
    'Cuardaigh emojis...'
  );
  await expect(page.locator('.ga-shelf a', { hasText: 'seamróg' })).toBeVisible();
});

test('GA emoji page serves the Irish name at the CLDR slug', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page.locator('h1')).toHaveText('seamróg');
  await expect(page).toHaveTitle(/seamróg/);
  // Breadcrumb home is localized.
  await expect(page.locator('nav a', { hasText: 'Baile' })).toBeVisible();
});

test('switcher round-trip EN → GA → EN lands on the starting URL', async ({ page }) => {
  await page.goto('/emoji/shamrock/');
  await page.locator('a.locale-switch').click();
  await page.waitForURL('**/ga/emoji/seamrog/');
  await page.locator('a.locale-switch').click();
  await page.waitForURL('**/emoji/shamrock/');
  expect(new URL(page.url()).pathname).toBe('/emoji/shamrock/');
});

test('switcher falls back to the other home when no counterpart exists', async ({ page }) => {
  await page.goto('/activities/');
  await expect(page.locator('a.locale-switch')).toHaveAttribute('href', '/ga/');
});

test('unknown locale prefix is a 404', async ({ page }) => {
  const response = await page.goto('/fr/');
  expect(response?.status()).toBe(404);
});

test('/ga/nonexistent/ is a 404', async ({ page }) => {
  const response = await page.goto('/ga/nonexistent/');
  expect(response?.status()).toBe(404);
  const detail = await page.goto('/ga/emoji/not-a-slug/');
  expect(detail?.status()).toBe(404);
});

test('EN-only routes are not served under /ga/ yet', async ({ page }) => {
  for (const url of ['/ga/activities/', '/ga/collections/', '/ga/new/']) {
    const response = await page.goto(url);
    expect(response?.status(), url).toBe(404);
  }
});

test('hreflang pairs present on counterpart pages', async ({ page }) => {
  await page.goto('/emoji/shamrock/');
  const links = page.locator('link[rel="alternate"][hreflang]');
  await expect(links).toHaveCount(3);
  expect(await page.locator('link[hreflang="ga"]').getAttribute('href')).toBe(
    'https://emoj.ie/ga/emoji/seamrog/'
  );
  expect(await page.locator('link[hreflang="x-default"]').getAttribute('href')).toBe(
    'https://emoj.ie/emoji/shamrock/'
  );
});
