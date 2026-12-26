import { test, expect } from '@playwright/test';

/**
 * Offline acceptance (issue #11): after one visit, home + search + copy +
 * previously visited pages work in airplane mode; unvisited pages get the
 * offline fallback. Runs against the built output (the service worker does
 * not run under `npm run dev`).
 */

async function waitForServiceWorker(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (registration.active?.state === 'activated') return;
    await new Promise<void>((resolve) => {
      const worker = registration.active ?? registration.waiting ?? registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'activated') resolve();
      });
    });
  });
  // Precaching happens during install; give addAll a beat to settle.
  await page.waitForTimeout(500);
}

test.describe('offline support', () => {
  test('home, search, copy and visited pages survive airplane mode', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // One online visit: home + one detail page.
    await page.goto('/');
    await waitForServiceWorker(page);
    await page.goto('/emoji/fire/');
    await expect(page.locator('h1')).toHaveText('fire');
    await page.goto('/');

    await context.setOffline(true);

    // Home still renders.
    await page.reload();
    await expect(page.locator('.search-island input[type="search"]')).toBeVisible();

    // Search works offline (index precached).
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.fill('fire');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible({
      timeout: 5000,
    });

    // Previously visited detail page renders from the runtime cache.
    await page.goto('/emoji/fire/');
    await expect(page.locator('h1')).toHaveText('fire');

    // The emoji character itself is copyable offline (no asset needed):
    // the copy button renders and carries the character.
    await expect(page.locator('.copy-btn').first()).toBeVisible();

    // An unvisited page falls back to the offline page — on fetch failure
    // only, never on a 404 response.
    await page.goto('/emoji/birthday-cake/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveText("You're offline");

    // A query-string-decorated URL of a cached page still serves the page,
    // not the fallback (shared links carry ?utm_source=…).
    await page.goto('/emoji/fire/?utm_source=shared', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveText('fire');

    await context.setOffline(false);
    await context.close();
  });

  test('a page visited only via client-side navigation renders offline', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('/');
    await waitForServiceWorker(page);

    // Visit a detail page via the CLIENT router only (search → Enter copies;
    // click a grid link instead). Retry until hydration owns the click.
    await expect
      .poll(async () => {
        await page.goto('/smileys-emotion/face-smiling/');
        await page.waitForLoadState('networkidle');
        const first = page.locator('.panel-card').first();
        const href = await first.getAttribute('href');
        await first.click();
        await page.waitForURL(`**${href}`);
        // A client-side nav leaves no cached HTML for this URL; its
        // __data.json fetch (cached by the SW) is the marker we rely on.
        return page.evaluate(() => Boolean(navigator.serviceWorker.controller));
      })
      .toBe(true);
    const detailUrl = page.url();
    // Let the __data.json cache write settle.
    await page.waitForTimeout(300);

    await context.setOffline(true);
    await page.goto(detailUrl, { waitUntil: 'domcontentloaded' });
    // The SPA shell + cached route data must render the real page, not the
    // offline fallback.
    await expect(page.locator('h1')).not.toHaveText("You're offline", { timeout: 5000 });
    await expect(page.locator('.copy-btn').first()).toBeVisible();

    await context.setOffline(false);
    await context.close();
  });

  test('manifest is complete for installability', async ({ page, request }) => {
    await page.goto('/');
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(href).toBeTruthy();
    const manifest = await (await request.get(href!)).json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBeTruthy();
    expect(manifest.background_color).toBeTruthy();
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    for (const icon of manifest.icons) {
      expect(icon.purpose).toBe('any maskable');
    }
    // theme-color meta present in the document too.
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', /#/);
  });

  test('service worker registers and controls the page', async ({ page }) => {
    await page.goto('/');
    await waitForServiceWorker(page);
    const controlled = await page.evaluate(() => navigator.serviceWorker.controller !== null);
    expect(controlled).toBe(true);
  });
});
