import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Full axe-core pass (issue #19): zero serious or critical violations on
 * every listed page, in both color themes. This goes beyond the baseline
 * rule set asserted by utils/ci/browser-evidence.mjs (`accessibility`
 * check) and must not be merged into or weakened toward it.
 */

const PAGES = [
  '/',
  '/smileys-emotion/',
  '/smileys-emotion/face-smiling/',
  '/emoji/grinning-face/',
  '/new/',
  '/ga/',
  '/ga/emoji/seamrog/',
  '/collections/',
  '/collections/irish-weather/',
  '/compare/shamrock-vs-four-leaf-clover/',
  '/flags/country-flag/',
  '/definitely-not-a-page/', // 404 surface
];

for (const theme of ['light', 'dark'] as const) {
  test.describe(`axe — ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const route of PAGES) {
      test(`${route} has zero serious/critical violations`, async ({ page }) => {
        await page.goto(route);
        const results = await new AxeBuilder({ page }).analyze();
        const bad = results.violations.filter((v) =>
          ['serious', 'critical'].includes(v.impact ?? '')
        );
        expect(
          bad.map((v) => `${v.impact}: ${v.id} — ${v.nodes.length} nodes`).join('\n'),
          bad.map((v) => `${v.id}: ${v.nodes[0]?.html?.slice(0, 120)}`).join('\n')
        ).toBe('');
      });
    }
  });
}

test.describe('accessibility tree semantics', () => {
  test('grid tile exposes its name as a link with a hidden glyph', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    const tile = page.locator('.panel-card').first();
    // The label must not promise "copy": screen-reader activation fires a
    // click, which navigates to the detail page (Enter-to-copy is a sighted
    // keyboard shortcut; success is announced via the toast live region).
    await expect(tile).toHaveAttribute('aria-label', 'grinning face');
    await expect(tile.locator('.glyph')).toHaveAttribute('aria-hidden', 'true');
  });

  test('detail hero announces the emoji exactly once', async ({ page }) => {
    await page.goto('/emoji/grinning-face/');
    // The artwork image carries the accessible name…
    await expect(page.locator('.emoji-detail-hero img[alt="grinning face"]')).toHaveCount(1);
    // …and the native-glyph duplicate is hidden from AT, so the name is
    // announced once, not twice.
    await expect(page.locator('.detail-native-emoji')).toHaveAttribute('aria-hidden', 'true');
  });

  test('exactly one copy-feedback live region exists', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    await expect(page.locator('.copy-toast-region[aria-live="polite"]')).toHaveCount(1);
  });

  test('search announces result count politely on settle', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.pressSequentially('cat');
    await expect(page.locator('.search-island .sr-only[aria-live="polite"]')).toContainText(
      /Results: \d+/
    );
  });

  test('clearing the query silences the live region (before the settle)', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.pressSequentially('cat');
    // Escape within the 150ms settle: the pending announcement must die with
    // the query, not fire "No results" for an empty field.
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    await expect(page.locator('.search-island .sr-only[aria-live="polite"]')).toHaveText('');
  });

  test('clearing the query silences the live region (after the settle)', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.pressSequentially('cat');
    const region = page.locator('.search-island .sr-only[aria-live="polite"]');
    await expect(region).toContainText(/Results: \d+/);
    await page.keyboard.press('Escape');
    await expect(region).toHaveText('');
  });

  test('focus moves to main content on client-side navigation', async ({ page }) => {
    await page.goto('/');
    // Two races to beat: a click landing before hydration does a full
    // reload (no handoff — redo the journey), and afterNavigate moves
    // focus a beat after the URL changes (so the focus check must retry,
    // not read activeElement once).
    await expect
      .poll(async () => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        const first = page.locator('.panel-card').first();
        const href = await first.getAttribute('href');
        await first.click();
        await page.waitForURL(`**${href}`);
        try {
          await expect(page.locator('#main-content')).toBeFocused({ timeout: 3000 });
          return 'focused';
        } catch {
          return 'not-focused';
        }
      })
      .toBe('focused');
  });
});
