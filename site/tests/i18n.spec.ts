import { test, expect } from '@playwright/test';

/**
 * i18n architecture (issue #22): /ga/ URL scheme, locale plumbing,
 * hreflang, and the EN ⇄ GA switcher.
 */

test('/ga/ renders with lang="ga", and GA strings', async ({ page }) => {
  await page.goto('/ga/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page.locator('.header-search input')).toHaveAttribute(
    'placeholder',
    'Cuardaigh emoji'
  );
  // Category cards link into the GA tree.
  await expect(page.locator('.wall a').first()).toHaveAttribute('href', /^\/ga\//);
});

test('GA emoji page serves the Irish name at the CLDR slug', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page.locator('h1')).toHaveText('seamróg');
  // One language to a page.
  await expect(page.locator('main [lang="en"]')).toHaveCount(0);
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
  await expect(page.locator('.st a').first()).toHaveAccessibleName('Sábháil SVG: emoj.ie');
  await expect(page.locator('.emoji-actions .copy-btn').first()).toHaveAccessibleName(
    /Cóipeáil: seamróg/
  );
});

test('GA detail pages link the GA version page, not the EN one', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  const versionLink = page.locator('.facts a[href*="/new/"]').first();
  await expect(versionLink).toHaveAttribute('href', /^\/ga\/new\//);
});

test('switching language keeps you on the same page, everywhere', async ({ page }) => {
  const pages = [
    '/',
    '/categories/',
    '/activities/',
    '/flags/country-flag/',
    '/new/',
    '/favourites/',
    '/collections/',
    '/collections/irish-weather/',
    '/compare/',
    '/compare/thumbs-up-vs-ok-hand/',
    '/about/licensing/',
    '/emoji-combinations/',
    '/emoji-combinations/birthday/',
    '/emoji-messages/',
    '/combine/',
    '/emoji-messages/new-year/',
    '/emoji-messages/st-brigids-day/',
    '/text-faces/',
    '/text-symbols/',
    '/heart-emoji-meanings/',
    '/emoji-meanings/',
    '/emoji-meanings/faces/',
    '/how-to-type-emoji/',
    '/emoji-by-colour/',
    '/emoji-by-colour/red/',
  ];
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator('a.locale-switch')).toHaveAttribute('href', `/ga${path}`);
    expect((await page.goto(`/ga${path}`))?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ga');
    await expect(page.locator('a.locale-switch')).toHaveAttribute('href', path);
  }
});

test('switching language keeps your place on the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/people-body/');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.locator('a.locale-switch').evaluate((a: HTMLElement) => a.click());
  await expect(page).toHaveURL('/ga/people-body/');
  await expect(page.locator('main')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(550);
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

test('collections, comparisons and licensing are in Irish', async ({ page }) => {
  await page.goto('/ga/collections/irish-weather/');
  await expect(page.locator('h1')).toHaveText('Aimsir na hÉireann');
  await expect(page.locator('.nm a.n').first()).toHaveAttribute('href', /^\/ga\/emoji\//);
  await page.goto('/ga/compare/shamrock-vs-four-leaf-clover/');
  await expect(page.locator('.compare-difference')).toContainText('duilleoga');
  await expect(page.locator('.two a').first()).toHaveAttribute('href', '/ga/emoji/seamrog/');
  await page.goto('/ga/about/licensing/');
  await expect(page.locator('h1')).toHaveText('Ceadúnú agus aitheantas');
  await expect(page.locator('main')).toContainText('CC BY-SA 4.0');
});

test('GA category and subgroup pages render Irish taxonomy', async ({ page }) => {
  await page.goto('/ga/smileys-emotion/');
  expect(await page.locator('html').getAttribute('lang')).toBe('ga');
  await expect(page).toHaveTitle(/Straoiseoga agus Mothúcháin/);
  await page.goto('/ga/smileys-emotion/face-smiling/');
  await expect(page.locator('h1')).toContainText('Aghaidheanna ag gáire');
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
  await expect(page.locator('.facts')).toHaveAccessibleName('Fíricí');
  await expect(page.locator('.keywords')).toBeVisible();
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
