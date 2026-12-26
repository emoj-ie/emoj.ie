import { test, expect, type Page } from '@playwright/test';

/** Grant clipboard + return its text (same approach as keyboard.spec). */
async function clipboardText(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.describe('emoji of the day', () => {
  test('renders a pick with copy and detail link after hydration', async ({ page }) => {
    await page.goto('/');
    const box = page.locator('.eotd-box');
    await expect(box.locator('.discovery-emoji')).toBeVisible();
    await expect(box.locator('.discovery-line')).not.toHaveText(/warming up/);
    const detail = box.locator('a.discovery-more');
    await expect(detail).toHaveAttribute('href', /^\/emoji\/.+\/$/);
    await box.locator('button.copy-btn').click();
    expect((await clipboardText(page)).length).toBeGreaterThan(0);
  });

  test('same pick across reloads (deterministic for the day)', async ({ page }) => {
    await page.goto('/');
    const first = await page.locator('.eotd-box .discovery-emoji span').textContent();
    await page.reload();
    await expect(page.locator('.eotd-box .discovery-emoji')).toBeVisible();
    const second = await page.locator('.eotd-box .discovery-emoji span').textContent();
    expect(second).toBe(first);
  });
});

test.describe('surprise me', () => {
  test('click yields a card with working copy; Again! changes the emoji', async ({ page }) => {
    await page.goto('/');
    const box = page.locator('.surprise-box');
    await box.getByRole('button', { name: 'Surprise me' }).click();
    await expect(box.locator('.discovery-emoji')).toBeVisible();
    const first = await box.locator('.discovery-emoji span').textContent();

    await box.getByRole('button', { name: 'Copy', exact: true }).click();
    expect(await clipboardText(page)).toBe(first);

    // Allow one retry for the uniform-pick collision.
    await box.getByRole('button', { name: 'Again!' }).click();
    let second = await box.locator('.discovery-emoji span').textContent();
    if (second === first) {
      await box.getByRole('button', { name: 'Again!' }).click();
      second = await box.locator('.discovery-emoji span').textContent();
    }
    expect(second).not.toBe(first);
  });
});

test.describe('surprise me under reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('card appears with no bounce animation', async ({ page }) => {
    await page.goto('/');
    await page.locator('.surprise-box').getByRole('button', { name: 'Surprise me' }).click();
    const card = page.locator('.surprise-box .surprise-card');
    await expect(card).toBeVisible();
    const duration = await card.evaluate((el) => getComputedStyle(el).animationDuration);
    // The global reduced-motion rule collapses all animation.
    expect(parseFloat(duration)).toBeLessThanOrEqual(0.01);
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
    const tile = page.locator('.panel-grid a.panel-card').first();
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
      expect(await page.locator('.panel-grid a.panel-card').count(), slug).toBeGreaterThanOrEqual(
        12
      );
    }
  });
});
