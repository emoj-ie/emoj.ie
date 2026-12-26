import { test, expect } from '@playwright/test';

/**
 * Search performance budget (issue #10): p95 keystroke→results < 50 ms,
 * first results after focus (fetch + parse on warm cache) < 1 s, and no
 * search-related network request before the field is focused or idle
 * warm-up fires.
 *
 * Search.svelte stamps data-search-ms (ranking start → results rendered) and
 * data-search-seq (increments per completed search) on the .search-island
 * container after every search.
 */

test.describe('search performance', () => {
  test('no search index request before the load event', async ({ page }) => {
    // The page may warm the index when idle, but never before the load
    // event — first paint must not pay for the fetch. Asserted from the
    // performance timeline so there is no race with test-side timing.
    await page.goto('/', { waitUntil: 'load' });
    const verdict = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const offenders = performance
        .getEntriesByType('resource')
        .filter((e) => e.name.includes('search-index.json') || e.name.includes('home-data.json'))
        .filter((e) => e.startTime <= nav.loadEventStart)
        .map(
          (e) =>
            `${e.name} @ ${Math.round(e.startTime)}ms (load @ ${Math.round(nav.loadEventStart)}ms)`
        );
      return offenders;
    });
    expect(verdict).toEqual([]);
  });

  test('first results after focus arrive within 1s', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    const started = Date.now();
    await input.click();
    await input.fill('fire');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible({
      timeout: 1000,
    });
    expect(Date.now() - started).toBeLessThan(1000 + 500 /* click/fill overhead slack */);
  });

  test('p95 keystroke→results under 50ms across 20 measured searches', async ({ page }) => {
    await page.goto('/');
    const island = page.locator('.search-island');
    const input = island.locator('input[type="search"]');

    // Load the index up front so we measure ranking+render, not the fetch.
    await input.click();
    await input.fill('fire');
    await expect(island.locator('.search-result').first()).toBeVisible();

    const queries = ['fire', 'grin', 'cat', 'heart', 'shamrock'];
    const samples: number[] = [];

    for (let iteration = 0; iteration < 20; iteration += 1) {
      const query = queries[iteration % queries.length];
      await input.fill('');
      // Type character by character like a real user; the component debounces
      // 150 ms, so only the final keystroke produces a measured search.
      const seqBefore = Number(await island.getAttribute('data-search-seq'));
      await input.pressSequentially(query, { delay: 10 });
      await expect
        .poll(async () => Number(await island.getAttribute('data-search-seq')), { timeout: 3000 })
        .toBeGreaterThan(seqBefore);
      const ms = Number(await island.getAttribute('data-search-ms'));
      expect(Number.isFinite(ms)).toBe(true);
      expect(Number(await island.getAttribute('data-search-count'))).toBeGreaterThan(0);
      samples.push(ms);
    }

    samples.sort((a, b) => a - b);
    const p95 = samples[Math.ceil(samples.length * 0.95) - 1];
    expect(p95, `p95 of ${JSON.stringify(samples)}`).toBeLessThan(50);
  });

  test('zero results show the friendly empty state', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.fill('xqzqxv');
    await expect(page.locator('.search-island .search-empty')).toContainText('No emoji found');
  });
});
