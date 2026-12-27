import { test, expect, type Page } from '@playwright/test';

/** Grant clipboard + return its text (same approach as keyboard.spec). */
async function clipboardText(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.describe('emoji of the day', () => {
  test('renders a pick with copy and detail link after hydration', async ({ page }) => {
    await page.goto('/');
    const box = page.locator('.day');
    await expect(box.locator('.discovery-emoji')).toBeVisible();
    await expect(box.locator('p')).not.toHaveText(/every morning/);
    const detail = box.getByRole('link', { name: 'About it' });
    await expect(detail).toHaveAttribute('href', /^\/emoji\/.+\/$/);
    await box.getByRole('button', { name: 'Copy' }).click();
    expect((await clipboardText(page)).length).toBeGreaterThan(0);
  });

  test('same pick across reloads (deterministic for the day)', async ({ page }) => {
    await page.goto('/');
    const first = await page.locator('.day .discovery-emoji').textContent();
    await page.reload();
    await expect(page.locator('.day .discovery-emoji')).toBeVisible();
    const second = await page.locator('.day .discovery-emoji').textContent();
    expect(second).toBe(first);
  });
});

test.describe('surprise me', () => {
  test('one tap copies a random emoji; another tap changes it', async ({ page }) => {
    await page.goto('/');
    const tile = page.locator('.sur');
    await expect(tile).toBeEnabled();
    await tile.click();
    const first = await tile.locator('.e').textContent();
    expect(first).not.toBe('🎲');
    await expect.poll(() => clipboardText(page)).toBe(first);
    await tile.click();
    await expect(tile.locator('.e')).not.toHaveText(first!);
  });
});

test.describe('collections', () => {
  test('index lists all 12 and links through', async ({ page }) => {
    await page.goto('/collections/');
    await expect(page.locator('.collection-card')).toHaveCount(12);
    await page.locator('.collection-card', { hasText: 'Irish Weather' }).click();
    await page.waitForURL('**/collections/irish-weather/');
    await expect(page.locator('h1')).toContainText('Irish Weather');
  });

  test('collection page tiles copy on Enter', async ({ page }) => {
    await page.goto('/collections/party-time/');
    const tile = page.locator('.nm .c').first();
    await tile.focus();
    await page.keyboard.press('Enter');
    expect((await clipboardText(page)).length).toBeGreaterThan(0);
  });

  test('every collection page prerendered with a populated grid', async ({ page }) => {
    for (const slug of [
      'party-time',
      'cozy-night-in',
      'food-fight',
      'nature-walk',
      'love-notes',
      'game-night',
      'spooky-season',
      'winter-warmers',
      'sea-and-sunshine',
      'study-sesh',
      'big-mood-energy',
      'irish-weather',
    ]) {
      const response = await page.goto(`/collections/${slug}/`);
      expect(response?.status(), slug).toBe(200);
      expect(await page.locator('.nm .c').count(), slug).toBeGreaterThanOrEqual(12);
    }
  });
});
