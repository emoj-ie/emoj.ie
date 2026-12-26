import { test, expect } from '@playwright/test';

/**
 * Design tokens (issue #16) materialize on real elements — not just
 * declared, but visible in computed styles.
 */

test.describe('design system tokens', () => {
  test('toybox tokens resolve on the root', async ({ page }) => {
    await page.goto('/');
    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return {
        radiusCard: style.getPropertyValue('--radius-card').trim(),
        popMint: style.getPropertyValue('--pop-mint').trim(),
        touchMin: style.getPropertyValue('--touch-min').trim(),
        spring: style.getPropertyValue('--spring-bounce').trim(),
        emojiGridSize: style.getPropertyValue('--emoji-grid-size').trim(),
      };
    });
    expect(parseInt(tokens.radiusCard)).toBeGreaterThanOrEqual(20);
    expect(tokens.popMint).toMatch(/^#[0-9a-f]{6}$/i);
    expect(tokens.touchMin).toBe('56px');
    // Chromium supports linear(); the fallback is cubic-bezier elsewhere.
    expect(tokens.spring).toContain('linear(');
    expect(parseInt(tokens.emojiGridSize)).toBeGreaterThanOrEqual(44);
  });

  test('grid tiles wear the toybox look', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const card = page.locator('.panel-card').first();
    const styles = await card.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        radius: parseFloat(s.borderRadius),
        borderWidth: parseFloat(s.borderWidth),
        minHeight: parseFloat(s.minHeight),
        easing: s.transitionTimingFunction,
      };
    });
    expect(styles.radius).toBeGreaterThanOrEqual(20);
    expect(styles.borderWidth).toBeGreaterThanOrEqual(2);
    expect(styles.minHeight).toBeGreaterThanOrEqual(56);
    expect(styles.easing).toContain('linear(');
  });

  test('grid emoji render at ≥44px visual size', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const img = page.locator('.panel-card img').first();
    const box = await img.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test('entrance stagger is set per tile and capped at 12', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const delays = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.panel-card')].map((el) =>
        el.style.getPropertyValue('--stagger-index')
      )
    );
    expect(delays.length).toBeGreaterThan(12);
    expect(delays[0]).toBe('0');
    expect(delays[5]).toBe('5');
    expect(delays[delays.length - 1]).toBe('12');
  });
});
