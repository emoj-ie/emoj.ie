import { test, expect } from '@playwright/test';

/**
 * "What's new in Emoji X" pages (issue #14).
 */

test.describe('whats-new pages', () => {
  test('/new/ lists versions newest-first with counts and previews', async ({ page }) => {
    await page.goto('/new/');
    const cards = page.locator('.version-card');
    expect(await cards.count()).toBeGreaterThan(10);
    await expect(cards.first().locator('b')).toHaveText('Emoji 18.0');
    await expect(cards.first().locator('small')).toHaveText('2026 · 9');
    await expect(cards.first().locator('.q > *')).toHaveCount(4);
  });

  test('/new/emoji-15-1/ shows the right count and working links', async ({ page }) => {
    await page.goto('/new/emoji-15-1/');
    await expect(page.locator('h1')).toHaveText('New emoji in Emoji 15.1');
    const links = page.locator('.nm .n');
    // 10 Emoji-15.1 records in the pinned dataset.
    expect(await links.count()).toBe(10);
    const href = await links.first().getAttribute('href');
    await page.goto(href!);
    await expect(page.locator('.emoji-detail-title')).toBeVisible();
  });

  test('the newest emoji have a page, a picture, every style and copy', async ({ page }) => {
    await page.goto('/new/emoji-18-0/');
    await expect(page.locator('.nm .n')).toHaveCount(9);
    const broken = async () => {
      await page.evaluate(() => {
        for (const i of document.querySelectorAll('img')) i.loading = 'eager';
      });
      await page.waitForLoadState('networkidle');
      return page.evaluate(() =>
        [...document.querySelectorAll('main img')]
          .filter((i) => !(i as HTMLImageElement).naturalWidth)
          .map((i) => i.getAttribute('src'))
      );
    };
    expect(await broken()).toEqual([]);
    for (const [slug, styles] of [
      ['monarch-butterfly', 2],
      ['rightwards-thumb-sign', 2],
      ['orca', 4],
      ['ballet-dancer', 4],
    ] as const) {
      await page.goto(`/emoji/${slug}/`);
      expect(await broken(), slug).toEqual([]);
      await expect(page.locator('.sty .st'), slug).toHaveCount(styles);
      await expect(page.locator('.copy-btn')).toBeVisible();
    }
  });

  test('skin tones a device may lack are drawn, each in its own colours', async ({ page }) => {
    await page.goto('/emoji/people-wrestling/');
    const tones = page.locator('.vs').first().locator('.c img');
    await expect(tones).toHaveCount(25);
    const drawings = await tones.evaluateAll((all) =>
      Promise.all(all.map(async (i) => (await fetch((i as HTMLImageElement).src)).text()))
    );
    expect(new Set(drawings).size).toBe(25);
    await page.goto('/emoji/rightwards-thumb-sign/');
    await expect(page.locator('.vs').first().locator('.c img')).toHaveCount(6);
  });

  test('detail page version fact links back to its version page', async ({ page }) => {
    await page.goto('/emoji/grinning-face/');
    const versionLink = page.locator('.facts a', { hasText: 'Emoji 1.0' });
    await expect(versionLink).toHaveAttribute('href', '/new/emoji-1-0/');
    await page.goto('/new/emoji-1-0/');
    await expect(page.locator('h1')).toHaveText('New emoji in Emoji 1.0');
  });

  test('unknown version slugs 404', async ({ page }) => {
    const response = await page.goto('/new/emoji-99-9/');
    expect(response?.status()).toBe(404);
  });
});
