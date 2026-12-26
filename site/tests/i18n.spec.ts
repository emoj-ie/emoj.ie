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
  // Category cards link into the GA tree.
  await expect(page.locator('.panel-card').first()).toHaveAttribute('href', /^\/ga\//);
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
  // Client-side navigation must retarget <html lang> too — screen readers
  // pick pronunciation rules from it (issue #22 review).
  await expect(page.locator('html')).toHaveAttribute('lang', 'ga');
  await page.locator('a.locale-switch').click();
  await page.waitForURL('**/emoji/shamrock/');
  expect(new URL(page.url()).pathname).toBe('/emoji/shamrock/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('GA detail pages carry GA accessible names on the hero and copy control', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  await expect(page.locator('.emoji-detail-hero img')).toHaveAttribute('alt', 'seamróg');
  await expect(page.locator('.emoji-actions .copy-btn').first()).toHaveAccessibleName(
    /Cóipeáil: seamróg/
  );
});

test('GA detail pages link the GA version page, not the EN one', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  const versionLink = page.locator('.emoji-meta a[href*="/new/"]').first();
  await expect(versionLink).toHaveAttribute('href', /^\/ga\/new\//);
});

test('switcher falls back to the other home when no counterpart exists', async ({ page }) => {
  // Collections are EN-only (#24 scope), so the switcher falls back to /ga/.
  await page.goto('/collections/');
  await expect(page.locator('a.locale-switch')).toHaveAttribute('href', '/ga/');
  // A page with a real counterpart points at it.
  await page.goto('/activities/');
  await expect(page.locator('a.locale-switch')).toHaveAttribute('href', '/ga/activities/');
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

test('collections stay EN-only under /ga/ (editorial pass later)', async ({ page }) => {
  const response = await page.goto('/ga/collections/');
  expect(response?.status()).toBe(404);
});

test('licensing stays EN-only under /ga/ (no SPA-fallback leak)', async ({ page }) => {
  // Served as 404.html; the client router must NOT then render the English
  // licensing page under the /ga/ URL (its load guard 404s for lang=ga).
  const response = await page.goto('/ga/about/licensing/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('main')).not.toContainText(/OpenMoji|CC BY-SA/i);
});

test('GA category and subgroup pages render Irish taxonomy', async ({ page }) => {
  await page.goto('/ga/smileys-emotion/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page).toHaveTitle(/Straoiseoga agus Mothúcháin/);
  await page.goto('/ga/smileys-emotion/face-smiling/');
  await expect(page.locator('h1')).toContainText('aghaidheanna ag gáire');
});

test('GA search: "grá" returns love emoji linking to /ga/ detail pages', async ({ page }) => {
  await page.goto('/ga/');
  const input = page.locator('.header-search input');
  await input.click();
  await input.pressSequentially('grá');
  const first = page.locator('.search-result').first();
  await expect(first).toBeVisible();
  const href = await first.getAttribute('href');
  expect(href).toMatch(/^\/ga\/emoji\//);
  await expect(page.locator('.search-result')).not.toHaveCount(0);
});

test('GA detail page shows Irish meaning and keyword chips', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  await expect(page.locator('.meaning-text').first()).toContainText('seamróg');
  await expect(page.locator('#facts-heading')).toHaveText('Fíricí');
  await expect(page.locator('.keyword-tags li').first()).toBeVisible();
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
