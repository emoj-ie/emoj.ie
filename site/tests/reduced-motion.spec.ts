import { test, expect } from '@playwright/test';

/**
 * Reduced motion (issue #16): decorative animation is suppressed, the page
 * stays fully usable, and essential feedback still happens.
 */

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('prefers-reduced-motion', () => {
  test('decorative animations are effectively disabled', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const durations = await page.evaluate(() => {
      const card = document.querySelector('.panel-card')!;
      const s = getComputedStyle(card);
      return { animation: s.animationDuration, transition: s.transitionDuration };
    });
    // The global reduced-motion rule clamps everything to 0.01ms.
    for (const value of Object.values(durations)) {
      for (const part of value.split(',')) {
        expect(parseFloat(part)).toBeLessThanOrEqual(0.01);
      }
    }
  });

  test('site remains fully usable: search and copy affordances work', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.fill('fire');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();

    await page.goto('/emoji/fire/');
    await expect(page.locator('.copy-btn').first()).toBeVisible();
    // Copy feedback still appears (instant, non-animated).
    await page.locator('.copy-btn').first().click();
    await expect(page.locator('.copy-btn').first()).toContainText('Copied!');
  });

  test('focus rings survive reduced motion', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      return {
        tag: el.tagName,
        outlineOrShadow: s.outlineStyle !== 'none' || s.boxShadow !== 'none',
      };
    });
    expect(outline.outlineOrShadow).toBe(true);
  });
});
