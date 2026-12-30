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
  '/categories/',
  '/favourites/',
  '/smileys-emotion/',
  '/smileys-emotion/face-smiling/',
  '/emoji/grinning-face/',
  '/emoji/thumbs-up/',
  '/extras-openmoji/',
  '/new/',
  '/compare/',
  '/about/licensing/',
  '/ga/',
  '/ga/emoji/seamrog/',
  '/collections/',
  '/collections/irish-weather/',
  '/compare/shamrock-vs-four-leaf-clover/',
  '/flags/country-flag/',
  '/ga/collections/',
  '/ga/compare/thumbs-up-vs-ok-hand/',
  '/ga/about/licensing/',
  '/emoji-combinations/',
  '/emoji-combinations/birthday/',
  '/emoji-messages/',
  '/emoji-messages/new-year/',
  '/ga/emoji-messages/',
  '/combine/',
  '/emoji-of-the-day/',
  '/ga/combine/',
  '/ga/emoji-messages/thank-you/',
  '/ga/emoji-combinations/ireland/',
  '/text-faces/',
  '/text-symbols/',
  '/heart-emoji-meanings/',
  '/emoji-meanings/',
  '/emoji-meanings/faces/',
  '/emoji-meanings/flags/',
  '/ga/emoji-meanings/hands/',
  '/how-to-type-emoji/',
  '/emoji-by-colour/',
  '/emoji-by-colour/blue/',
  '/ga/emoji-by-colour/white/',
  '/ga/heart-emoji-meanings/',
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

test('the open menu has zero serious/critical violations and gives focus back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 342, height: 740 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.locator('.burger').click();
  await expect(page.locator('dialog')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(
    violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => v.id)
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(page.locator('.burger')).toBeFocused();
});

test.describe('accessibility tree semantics', () => {
  test('grid tile is a button that carries the emoji name', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    // One tile, two plain controls: the emoji copies, its name opens the page.
    await expect(page.locator('.nm .c').first()).toHaveAccessibleName('grinning face');
    await expect(page.locator('.nm .c').first()).toHaveRole('button');
    await expect(page.locator('.nm .n').first()).toHaveRole('link');
  });

  test('the big emoji is not announced on top of the Copy button', async ({ page }) => {
    await page.goto('/emoji/grinning-face/');
    const big = page.locator('.stage button');
    await expect(big).toHaveAttribute('aria-hidden', 'true');
    await expect(big).toHaveAttribute('tabindex', '-1');
    await expect(page.locator('.copy-btn')).toHaveAccessibleName('Copy: grinning face');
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
    await expect(page.locator('.search-island .sr[aria-live="polite"]')).toContainText(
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
    await expect(page.locator('.search-island .sr[aria-live="polite"]')).toHaveText('');
  });

  test('clearing the query silences the live region (after the settle)', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.click();
    await input.pressSequentially('cat');
    const region = page.locator('.search-island .sr[aria-live="polite"]');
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
        const first = page.locator('.wall a').first();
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
