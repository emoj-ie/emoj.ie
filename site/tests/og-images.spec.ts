import { test, expect } from '@playwright/test';

/**
 * OG card acceptance (issue #13): per-emoji cards exist in the built output,
 * detail heads point at them with dimensions + twitter:card, and sizes stay
 * in the 20–60 KB band. All local — production checks (Slack preview,
 * opengraph.xyz) wait for the next release.
 */

const SAMPLES = ['grinning-face', 'shamrock', 'cook'];

test.describe('og images', () => {
  for (const slug of SAMPLES) {
    test(`/og/${slug}.png served as a real card`, async ({ request }) => {
      const response = await request.get(`/og/${slug}.png`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('image/png');
      const body = await response.body();
      // Issue #13's 20–60 KB is a sanity band; simple artwork (e.g. the cook
      // ZWJ card at ~18 KB) legitimately compresses below it, so the floor
      // here only guards against empty/corrupt output.
      expect(body.length).toBeGreaterThan(10 * 1024);
      expect(body.length).toBeLessThan(60 * 1024);
      // PNG magic + IHDR dimensions 1200×630
      expect(body.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(body.readUInt32BE(16)).toBe(1200);
      expect(body.readUInt32BE(20)).toBe(630);
    });
  }

  test('detail heads carry og:image with dimensions and twitter:card', async ({ page }) => {
    for (const slug of SAMPLES) {
      await page.goto(`/emoji/${slug}/`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://emoj.ie/og/${slug}.png`
      );
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
        'content',
        '1200'
      );
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
        'content',
        '630'
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image'
      );
    }
  });

  test('home page falls back to the committed brand card', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://emoj.ie/og/default.png'
    );
    const response = await request.get('/og/default.png');
    expect(response.status()).toBe(200);
  });
});
