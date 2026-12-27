import { test, expect } from '@playwright/test';

/**
 * Design tokens (issue #16) materialize on real elements — not just
 * declared, but visible in computed styles.
 */

test.describe('design system tokens', () => {
  test('design tokens resolve on the root', async ({ page }) => {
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

  test('grid tiles are rounded, borderless and springy', async ({ page }) => {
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
    // Flat by design: colour fields and the emoji carry the page, not outlines.
    expect(styles.borderWidth).toBe(0);
    expect(styles.minHeight).toBeGreaterThanOrEqual(56);
    expect(styles.easing).toContain('linear(');
  });

  test('grid emoji render at ≥44px visual size', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const glyph = page.locator('.panel-card .glyph').first();
    const size = await glyph.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(44);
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

test.describe('phone layout', () => {
  // The header once shipped with the search box crushed to a sliver on top of
  // the logo: nothing overflowed, so only a geometry check catches it.
  for (const width of [320, 360, 384, 430]) {
    test(`header fits at ${width}px with a usable search box`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const route of ['/', '/ga/', '/emoji/shamrock/']) {
        await page.goto(route);
        const search = await page.locator('.header-search input').boundingBox();
        expect(search!.width, route).toBeGreaterThan(width * 0.8);

        const overlaps = await page.evaluate(() => {
          const parts = [...document.querySelectorAll('.header-container > *')].map((el) => ({
            name: el.className,
            r: el.getBoundingClientRect(),
          }));
          const bad: string[] = [];
          parts.forEach((a, i) => {
            if (a.r.left < 0 || a.r.right > innerWidth) bad.push(`${a.name} off-screen`);
            for (const b of parts.slice(i + 1)) {
              const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
              const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
              if (x > 1 && y > 1) bad.push(`${a.name} overlaps ${b.name}`);
            }
          });
          if (document.documentElement.scrollWidth > innerWidth) bad.push('page scrolls sideways');
          return bad;
        });
        expect(overlaps, route).toEqual([]);
      }
    });
  }
});

test.describe('home quick grid', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('one tap copies, and builder mode collects instead', async ({ page }) => {
    await page.goto('/');
    const first = page.locator('.quick-grid button').first();
    await first.click();
    await expect(page.locator('.copy-toast-region')).toContainText('Copied 😂');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('😂');

    await page.getByRole('button', { name: 'Build', exact: true }).click();
    await first.click();
    await expect(page.locator('.builder-item')).toHaveCount(1);
  });
});
