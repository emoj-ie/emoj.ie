import { test, expect } from '@playwright/test';

/**
 * "What's new in Emoji X" pages (issue #14).
 */

test.describe('whats-new pages', () => {
  test('/new/ lists versions newest-first with counts and previews', async ({ page }) => {
    await page.goto('/new/');
    const cards = page.locator('.version-card');
    expect(await cards.count()).toBeGreaterThan(10);
    await expect(cards.first().locator('b')).toHaveText('Emoji 15.1');
    await expect(cards.first().locator('small')).toHaveText('2023 · 10');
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
